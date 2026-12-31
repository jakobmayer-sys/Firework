window.AudioEngine = {
  ctx: null,
  init() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    } catch(e) {
      console.warn("AudioContext not supported", e);
    }
  },
  ensureContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  playFuse() { this.ensureContext(); },
  playExplosion() { this.ensureContext(); },
  playLaunch() { this.ensureContext(); },
  playCollapse() { this.ensureContext(); },
  playPlane() { this.ensureContext(); }
};
