import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Ferry } from './ferry.js';
import { EmberManager } from './embers.js';
import { RainManager } from './rain.js';
import { AudioManager } from './audio.js';
import { Renderer } from './render.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.input = new InputHandler(this.canvas);
    this.ferry = new Ferry(this.canvas.width / 2, this.canvas.height / 2);
    this.embers = new EmberManager();
    this.rain = new RainManager();
    this.audio = new AudioManager();
    this.renderer = new Renderer(this.canvas);

    this.state = 'TITLE'; // TITLE, PLAYING, PAUSED, GAMEOVER
    this.score = 0;
    this.lives = CONFIG.initialLives;
    this.wave = 1;
    this.embersCollectedInWave = 0;
    this.totalEmbersCollected = 0;

    this.bestScore = 0;
    try {
      const saved = localStorage.getItem('ember_ferry_best');
      if (saved) this.bestScore = parseInt(saved, 10) || 0;
    } catch {}

    this.lastTime = performance.now();
    this.boundLoop = this.loop.bind(this);
    requestAnimationFrame(this.boundLoop);
  }

  startNewGame() {
    this.score = 0;
    this.lives = CONFIG.initialLives;
    this.wave = 1;
    this.embersCollectedInWave = 0;
    this.totalEmbersCollected = 0;
    this.ferry.reset(this.canvas.width / 2, this.canvas.height / 2);
    this.embers.reset();
    this.rain.reset();
    this.state = 'PLAYING';
    this.audio.init();
  }

  loop(currentTime) {
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    if (dt > 0.1) dt = 0.1; // cap delta time

    this.handleGlobalInput();
    this.update(dt);
    this.render(dt);

    requestAnimationFrame(this.boundLoop);
  }

  handleGlobalInput() {
    if (this.input.consumeMute()) {
      this.audio.toggleMute();
    }

    if (this.state === 'TITLE') {
      if (this.input.consumeAction()) {
        this.audio.init();
        this.startNewGame();
      }
    } else if (this.state === 'PLAYING') {
      if (this.input.consumePause()) {
        this.state = 'PAUSED';
      }
    } else if (this.state === 'PAUSED') {
      if (this.input.consumePause() || this.input.consumeAction()) {
        this.state = 'PLAYING';
      }
    } else if (this.state === 'GAMEOVER') {
      if (this.input.consumeRestart() || this.input.consumeAction()) {
        this.startNewGame();
      }
    }
  }

  update(dt) {
    if (this.state !== 'PLAYING') return;

    // Update Ferry
    this.ferry.update(dt, this.input, this.canvas.width, this.canvas.height);

    // Check light extinction (loses a life, refills partway)
    if (this.ferry.light <= 0) {
      this.lives--;
      this.audio.playHit();
      this.ferry.light = CONFIG.maxLight * 0.5; // partial refill

      if (this.lives <= 0) {
        this.triggerGameOver();
        return;
      }
    }

    // Update Embers
    this.embers.update(dt, this.wave, this.canvas.width, this.canvas.height);
    const collected = this.embers.checkCollection(this.ferry);
    if (collected > 0) {
      this.score += collected * CONFIG.emberScore;
      this.ferry.restoreLight(collected * CONFIG.emberRestore);
      this.totalEmbersCollected += collected;
      this.embersCollectedInWave += collected;
      this.audio.playCollect();

      // Check wave progression (every 15 embers)
      if (this.embersCollectedInWave >= CONFIG.embersPerWave) {
        this.wave++;
        this.embersCollectedInWave = 0;
        this.audio.playWaveUp();
      }
    }

    // Update Rain
    const rainResult = this.rain.update(dt, this.wave, this.canvas.width, this.canvas.height, this.ferry, this.audio);

    if (rainResult.nearMiss) {
      this.score += CONFIG.nearMissScore;
    }

    if (rainResult.hit) {
      this.lives--;
      this.ferry.light = Math.max(10, this.ferry.light - 35); // heavy light loss on hit
      if (this.lives <= 0) {
        this.triggerGameOver();
        return;
      }
    }
  }

  triggerGameOver() {
    this.state = 'GAMEOVER';
    this.audio.playGameOver();

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem('ember_ferry_best', this.bestScore.toString());
      } catch {}
    }
  }

  render(dt) {
    this.renderer.clear();
    this.renderer.drawWater(dt);
    this.renderer.drawEmbers(this.embers.embers);
    this.renderer.drawRain(this.rain.drops);
    this.renderer.drawFerry(this.ferry);
    this.renderer.drawHUD(this.score, this.lives, this.wave, this.ferry.light, this.audio.muted);

    if (this.state === 'TITLE') {
      this.renderer.drawTitleScreen(this.bestScore);
    } else if (this.state === 'PAUSED') {
      this.renderer.drawPauseScreen();
    } else if (this.state === 'GAMEOVER') {
      this.renderer.drawGameOverScreen(this.score, this.bestScore);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
