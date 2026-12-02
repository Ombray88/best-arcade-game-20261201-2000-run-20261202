export class InputHandler {
  constructor(canvas) {
    this.keys = {};
    this.mouse = { x: canvas.width / 2, y: canvas.height / 2, active: false };
    this.actionTriggered = false; // for any key / click on title screen
    this.pausePressed = false;
    this.mutePressed = false;
    this.restartPressed = false;

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].includes(code)) {
        e.preventDefault();
      }

      this.keys[code] = true;

      if (!this.keys[code + '_locked']) {
        if (code === 'KeyP') {
          this.pausePressed = true;
        }
        if (code === 'KeyM') {
          this.mutePressed = true;
        }
        if (code === 'KeyR') {
          this.restartPressed = true;
        }
      }

      this.actionTriggered = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      delete this.keys[e.code + '_locked'];
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
      this.mouse.active = true;
      this.actionTriggered = true;
    });

    canvas.addEventListener('click', () => {
      this.actionTriggered = true;
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        this.mouse.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.mouse.y = (e.touches[0].clientY - rect.top) * scaleY;
        this.mouse.active = true;
        this.actionTriggered = true;
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        this.mouse.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.mouse.y = (e.touches[0].clientY - rect.top) * scaleY;
        this.mouse.active = true;
      }
    }, { passive: true });
  }

  consumePause() {
    const val = this.pausePressed;
    this.pausePressed = false;
    return val;
  }

  consumeMute() {
    const val = this.mutePressed;
    this.mutePressed = false;
    return val;
  }

  consumeRestart() {
    const val = this.restartPressed;
    this.restartPressed = false;
    return val;
  }

  consumeAction() {
    const val = this.actionTriggered;
    this.actionTriggered = false;
    return val;
  }
}
