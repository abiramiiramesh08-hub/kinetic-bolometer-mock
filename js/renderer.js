import { PALETTE, PLAYER_CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(width, height, time, state, player, particles, platforms = [], sensor = null, heatSources = [], gearTrain = [], windStreaks = [], options = {}) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);

    this.drawBackground(width, height, time);
    if (options.windCoreTheme) {
      const tint = ctx.createLinearGradient(0, 0, 0, height);
      tint.addColorStop(0, 'rgba(6, 78, 59, 0.38)');
      tint.addColorStop(0.55, 'rgba(13, 148, 136, 0.16)');
      tint.addColorStop(1, 'rgba(2, 44, 34, 0.45)');
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, width, height);
    }
    this.drawDecorativeGears(width, height, time);
    this.drawGlowingMachinery(width, height, time);
    if (options.centralCore) {
      this.drawCentralEnergyCore(width, height, time, Boolean(options.corePowered), options.coreCharge ?? 0);
    }
    if (options.relaySensors && options.relaySensors.length > 0) {
      this.drawRelaySensors(options.relaySensors, width, height, time);
    }
    if (options.twinLanes) {
      this.drawTwinChamberDivider(width, height, time);
    }
    this.drawPipesAndGirders(width, height, time);
    this.drawInteractiveGearTrain(gearTrain, time);
    this.drawWindEffects(windStreaks);
    this.drawPlatforms(platforms);
    if (options.exitGate) {
      this.drawExitGate(options.exitGate, time);
    }
    this.drawFloor(width, height);
    this.drawParticles(particles);

    if (state === 'PLAYING') {
      this.drawHeatSources(heatSources, time);
      if (sensor) {
        this.drawCalibrationNode(sensor, time);
        this.drawSensorBeam(player, sensor, time);
      }
      this.drawPlayer(player, time);
      if (sensor) {
        this.drawSensorMechanism(player, sensor);
      }
    }

    if (options.feedbackFlash && options.feedbackFlash.alpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = options.feedbackFlash.color;
      ctx.globalAlpha = options.feedbackFlash.alpha;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, width, height);
      ctx.restore();
    }

    this.drawLightingVignette(width, height, time);
  }

  drawCentralEnergyCore(width, height, time, corePowered = false, coreCharge = 0) {
    const ctx = this.ctx;
    const cx = width * 0.5;
    const cy = height * 0.54;
    const charge = Math.max(0, Math.min(1, coreCharge || (corePowered ? 1 : 0)));
    const pulse = (0.65 + charge * 0.45) + Math.sin(time * (2.6 + charge * 4.2)) * 0.18;

    ctx.save();
    // Vertical power conduits linking floor to ceiling
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.fillRect(cx - 12, 0, 24, height * 0.82);

    // Outer emerald/cyan energy halo
    const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 135 * pulse);
    halo.addColorStop(0, 'rgba(167, 243, 208, 0.75)');
    halo.addColorStop(0.32, 'rgba(16, 185, 129, 0.42)');
    halo.addColorStop(0.7, 'rgba(20, 184, 166, 0.12)');
    halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 135 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating containment rings
    ctx.translate(cx, cy);
    ctx.rotate(time * 1.1);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-time * 2.2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 18, Math.PI * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Bright plasma core sphere
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.arc(0, 0, 20 * (0.92 + Math.sin(time * 6) * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRelaySensors(relaySensors, width, height, time) {
    const ctx = this.ctx;
    const coreX = width * 0.5;
    const coreY = height * 0.54;

    for (const rs of relaySensors) {
      const pulse = 0.7 + Math.sin(time * (rs.active ? 8 : 3.5) + rs.order) * 0.3;

      // Animated energy beam linking activated relay sensor to the Central Energy Core
      if (rs.active) {
        ctx.save();
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.42 * pulse})`;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rs.x, rs.y);
        ctx.lineTo(coreX, coreY);
        ctx.stroke();

        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -time * 120;
        ctx.beginPath();
        ctx.moveTo(rs.x, rs.y);
        ctx.lineTo(coreX, coreY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Outer alignment ring
      const ringColor = rs.active
        ? '#4ade80'
        : (rs.warning ? '#f87171' : 'rgba(251, 191, 36, 0.85)');
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = rs.active ? 3 : 2;
      ctx.beginPath();
      ctx.arc(rs.x, rs.y, 18 + (rs.active ? 4 * pulse : 2 * pulse), 0, Math.PI * 2);
      ctx.stroke();

      // Sensor housing
      ctx.fillStyle = PALETTE.steelDark;
      ctx.beginPath();
      ctx.arc(rs.x, rs.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.steelLight;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Core lens
      ctx.fillStyle = rs.active ? '#4ade80' : (rs.warning ? '#f87171' : PALETTE.cyan);
      ctx.beginPath();
      ctx.arc(rs.x, rs.y, 6, 0, Math.PI * 2);
      ctx.fill();

      // Badge label
      ctx.save();
      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      const label = rs.active ? `${rs.id} OK` : `${rs.id}`;
      ctx.fillStyle = rs.active ? '#86efac' : (rs.warning ? '#fca5a5' : PALETTE.amberBright);
      ctx.fillText(label, rs.x, rs.y - 24);
      ctx.restore();
    }
  }

  drawExitGate(gate, time) {
    const ctx = this.ctx;
    const { x, y, w, h, unlocked } = gate;
    const pulse = 0.65 + Math.sin(time * (unlocked ? 6 : 2.5)) * 0.35;

    // Steel blast frame
    ctx.fillStyle = PALETTE.steelDark;
    ctx.fillRect(x - 6, y - 6, w + 12, h + 6);
    ctx.strokeStyle = unlocked ? '#4ade80' : '#f87171';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 6, y - 6, w + 12, h + 6);

    // Interior door or open energy portal
    if (unlocked) {
      const portal = ctx.createLinearGradient(x, y, x, y + h);
      portal.addColorStop(0, `rgba(74, 222, 128, ${0.45 * pulse})`);
      portal.addColorStop(1, `rgba(56, 189, 248, ${0.75 * pulse})`);
      ctx.fillStyle = portal;
      ctx.fillRect(x, y, w, h);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.5, y + h);
      ctx.stroke();
    }

    // Status badge above exit
    ctx.save();
    ctx.font = '700 10px Consolas, monospace';
    ctx.textAlign = 'center';
    const label = unlocked ? 'EXIT OPEN' : 'LOCKED';
    ctx.fillStyle = unlocked ? '#86efac' : '#fca5a5';
    ctx.fillText(label, x + w * 0.5, y - 12);
    ctx.restore();
  }

  drawTwinChamberDivider(width, height, time) {
    const ctx = this.ctx;
    const midX = width * 0.5;
    const floorY = height * 0.82;
    const pulse = 0.6 + Math.sin(time * 3) * 0.4;

    // Upper steel bulkhead between the two connected lanes (open archway below for player travel)
    ctx.fillStyle = PALETTE.wallMid;
    ctx.fillRect(midX - 18, 0, 36, height * 0.36);
    ctx.strokeStyle = PALETTE.steelLight;
    ctx.lineWidth = 2;
    ctx.strokeRect(midX - 18, 0, 36, height * 0.36);

    // Subtle vertical energy seam framing the archway
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.22 * pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.moveTo(midX, height * 0.36);
    ctx.lineTo(midX, floorY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lane labels painted softly on background walls
    ctx.save();
    ctx.font = '700 12px Consolas, monospace';
    ctx.fillStyle = 'rgba(147, 197, 253, 0.38)';
    ctx.textAlign = 'center';
    ctx.fillText('LANE A // WEST', width * 0.25, height * 0.14);
    ctx.fillText('LANE B // EAST', width * 0.75, height * 0.14);
    ctx.restore();
  }

  drawInteractiveGearTrain(gearTrain, time) {
    const ctx = this.ctx;
    for (const g of gearTrain) {
      const energy = Math.min(1, Math.abs(g.omega) / 3.5);
      const isDrive = g.role === 'drive';

      // Subtle glow ring behind energized gears (or pulse on drive gear as a beginner hint)
      if (isDrive || energy > 0.08) {
        const pulse = 0.65 + Math.sin(time * (isDrive ? 4 : 7)) * 0.35;
        ctx.strokeStyle = energy > 0.15
          ? `rgba(56, 189, 248, ${0.45 + 0.4 * energy})`
          : `rgba(251, 191, 36, ${0.4 * pulse})`;
        ctx.lineWidth = isDrive ? 2.5 : 2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      const color = energy > 0.2 ? '#29486f' : '#243447';
      this.drawGear(g.x, g.y, g.r, g.teeth, g.angle, color);

      // Inner colored hub cap showing role
      ctx.fillStyle = g.seqDone
        ? '#4ade80'
        : g.role === 'drive'
          ? (energy > 0.15 ? PALETTE.cyan : PALETTE.amberBright)
          : (g.role === 'turbine' && energy > 0.2 ? '#93c5fd' : PALETTE.cobaltBright);
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Sequence number badge on main drive gears (1, 2)
      if (g.seqOrder) {
        ctx.save();
        ctx.font = '700 11px Consolas, monospace';
        ctx.textAlign = 'center';
        const label = g.seqDone ? `${g.seqOrder} OK` : `SEQ ${g.seqOrder}`;
        const w = ctx.measureText(label).width + 10;
        ctx.fillStyle = g.seqDone ? 'rgba(20, 83, 45, 0.9)' : 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = g.seqDone ? '#4ade80' : (g.seqWarning ? '#f87171' : PALETTE.amberBright);
        ctx.lineWidth = 1.2;
        ctx.fillRect(g.x - w * 0.5, g.y - g.r - 24, w, 16);
        ctx.strokeRect(g.x - w * 0.5, g.y - g.r - 24, w, 16);
        ctx.fillStyle = g.seqDone ? '#86efac' : (g.seqWarning ? '#fca5a5' : PALETTE.amberBright);
        ctx.fillText(label, g.x, g.y - g.r - 12);
        ctx.restore();
      }
    }
  }

  drawWindEffects(windStreaks) {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineCap = 'round';
    for (const w of windStreaks) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${w.alpha})`;
      ctx.lineWidth = w.width;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.len, w.y + Math.sin(w.phase) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawHeatSources(heatSources, time) {
    const ctx = this.ctx;
    for (const hs of heatSources) {
      if (hs.reveal <= 0.02 && !hs.detected) continue;

      const intensity = hs.detected ? 1 : hs.reveal;
      const pulse = 0.8 + Math.sin(time * (hs.detected ? 5 : 10) + hs.x) * 0.2;
      const glowRadius = hs.radius * (1.8 + intensity * 1.1) * pulse;

      // Thermal radial bloom
      const grad = ctx.createRadialGradient(hs.x, hs.y, 4, hs.x, hs.y, glowRadius);
      grad.addColorStop(0, `rgba(255, 245, 200, ${0.95 * intensity})`);
      grad.addColorStop(0.3, `rgba(251, 146, 60, ${0.8 * intensity})`);
      grad.addColorStop(0.65, `rgba(239, 68, 68, ${0.38 * intensity})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Core ring when revealed
      ctx.strokeStyle = hs.detected
        ? `rgba(251, 191, 36, ${0.85 * pulse})`
        : `rgba(251, 146, 60, ${0.65 * intensity})`;
      ctx.lineWidth = hs.detected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, hs.radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      // Hot inner core dot
      ctx.fillStyle = `rgba(255, 251, 235, ${intensity})`;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, 5 + intensity * 3, 0, Math.PI * 2);
      ctx.fill();

      // Individual scan progress arc while revealing
      if (!hs.detected && hs.reveal > 0.05) {
        ctx.strokeStyle = PALETTE.amberBright;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          hs.x,
          hs.y,
          hs.radius + 8,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * hs.reveal
        );
        ctx.stroke();
      }

      // Individual target indicator badge above the source
      if (hs.id || hs.detected || hs.reveal > 0.15) {
        ctx.save();
        ctx.font = '700 10px Consolas, monospace';
        ctx.textAlign = 'center';
        const tag = hs.detected
          ? `${hs.id || 'HEAT'} LOCKED`
          : `${hs.id || 'HEAT'} ${Math.round(hs.reveal * 100)}%`;
        const tagW = ctx.measureText(tag).width + 10;
        ctx.fillStyle = hs.detected ? 'rgba(20, 83, 45, 0.85)' : 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = hs.detected ? '#4ade80' : PALETTE.amberBright;
        ctx.lineWidth = 1;
        ctx.fillRect(hs.x - tagW * 0.5, hs.y - hs.radius - 26, tagW, 16);
        ctx.strokeRect(hs.x - tagW * 0.5, hs.y - hs.radius - 26, tagW, 16);
        ctx.fillStyle = hs.detected ? '#86efac' : PALETTE.amberBright;
        ctx.fillText(tag, hs.x, hs.y - hs.radius - 15);
        ctx.restore();
      }
    }
  }

  drawCalibrationNode(sensor, time) {
    const ctx = this.ctx;
    const { nodeX, nodeY, nodeRadius, aligned, active } = sensor;
    const pulse = 0.75 + Math.sin(time * (aligned ? 8 : 3)) * 0.25;

    // Outer lock-on feedback ring
    const ringColor = aligned
      ? (active ? 'rgba(56, 189, 248, 0.95)' : 'rgba(251, 191, 36, 0.85)')
      : 'rgba(96, 165, 250, 0.35)';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = aligned ? 3 : 2;
    ctx.beginPath();
    ctx.arc(nodeX, nodeY, nodeRadius + (aligned ? 8 * pulse : 4), 0, Math.PI * 2);
    ctx.stroke();

    // Node housing
    ctx.fillStyle = PALETTE.steelDark;
    ctx.beginPath();
    ctx.arc(nodeX, nodeY, nodeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.steelLight;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner glowing core
    ctx.fillStyle = aligned
      ? (active ? '#e0f2fe' : PALETTE.amberBright)
      : PALETTE.cobaltBright;
    ctx.beginPath();
    ctx.arc(nodeX, nodeY, nodeRadius * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSensorBeam(player, sensor, time) {
    const ctx = this.ctx;
    const ox = player.x + player.w * 0.5;
    const oy = player.y + player.h * 0.45;
    const { angle, beamEndX, beamEndY, active, aligned } = sensor;

    ctx.save();
    // Outer soft beam glow
    ctx.strokeStyle = active
      ? (aligned ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.4)')
      : (aligned ? 'rgba(251, 191, 36, 0.25)' : 'rgba(96, 165, 250, 0.16)');
    ctx.lineWidth = active ? 10 + Math.sin(time * 24) * 2 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(beamEndX, beamEndY);
    ctx.stroke();

    // Crisp inner laser line
    ctx.strokeStyle = active
      ? (aligned ? '#e0f2fe' : PALETTE.amberBright)
      : (aligned ? PALETTE.amberBright : 'rgba(147, 197, 253, 0.65)');
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(beamEndX, beamEndY);
    ctx.stroke();

    // Impact spark dot at beam endpoint
    if (active || aligned) {
      ctx.fillStyle = aligned ? '#e0f2fe' : PALETTE.amberBright;
      ctx.beginPath();
      ctx.arc(beamEndX, beamEndY, active ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Keep unused variable referenced cleanly
    void angle;
  }

  drawSensorMechanism(player, sensor) {
    const ctx = this.ctx;
    const ox = player.x + player.w * 0.5;
    const oy = player.y + player.h * 0.45;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(sensor.angle);

    // Rotating mount hub
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sensor emitter barrel
    ctx.fillStyle = '#334155';
    ctx.fillRect(2, -4, 18, 8);
    ctx.strokeRect(2, -4, 18, 8);

    // Emitter lens
    ctx.fillStyle = sensor.active
      ? (sensor.aligned ? '#e0f2fe' : PALETTE.amberBright)
      : PALETTE.cyan;
    ctx.fillRect(18, -3, 4, 6);

    ctx.restore();
  }

  drawDecorativeGears(width, height, time) {
    const floorY = height * 0.82;
    const gears = [
      { x: width * 0.18, y: floorY * 0.42, r: 62, teeth: 12, speed: 0.35, color: '#1b2940' },
      { x: width * 0.18 + 94, y: floorY * 0.42 + 28, r: 38, teeth: 8, speed: -0.52, color: '#162336' },
      { x: width * 0.82, y: floorY * 0.38, r: 74, teeth: 14, speed: -0.28, color: '#19273d' },
      { x: width * 0.82 - 102, y: floorY * 0.38 + 38, r: 42, teeth: 9, speed: 0.46, color: '#152033' },
    ];

    for (const g of gears) {
      this.drawGear(g.x, g.y, g.r, g.teeth, time * g.speed, g.color);
    }
  }

  drawGear(x, y, radius, teeth, angle, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.14)';
    ctx.lineWidth = 2;

    const inner = radius * 0.82;
    const outer = radius;
    const step = (Math.PI * 2) / teeth;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.55;
      const a3 = a0 + step * 0.8;
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner hub cutout
    ctx.fillStyle = PALETTE.wallDark;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Center axle bolt
    ctx.fillStyle = PALETTE.steelMid;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawGlowingMachinery(width, height, time) {
    const ctx = this.ctx;
    const floorY = height * 0.82;
    const pulse = 0.72 + Math.sin(time * 2.2) * 0.28;

    // Two cobalt reactor columns in the chamber background
    const cols = [width * 0.33, width * 0.67];
    for (const cx of cols) {
      const colW = 54;
      const colH = floorY * 0.68;
      const topY = floorY - colH;

      // Ambient cobalt glow around reactor
      const glow = ctx.createRadialGradient(cx, topY + colH * 0.5, 10, cx, topY + colH * 0.5, 140);
      glow.addColorStop(0, `rgba(59, 130, 246, ${0.22 * pulse})`);
      glow.addColorStop(0.6, `rgba(37, 99, 235, ${0.08 * pulse})`);
      glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 140, topY - 40, 280, colH + 80);

      // Outer metal housing
      ctx.fillStyle = PALETTE.steelDark;
      ctx.fillRect(cx - colW * 0.5, topY, colW, colH);
      ctx.strokeStyle = PALETTE.steelLight;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - colW * 0.5, topY, colW, colH);

      // Glowing cobalt core tube
      ctx.fillStyle = `rgba(96, 165, 250, ${0.45 + 0.35 * pulse})`;
      ctx.fillRect(cx - 10, topY + 20, 20, colH - 40);

      // Bright inner filament
      ctx.fillStyle = `rgba(224, 242, 254, ${0.55 + 0.3 * pulse})`;
      ctx.fillRect(cx - 3, topY + 24, 6, colH - 48);

      // Containment rings
      ctx.fillStyle = PALETTE.steelMid;
      for (let ry = topY + 42; ry < floorY - 24; ry += 56) {
        ctx.fillRect(cx - colW * 0.5 - 4, ry, colW + 8, 8);
      }
    }
  }

  drawPlatforms(platforms) {
    const ctx = this.ctx;
    for (const p of platforms) {
      // Support brackets underneath
      ctx.fillStyle = PALETTE.steelDark;
      ctx.fillRect(p.x + 12, p.y + p.h, 8, 12);
      ctx.fillRect(p.x + p.w - 20, p.y + p.h, 8, 12);

      // Platform steel deck with brushed metal sheen
      const deckGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      deckGrad.addColorStop(0, PALETTE.steelLight);
      deckGrad.addColorStop(0.28, p.move ? '#2e4a6b' : PALETTE.steelMid);
      deckGrad.addColorStop(1, PALETTE.steelDark);
      ctx.fillStyle = deckGrad;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Moving platform accent edge (amber/cyan shuttle indicator)
      ctx.fillStyle = p.move ? 'rgba(251, 191, 36, 0.85)' : 'rgba(59, 130, 246, 0.55)';
      ctx.fillRect(p.x + 2, p.y + p.h - 3, p.w - 4, 2);

      // Subtle thruster pips underneath moving platforms
      if (p.move) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.fillRect(p.x + 14, p.y + p.h, 6, 4);
        ctx.fillRect(p.x + p.w - 20, p.y + p.h, 6, 4);
      }

      // Top metallic lip
      ctx.fillStyle = '#93c5fd';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(p.x, p.y, p.w, 2);
      ctx.globalAlpha = 1;

      // Rivets along side
      ctx.fillStyle = '#0f1318';
      for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 24) {
        ctx.fillRect(rx, p.y + 6, 3, 3);
      }
    }
  }

  drawBackground(width, height, time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, PALETTE.bgTop);
    grad.addColorStop(0.65, PALETTE.bgBottom);
    grad.addColorStop(1, '#0b0e12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle concrete panel grid
    const panelW = 120;
    const panelH = 90;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += panelW) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += panelH) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Overhead industrial lamp glows
    const lampCount = Math.max(2, Math.floor(width / 340));
    const spacing = width / (lampCount + 1);
    for (let i = 1; i <= lampCount; i++) {
      const lx = spacing * i;
      const flicker = 0.92 + Math.sin(time * 2.3 + i * 2.1) * 0.08;

      // Light cone
      const cone = ctx.createRadialGradient(lx, 48, 8, lx, height * 0.42, height * 0.65);
      cone.addColorStop(0, `rgba(245, 158, 11, ${0.18 * flicker})`);
      cone.addColorStop(0.45, `rgba(245, 158, 11, ${0.06 * flicker})`);
      cone.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(lx - 260, 0, 520, height);

      // Lamp fixture
      ctx.fillStyle = PALETTE.steelDark;
      ctx.fillRect(lx - 26, 0, 52, 18);
      ctx.fillStyle = PALETTE.steelMid;
      ctx.fillRect(lx - 34, 18, 68, 12);

      // Bulb
      ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
      ctx.fillRect(lx - 22, 28, 44, 5);
    }
  }

  drawPipesAndGirders(width, height, time) {
    const ctx = this.ctx;
    const floorY = height * 0.82;

    // Horizontal heavy pipes in background
    const pipeYs = [height * 0.22, height * 0.56];
    for (const py of pipeYs) {
      ctx.fillStyle = PALETTE.steelDark;
      ctx.fillRect(0, py - 14, width, 28);
      ctx.fillStyle = PALETTE.steelMid;
      ctx.fillRect(0, py - 10, width, 8);
      ctx.fillStyle = '#12161c';
      ctx.fillRect(0, py + 8, width, 6);

      // Flanges & rivets
      for (let x = 90; x < width; x += 220) {
        ctx.fillStyle = PALETTE.rustDark;
        ctx.fillRect(x - 6, py - 18, 12, 36);
        ctx.fillStyle = PALETTE.steelLight;
        ctx.fillRect(x - 3, py - 14, 6, 4);
        ctx.fillRect(x - 3, py + 10, 6, 4);
      }
    }

    // Vertical structural steel pillars
    const pillarSpacing = Math.max(260, width / 4);
    for (let x = pillarSpacing * 0.5; x < width; x += pillarSpacing) {
      ctx.fillStyle = PALETTE.wallMid;
      ctx.fillRect(x - 24, 0, 48, floorY);

      // Pillar rivets/crossbars
      ctx.fillStyle = PALETTE.steelDark;
      ctx.fillRect(x - 16, 0, 8, floorY);
      ctx.fillRect(x + 8, 0, 8, floorY);

      for (let y = 70; y < floorY; y += 90) {
        ctx.fillStyle = PALETTE.steelMid;
        ctx.fillRect(x - 26, y, 52, 8);
      }

      // Warning beacon on pillar
      const pulse = 0.4 + Math.abs(Math.sin(time * 2.5 + x * 0.01)) * 0.6;
      ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
      ctx.beginPath();
      ctx.arc(x, floorY - 60, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFloor(width, height) {
    const ctx = this.ctx;
    const floorY = height * 0.82;

    // Steel grating top edge
    ctx.fillStyle = PALETTE.floorTop;
    ctx.fillRect(0, floorY, width, 16);

    // Hazard stripe strip along floor lip
    const stripeW = 24;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, floorY + 16, width, 10);
    ctx.clip();
    for (let x = -stripeW; x < width + stripeW; x += stripeW * 2) {
      ctx.fillStyle = PALETTE.hazardYellow;
      ctx.beginPath();
      ctx.moveTo(x, floorY + 26);
      ctx.lineTo(x + stripeW, floorY + 26);
      ctx.lineTo(x + stripeW + 10, floorY + 16);
      ctx.lineTo(x + 10, floorY + 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = PALETTE.hazardDark;
      ctx.beginPath();
      ctx.moveTo(x + stripeW, floorY + 26);
      ctx.lineTo(x + stripeW * 2, floorY + 26);
      ctx.lineTo(x + stripeW * 2 + 10, floorY + 16);
      ctx.lineTo(x + stripeW + 10, floorY + 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Deep sub-floor shadow
    ctx.fillStyle = PALETTE.floorFront;
    ctx.fillRect(0, floorY + 26, width, height - (floorY + 26));

    // Metallic floor plates
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    for (const p of particles) {
      ctx.fillStyle = p.type === 'steam'
        ? `rgba(200, 215, 230, ${p.alpha})`
        : `rgba(251, 191, 36, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPlayer(player, time) {
    const ctx = this.ctx;
    const { x, y, w, h, facing, onGround, vx } = player;
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;

    // Ground/air shadow directly beneath feet when grounded
    if (onGround) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, y + h + 2, w * 0.65, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle run bob when moving on ground
    const moving = Math.abs(vx) > 20 && onGround;
    const bob = moving ? Math.sin(time * 16) * 2.5 : 0;

    // Outer ambient glow
    const glow = ctx.createRadialGradient(cx, cy + bob, 6, cx, cy + bob, 44);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy + bob, 44, 0, Math.PI * 2);
    ctx.fill();

    // Boots / legs
    const legSwing = moving ? Math.sin(time * 16) * 5 : 0;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x + 4 + legSwing * 0.4, y + h - 10, 9, 10);
    ctx.fillRect(x + w - 13 - legSwing * 0.4, y + h - 10, 9, 10);

    // Industrial torso chassis
    ctx.fillStyle = '#2d3748';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.fillRect(x + 3, y + 12 + bob, w - 6, h - 20);
    ctx.strokeRect(x + 3, y + 12 + bob, w - 6, h - 20);

    // Amber hazard stripe on chest
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(x + 6, y + 22 + bob, w - 12, 4);

    // Helmet / bolometer head
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 4, y + bob, w - 8, 15);
    ctx.strokeRect(x + 4, y + bob, w - 8, 15);

    // Glowing cyan visor oriented to facing direction
    const visorX = facing >= 0 ? x + w - 14 : x + 6;
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(visorX, y + 4 + bob, 8, 6);
  }

  drawLightingVignette(width, height) {
    const ctx = this.ctx;
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      Math.min(width, height) * 0.25,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 6, 9, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }
}
