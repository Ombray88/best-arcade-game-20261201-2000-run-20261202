export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  clear() {
    this.ctx.fillStyle = '#060919';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawWater(dt) {
    this.time += dt;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Deep night gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#040612');
    grad.addColorStop(0.5, '#09102b');
    grad.addColorStop(1, '#050814');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Quiet starfield / background fireflies
    ctx.fillStyle = 'rgba(253, 224, 71, 0.6)';
    for (let i = 0; i < 25; i++) {
      const sx = (Math.sin(i * 123.45) * 10000) % w;
      const sy = (Math.cos(i * 678.90) * 10000) % (h * 0.7);
      const twinkle = 0.3 + Math.sin(this.time * 2 + i) * 0.3;
      ctx.globalAlpha = twinkle;
      ctx.beginPath();
      ctx.arc(Math.abs(sx), Math.abs(sy), 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Subtle river ripples / current lines
    ctx.strokeStyle = 'rgba(30, 58, 138, 0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const yPos = (i * 110 + Math.sin(this.time * 0.5 + i) * 15) % h;
      for (let x = 0; x < w; x += 40) {
        const yOff = Math.sin(x * 0.01 + this.time + i) * 8;
        if (x === 0) ctx.moveTo(x, yPos + yOff);
        else ctx.lineTo(x, yPos + yOff);
      }
      ctx.stroke();
    }
  }

  drawFerry(ferry) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(ferry.x, ferry.y);

    // Lantern Glow (radial gradient)
    const glowRadius = ferry.getGlowRadius();
    const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, glowRadius);
    const lightRatio = ferry.light / 100;
    grad.addColorStop(0, `rgba(251, 191, 36, ${0.45 * lightRatio})`);
    grad.addColorStop(0.4, `rgba(245, 158, 11, ${0.2 * lightRatio})`);
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Ferry Hull (wooden boat shape)
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ferry cabin / firefly jar
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-6, -6, 12, 10);

    // Firefly lantern on top
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  drawEmbers(embers) {
    const ctx = this.ctx;
    for (const ember of embers) {
      ctx.save();
      ctx.translate(ember.x, ember.y);
      const scale = 1 + Math.sin(ember.pulse) * 0.2;

      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, ember.radius * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Inner core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, (ember.radius * 0.4) * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawRain(drops) {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    for (const drop of drops) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.vx * 0.05, drop.y + drop.length * 1.5);
      ctx.stroke();
    }
  }

  drawHUD(score, lives, wave, light, muted) {
    const ctx = this.ctx;
    const w = this.canvas.width;

    // Top-left: Lives (little lanterns)
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('LIVES:', 24, 34);

    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(85 + i * 26, 28);
      if (i < lives) {
        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 8;
      } else {
        ctx.fillStyle = '#334155';
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Top-center: Score
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`SCORE: ${score}`, w / 2, 35);

    // Top-right: Wave number & Mute status
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`WAVE ${wave}`, w - 24, 32);

    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = muted ? '#ef4444' : '#64748b';
    ctx.fillText(muted ? 'MUTE [M]' : 'SOUND [M]', w - 24, 55);

    // Bottom: Light Bar
    const barWidth = 260;
    const barHeight = 12;
    const barX = (w - barWidth) / 2;
    const barY = this.canvas.height - 25;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const fillW = (light / 100) * barWidth;
    const grad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
    grad.addColorStop(0, '#f97316');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, '#facc15');
    ctx.fillStyle = grad;
    ctx.fillRect(barX, barY, fillW, barHeight);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LANTERN LIGHT', w / 2, barY - 5);
  }

  drawTitleScreen(bestScore) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = 'rgba(5, 8, 20, 0.88)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';

    // Title
    ctx.fillStyle = '#f59e0b';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 25;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('EMBER FERRY', w / 2, h / 2 - 90);
    ctx.shadowBlur = 0;

    // Subtitle / Rule
    ctx.fillStyle = '#38bdf8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('A mystical night river voyage', w / 2, h / 2 - 45);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Rule: Keep the light alive. Collect embers, dodge rain!', w / 2, h / 2);

    if (bestScore > 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(`Best Score: ${bestScore}`, w / 2, h / 2 + 45);
    }

    // Prompt
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    const pulseAlpha = 0.5 + Math.sin(Date.now() * 0.008) * 0.5;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + pulseAlpha * 0.6})`;
    ctx.fillText('Click or press any key to start', w / 2, h / 2 + 105);

    // Controls hint
    ctx.fillStyle = '#64748b';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Controls: Mouse to steer, or Arrow Keys / WASD • [P] Pause • [M] Mute', w / 2, h - 35);
  }

  drawPauseScreen() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = 'rgba(5, 8, 20, 0.75)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('PAUSED', w / 2, h / 2 - 20);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press [P] to Resume', w / 2, h / 2 + 25);
  }

  drawGameOverScreen(score, bestScore) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = 'rgba(5, 8, 20, 0.9)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';

    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 50px system-ui, sans-serif';
    ctx.fillText('GAME OVER', w / 2, h / 2 - 80);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Final Score: ${score}`, w / 2, h / 2 - 20);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best Score: ${bestScore}`, w / 2, h / 2 + 20);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px system-ui, sans-serif';
    const pulseAlpha = 0.5 + Math.sin(Date.now() * 0.008) * 0.5;
    ctx.fillStyle = `rgba(56, 189, 248, ${0.4 + pulseAlpha * 0.6})`;
    ctx.fillText('Press R to restart', w / 2, h / 2 + 85);
  }
}
