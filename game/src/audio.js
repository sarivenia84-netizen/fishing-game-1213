// Every sound is synthesized at runtime through this single lazy AudioContext.
export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.34;
      this.master.connect(this.context.destination);
      const length = this.context.sampleRate;
      this.noiseBuffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.context.currentTime, 0.015);
    }
    return this.muted;
  }

  tone(frequency, duration, type = 'sine', volume = 0.2, slide = 0, delay = 0) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.018, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  noise(duration = 0.2, volume = 0.15, cutoff = 1200, delay = 0) {
    if (!this.context || this.muted || !this.noiseBuffer) return;
    const now = this.context.currentTime + delay;
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = this.noiseBuffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff * 0.25), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
    source.stop(now + duration);
  }

  splash() {
    this.noise(0.34, 0.28, 2400);
    this.tone(180, 0.22, 'sine', 0.16, -100);
    this.tone(420, 0.12, 'sine', 0.07, -180, 0.04);
  }

  bite() {
    this.tone(660, 0.11, 'square', 0.12, 180);
    this.tone(990, 0.17, 'square', 0.11, 240, 0.13);
  }

  reelClick() {
    this.tone(920 + Math.random() * 100, 0.026, 'square', 0.035, -260);
  }

  coin() {
    this.tone(740, 0.12, 'sine', 0.15, 160);
    this.tone(990, 0.16, 'sine', 0.14, 220, 0.09);
    this.tone(1480, 0.24, 'sine', 0.11, 120, 0.18);
  }

  snap() {
    this.noise(0.22, 0.32, 4200);
    this.tone(210, 0.34, 'sawtooth', 0.18, -160);
  }

  miss() {
    this.tone(300, 0.16, 'sine', 0.08, -100);
  }

  buy() {
    this.tone(520, 0.09, 'triangle', 0.12, 120);
    this.tone(780, 0.18, 'triangle', 0.12, 180, 0.08);
  }
}
