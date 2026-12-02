import { CONFIG } from './config.js';

export class EmberManager {
  constructor() {
    this.embers = [];
    this.spawnTimer = 0;
    this.spawnInterval = 1.1; // seconds (faster spawns)
  }

  reset() {
    this.embers = [];
    this.spawnTimer = 0;
  }

  update(dt, wave, width, height) {
    this.spawnTimer += dt;
    const interval = Math.max(0.4, this.spawnInterval - (wave - 1) * 0.12);

    if (this.spawnTimer >= interval && this.embers.length < 10) {
      this.spawnTimer = 0;
      this.spawn(width, height);
    }

    const driftSpeed = 1.2 + (wave - 1) * 0.3;
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const ember = this.embers[i];
      ember.x += ember.vx * driftSpeed * dt * 60;
      ember.y += ember.vy * driftSpeed * dt * 60;
      ember.pulse += dt * 4;

      // Wrap around or fade out
      if (ember.x < -20 || ember.x > width + 20 || ember.y < -20 || ember.y > height + 20) {
        this.embers.splice(i, 1);
      }
    }
  }

  spawn(width, height) {
    // Spawn along edges or floating on river
    const side = Math.floor(Math.random() * 4);
    let x, y, vx, vy;
    const speed = 0.8 + Math.random() * 1.2;
    const angle = Math.random() * Math.PI * 2;

    if (side === 0) { // top
      x = Math.random() * width;
      y = -10;
      vx = Math.cos(angle) * speed;
      vy = Math.abs(Math.sin(angle)) * speed + 0.5;
    } else if (side === 1) { // bottom
      x = Math.random() * width;
      y = height + 10;
      vx = Math.cos(angle) * speed;
      vy = -(Math.abs(Math.sin(angle)) * speed + 0.5);
    } else if (side === 2) { // left
      x = -10;
      y = Math.random() * height;
      vx = Math.abs(Math.cos(angle)) * speed + 0.5;
      vy = Math.sin(angle) * speed;
    } else { // right
      x = width + 10;
      y = Math.random() * height;
      vx = -(Math.abs(Math.cos(angle)) * speed + 0.5);
      vy = Math.sin(angle) * speed;
    }

    this.embers.push({
      x,
      y,
      vx,
      vy,
      radius: 12,
      pulse: Math.random() * Math.PI,
    });
  }

  checkCollection(ferry) {
    let collectedCount = 0;
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const ember = this.embers[i];
      const dx = ember.x - ferry.x;
      const dy = ember.y - ferry.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Collection radius: ferry radius + ember radius + some grace
      if (dist < ferry.radius + ember.radius + 8) {
        this.embers.splice(i, 1);
        collectedCount++;
      }
    }
    return collectedCount;
  }
}
