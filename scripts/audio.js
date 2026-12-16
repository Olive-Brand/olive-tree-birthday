/** A single piano recording follows the visitor between leaves. The Tech
 * page owns its own music box, and both short films have silent video tracks. */
export class OliveAudio {
  constructor(music, toggle) {
    this.music = music;
    this.scene = "intro";
    this.muted = false;
    this.blocked = false;
    this.away = false;
    this.started = false;
    this.request = 0;
    this.ctx = null;

    // Keep the same switch accessible when a full-screen scene covers the tree.
    this.buttons = [toggle];
    for (const [before, classes] of [
      [".hr-zoom", "hr-sound sound-btn"],
      [".cinema-rotate", "cinema-sound sound-btn"],
      [".memory-bar .memory-close", "memory-icon sound-btn"]
    ]) {
      const button = toggle.cloneNode(true);
      button.removeAttribute("id");
      button.className = classes;
      document.querySelector(before).before(button);
      this.buttons.push(button);
    }
    this.buttons.forEach(button => button.addEventListener("click", () => this.toggleMute()));
    this._updateControls();

    // A shared link to the film may have no previous gesture. Start only in a
    // user action, and let a later tap recover from a browser autoplay block.
    const gesture = e => {
      if (this.muted || this.scene === "intro" || this.scene === "technology" ||
          e.target.closest?.(".sound-btn")) return;
      if (!this.started || this.blocked || music.paused) {
        this.started = true;
        this._sync(true);
      }
    };
    document.addEventListener("click", gesture, true);
    document.addEventListener("keydown", e => {
      if (!e.repeat && ["Enter"," ","ArrowRight","Escape"].includes(e.key)) gesture(e);
    }, true);
    document.addEventListener("visibilitychange", () => this._sync());
    window.addEventListener("pagehide", () => { this.away = true; this._sync(); });
    window.addEventListener("pageshow", () => { this.away = false; this._sync(); });
  }

  _updateControls() {
    const off = this.muted || this.blocked || (!this.started && (this.scene === "cinema" || this.scene === "hr"));
    for (const button of this.buttons) {
      button.classList.toggle("is-muted", off);
      button.title = off ? "开启音乐" : "静音";
      button.setAttribute("aria-label", "背景音乐与音效");
      button.setAttribute("aria-pressed", String(!off));
    }
  }

  enterScene(next) {
    const previous = this.scene;
    this.scene = next;
    if (next === "intro") {
      this.started = false;
      this.blocked = false;
    } else if (next === "growing" || (previous === "technology" && next !== "technology")) {
      this.started = true;
    }
    this._sync();
    if (next === "intro" && this.music.currentTime) this.music.currentTime = 0;
    this._updateControls();
  }

  toggleMute() {
    const enable = this.muted || this.blocked || (!this.started && (this.scene === "cinema" || this.scene === "hr"));
    this.muted = !enable;
    if (enable && this.scene !== "intro") this.started = true;
    this._sync(enable);
    this._updateControls();
  }

  _sync(retry = false) {
    const music = this.music;
    if (this.muted || this.away || document.hidden || this.scene === "technology" || !this.started) {
      ++this.request;
      this.pending = false;
      if (!music.paused) music.pause();
      this._silenceChimes();
      return;
    }
    if (this.pending || !music.paused || (this.blocked && !retry)) return;
    this.pending = true;
    const request = ++this.request;
    const finish = blocked => {
      if (request !== this.request) return;
      this.pending = false;
      this.blocked = blocked;
      this._updateControls();
    };
    try {
      if (music.error) music.load();
      // Call play synchronously in the click, including the first sprout tap.
      Promise.resolve(music.play()).then(() => finish(false), () => finish(true));
    } catch { finish(true); }
  }

  _silenceChimes() {
    if (!this.bus) return;
    // Disconnect scheduled notes too, so muting midway through a swell is immediate.
    const bus = this.bus;
    this.bus = null;
    bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.008);
    setTimeout(() => bus.disconnect(), 80);
  }

  _ensure() {
    if (this.muted || this.away || document.hidden || !this.started ||
        this.scene === "technology") return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      if (!this.bus) {
        this.bus = this.ctx.createGain();
        this.bus.gain.value = 0.16;
        this.bus.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch { return null; }
  }

  _playNote(freq, startOffset = 0, duration = 1.6, gainPeak = 0.055, type = "sine") {
    const ctx = this._ensure();
    if (!ctx) return;
    // Move the original D-major accents up a minor third to match the piano's F.
    freq *= 2 ** (3 / 12);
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
    gain.connect(this.bus);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  /** Rising golden harp swell for Sprout -> Tree growth */
  playGrowthSwell() {
    // Ascending harp arpeggio, voiced by _playNote.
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
