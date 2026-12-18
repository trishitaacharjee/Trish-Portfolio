// Lightweight zero-dependency procedural Web Audio engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientEnabled = false;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private lfoTimer: number | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isAmbientEnabled(): boolean {
    return this.ambientEnabled;
  }

  /** Soft marimba/wooden bubble click for buttons, islands, and drawer tabs */
  public playClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** Subtle soft tick when hovering islands or interactive pills */
  public playHover(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1060, now + 0.03);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Warm blossom chord chime when landing on a project or home island */
  public playArrivalChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Warm Fmaj9 pentatonic shimmer (F4, A4, C5, G5)
    const freqs = [349.23, 440.0, 523.25, 783.99];

    freqs.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.065 / (idx * 0.35 + 1), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  /** Toggle soft synthesized ocean wave & blossom breeze ambience */
  public toggleAmbient(): boolean {
    if (this.ambientEnabled) {
      this.stopAmbient();
      return false;
    }
    this.startAmbient();
    return true;
  }

  private startAmbient(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    this.stopAmbientNodesOnly();

    // Generate 3 seconds of soft pink-ish noise buffer
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.055;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    // Gentle wave-swell LFO modulating both filter cutoff and output volume
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;

    const filterLfoGain = ctx.createGain();
    filterLfoGain.gain.value = 180;
    lfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.9);

    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    noise.start();
    lfo.start();

    this.ambientGain = masterGain;
    this.ambientNodes = [noise, lfo, filter, filterLfoGain, masterGain];
    this.ambientEnabled = true;
  }

  private stopAmbient(): void {
    const ctx = this.ctx;
    if (ctx && this.ambientGain) {
      const now = ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      this.lfoTimer = window.setTimeout(() => {
        this.stopAmbientNodesOnly();
      }, 380);
    } else {
      this.stopAmbientNodesOnly();
    }
    this.ambientEnabled = false;
  }

  private stopAmbientNodesOnly(): void {
    if (this.lfoTimer !== null) {
      window.clearTimeout(this.lfoTimer);
      this.lfoTimer = null;
    }
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.ambientNodes = [];
    this.ambientGain = null;
  }
}

export const soundEngine = new SoundEngine();
