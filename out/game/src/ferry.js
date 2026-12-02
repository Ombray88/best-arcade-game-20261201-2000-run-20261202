import { CONFIG } from './config.js';

export class Ferry {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 16; // collision radius
    this.light = CONFIG.maxLight;
    this.vx = 0;
    this.vy = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.light = CONFIG.maxLight;
    this.vx = 0;
    this.vy = 0;
  }

  update(dt, input, width, height) {
    // Light drain
    this.light -= CONFIG.lightDrainRate * dt;
    if (this.light < 0) this.light = 0;
    if (this.light > CONFIG.maxLight) this.light = CONFIG.maxLight;

    // Movement calculation
    let targetVx = 0;
    let targetVy = 0;

    let keyMoving = false;
    if (input.keys['ArrowLeft'] || input.keys['KeyA']) {
      targetVx -= CONFIG.ferrySpeed;
      keyMoving = true;
    }
    if (input.keys['ArrowRight'] || input.keys['KeyD']) {
      targetVx += CONFIG.ferrySpeed;
      keyMoving = true;
    }
    if (input.keys['ArrowUp'] || input.keys['KeyW']) {
      targetVy -= CONFIG.ferrySpeed;
      keyMoving = true;
    }
    if (input.keys['ArrowDown'] || input.keys['KeyS']) {
      targetVy += CONFIG.ferrySpeed;
      keyMoving = true;
    }

    if (keyMoving) {
      input.mouse.active = false; // keyboard overrides mouse
      this.vx += (targetVx - this.vx) * 0.3;
      this.vy += (targetVy - this.vy) * 0.3;
      this.x += this.vx;
      this.y += this.vy;
    } else if (input.mouse.active) {
      // Lerp towards mouse
      const dx = input.mouse.x - this.x;
      const dy = input.mouse.y - this.y;
      this.x += dx * 0.15;
      this.y += dy * 0.15;
    }

    // Keep within bounds
    const pad = 30;
    if (this.x < pad) this.x = pad;
    if (this.x > width - pad) this.x = width - pad;
    if (this.y < pad) this.y = pad;
    if (this.y > height - pad) this.y = height - pad;
  }

  getGlowRadius() {
    const minGlow = 35;
    const maxGlow = 190;
    return minGlow + (this.light / CONFIG.maxLight) * (maxGlow - minGlow);
  }

  restoreLight(amount) {
    this.light += amount;
    if (this.light > CONFIG.maxLight) this.light = CONFIG.maxLight;
  }
}
