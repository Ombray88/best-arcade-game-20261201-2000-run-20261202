import { CONFIG } from './config.js';

export class RainManager {
  constructor() {
    this.drops = [];
    this.spawnTimer = 0;
    this.spawnInterval = 0.75; // slower, sparser rain at wave 1
  }

  reset() {
    this.drops = [];
    this.spawnTimer = 0;
  }

  update(dt, wave, width, height, ferry, audio) {
    this.spawnTimer += dt;
    const interval = Math.max(0.12, 0.75 - (wave - 1) * 0.1);

    if (this.spawnTimer >= interval) {
      this.spawnTimer = 0;
      this.spawn(width, height, wave);
    }

    const fallSpeed = 260 + (wave - 1) * 85; // slower wave 1 fall speed, scaling up with wave

    let hitOccurred = false;
    let nearMissOccurred = false;

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const drop = this.drops[i];
      drop.y += fallSpeed * dt;
      drop.x += drop.vx * dt;

      // Check if drop passed ferry vertically
      if (!drop.checkedNearMiss && drop.y >= ferry.y - ferry.radius) {
        drop.checkedNearMiss = true;
        const dx = drop.x - ferry.x;
        const dy = drop.y - ferry.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= ferry.radius + CONFIG.nearMissDistance && dist > ferry.radius + 4) {
          nearMissOccurred = true;
          drop.nearMissed = true;
          audio.playNearMiss();
        }
      }

      // Check collision (hit)
      const dx = drop.x - ferry.x;
      const dy = drop.y - ferry.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < ferry.radius + 6) {
        // Hit!
        this.drops.splice(i, 1);
        hitOccurred = true;
        audio.playHit();
        continue;
      }

      // Remove out of bounds
      if (drop.y > height + 20 || drop.x < -20 || drop.x > width + 20) {
        this.drops.splice(i, 1);
      }
    }

    return { hit: hitOccurred, nearMiss: nearMissOccurred };
  }

  spawn(width, height, wave) {
    const x = Math.random() * width;
    const y = -15;
    const slant = (Math.random() - 0.5) * 60; // slight angle

    this.drops.push({
      x,
      y,
      vx: slant,
      length: 18 + Math.random() * 12,
      checkedNearMiss: false,
      nearMissed: false,
    });
  }
}
