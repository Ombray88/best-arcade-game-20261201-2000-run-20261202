export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.1) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {}
  }

  playCollect() {
    this.playTone(587.33, 0.12, 'triangle', 0.15); // D5
    setTimeout(() => this.playTone(880, 0.15, 'sine', 0.15), 60); // A5
  }

  playHit() {
    this.playTone(130.81, 0.25, 'sawtooth', 0.2); // C3
    setTimeout(() => this.playTone(98.0, 0.3, 'sawtooth', 0.2), 50); // G2
  }

  playNearMiss() {
    this.playTone(740, 0.08, 'sine', 0.08); // F#5 soft tick
  }

  playWaveUp() {
    const notes = [440, 554.37, 659.25, 880]; // A chord arpeggio
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.2, 'triangle', 0.12), idx * 80);
    });
  }

  playGameOver() {
    const notes = [330, 311.13, 293.66, 220]; // Descending moody notes
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sawtooth', 0.18), idx * 150);
    });
  }
}
