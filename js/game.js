import { GAME_STATES, PARTICLE_CONFIG, PLAYER_CONFIG } from './config.js';
import { Renderer } from './renderer.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.renderer = new Renderer(this.ctx);

    this.titleOverlay = document.getElementById('title-overlay');
    this.hudOverlay = document.getElementById('hud-overlay');
    this.hudThermal = document.getElementById('hud-thermal');
    this.startBtn = document.getElementById('start-btn');

    this.state = GAME_STATES.TITLE;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.lastTime = 0;
    this.elapsed = 0;

    this.keys = new Set();
    this.player = {
      x: this.width * 0.5,
      y: this.height * 0.82 - PLAYER_CONFIG.radius - 12,
      vx: 0,
      vy: 0,
    };

    this.particles = [];
    this.initEvents();
    this.handleResize();
    this.initParticles();
    this.loop(0);
  }

  initEvents() {
    window.addEventListener('resize', () => this.handleResize());

    this.startBtn.addEventListener('click', () => this.startGame());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state === GAME_STATES.PLAYING) {
        this.showTitle();
        return;
      }
      if (e.key === 'Enter' && this.state === GAME_STATES.TITLE) {
        this.startGame();
        return;
      }
      this.keys.add(e.key.toLowerCase());
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep player inside bounds on resize
    const floorLimit = this.height * 0.82 - PLAYER_CONFIG.radius - 8;
    this.player.x = Math.max(PLAYER_CONFIG.radius, Math.min(this.width - PLAYER_CONFIG.radius, this.player.x));
    this.player.y = Math.max(PLAYER_CONFIG.radius + 60, Math.min(floorLimit, this.player.y));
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

    // Reset player near center of the chamber
    this.player.x = this.width * 0.5;
    this.player.y = this.height * 0.62;
    this.player.vx = 0;
    this.player.vy = 0;
  }

  showTitle() {
    this.state = GAME_STATES.TITLE;
    this.titleOverlay.classList.remove('hidden');
    this.titleOverlay.classList.add('visible');
    this.hudOverlay.classList.add('hidden');
    this.hudOverlay.setAttribute('aria-hidden', 'true');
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

    if (this.state !== GAME_STATES.PLAYING) return;

    // Player movement
    let inputX = 0;
    let inputY = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) inputX -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) inputX += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) inputY -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) inputY += 1;

    if (inputX !== 0 || inputY !== 0) {
      const mag = Math.hypot(inputX, inputY);
      inputX /= mag;
      inputY /= mag;
      this.player.vx += (inputX * PLAYER_CONFIG.speed - this.player.vx) * Math.min(1, PLAYER_CONFIG.accel * dt);
      this.player.vy += (inputY * PLAYER_CONFIG.speed - this.player.vy) * Math.min(1, PLAYER_CONFIG.accel * dt);
    } else {
      this.player.vx -= this.player.vx * Math.min(1, PLAYER_CONFIG.friction * dt);
      this.player.vy -= this.player.vy * Math.min(1, PLAYER_CONFIG.friction * dt);
    }

    this.player.x += this.player.vx * dt;
    this.player.y += this.player.vy * dt;

    // Clamp to chamber bounds
    const r = PLAYER_CONFIG.radius;
    const minX = r + 16;
    const maxX = this.width - r - 16;
    const minY = r + 70;
    const maxY = floorY - r - 8;

    this.player.x = Math.max(minX, Math.min(maxX, this.player.x));
    this.player.y = Math.max(minY, Math.min(maxY, this.player.y));

    // Update subtle thermal readout based on movement speed
    const speed = Math.hypot(this.player.vx, this.player.vy);
    const temp = (38.2 + (speed / PLAYER_CONFIG.speed) * 14.5 + Math.sin(this.elapsed * 2) * 0.3).toFixed(1);
    this.hudThermal.textContent = `${temp}°C`;
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0);
    this.lastTime = timestamp;

    this.update(dt);
    this.renderer.render(
      this.width,
      this.height,
      this.elapsed,
      this.state,
      this.player,
      this.particles
    );

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
