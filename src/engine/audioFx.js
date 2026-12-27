// Synthesized mechanical keystroke & feedback audio using pure Web Audio API.
// Zero external audio files required.

export const SOUND_PROFILES = [
  { id: 'thock', label: 'Mechanical Thock' },
  { id: 'click', label: 'Crisp Click' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'off', label: 'Off' }
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.profile = 'thock';
    this.volume = 0.55;
  }

  configure({ profile, volume }) {
    if (profile !== undefined) this.profile = profile;
    if (volume !== undefined) this.volume = Math.max(0, Math.min(1, Number(volume)));
  }

  warmUp() {
    this.ensureContext();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.04);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.25));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  playKey(kind = 'char') {
    if (this.profile === 'off' || this.volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;
    const isSpace = kind === 'space';
    const isBackspace = kind === 'backspace';
    const gainMaster = ctx.createGain();
    gainMaster.gain.setValueAtTime(this.volume * (isSpace ? 0.5 : 0.42), now);
    gainMaster.connect(ctx.destination);

    if (this.profile === 'thock') {
      // Deep PBT keycap thock: warm low-pass noise + pitched sine/triangle drop
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      const startFreq = (isSpace ? 130 : isBackspace ? 145 : 175) * jitter;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.042);

      oscGain.gain.setValueAtTime(0.85, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(oscGain);
      oscGain.connect(gainMaster);
      osc.start(now);
      osc.stop(now + 0.05);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isSpace ? 950 : 1450 * jitter, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.32, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(gainMaster);
        noise.start(now);
      }
    } else if (this.profile === 'click') {
      // Tactile crisp click: short high-bandpass burst + snappy pop
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime((isSpace ? 420 : 680) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.022);
      oscGain.gain.setValueAtTime(0.45, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      osc.connect(oscGain);
      oscGain.connect(gainMaster);
      osc.start(now);
      osc.stop(now + 0.026);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime((isSpace ? 2100 : 3200) * jitter, now);
        filter.Q.setValueAtTime(1.8, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.55, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(gainMaster);
        noise.start(now);
      }
    } else if (this.profile === 'typewriter') {
      // Sharp vintage strike + brief metallic transient
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime((isSpace ? 320 : 520) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.03);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, now);
      oscGain.gain.setValueAtTime(0.25, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(lp);
      lp.connect(oscGain);
      oscGain.connect(gainMaster);
      osc.start(now);
      osc.stop(now + 0.035);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2400, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.65, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        noise.connect(hp);
        hp.connect(nGain);
        nGain.connect(gainMaster);
        noise.start(now);
      }
    }
  }

  playError() {
    if (this.profile === 'off' || this.volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.085);

    gain.gain.setValueAtTime(this.volume * 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }
}

export const soundEngine = new SoundEngine();
