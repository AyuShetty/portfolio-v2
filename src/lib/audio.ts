// Procedural Web Audio API synthesizer & generative music engine for AYU.OS
// Muted by default until explicitly enabled by user interaction.

export type VinylMood = "lofi" | "synth" | "rain";
type SoundListener = (muted: boolean) => void;

interface ActiveMusicLayer {
  kind: "ambient" | VinylMood;
  bus: GainNode;
  timers: number[];
  persistentNodes: AudioNode[];
  sources: AudioScheduledSourceNode[];
}

const MASTER_GAIN_LEVEL = 0.22;

class TelemetryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private scrollFilter: BiquadFilterNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private muted: boolean = true;
  private listeners: Set<SoundListener> = new Set();
  private lastTickTime: number = 0;
  private scrollDepth: number = 0;

  private activeLayer: ActiveMusicLayer | null = null;
  private activeVinylMood: VinylMood | null = null;
  private crackleBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private computeScrollCutoff(normalized: number): number {
    const n = Math.max(0, Math.min(1, normalized));
    if (n <= 0.5) {
      const t = n / 0.5;
      const smooth = t * t * (3 - 2 * t);
      return 650 + (2600 - 650) * smooth;
    }
    const t = (n - 0.5) / 0.5;
    const smooth = t * t * (3 - 2 * t);
    return 2600 + (900 - 2600) * smooth;
  }

  public setScrollDepth(normalized: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(normalized) ? normalized : 0));
    this.scrollDepth = clamped;
    if (this.ctx && this.scrollFilter && this.ctx.state !== "closed") {
      const cutoff = this.computeScrollCutoff(clamped);
      this.scrollFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.08);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx || this.ctx.state === "closed") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.muted ? 0 : MASTER_GAIN_LEVEL,
        this.ctx.currentTime
      );
      this.masterGain.connect(this.ctx.destination);

      this.scrollFilter = this.ctx.createBiquadFilter();
      this.scrollFilter.type = "lowpass";
      this.scrollFilter.frequency.setValueAtTime(
        this.computeScrollCutoff(this.scrollDepth),
        this.ctx.currentTime
      );
      this.scrollFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);
      this.scrollFilter.connect(this.masterGain);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(1, this.ctx.currentTime);
      this.musicBus.connect(this.scrollFilter);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.setValueAtTime(1, this.ctx.currentTime);
      this.sfxBus.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private getCrackleBuffer(ctx: AudioContext): AudioBuffer {
    if (this.crackleBuffer && this.crackleBuffer.sampleRate === ctx.sampleRate) {
      return this.crackleBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Sparse warm dust pops + ultra-soft tape floor
    let prev = 0;
    for (let i = 0; i < length; i++) {
      const floorNoise = (Math.random() * 2 - 1) * 0.008;
      prev = prev * 0.85 + floorNoise * 0.15;
      let pop = 0;
      const r = Math.random();
      if (r > 0.99935) {
        pop = (Math.random() * 2 - 1) * (0.28 + Math.random() * 0.35);
      } else if (r > 0.9975) {
        pop = (Math.random() * 2 - 1) * 0.07;
      }
      data[i] = prev + pop;
    }

    this.crackleBuffer = buffer;
    return buffer;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (
      this.pinkNoiseBuffer &&
      this.pinkNoiseBuffer.sampleRate === ctx.sampleRate
    ) {
      return this.pinkNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 3.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    this.pinkNoiseBuffer = buffer;
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getActiveVinyl(): VinylMood | null {
    return this.activeVinylMood;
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

  public setMuted(
    nextMuted: boolean,
    options?: { skipAmbient?: boolean; playBoot?: boolean }
  ): void {
    const wasMuted = this.muted;
    this.muted = nextMuted;

    if (!nextMuted) {
      const ctx = this.ensureContext();
      const startAudio = () => {
        if (this.muted || !this.ctx || this.ctx.state === "closed") return;
        if (this.masterGain) {
          const t = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(t);
          this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, t);
          this.masterGain.gain.linearRampToValueAtTime(
            MASTER_GAIN_LEVEL,
            t + 0.08
          );
        }
        if (!options?.skipAmbient && !this.activeLayer) {
          this.startAmbientSoundtrack();
        }
        if (wasMuted && options?.playBoot) {
          this.playBootSequence();
        }
      };

      if (ctx && ctx.state === "suspended") {
        void ctx.resume().then(startAudio).catch(startAudio);
      } else {
        startAudio();
      }
    } else {
      if (this.ctx && this.masterGain) {
        const t = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(t);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, t);
        this.masterGain.gain.linearRampToValueAtTime(0, t + 0.09);
      }
      this.teardownActiveLayer();
      this.activeVinylMood = null;
    }

    this.notify();
  }

  public enable(): void {
    this.setMuted(false, { playBoot: true });
  }

  public mute(): void {
    this.setMuted(true);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted, { playBoot: this.muted });
    return this.muted;
  }

  public toggle(): boolean {
    return this.toggleMute();
  }

  private teardownActiveLayer(): void {
    const layer = this.activeLayer;
    if (!layer) return;
    this.activeLayer = null;

    for (const timerId of layer.timers) {
      window.clearInterval(timerId);
      window.clearTimeout(timerId);
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const t = ctx.currentTime;
    try {
      layer.bus.gain.cancelScheduledValues(t);
      layer.bus.gain.setValueAtTime(layer.bus.gain.value, t);
      layer.bus.gain.linearRampToValueAtTime(0.0001, t + 0.14);
    } catch {
      // Ignore gain scheduling errors on closed context
    }

    window.setTimeout(() => {
      for (const src of layer.sources) {
        try {
          src.stop();
        } catch {
          // Source already stopped
        }
        try {
          src.disconnect();
        } catch {
          // Already disconnected
        }
      }
      for (const node of layer.persistentNodes) {
        try {
          node.disconnect();
        } catch {
          // Already disconnected
        }
      }
      try {
        layer.bus.disconnect();
      } catch {
        // Already disconnected
      }
    }, 170);
  }

  private createMusicLayer(kind: ActiveMusicLayer["kind"]): ActiveMusicLayer | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return null;

    this.teardownActiveLayer();

    const bus = ctx.createGain();
    const t = ctx.currentTime;
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.linearRampToValueAtTime(1.0, t + 0.18);
    bus.connect(this.musicBus);

    const layer: ActiveMusicLayer = {
      kind,
      bus,
      timers: [],
      persistentNodes: [],
      sources: [],
    };
    this.activeLayer = layer;
    return layer;
  }

  private attachCrackleLoop(
    ctx: AudioContext,
    layer: ActiveMusicLayer,
    level: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getCrackleBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1750, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, ctx.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(layer.bus);
    src.start(ctx.currentTime);

    layer.sources.push(src);
    layer.persistentNodes.push(filter, gain);
  }

  private scheduleRhodesChord(
    ctx: AudioContext,
    target: AudioNode,
    freqs: number[],
    subFreq: number,
    durationSec: number,
    peakGain: number,
    cutoffHz: number
  ): void {
    const t = ctx.currentTime;

    const lpf = ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(cutoffHz, t);
    lpf.Q.setValueAtTime(0.85, t);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, t);
    chordGain.gain.linearRampToValueAtTime(peakGain, t + 0.45);
    chordGain.gain.linearRampToValueAtTime(peakGain * 0.72, t + durationSec * 0.6);
    chordGain.gain.linearRampToValueAtTime(0.0001, t + durationSec);

    lpf.connect(chordGain);
    chordGain.connect(target);

    // Sub-bass anchor
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(subFreq, t);
    subGain.gain.setValueAtTime(0.0001, t);
    subGain.gain.linearRampToValueAtTime(peakGain * 0.65, t + 0.35);
    subGain.gain.linearRampToValueAtTime(0.0001, t + durationSec);
    subOsc.connect(subGain);
    subGain.connect(target);
    subOsc.start(t);
    subOsc.stop(t + durationSec + 0.05);
    subOsc.onended = () => {
      subOsc.disconnect();
      subGain.disconnect();
    };

    // Warm electric piano voices (fundamental triangle + subtle detuned bell sine)
    const perVoice = 1 / Math.max(1, freqs.length);
    freqs.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      oscA.type = "triangle";
      oscA.frequency.setValueAtTime(freq, t);
      oscA.detune.setValueAtTime((idx % 2 === 0 ? -1 : 1) * 4, t);

      oscB.type = "sine";
      oscB.frequency.setValueAtTime(freq * 2, t);

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.22, t);
      tineGain.gain.linearRampToValueAtTime(0.02, t + 0.42);

      voiceGain.gain.setValueAtTime(perVoice, t);

      oscA.connect(voiceGain);
      oscB.connect(tineGain);
      tineGain.connect(voiceGain);
      voiceGain.connect(lpf);

      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + durationSec + 0.05);
      oscB.stop(t + durationSec + 0.05);

      oscA.onended = () => {
        oscA.disconnect();
        oscB.disconnect();
        tineGain.disconnect();
        voiceGain.disconnect();
        if (idx === freqs.length - 1) {
          lpf.disconnect();
          chordGain.disconnect();
        }
      };
    });
  }

  /**
   * Warm ambient generative soundtrack: cycling Rhodes 7th chords + sub-bass + vinyl texture
   */
  public startAmbientSoundtrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    if (this.activeLayer?.kind === "ambient") return;

    const layer = this.createMusicLayer("ambient");
    if (!layer) return;

    this.attachCrackleLoop(ctx, layer, 0.09);

    // Fmaj9 -> Em7 -> Dm9 -> Cmaj9
    const progression: { notes: number[]; sub: number }[] = [
      { notes: [174.61, 220.0, 261.63, 329.63, 392.0], sub: 87.31 },
      { notes: [164.81, 196.0, 246.94, 293.66, 392.0], sub: 82.41 },
      { notes: [146.83, 174.61, 220.0, 261.63, 329.63], sub: 73.42 },
      { notes: [130.81, 164.81, 196.0, 246.94, 293.66], sub: 65.41 },
    ];

    let step = 0;
    const triggerChord = () => {
      if (this.activeLayer !== layer || this.muted) return;
      const chord = progression[step % progression.length];
      step += 1;
      this.scheduleRhodesChord(
        ctx,
        layer.bus,
        chord.notes,
        chord.sub,
        3.5,
        0.34,
        920
      );
    };

    triggerChord();
    const timer = window.setInterval(triggerChord, 3200);
    layer.timers.push(timer);
  }

  /**
   * AYU.FM Vinyl Music Engine: 3 distinct live generative grooves
   */
  public startVinylTrack(mood: VinylMood): void {
    const wasMuted = this.muted;
    this.activeVinylMood = mood;

    if (wasMuted) {
      this.setMuted(false, { skipAmbient: true, playBoot: false });
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const layer = this.createMusicLayer(mood);
    if (!layer) return;

    if (mood === "lofi") {
      this.runLofiGroove(ctx, layer);
    } else if (mood === "synth") {
      this.runMidnightSynthGroove(ctx, layer);
    } else {
      this.runAcousticRainGroove(ctx, layer);
    }
  }

  public stopVinylTrack(): void {
    this.activeVinylMood = null;
    if (this.activeLayer && this.activeLayer.kind !== "ambient") {
      this.teardownActiveLayer();
    }
  }

  private runLofiGroove(ctx: AudioContext, layer: ActiveMusicLayer): void {
    this.attachCrackleLoop(ctx, layer, 0.16);

    // Jazzy Rhodes 7th/9th chords (Ebmaj9 -> Cm9 -> Fm9 -> Bb13)
    const chords: { notes: number[]; sub: number }[] = [
      { notes: [155.56, 196.0, 233.08, 293.66, 349.23], sub: 77.78 },
      { notes: [130.81, 155.56, 196.0, 233.08, 293.66], sub: 65.41 },
      { notes: [174.61, 207.65, 261.63, 311.13, 392.0], sub: 87.31 },
      { notes: [116.54, 174.61, 207.65, 293.66, 392.0], sub: 58.27 },
    ];

    const triggerKick = (accent: number) => {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(118, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);

      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(190, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.38 * accent, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(layer.bus);

      osc.start(t);
      osc.stop(t + 0.24);
      osc.onended = () => {
        osc.disconnect();
        lpf.disconnect();
        gain.disconnect();
      };
    };

    const triggerBrush = () => {
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);
      const hpf = ctx.createBiquadFilter();
      hpf.type = "highpass";
      hpf.frequency.setValueAtTime(2400, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

      src.connect(hpf);
      hpf.connect(gain);
      gain.connect(layer.bus);
      src.start(t, Math.random() * 1.5, 0.1);
      src.onended = () => {
        src.disconnect();
        hpf.disconnect();
        gain.disconnect();
      };
    };

    let beat = 0;
    // 84 BPM => 1 beat = 714ms
    const tick = () => {
      if (this.activeLayer !== layer || this.muted) return;
      const barPos = beat % 4;
      if (barPos === 0) {
        const chord = chords[Math.floor(beat / 4) % chords.length];
        this.scheduleRhodesChord(
          ctx,
          layer.bus,
          chord.notes,
          chord.sub,
          2.9,
          0.38,
          1050
        );
        triggerKick(1.0);
      } else if (barPos === 2) {
        triggerKick(0.75);
      }
      if (barPos === 1 || barPos === 3) {
        triggerBrush();
      }
      beat += 1;
    };

    tick();
    const timer = window.setInterval(tick, 714);
    layer.timers.push(timer);
  }

  private runMidnightSynthGroove(
    ctx: AudioContext,
    layer: ActiveMusicLayer
  ): void {
    const t = ctx.currentTime;

    // Lush analog detuned saw-pad through slow resonant low-pass sweep
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(750, t);
    padFilter.Q.setValueAtTime(3.2, t);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.22, t);

    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.14, t);
    lfoDepth.gain.setValueAtTime(520, t);
    lfo.connect(lfoDepth);
    lfoDepth.connect(padFilter.frequency);
    lfo.start(t);

    padFilter.connect(padGain);
    padGain.connect(layer.bus);

    layer.sources.push(lfo);
    layer.persistentNodes.push(padFilter, padGain, lfoDepth);

    const padFreqs = [65.41, 130.81, 155.56, 196.0, 233.08]; // Cm9 analog pad
    padFreqs.forEach((freq, i) => {
      [-8, 8].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        const vGain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        osc.detune.setValueAtTime(detuneCents + (i % 2 === 0 ? 1 : -1), t);
        vGain.gain.setValueAtTime(0.11, t);
        osc.connect(vGain);
        vGain.connect(padFilter);
        osc.start(t);
        layer.sources.push(osc);
        layer.persistentNodes.push(vGain);
      });
    });

    // Analog arpeggio sequence at 108 BPM eighth-notes (~278ms)
    const arpNotes = [
      261.63, 311.13, 392.0, 466.16, 587.33, 466.16, 392.0, 349.23,
    ];
    let step = 0;

    const triggerArp = () => {
      if (this.activeLayer !== layer || this.muted) return;
      const now = ctx.currentTime;
      const freq = arpNotes[step % arpNotes.length];
      step += 1;

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);

      sub.type = "triangle";
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + 0.24);
      filter.Q.setValueAtTime(2.6, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(layer.bus);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.28);
      sub.stop(now + 0.28);
      osc.onended = () => {
        osc.disconnect();
        sub.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    };

    triggerArp();
    const timer = window.setInterval(triggerArp, 278);
    layer.timers.push(timer);
  }

  private runAcousticRainGroove(
    ctx: AudioContext,
    layer: ActiveMusicLayer
  ): void {
    const t = ctx.currentTime;

    // Soft pink-noise coastal rainwash
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.getPinkNoiseBuffer(ctx);
    rainSrc.loop = true;

    const rainHpf = ctx.createBiquadFilter();
    rainHpf.type = "highpass";
    rainHpf.frequency.setValueAtTime(260, t);

    const rainLpf = ctx.createBiquadFilter();
    rainLpf.type = "lowpass";
    rainLpf.frequency.setValueAtTime(1450, t);

    const rainLfo = ctx.createOscillator();
    const rainLfoGain = ctx.createGain();
    rainLfo.type = "sine";
    rainLfo.frequency.setValueAtTime(0.11, t);
    rainLfoGain.gain.setValueAtTime(360, t);
    rainLfo.connect(rainLfoGain);
    rainLfoGain.connect(rainLpf.frequency);
    rainLfo.start(t);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.32, t);

    rainSrc.connect(rainHpf);
    rainHpf.connect(rainLpf);
    rainLpf.connect(rainGain);
    rainGain.connect(layer.bus);
    rainSrc.start(t);

    layer.sources.push(rainSrc, rainLfo);
    layer.persistentNodes.push(
      rainHpf,
      rainLpf,
      rainLfoGain,
      rainGain
    );

    // Delicate pentatonic plucked harp / nylon bell notes (C major pentatonic)
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 392.0];
    const pattern = [0, 2, 4, 3, -1, 5, 4, 2, 6, 1, -1, 3];
    let step = 0;

    const triggerPluck = () => {
      if (this.activeLayer !== layer || this.muted) return;
      const idx = pattern[step % pattern.length];
      step += 1;
      if (idx < 0) return;

      const now = ctx.currentTime;
      const freq = pentatonic[idx];

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.24, now);
      harmGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(900, now + 1.1);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.34, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

      osc1.connect(filter);
      osc2.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(gain);
      gain.connect(layer.bus);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.6);
      osc2.stop(now + 1.6);
      osc1.onended = () => {
        osc1.disconnect();
        osc2.disconnect();
        harmGain.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    };

    triggerPluck();
    const timer = window.setInterval(triggerPluck, 680);
    layer.timers.push(timer);
  }

  /**
   * Crisp mechanical hover tick (rotary encoder / pit-wall switch)
   */
  public playHoverTick(): void {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickTime < 42) return;
    this.lastTickTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(2100, t);
    osc.frequency.exponentialRampToValueAtTime(840, t + 0.028);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1650, t);
    filter.Q.setValueAtTime(1.8, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.38, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);

    osc.start(t);
    osc.stop(t + 0.04);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  /**
   * Tactile dual-harmonic click feedback
   */
  public playClickHarmonic(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const t = ctx.currentTime;
    const freqs = [560, 840];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.075);

      const peak = idx === 0 ? 0.52 : 0.24;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

      osc.connect(gain);
      gain.connect(this.sfxBus!);

      osc.start(t);
      osc.stop(t + 0.09);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    });
  }

  /**
   * Warm vinyl needle drop click (reuses shared AudioContext)
   */
  public playNeedleClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1240, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.036);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.36, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.045);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  /**
   * Resonant telemetry sweep when switching GLSL shader modes or portals
   */
  public playModeSwitchSweep(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(680, t + 0.16);

    sub.type = "sine";
    sub.frequency.setValueAtTime(105, t);
    sub.frequency.exponentialRampToValueAtTime(240, t + 0.16);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(3200, t + 0.12);
    filter.frequency.exponentialRampToValueAtTime(980, t + 0.25);
    filter.Q.setValueAtTime(3.8, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.45, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);

    osc.start(t);
    sub.start(t);
    osc.stop(t + 0.27);
    sub.stop(t + 0.27);
    osc.onended = () => {
      osc.disconnect();
      sub.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  /**
   * Warm 3-note confirmation harmonic on sound unlock / stage entry
   */
  public playBootSequence(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const t = ctx.currentTime;
    const notes = [440, 659.25, 880];

    notes.forEach((freq, i) => {
      const start = t + i * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.36, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      osc.connect(gain);
      gain.connect(this.sfxBus!);

      osc.start(start);
      osc.stop(start + 0.26);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    });
  }
}

const globalScope = globalThis as typeof globalThis & {
  __ayuAudioEngine?: TelemetryAudioEngine;
};

export const audioEngine: TelemetryAudioEngine =
  globalScope.__ayuAudioEngine ??
  (globalScope.__ayuAudioEngine = new TelemetryAudioEngine());
