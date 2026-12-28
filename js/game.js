import { soundFX } from './audio.js';
import { GAME_STATES, GEAR_TRAIN_CONFIG, HEAT_SOURCES_LAYOUT, LEVELS, PARTICLE_CONFIG, PLATFORM_LAYOUT, PLAYER_CONFIG, SENSOR_CONFIG, WIND_CONFIG } from './config.js';
import { Renderer } from './renderer.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.renderer = new Renderer(this.ctx);

    this.titleOverlay = document.getElementById('title-overlay');
    this.hudOverlay = document.getElementById('hud-overlay');
    this.hudLevel = document.getElementById('hud-level');
    this.hudTimer = document.getElementById('hud-timer');
    this.hudTimeBar = document.getElementById('hud-time-bar');
    this.hudGears = document.getElementById('hud-gears');
    this.hudStatus = document.getElementById('hud-status');
    this.hudTargets = document.getElementById('hud-targets');
    this.hudHeatCount = document.getElementById('hud-heat-count');
    this.hudThermal = document.getElementById('hud-thermal');
    this.hudWindBar = document.getElementById('hud-wind-bar');
    this.hudWindLabel = document.getElementById('hud-wind-label');
    this.restartBtn = document.getElementById('restart-btn');
    this.pauseBtn = document.getElementById('pause-btn');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.resumeBtn = document.getElementById('resume-btn');
    this.pauseRestartBtn = document.getElementById('pause-restart-btn');
    this.pauseTitleBtn = document.getElementById('pause-title-btn');
    this.startBtn = document.getElementById('start-btn');

    this.completeOverlay = document.getElementById('level-complete-overlay');
    this.completeTag = document.getElementById('complete-tag');
    this.completeTitle = document.getElementById('complete-title');
    this.completeSubtitle = document.getElementById('complete-subtitle');
    this.completeSummary = document.getElementById('complete-summary');
    this.nextLevelBtn = document.getElementById('next-level-btn');

    this.state = GAME_STATES.TITLE;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.lastTime = 0;
    this.elapsed = 0;

    this.currentLevelIndex = 0;
    this.level2Unlocked = false;
    this.levelCompleteShown = false;
    this.gearSequenceStep = 0;
    this.gearSequenceUnlocked = false;
    this.gearSequenceWarningTimer = 0;
    this.levelTimeLeft = LEVELS[0].timeLimit || 90;
    this.levelFailed = false;
    this.isPaused = false;
    this.runTotalTime = 0;
    this.runHeatDetected = 0;
    this.feedbackFlash = { color: '#4ade80', alpha: 0 };

    this.keys = new Set();
    this.jumpQueued = false;
    this.platforms = [];
    this.heatSources = [];
    this.gearTrains = [];
    this.gearTrain = [];
    this.windStreaks = [];
    this.windStrength = 0;
    this.windIsGust = false;
    this.windPeak = 0;
    this.exitGate = null;
    this.relaySensors = [];
    this.relayStep = 0;
    this.relayWarningTimer = 0;

    this.mouseX = this.width * 0.6;
    this.mouseY = this.height * 0.4;
    this.sensor = {
      angle: 0,
      active: false,
      aligned: false,
      nodeX: 0,
      nodeY: 0,
      nodeRadius: SENSOR_CONFIG.nodeRadius,
      beamEndX: 0,
      beamEndY: 0,
    };

    this.player = {
      x: 120,
      y: 200,
      w: PLAYER_CONFIG.width,
      h: PLAYER_CONFIG.height,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
    };

    this.particles = [];
    this.initEvents();
    this.handleResize();
    this.resetPlayer();
    this.initParticles();
    this.loop(0);
  }

  initEvents() {
    window.addEventListener('resize', () => this.handleResize());

    this.startBtn.addEventListener('click', () => this.startGame());
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => this.loadLevel(this.currentLevelIndex));
    }
    if (this.pauseBtn) {
      this.pauseBtn.addEventListener('click', () => this.togglePause());
    }
    if (this.resumeBtn) {
      this.resumeBtn.addEventListener('click', () => this.togglePause(false));
    }
    if (this.pauseRestartBtn) {
      this.pauseRestartBtn.addEventListener('click', () => {
        this.togglePause(false);
        this.loadLevel(this.currentLevelIndex);
      });
    }
    if (this.pauseTitleBtn) {
      this.pauseTitleBtn.addEventListener('click', () => {
        this.togglePause(false);
        this.showTitle();
      });
    }
    if (this.nextLevelBtn) {
      this.nextLevelBtn.addEventListener('click', () => this.advanceFromCompleteOverlay());
    }

    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();

      if (key === ' ' || key === 'arrowup' || key === 'arrowdown' || key === 'arrowleft' || key === 'arrowright') {
        e.preventDefault();
      }

      if (key === 'escape' && this.state === GAME_STATES.PLAYING) {
        this.showTitle();
        return;
      }
      if (key === 'enter' && this.state === GAME_STATES.TITLE) {
        this.startGame();
        return;
      }
      if (key === 'enter' && this.levelCompleteShown) {
        this.advanceFromCompleteOverlay();
        return;
      }
      if (key === 'r' && this.state === GAME_STATES.PLAYING) {
        this.togglePause(false);
        this.loadLevel(this.currentLevelIndex);
        return;
      }
      if (key === 'p' && this.state === GAME_STATES.PLAYING && !this.levelCompleteShown) {
        this.togglePause();
        return;
      }

      if ((key === ' ' || key === 'w' || key === 'arrowup') && !this.keys.has(key)) {
        this.jumpQueued = true;
      }

      this.keys.add(key);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.canvas.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 && this.state === GAME_STATES.PLAYING) {
        this.sensor.active = true;
      }
    });

    window.addEventListener('mouseup', () => {
      this.sensor.active = false;
    });
  }

  getCurrentLevel() {
    return LEVELS[this.currentLevelIndex] || LEVELS[0];
  }

  buildPlatforms(resetState = false) {
    const level = this.getCurrentLevel();
    this.platforms = (level.platforms || PLATFORM_LAYOUT).map((p) => {
      const baseX = Math.round(p.x * this.width);
      const baseY = Math.round(p.y * this.height);
      return {
        x: baseX,
        y: baseY,
        baseX,
        baseY,
        prevX: baseX,
        prevY: baseY,
        dx: 0,
        dy: 0,
        w: Math.round(p.w * this.width),
        h: p.h,
        move: p.move || null,
      };
    });

    const heatLayout = level.heatSources || HEAT_SOURCES_LAYOUT;
    this.heatSources = heatLayout.map((hs, idx) => {
      const existing = !resetState ? this.heatSources[idx] : null;
      return {
        id: hs.id || `H${idx + 1}`,
        x: Math.round(hs.x * this.width),
        y: Math.round(hs.y * this.height),
        radius: hs.radius,
        label: hs.label,
        reveal: existing ? existing.reveal : 0,
        detected: existing ? existing.detected : false,
      };
    });

    const trainsLayout = level.gearTrains || [GEAR_TRAIN_CONFIG.gears];
    this.gearTrains = trainsLayout.map((trainDef, tIdx) => {
      const existingTrain = !resetState ? this.gearTrains[tIdx] : null;
      return trainDef.map((g, gIdx) => {
        const existing = existingTrain ? existingTrain[gIdx] : null;
        return {
          id: g.id,
          role: g.role,
          seqOrder: g.seqOrder || null,
          seqDone: existing ? existing.seqDone : false,
          seqWarning: false,
          x: Math.round(g.x * this.width + (g.offsetX || 0)),
          y: Math.round(g.y * this.height + (g.offsetY || 0)),
          r: g.r,
          teeth: g.teeth,
          angle: existing ? existing.angle : 0,
          omega: existing ? existing.omega : 0,
        };
      });
    });

    this.gearTrain = this.gearTrains.flat();

    const relayDef = level.relaySensors || [];
    this.relaySensors = relayDef.map((rs, idx) => {
      const existing = !resetState ? this.relaySensors[idx] : null;
      return {
        id: rs.id,
        order: rs.order,
        x: Math.round(rs.x * this.width),
        y: Math.round(rs.y * this.height),
        active: existing ? existing.active : false,
        warning: false,
      };
    });

    if (this.hudLevel) {
      this.hudLevel.textContent = `LVL ${level.id}`;
    }
  }

  togglePause(forceState = null) {
    this.isPaused = typeof forceState === 'boolean' ? forceState : !this.isPaused;
    if (this.pauseOverlay) {
      this.pauseOverlay.classList.toggle('visible', this.isPaused);
      this.pauseOverlay.classList.toggle('hidden', !this.isPaused);
    }
    if (this.pauseBtn) {
      this.pauseBtn.textContent = this.isPaused ? 'RESUME' : 'PAUSE';
    }
  }

  triggerFlash(color, alpha = 0.65) {
    this.feedbackFlash.color = color;
    this.feedbackFlash.alpha = alpha;
  }

  formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  loadLevel(index) {
    this.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = this.getCurrentLevel();
    this.levelCompleteShown = false;
    this.levelFailed = false;
    this.isPaused = false;
    this.gearSequenceStep = 0;
    this.gearSequenceUnlocked = false;
    this.gearSequenceWarningTimer = 0;
    this.relayStep = 0;
    this.relayWarningTimer = 0;
    this.windPeak = 0;
    this.levelTimeLeft = level.timeLimit || 90;
    this.feedbackFlash = { color: '#4ade80', alpha: 0 };
    this.windStreaks = [];
    this.sensor.active = false;
    if (this.pauseOverlay) {
      this.pauseOverlay.classList.remove('visible');
      this.pauseOverlay.classList.add('hidden');
    }
    if (this.pauseBtn) {
      this.pauseBtn.textContent = 'PAUSE';
    }
    if (this.completeSummary) {
      this.completeSummary.innerHTML = '';
    }
    if (this.completeOverlay) {
      this.completeOverlay.classList.remove('visible');
      this.completeOverlay.classList.add('hidden');
    }
    this.buildPlatforms(true);
    this.resetPlayer();
  }

  advanceFromCompleteOverlay() {
    if (this.levelFailed) {
      this.loadLevel(this.currentLevelIndex);
    } else if (this.currentLevelIndex < LEVELS.length - 1) {
      this.loadLevel(this.currentLevelIndex + 1);
    } else {
      this.runTotalTime = 0;
      this.runHeatDetected = 0;
      this.loadLevel(0);
    }
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.buildPlatforms();

    // Keep player inside bounds on resize
    const floorY = this.height * 0.82;
    this.player.x = Math.max(16, Math.min(this.width - this.player.w - 16, this.player.x));
    this.player.y = Math.max(40, Math.min(floorY - this.player.h, this.player.y));
  }

  resetPlayer() {
    const floorY = this.height * 0.82;
    this.player.x = this.width * 0.22 - this.player.w * 0.5;
    this.player.y = floorY - this.player.h;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 1;
    this.player.onGround = true;
    this.jumpQueued = false;
  }

  initParticles() {
    this.particles = [];

    for (let i = 0; i < PARTICLE_CONFIG.dustCount; i++) {
      this.particles.push({
        type: 'dust',
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.82,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 10,
        size: 1 + Math.random() * 2,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }

    for (let i = 0; i < PARTICLE_CONFIG.steamCount; i++) {
      this.particles.push({
        type: 'steam',
        x: Math.random() * this.width,
        y: this.height * 0.82 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 18,
        vy: -18 - Math.random() * 20,
        size: 8 + Math.random() * 18,
        alpha: 0.03 + Math.random() * 0.05,
      });
    }
  }

  startGame() {
    this.state = GAME_STATES.PLAYING;
    this.titleOverlay.classList.remove('visible');
    this.titleOverlay.classList.add('hidden');
    this.hudOverlay.classList.remove('hidden');
    this.hudOverlay.setAttribute('aria-hidden', 'false');
    this.loadLevel(this.currentLevelIndex);
  }

  showTitle() {
    this.state = GAME_STATES.TITLE;
    this.titleOverlay.classList.remove('hidden');
    this.titleOverlay.classList.add('visible');
    this.hudOverlay.classList.add('hidden');
    this.hudOverlay.setAttribute('aria-hidden', 'true');
    if (this.completeOverlay) {
      this.completeOverlay.classList.remove('visible');
      this.completeOverlay.classList.add('hidden');
    }
  }

  update(dt) {
    this.elapsed += dt;

    // Update ambient dust and steam
    const floorY = this.height * 0.82;
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.type === 'steam') {
        if (p.y < floorY - 180) {
          p.y = floorY + 8;
          p.x = Math.random() * this.width;
        }
      } else {
        if (p.y < 0) p.y = floorY;
        if (p.x < 0) p.x = this.width;
        if (p.x > this.width) p.x = 0;
      }
    }

    if (this.state !== GAME_STATES.PLAYING || this.isPaused) return;

    // Decay visual alignment feedback flash
    if (this.feedbackFlash.alpha > 0) {
      this.feedbackFlash.alpha = Math.max(0, this.feedbackFlash.alpha - dt * 2.2);
    }

    // Countdown level timer while chamber is active
    if (!this.levelCompleteShown) {
      this.levelTimeLeft = Math.max(0, this.levelTimeLeft - dt);
      this.runTotalTime += dt;
      const timeLimit = this.getCurrentLevel().timeLimit || 90;
      const timeFrac = Math.max(0, Math.min(1, this.levelTimeLeft / timeLimit));
      if (this.hudTimer) {
        this.hudTimer.textContent = this.formatTime(this.levelTimeLeft);
        this.hudTimer.classList.toggle('danger', this.levelTimeLeft <= 20);
      }
      if (this.hudTimeBar) {
        this.hudTimeBar.style.width = `${Math.round(timeFrac * 100)}%`;
        this.hudTimeBar.classList.toggle('gust', timeFrac <= 0.45 && timeFrac > 0.2);
        this.hudTimeBar.classList.toggle('low', timeFrac <= 0.2);
      }
      if (this.levelTimeLeft <= 0) {
        this.levelCompleteShown = true;
        this.levelFailed = true;
        soundFX.playError();
        this.triggerFlash('#f87171', 0.85);
        if (this.completeTag) this.completeTag.textContent = 'SECTOR TIMEOUT';
        if (this.completeTitle) this.completeTitle.innerHTML = 'CALIBRATION<br /><span>FAILED</span>';
        if (this.completeSubtitle) this.completeSubtitle.textContent = 'TRY AGAIN BEFORE TIME RUNS OUT';
        if (this.nextLevelBtn) this.nextLevelBtn.innerHTML = '<span class="btn-led"></span>RESTART LEVEL';
        if (this.completeOverlay) {
          this.completeOverlay.classList.remove('hidden');
          this.completeOverlay.classList.add('visible');
        }
        return;
      }
    }

    const p = this.player;

    // Update moving platforms before player collision so swept checks stay exact
    for (const plat of this.platforms) {
      plat.prevX = plat.x;
      plat.prevY = plat.y;
      if (plat.move) {
        const offset = Math.sin(this.elapsed * plat.move.speed + plat.move.phase);
        if (plat.move.axis === 'x') {
          plat.x = plat.baseX + offset * (plat.move.range * this.width);
        } else if (plat.move.axis === 'y') {
          plat.y = plat.baseY + offset * (plat.move.range * this.height);
        }
      }
      plat.dx = plat.x - plat.prevX;
      plat.dy = plat.y - plat.prevY;
    }

    // Horizontal input
    let inputX = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) inputX -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) inputX += 1;

    if (inputX !== 0) {
      p.facing = inputX;
      const accel = p.onGround ? PLAYER_CONFIG.accel : PLAYER_CONFIG.airAccel;
      p.vx += (inputX * PLAYER_CONFIG.moveSpeed - p.vx) * Math.min(1, accel * dt);
    } else {
      const drag = p.onGround ? PLAYER_CONFIG.friction : PLAYER_CONFIG.airDrag;
      p.vx -= p.vx * Math.min(1, drag * dt);
      if (Math.abs(p.vx) < 2) p.vx = 0;
    }

    // Jump input
    if (this.jumpQueued && p.onGround) {
      p.vy = -PLAYER_CONFIG.jumpForce;
      p.onGround = false;
    }
    this.jumpQueued = false;

    // Gravity
    p.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, p.vy + PLAYER_CONFIG.gravity * dt);

    // Move horizontally & clamp to chamber walls
    p.x += p.vx * dt;
    const minX = 16;
    const maxX = this.width - p.w - 16;
    if (p.x < minX) {
      p.x = minX;
      p.vx = 0;
    } else if (p.x > maxX) {
      p.x = maxX;
      p.vx = 0;
    }

    // Move vertically & resolve platform / ground collisions
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    // Swept one-way top collision with static & moving platforms (prevents falling through)
    if (p.vy >= 0) {
      for (const plat of this.platforms) {
        const horizOverlap = p.x + p.w > plat.x + 2 && p.x < plat.x + plat.w - 2;
        const wasAbove = prevBottom <= plat.prevY + 10;
        const nowAtOrBelow = p.y + p.h >= plat.y;
        if (horizOverlap && wasAbove && nowAtOrBelow) {
          p.y = plat.y - p.h;
          p.x += plat.dx; // Carry player smoothly on moving platforms
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }
    }

    // Re-clamp horizontal bounds after moving-platform carry
    if (p.x < minX) p.x = minX;
    else if (p.x > maxX) p.x = maxX;

    // Main floor collision (prevents falling off bottom)
    if (p.y + p.h >= floorY) {
      p.y = floorY - p.h;
      p.vy = 0;
      p.onGround = true;
    }

    // Update radiant sensor aim, beam endpoint, and calibration node alignment
    const level = this.getCurrentLevel();
    const ox = p.x + p.w * 0.5;
    const oy = p.y + p.h * 0.45;
    this.sensor.angle = Math.atan2(this.mouseY - oy, this.mouseX - ox);
    this.sensor.nodeX = this.width * level.nodePos.x;
    this.sensor.nodeY = this.height * level.nodePos.y;

    const dx = Math.cos(this.sensor.angle);
    const dy = Math.sin(this.sensor.angle);
    const maxLen = SENSOR_CONFIG.beamLength;

    // Ray-circle check against calibration node
    const fx = ox - this.sensor.nodeX;
    const fy = oy - this.sensor.nodeY;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - this.sensor.nodeRadius * this.sensor.nodeRadius;
    const disc = b * b - 4 * c;
    let hitDist = maxLen;
    this.sensor.aligned = false;

    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) * 0.5;
      if (t >= 0 && t <= maxLen) {
        hitDist = t;
        this.sensor.aligned = true;
      }
    }

    this.sensor.beamEndX = ox + dx * hitDist;
    this.sensor.beamEndY = oy + dy * hitDist;

    // Reveal hidden heat sources only when aimed at AND beam is active
    let detectedCount = 0;
    for (const hs of this.heatSources) {
      if (!hs.detected) {
        let hitting = false;
        if (this.sensor.active) {
          const hfx = ox - hs.x;
          const hfy = oy - hs.y;
          const hb = 2 * (hfx * dx + hfy * dy);
          const hc = hfx * hfx + hfy * hfy - hs.radius * hs.radius;
          const hdisc = hb * hb - 4 * hc;
          if (hdisc >= 0) {
            const ht = (-hb - Math.sqrt(hdisc)) * 0.5;
            if (ht >= 0 && ht <= maxLen) {
              hitting = true;
            }
          }
        }

        if (hitting) {
          hs.reveal = Math.min(1, hs.reveal + dt * 2.2);
          if (hs.reveal >= 1) {
            hs.detected = true;
            soundFX.playSuccess();
            this.triggerFlash('#4ade80', 0.55);
          }
        } else {
          hs.reveal = Math.max(0, hs.reveal - dt * 1.4);
        }
      }

      if (hs.detected) detectedCount += 1;
    }

    if (this.hudHeatCount) {
      this.hudHeatCount.textContent = `${detectedCount}/${this.heatSources.length}`;
    }

    // Update individual target status indicators in the HUD
    if (this.hudTargets) {
      const html = this.heatSources
        .map((hs) => {
          const id = hs.id || 'H';
          if (hs.detected) {
            return `<span class="target-pill locked">${id}: LOCKED</span>`;
          }
          if (hs.reveal > 0.05) {
            return `<span class="target-pill scanning">${id}: ${Math.round(hs.reveal * 100)}%</span>`;
          }
          return `<span class="target-pill">${id}: --</span>`;
        })
        .join('');
      if (this.hudTargets.innerHTML !== html) {
        this.hudTargets.innerHTML = html;
      }
    }

    // Update changing underground wind cycle (calm periods <-> strong gusts)
    const cyclePos = (this.elapsed % WIND_CONFIG.cycleDuration) / WIND_CONFIG.cycleDuration;
    let targetWind = 0.08;
    if (cyclePos >= WIND_CONFIG.gustStart && cyclePos <= WIND_CONFIG.gustEnd) {
      const gustT = (cyclePos - WIND_CONFIG.gustStart) / (WIND_CONFIG.gustEnd - WIND_CONFIG.gustStart);
      targetWind = 0.25 + Math.sin(gustT * Math.PI) * 0.75; // Smooth bell-curve gust up to 1.0
    }
    this.windStrength += (targetWind - this.windStrength) * Math.min(1, dt * 2.5);
    this.windIsGust = this.windStrength >= 0.45;
    if (this.windStrength > this.windPeak) this.windPeak = this.windStrength;

    if (this.hudWindBar) {
      this.hudWindBar.style.width = `${Math.round(this.windStrength * 100)}%`;
      this.hudWindBar.classList.toggle('gust', this.windIsGust);
    }
    if (this.hudWindLabel) {
      this.hudWindLabel.textContent = this.windIsGust ? 'GUST' : 'CALM';
    }

    // Emit ambient gust streaks across the chamber during strong gusts
    if (this.windIsGust && Math.random() < this.windStrength * 0.45) {
      this.windStreaks.push({
        x: -40,
        y: 60 + Math.random() * (floorY - 90),
        vx: 260 + this.windStrength * 260,
        len: 40 + Math.random() * 50,
        width: 1.5 + Math.random() * 1.5,
        alpha: 0.14 + this.windStrength * 0.22,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Update all interactive gear trains (Level 1 has 1, Level 2 Twin Chambers has 2)
    let driveEnergized = false;
    let maxWindPower = 0;

    for (const train of this.gearTrains) {
      const driveGear = train[0];
      if (!driveGear) continue;

      let thisDriveEnergized = false;
      if (this.sensor.active) {
        const gfx = ox - driveGear.x;
        const gfy = oy - driveGear.y;
        const gb = 2 * (gfx * dx + gfy * dy);
        const gc = gfx * gfx + gfy * gfy - (driveGear.r + 12) * (driveGear.r + 12);
        const gdisc = gb * gb - 4 * gc;
        if (gdisc >= 0) {
          const gt = (-gb - Math.sqrt(gdisc)) * 0.5;
          if (gt >= 0 && gt <= maxLen) {
            thisDriveEnergized = true;
            driveEnergized = true;
          }
        }
      }

      if (thisDriveEnergized) {
        driveGear.omega = Math.min(
          GEAR_TRAIN_CONFIG.maxSpeed,
          driveGear.omega + (GEAR_TRAIN_CONFIG.accel + (this.windIsGust ? WIND_CONFIG.gearBoostAccel * this.windStrength : 0)) * dt
        );
      } else if (this.windIsGust) {
        // Strong gusts build momentum in the gears automatically
        driveGear.omega = Math.min(
          GEAR_TRAIN_CONFIG.maxSpeed * 0.85,
          driveGear.omega + WIND_CONFIG.gearBoostAccel * this.windStrength * dt
        );
      } else {
        // Calm periods gradually drain gear momentum
        driveGear.omega *= Math.max(0, 1 - WIND_CONFIG.calmDamping * dt);
        if (driveGear.omega < 0.02) driveGear.omega = 0;
      }

      driveGear.angle += driveGear.omega * dt;

      // Transfer rotation & momentum to connected gears based on radius ratios
      for (let i = 1; i < train.length; i++) {
        const prev = train[i - 1];
        const curr = train[i];
        curr.omega = -prev.omega * (prev.r / curr.r);
        curr.angle += curr.omega * dt;
      }

      // Check gear activation sequence when required by the level
      if (level.requireGearSequence && driveGear.seqOrder) {
        driveGear.seqWarning = false;
        const threshold = level.gearSequenceThreshold || 1.6;
        if (Math.abs(driveGear.omega) >= threshold) {
          if (driveGear.seqOrder === this.gearSequenceStep + 1) {
            driveGear.seqDone = true;
            this.gearSequenceStep += 1;
            soundFX.playSuccess();
            this.triggerFlash('#38bdf8', 0.5);
            if (this.gearSequenceStep >= 2) {
              this.gearSequenceUnlocked = true;
            }
          } else if (driveGear.seqOrder > this.gearSequenceStep + 1) {
            if (this.gearSequenceWarningTimer <= 0.1) {
              soundFX.playError();
              this.triggerFlash('#f87171', 0.55);
            }
            driveGear.seqWarning = true;
            this.gearSequenceWarningTimer = 1.0;
          }
        }
      }

      const turbine = train[train.length - 1];
      const windPower = turbine ? Math.max(0, Math.abs(turbine.omega) - GEAR_TRAIN_CONFIG.windThreshold) : 0;
      if (windPower > maxWindPower) maxWindPower = windPower;

      if (windPower > 0.1 && Math.random() < Math.min(0.85, windPower * 0.35)) {
        this.windStreaks.push({
          x: turbine.x + turbine.r * 0.6,
          y: turbine.y + (Math.random() - 0.5) * 90,
          vx: 200 + windPower * 120 + Math.random() * 80,
          len: 28 + Math.random() * 38,
          width: 1.5 + Math.random() * 1.5,
          alpha: Math.min(0.55, 0.15 + windPower * 0.14),
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Gentle beginner-friendly wind push when jumping inside this turbine's stream
      if (windPower > 0.2 && turbine) {
        const inStreamY = p.y + p.h * 0.5 > turbine.y - 70 && p.y + p.h * 0.5 < turbine.y + 70;
        const inStreamX = p.x > turbine.x && p.x < turbine.x + 260;
        if (inStreamX && inStreamY && !p.onGround) {
          p.vx += windPower * 28 * dt;
        }
      }
    }

    for (let i = this.windStreaks.length - 1; i >= 0; i--) {
      const ws = this.windStreaks[i];
      ws.x += ws.vx * dt;
      ws.phase += dt * 8;
      ws.alpha -= dt * 0.35;
      if (ws.alpha <= 0 || ws.x > this.width + 60) {
        this.windStreaks.splice(i, 1);
      }
    }

    if (this.gearSequenceWarningTimer > 0) {
      this.gearSequenceWarningTimer = Math.max(0, this.gearSequenceWarningTimer - dt);
    }

    // Update HUD activated gears counter
    const activatedGears = this.gearTrains.filter((train) => {
      const dg = train[0];
      return dg && Math.abs(dg.omega) >= 0.8;
    }).length;
    if (this.hudGears) {
      this.hudGears.textContent = `${activatedGears}/${this.gearTrains.length}`;
    }

    // Check multiple radiant relay sensors sequence (S1 -> S2 -> S3)
    if (this.relayWarningTimer > 0) {
      this.relayWarningTimer = Math.max(0, this.relayWarningTimer - dt);
    }
    for (const rs of this.relaySensors) {
      rs.warning = false;
      if (rs.active || !this.sensor.active) continue;
      const rfx = ox - rs.x;
      const rfy = oy - rs.y;
      const rb = 2 * (rfx * dx + rfy * dy);
      const rc = rfx * rfx + rfy * rfy - 24 * 24;
      const rdisc = rb * rb - 4 * rc;
      if (rdisc >= 0) {
        const rt = (-rb - Math.sqrt(rdisc)) * 0.5;
        if (rt >= 0 && rt <= maxLen) {
          if (rs.order === this.relayStep + 1) {
            rs.active = true;
            this.relayStep += 1;
            soundFX.playSuccess();
            this.triggerFlash('#34d399', 0.55);
          } else {
            rs.warning = true;
            if (this.relayWarningTimer <= 0.1) {
              soundFX.playError();
              this.triggerFlash('#f87171', 0.5);
            }
            this.relayWarningTimer = 0.9;
          }
        }
      }
    }

    // Unlock final chamber exit only when ALL objectives are complete
    const allFound = detectedCount === this.heatSources.length && this.heatSources.length > 0;
    const sequenceReady = !level.requireGearSequence || this.gearSequenceUnlocked;
    const relaysReady = this.relaySensors.length === 0 || this.relayStep >= this.relaySensors.length;
    const objectivesComplete = allFound && sequenceReady && relaysReady;

    if (level.exitPos) {
      const gw = level.exitPos.w || 46;
      const gh = level.exitPos.h || 72;
      this.exitGate = {
        x: Math.round(level.exitPos.x * this.width - gw * 0.5),
        y: Math.round(floorY - gh),
        w: gw,
        h: gh,
        unlocked: objectivesComplete,
      };
    } else {
      this.exitGate = null;
    }

    const playerAtExit = !this.exitGate || (
      this.exitGate.unlocked &&
      p.x + p.w > this.exitGate.x &&
      p.x < this.exitGate.x + this.exitGate.w &&
      p.y + p.h > this.exitGate.y
    );

    if (objectivesComplete && playerAtExit && !this.levelCompleteShown) {
      this.levelCompleteShown = true;
      this.levelFailed = false;
      this.runHeatDetected += detectedCount;
      soundFX.playComplete();
      this.triggerFlash('#4ade80', 0.7);
      if (this.completeSummary) {
        if (this.currentLevelIndex === LEVELS.length - 1) {
          this.completeSummary.innerHTML = [
            `<div class="summary-item"><span>TOTAL TIME</span><strong>${this.formatTime(this.runTotalTime)}</strong></div>`,
            `<div class="summary-item"><span>LEVELS</span><strong>${LEVELS.length}/${LEVELS.length}</strong></div>`,
            `<div class="summary-item"><span>HEAT FOUND</span><strong>${this.runHeatDetected}</strong></div>`,
            `<div class="summary-item"><span>WIND PEAK</span><strong>${Math.round(this.windPeak * 100)}%</strong></div>`,
          ].join('');
        } else {
          this.completeSummary.innerHTML = [
            `<div class="summary-item"><span>TIME LEFT</span><strong>${this.formatTime(this.levelTimeLeft)}</strong></div>`,
            `<div class="summary-item"><span>TARGETS</span><strong>${detectedCount}/${this.heatSources.length}</strong></div>`,
            `<div class="summary-item"><span>GEARS</span><strong>${activatedGears}/${this.gearTrains.length}</strong></div>`,
            `<div class="summary-item"><span>WIND PEAK</span><strong>${Math.round(this.windPeak * 100)}%</strong></div>`,
          ].join('');
        }
      }
      if (this.currentLevelIndex === 0) {
        this.level2Unlocked = true;
        if (this.completeTag) this.completeTag.textContent = 'CHAMBER 01 CLEARED';
        if (this.completeTitle) this.completeTitle.innerHTML = 'THE TWIN GEAR<br /><span>CHAMBERS</span>';
        if (this.completeSubtitle) this.completeSubtitle.textContent = 'LEVEL 2 UNLOCKED';
        if (this.nextLevelBtn) this.nextLevelBtn.innerHTML = '<span class="btn-led"></span>ENTER LEVEL 2';
      } else if (this.currentLevelIndex === 1) {
        if (this.completeTag) this.completeTag.textContent = 'CHAMBER 02 CLEARED';
        if (this.completeTitle) this.completeTitle.innerHTML = 'ULTIMATE<br /><span>WIND CORE</span>';
        if (this.completeSubtitle) this.completeSubtitle.textContent = 'LEVEL 3 UNLOCKED';
        if (this.nextLevelBtn) this.nextLevelBtn.innerHTML = '<span class="btn-led"></span>CONTINUE TO LEVEL 3';
      } else {
        if (this.completeTag) this.completeTag.textContent = 'CHAMBER 03 CLEARED';
        if (this.completeTitle) this.completeTitle.innerHTML = 'FACILITY<br /><span>CALIBRATED</span>';
        if (this.completeSubtitle) this.completeSubtitle.textContent = 'ALL CHAMBERS COMPLETE';
        if (this.nextLevelBtn) this.nextLevelBtn.innerHTML = '<span class="btn-led"></span>REPLAY LEVEL 1';
      }
      if (this.completeOverlay) {
        this.completeOverlay.classList.remove('hidden');
        this.completeOverlay.classList.add('visible');
      }
    }

    if (this.hudStatus) {
      if (objectivesComplete) {
        this.hudStatus.textContent = 'EXIT OPEN';
      } else if (this.relayWarningTimer > 0) {
        this.hudStatus.textContent = `ALIGN S${this.relayStep + 1} FIRST`;
      } else if (this.gearSequenceWarningTimer > 0) {
        this.hudStatus.textContent = 'ACTIVATE SEQ 1 FIRST';
      } else if (allFound && !relaysReady) {
        this.hudStatus.textContent = `ALIGN SENSOR S${this.relayStep + 1}`;
      } else if (allFound && !sequenceReady) {
        this.hudStatus.textContent = `SPIN GEAR SEQ ${this.gearSequenceStep + 1}`;
      } else if (driveEnergized) {
        this.hudStatus.textContent = 'DRIVE ENGAGED';
      } else if (maxWindPower > 0.25) {
        this.hudStatus.textContent = 'TURBINE ONLINE';
      } else if (this.sensor.aligned && this.sensor.active) {
        this.hudStatus.textContent = 'SENSOR LOCKED';
      } else if (this.sensor.aligned) {
        this.hudStatus.textContent = 'ALIGNED - CLICK';
      } else if (this.sensor.active) {
        this.hudStatus.textContent = 'SCANNING HEAT...';
      } else {
        this.hudStatus.textContent = level.name;
      }
    }

    // Update subtle thermal readout based on movement speed
    const speed = Math.hypot(p.vx, p.vy * 0.4);
    const beamHeat = this.sensor.active ? (this.sensor.aligned ? 18 : 9) : 0;
    const temp = (38.2 + (speed / PLAYER_CONFIG.moveSpeed) * 14.5 + beamHeat + Math.sin(this.elapsed * 2) * 0.3).toFixed(1);
    this.hudThermal.textContent = `${temp}°C`;
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0);
    this.lastTime = timestamp;

    this.update(dt);
    const totalObj = this.heatSources.length
      + (this.getCurrentLevel().requireGearSequence ? 2 : 0)
      + this.relaySensors.length;
    const doneObj = this.heatSources.filter((h) => h.detected).length
      + (this.getCurrentLevel().requireGearSequence ? this.gearSequenceStep : 0)
      + this.relayStep;
    const coreCharge = totalObj > 0 ? Math.min(1, doneObj / totalObj) : 0;

    this.renderer.render(
      this.width,
      this.height,
      this.elapsed,
      this.state,
      this.player,
      this.particles,
      this.platforms,
      this.sensor,
      this.heatSources,
      this.gearTrain,
      this.windStreaks,
      {
        twinLanes: this.getCurrentLevel().twinLanes,
        windCoreTheme: this.getCurrentLevel().windCoreTheme,
        centralCore: this.getCurrentLevel().centralCore,
        corePowered: this.gearSequenceUnlocked,
        coreCharge,
        relaySensors: this.relaySensors,
        feedbackFlash: this.feedbackFlash,
        exitGate: this.exitGate,
      }
    );

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
