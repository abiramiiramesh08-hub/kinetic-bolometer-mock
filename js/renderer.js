import { PALETTE, PLAYER_CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(width, height, time, state, player, particles) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);

    this.drawBackground(width, height, time);
    this.drawPipesAndGirders(width, height, time);
    this.drawFloor(width, height);
    this.drawParticles(particles);

    if (state === 'PLAYING') {
      this.drawPlayer(player, time);
    }

    this.drawLightingVignette(width, height, time);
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
    const { x, y } = player;
    const r = PLAYER_CONFIG.radius;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y + r + 8, r * 1.1, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer ambient glow
    const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Armored bolometer chassis
    ctx.fillStyle = '#26303d';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating sensor ring
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 1.8);
    ctx.strokeStyle = PALETTE.amberBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, Math.PI - 0.7, Math.PI + 0.7);
    ctx.stroke();
    ctx.restore();

    // Glowing core
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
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
