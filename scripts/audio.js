/**
 * Subtle Luxury Web Audio Soundscape for The Olive Tree
 * Zero external files; crystalline harp arpeggios for growth, leaf illumination, and golden finale.
 */

export class OliveAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playNote(freq, startOffset = 0, duration = 1.6, gainPeak = 0.055, type = "sine") {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const hGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    hGain.gain.setValueAtTime(0.0001, now);
    hGain.gain.exponentialRampToValueAtTime(gainPeak * 0.22, now + 0.02);
    hGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  /** Rising golden harp swell for Sprout -> Tree growth */
  playGrowthSwell() {
    // D major 9 luminous ascending harp arpeggio
    const notes = [293.66, 369.99, 440.0, 554.37, 587.33, 659.25, 739.99, 880.0];
    notes.forEach((f, i) => {
      this._playNote(f, i * 0.115, 2.2, 0.042 + i * 0.0025);
    });
  }

  /** Delicate crystalline chime when illuminating an individual leaf */
  playLeafChime(index = 0) {
    const pentatonic = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const base = pentatonic[index % pentatonic.length];
    this._playNote(base, 0, 1.45, 0.048);
    this._playNote(base * 1.5, 0.07, 1.2, 0.022);
  }

  /** Radiant warm chord bloom for All-Golden Tree Finale */
  playGoldenFinale() {
    const chord = [293.66, 440.0, 554.37, 659.25, 739.99, 880.0, 1174.66];
    chord.forEach((f, i) => {
      this._playNote(f, i * 0.085, 3.0, 0.044);
    });
  }
}
