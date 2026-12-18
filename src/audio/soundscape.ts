/**
 * Soundtrack audio engine powered by /LA_Soundtrack.mp3.
 * - Caps maximum volume at ~70% (0.68) so it stays atmospheric and non-distracting.
 * - Applies a low-pass underwater muffle when submerged & traveling between stations.
 * - Slowly opens back to full clarity once docked at a station.
 */
const MAX_GAIN = 0.68;
const SUBMERGED_GAIN = 0.5;
const CLEAR_CUTOFF_HZ = 19500;
const MUFFLED_CUTOFF_HZ = 820;

export class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array<ArrayBuffer> | null = null;

  private enabled = false;
  private underwaterFactor = 0;
  private docked = true;

  public async enable(): Promise<void> {
    if (this.enabled || typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      const audio = new Audio(`${import.meta.env.BASE_URL}LA_Soundtrack.mp3`);
      audio.loop = true;
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      this.audioEl = audio;

      this.source = this.ctx.createMediaElementSource(audio);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = CLEAR_CUTOFF_HZ;
      this.filter.Q.value = 0.85;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0001;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.dataArray = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.source.connect(this.filter);
      this.filter.connect(this.master);
      this.master.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    try {
      await this.audioEl?.play();
    } catch {
      // Autoplay blocked until next user gesture
    }

    this.enabled = true;
    this.applyFilterAndGain(true);
  }

  public disable(): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    this.enabled = false;
    window.setTimeout(() => {
      if (!this.enabled) {
        this.audioEl?.pause();
      }
    }, 680);
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Updates underwater submersion [0..1] and whether the camera is docked at a station.
   * When underwater & moving, the track muffles; once docked, it slowly clears back to normal.
   */
  public setFlightState(underwater: number, isDocked: boolean): void {
    const clamped = Math.max(0, Math.min(1, underwater));
    const uwChanged = Math.abs(clamped - this.underwaterFactor) > 0.04;
    const dockChanged = isDocked !== this.docked;
    if (!uwChanged && !dockChanged) return;

    this.underwaterFactor = clamped;
    this.docked = isDocked;
    this.applyFilterAndGain(false);
  }

  private applyFilterAndGain(immediateFadeIn: boolean): void {
    if (!this.ctx || !this.enabled || !this.filter || !this.master) return;
    const now = this.ctx.currentTime;

    // Above water -> clear; underwater & moving -> muffled; underwater & docked -> slowly return to normal
    const muffleAmount = this.docked ? 0 : this.underwaterFactor;
    const targetCutoff =
      muffleAmount > 0.05
        ? CLEAR_CUTOFF_HZ - (CLEAR_CUTOFF_HZ - MUFFLED_CUTOFF_HZ) * muffleAmount
        : CLEAR_CUTOFF_HZ;

    // Slow, lush return to normal when docked (timeConstant 1.6s), brisk muffle on dive (0.3s)
    const filterTimeConstant = this.docked ? 1.6 : 0.3;
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setTargetAtTime(targetCutoff, now, filterTimeConstant);

    const targetGain =
      muffleAmount > 0.05
        ? MAX_GAIN - (MAX_GAIN - SUBMERGED_GAIN) * muffleAmount
        : MAX_GAIN;

    this.master.gain.cancelScheduledValues(now);
    if (immediateFadeIn) {
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(targetGain, now + 1.1);
    } else {
      this.master.gain.setTargetAtTime(targetGain, now, this.docked ? 1.3 : 0.35);
    }
  }

  /** Soft liquid plunge whoosh when crossing the ocean surface */
  public playPlunge(goingUnderwater: boolean): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.55);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.0;
    if (goingUnderwater) {
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.5);
    } else {
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(920, now + 0.45);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  /** Normalized audio energy [0..1] for 3D visual reactivity */
  public getEnergy(): number {
    if (!this.enabled || !this.analyser || !this.dataArray) return 0;
    this.analyser.getByteFrequencyData(this.dataArray);
    let sum = 0;
    const bins = Math.min(20, this.dataArray.length);
    for (let i = 0; i < bins; i++) sum += this.dataArray[i];
    return Math.min(1, sum / (bins * 190));
  }

  public dispose(): void {
    this.disable();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
