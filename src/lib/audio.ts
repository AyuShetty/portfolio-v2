// Procedural Web Audio API micro-sound synthesizer for AYU.OS
// Muted by default until explicitly enabled by user interaction.

type SoundListener = (muted: boolean) => void;

class TelemetryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean = true;
  private listeners: Set<SoundListener> = new Set();
  private lastTickTime: number = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    listener(this.muted);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.muted);
    }
  }

  public enable(): void {
    this.muted = false;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.02);
    }
    this.notify();
    this.playBootSequence();
  }

  public mute(): void {
    this.muted = true;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
    this.notify();
  }

  public toggle(): boolean {
    if (this.muted) {
      this.enable();
    } else {
      this.mute();
    }
    return this.muted;
  }

  /**
   * Subtle mechanical hover tick (like a precision rotary encoder / pit-wall switch)
   */
  public playHoverTick(): void {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickTime < 42) return;
    this.lastTickTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(1950, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.022);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1600, t);
    filter.Q.setValueAtTime(2.2, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.032);
  }

  /**
   * Tactile dual-harmonic click feedback
   */
  public playClickHarmonic(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const freqs = [520, 780];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.68, t + 0.065);

      const peak = idx === 0 ? 0.075 : 0.035;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(t);
      osc.stop(t + 0.075);
    });
  }

  /**
   * Resonant telemetry sweep when switching GLSL shader modes
   */
  public playModeSwitchSweep(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.14);

    sub.type = "sine";
    sub.frequency.setValueAtTime(95, t);
    sub.frequency.exponentialRampToValueAtTime(220, t + 0.14);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(360, t);
    filter.frequency.exponentialRampToValueAtTime(2800, t + 0.11);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.22);
    filter.Q.setValueAtTime(4.5, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    sub.start(t);
    osc.stop(t + 0.24);
    sub.stop(t + 0.24);
  }

  /**
   * Subtle 2-note confirmation harmonic on sound unlock / stage entry
   */
  public playBootSequence(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const notes = [440, 659.25, 880];

    notes.forEach((freq, i) => {
      const start = t + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(start);
      osc.stop(start + 0.2);
    });
  }
}

export const audioEngine = new TelemetryAudioEngine();
