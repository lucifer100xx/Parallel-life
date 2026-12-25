/**
 * Original procedural Web Audio API soundscape generator for ParallelLife.
 * Muted by default until explicitly enabled by user interaction.
 * Zero external copyrighted audio files.
 */

export type AmbientPreset = "village" | "rain" | "city" | "night" | "reveal";

class ParallelAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private currentPreset: AmbientPreset | null = null;
  private enabled = false;
  private volume = 0.25;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private stopActiveNodes() {
    for (const node of this.activeNodes) {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    this.activeNodes = [];
  }

  public setEnabled(enabled: boolean, preset: AmbientPreset = "village") {
    this.enabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!enabled) {
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      setTimeout(() => {
        if (!this.enabled) this.stopActiveNodes();
      }, 400);
      return;
    }

    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    this.playPreset(preset);
    this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.4);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15);
    }
  }

  public playPreset(preset: AmbientPreset) {
    this.currentPreset = preset;
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopActiveNodes();

    // Soft warm harmonic pad (original synthesized frequencies)
    const chords: Record<AmbientPreset, number[]> = {
      village: [220, 277.18, 329.63], // A major warmth
      rain: [196, 233.08, 293.66], // G minor nostalgic monsoon
      city: [174.61, 220, 261.63], // F major7 twilight
      night: [164.81, 196, 246.94], // E minor calm night
      reveal: [261.63, 329.63, 392.0, 493.88], // Cmaj7 emotional ending
    };

    const freqs = chords[preset] || chords.village;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      gain.gain.value = idx === 0 ? 0.14 : 0.055;
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start();
      this.activeNodes.push(osc, gain);
    });

    // Optional filtered noise texture for rain / village breeze
    if (preset === "rain" || preset === "village" || preset === "city") {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = preset === "rain" ? "bandpass" : "lowpass";
      filter.frequency.value = preset === "rain" ? 1100 : preset === "city" ? 320 : 520;

      const nGain = ctx.createGain();
      nGain.gain.value = preset === "rain" ? 0.08 : 0.03;

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain!);
      noise.start();
      this.activeNodes.push(noise, filter, nGain);
    }
  }

  public playTransitionChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.35);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  }
}

export const ambientAudio = new ParallelAmbientAudio();
