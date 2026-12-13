/**
 * Lightweight Web Audio chiptune synthesizer and SFX player.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  /**
   * Lazily create/resume AudioContext inside user interaction or playback.
   */
  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.25;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createNoiseBuffer(ctx) {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(
        this.muted ? 0 : 0.25,
        this.ctx.currentTime
      );
    }
  }

  isMuted() {
    return this.muted;
  }

  /**
   * Play a simple synthesized tone or frequency sweep.
   */
  tone(freq = 440, duration = 0.12, wave = 'square', volume = 0.5, endFreq = null) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = Math.max(0.01, Number(duration) || 0.12);
    const vol = Math.max(0, Math.min(1, Number(volume) || 0.5));

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    gain.connect(this.masterGain);

    if (wave === 'noise') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.connect(gain);
      src.start(now);
      src.stop(now + dur);
      return;
    }

    const osc = ctx.createOscillator();
    osc.type = ['sine', 'square', 'sawtooth', 'triangle'].includes(wave)
      ? wave
      : 'square';
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq !== null && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + dur);
  }

  /**
   * Play a built-in retro sound effect by ID (0-7).
   */
  sfx(id = 0) {
    if (this.muted) return;
    const n = Math.floor(id);
    switch (n) {
      case 0: // Jump / Blip
        this.tone(260, 0.12, 'square', 0.45, 620);
        break;
      case 1: // Coin / Pickup
        this.tone(880, 0.06, 'square', 0.4);
        setTimeout(() => this.tone(1318, 0.12, 'square', 0.4), 55);
        break;
      case 2: // Laser / Shoot
        this.tone(920, 0.11, 'sawtooth', 0.4, 180);
        break;
      case 3: // Explosion / Hit
        this.tone(120, 0.22, 'noise', 0.65);
        this.tone(110, 0.18, 'sawtooth', 0.35, 45);
        break;
      case 4: // Powerup
        this.tone(440, 0.07, 'triangle', 0.5);
        setTimeout(() => this.tone(554, 0.07, 'triangle', 0.5), 60);
        setTimeout(() => this.tone(659, 0.12, 'triangle', 0.5), 120);
        break;
      case 5: // Menu select
        this.tone(520, 0.05, 'triangle', 0.35, 700);
        break;
      case 6: // Bounce
        this.tone(330, 0.08, 'triangle', 0.45, 480);
        break;
      case 7: // Game over
        this.tone(392, 0.12, 'sawtooth', 0.4, 349);
        setTimeout(() => this.tone(330, 0.14, 'sawtooth', 0.4, 262), 130);
        setTimeout(() => this.tone(220, 0.28, 'sawtooth', 0.4, 130), 270);
        break;
      default:
        this.tone(440, 0.08, 'square', 0.35);
        break;
    }
  }
}
