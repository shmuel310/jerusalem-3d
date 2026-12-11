/**
 * Procedural Web Audio API ambient soundscape engine for Walkable Commentary stops.
 * - Strictly OFF by default (user must opt in via the mute/unmute toggle).
 * - Synthesizes gentle, non-intrusive acoustic textures (water shimmer, courtyard murmur,
 *   portico breeze, stone chamber tone, tense distant pulse) with zero external audio files.
 */

export type SoundscapeMood = 'water' | 'crowd' | 'colonnade' | 'chamber' | 'tension';

class JerusalemSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeMood: SoundscapeMood | null = null;
  private enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private clearActiveNodes() {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes = [];
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink/brownian filtered noise
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  private startMoodGraph(mood: SoundscapeMood) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.clearActiveNodes();

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.createNoiseBuffer(ctx, 5);
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const layerGain = ctx.createGain();

    if (mood === 'water') {
      // Gentle pool & spring water shimmer
      filter.type = 'bandpass';
      filter.frequency.value = 680;
      filter.Q.value = 1.4;
      lfo.frequency.value = 0.22;
      lfoGain.gain.value = 220;
      layerGain.gain.value = 0.18;
    } else if (mood === 'crowd') {
      // Warm distant festival courtyard murmur
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.9;
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 90;
      layerGain.gain.value = 0.22;
    } else if (mood === 'colonnade') {
      // Airy breeze under limestone colonnades
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.Q.value = 1.8;
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 180;
      layerGain.gain.value = 0.16;
    } else if (mood === 'chamber') {
      // Quiet stone council hall resonance
      filter.type = 'lowpass';
      filter.frequency.value = 210;
      filter.Q.value = 2.4;
      lfo.frequency.value = 0.06;
      lfoGain.gain.value = 45;
      layerGain.gain.value = 0.15;
    } else {
      // 'tension': deeper wind & distant courtyard pulse
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      filter.Q.value = 2.0;
      lfo.frequency.value = 0.35;
      lfoGain.gain.value = 85;
      layerGain.gain.value = 0.19;
    }

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    noiseSrc.connect(filter);
    filter.connect(layerGain);
    layerGain.connect(this.masterGain);

    noiseSrc.start();
    lfo.start();
    this.activeNodes.push(noiseSrc, filter, lfo, lfoGain, layerGain);

    // Subtle warm harmonic drone for chamber/colonnade/tension moods
    if (mood === 'chamber' || mood === 'colonnade' || mood === 'tension') {
      const drone = ctx.createOscillator();
      const droneGain = ctx.createGain();
      drone.type = 'sine';
      drone.frequency.value = mood === 'tension' ? 98 : mood === 'chamber' ? 110 : 146.83;
      droneGain.gain.value = 0.025;
      drone.connect(droneGain);
      droneGain.connect(this.masterGain);
      drone.start();
      this.activeNodes.push(drone, droneGain);
    }

    this.activeMood = mood;
  }

  public setEnabled(enabled: boolean, mood: SoundscapeMood = 'colonnade') {
    this.enabled = enabled;
    if (!enabled) {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      }
      window.setTimeout(() => {
        if (!this.enabled) {
          this.clearActiveNodes();
          this.activeMood = null;
        }
      }, 450);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.activeMood !== mood || this.activeNodes.length === 0) {
      this.startMoodGraph(mood);
    }
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.28, now, 0.35);
  }

  public updateMood(mood: SoundscapeMood) {
    if (!this.enabled) return;
    if (this.activeMood === mood) return;
    this.startMoodGraph(mood);
  }
}

export const jerusalemSoundscape = new JerusalemSoundscape();
