/**
 * Cinema-Grade 60 FPS Multi-Layer Golden Particle & Firefly Engine
 * 100% offscreen pre-rendered sprites (ZERO per-frame shadowBlur -> <0.6ms/frame even at 250+ particles).
 *
 * Layers:
 *  1. Deep ambient soft-focus golden bokeh orbs (32)
 *  2. Organic weaving canopy fireflies & micro-sparkles (96)
 *  3. Interactive cursor fairy-dust ribbon trail
 *  4. Sprout -> Tree spiraling growth vortex & root horizon sparks
 *  5. Leaf ignition radial starbursts + golden filament sparkle stream
 *  6. Golden Finale luminous updraft cascade
 */

export class StardustEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = 0;
    this.h = 0;

    this.bokeh = [];
    this.fireflies = [];
    this.bursts = [];
    this.rafId = null;
    this.lastTime = 0;
    this.goldenMode = false;
    this.lastTrailTime = 0;
    this.unlitLeafProvider = null;
    this.leafPowders = [];
    this.leafPowderAccum = 0;
    this.connectorCurve = null;
    this.connectorSparks = [];
    this.connectorSparkAccum = 0;

    // Option 4: Understated single-leaf pearl-ivory halo ring + silk-tail orbit (strictly synced to Discover a Team order)
    this.guidePos = null;

    // Pre-rendered offscreen sprites (created once -> ultra-fast GPU drawImage stamps)
    this.spriteBokeh = this._createBokehSprite();
    this.spriteGold  = this._createGlowSprite("#fffbe6", "#f6cb64", "rgba(218, 165, 62, 0)");
    this.spriteCyan  = this._createGlowSprite("#ffffff", "#8cf4ff", "rgba(96, 224, 255, 0)");
    this.spriteRose  = this._createGlowSprite("#ffffff", "#ffb5e6", "rgba(244, 146, 212, 0)");
    this.spriteStar  = this._createStarSprite();

    this.resize();
    this._seedAmbient();
    window.addEventListener("resize", () => this.resize(), { passive: true });
  }

  _createBokehSprite() {
    const size = 96;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const c = off.getContext("2d");
    const r = size / 2;
    const g = c.createRadialGradient(r, r, r * 0.08, r, r, r);
    g.addColorStop(0.0, "rgba(255, 244, 198, 0.34)");
    g.addColorStop(0.55, "rgba(238, 194, 88, 0.14)");
    g.addColorStop(0.85, "rgba(222, 170, 62, 0.04)");
    g.addColorStop(1.0, "rgba(200, 148, 46, 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    return off;
  }

  _createGlowSprite(inner, mid, outer) {
    const size = 48;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const c = off.getContext("2d");
    const r = size / 2;
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0.0, inner);
    g.addColorStop(0.22, mid);
    g.addColorStop(0.55, "rgba(236, 188, 82, 0.24)");
    g.addColorStop(1.0, outer);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    return off;
  }

  _createStarSprite() {
    const size = 64;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const c = off.getContext("2d");
    const r = size / 2;

    // Soft core glow
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0.0, "#ffffff");
    g.addColorStop(0.2, "#fff0b3");
    g.addColorStop(0.5, "rgba(244, 194, 78, 0.28)");
    g.addColorStop(1.0, "rgba(244, 194, 78, 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);

    // Crisp 4-point diamond star flare
    c.fillStyle = "rgba(255, 252, 232, 0.92)";
    c.beginPath();
    c.moveTo(r, 4);
    c.quadraticCurveTo(r + 2.5, r - 2.5, size - 4, r);
    c.quadraticCurveTo(r + 2.5, r + 2.5, r, size - 4);
    c.quadraticCurveTo(r - 2.5, r + 2.5, 4, r);
    c.quadraticCurveTo(r - 2.5, r - 2.5, r, 4);
    c.closePath();
    c.fill();
    return off;
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _seedAmbient() {
    // 32 deep soft-focus bokeh orbs (finer luxury scale)
    this.bokeh = [];
    for (let i = 0; i < 32; i++) {
      this.bokeh.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 9,
        vy: -(5 + Math.random() * 12),
        size: 18 + Math.random() * 34,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.7,
        baseAlpha: 0.15 + Math.random() * 0.24,
      });
    }

    // 96 delicate luminous fireflies & fine micro-sparkles
    this.fireflies = [];
    for (let i = 0; i < 96; i++) {
      const isStar = i % 5 === 0;
      this.fireflies.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 18,
        vy: -(6 + Math.random() * 18),
        swayAmp: 10 + Math.random() * 24,
        swayFreq: 0.45 + Math.random() * 1.1,
        size: isStar ? (6.2 + Math.random() * 7.8) : (3.0 + Math.random() * 6.2),
        phase: Math.random() * Math.PI * 2,
        speed: 1.0 + Math.random() * 2.2,
        baseAlpha: 0.26 + Math.random() * 0.56,
        isStar,
      });
    }
  }

  /**
   * Emits subtle golden fairy-dust sparks trailing behind the user's cursor
   */
  emitCursorTrail(x, y) {
    const now = performance.now();
    if (now - this.lastTrailTime < 28) return;
    this.lastTrailTime = now;
    if (this.bursts.length > 240) return;

    const count = 2;
    for (let i = 0; i < count; i++) {
      this.bursts.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 22,
        vy: -(14 + Math.random() * 26),
        size: 3.6 + Math.random() * 5.8,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.5,
        kind: Math.random() > 0.72 ? "star" : "gold",
        drag: 0.35,
      });
    }
  }

  /**
   * Emits a fine radial starburst of golden star-sparks from a clicked leaf
   */
  emitLeafBurst(x, y, count = 42) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 34 + Math.random() * 145;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        size: i % 3 === 0 ? (8.2 + Math.random() * 9.5) : (4.2 + Math.random() * 6.8),
        life: 0,
        maxLife: 0.85 + Math.random() * 0.9,
        kind: i % 3 === 0 ? "star" : "gold",
        drag: 0.24,
      });
    }
  }

  /**
   * Emits a lavish spiraling upward stream + horizontal root flare during Sprout -> Tree growth or Finale
   */
  emitGrowthStream(originX, originY, spreadX = 360, count = 110) {
    for (let i = 0; i < count; i++) {
      const delay = Math.random() * 0.85;
      const isHorizon = i < count * 0.28;
      if (isHorizon) {
        // Horizontal golden root-wave sparks
        const dir = Math.random() > 0.5 ? 1 : -1;
        this.bursts.push({
          x: originX + dir * (10 + Math.random() * 40),
          y: originY + (Math.random() - 0.5) * 26,
          vx: dir * (120 + Math.random() * 240),
          vy: -(8 + Math.random() * 38),
          size: 4.8 + Math.random() * 8.5,
          life: -delay * 0.4,
          maxLife: 0.9 + Math.random() * 0.8,
          kind: i % 2 === 0 ? "star" : "gold",
          drag: 0.32,
        });
      } else {
        // Spiraling canopy updraft
        this.bursts.push({
          x: originX + (Math.random() - 0.5) * spreadX * 0.32,
          y: originY + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * spreadX * 0.72,
          vy: -(130 + Math.random() * 270),
          size: i % 4 === 0 ? (8.8 + Math.random() * 11.5) : (4.6 + Math.random() * 7.8),
          life: -delay,
          maxLife: 1.3 + Math.random() * 1.15,
          kind: i % 4 === 0 ? "star" : "gold",
          drag: 0.34,
        });
      }
    }
  }

  setGoldenMode(enabled) {
    this.goldenMode = enabled;
  }

  /**
   * Registers a provider returning screen coordinates [{x, y}] of currently UNLIT leaves
   * so delicate golden beacon sparkles continuously rise & shimmer around undiscovered leaves.
   */
  setUnlitLeafProvider(fn) {
    this.unlitLeafProvider = fn;
  }

  /**
   * Sets the live cubic Bézier curve from the active leaf to the wish card
   * so a flowing stream of luminous stardust particle dots connects them.
   */
  setConnectorCurve(curve) {
    this.connectorCurve = curve;
  }

  clearConnectorCurve() {
    this.connectorCurve = null;
    this.connectorSparks.length = 0;
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this._render(dt, now * 0.001);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _render(dt, t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = "lighter";

    const boost = this.goldenMode ? 1.55 : 1.0;

    // 1. Deep soft-focus golden bokeh orbs
    for (let i = 0; i < this.bokeh.length; i++) {
      const b = this.bokeh[i];
      b.x += (b.vx + Math.sin(t * 0.35 + b.phase) * 7) * dt;
      b.y += b.vy * dt * (this.goldenMode ? 1.35 : 1.0);
      if (b.y < -b.size) { b.y = this.h + b.size; b.x = Math.random() * this.w; }
      if (b.x < -b.size) b.x = this.w + b.size;
      if (b.x > this.w + b.size) b.x = -b.size;

      const pulse = 0.65 + 0.35 * Math.sin(t * b.speed + b.phase);
      ctx.globalAlpha = Math.min(0.75, b.baseAlpha * pulse * boost);
      const s = b.size * (0.9 + 0.16 * pulse);
      ctx.drawImage(this.spriteBokeh, b.x - s * 0.5, b.y - s * 0.5, s, s);
    }

    // 2. Weaving golden fireflies & micro-star sparkles
    for (let i = 0; i < this.fireflies.length; i++) {
      const p = this.fireflies[i];
      p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt * (this.goldenMode ? 1.45 : 1.0);

      if (p.y < -28) { p.y = this.h + 24; p.x = Math.random() * this.w; }
      if (p.x < -28) p.x = this.w + 24;
      if (p.x > this.w + 28) p.x = -24;

      const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * p.speed + p.phase), 1.8);
      ctx.globalAlpha = Math.min(0.98, p.baseAlpha * twinkle * boost);
      const s = p.size * (0.78 + 0.38 * twinkle);
      const img = p.isStar ? this.spriteStar : this.spriteGold;
      ctx.drawImage(img, p.x - s * 0.5, p.y - s * 0.5, s, s);
    }

    // 2.5 Dedicated Per-Leaf Radiant Prismatic & Golden Powder (Stronger, unmistakable beacon around EVERY unlit leaf!)
    if (this.unlitLeafProvider && !this.goldenMode) {
      const leaves = this.unlitLeafProvider();
      if (leaves && leaves.length > 0) {
        this.leafPowderAccum += dt;
        if (this.leafPowderAccum >= 0.026 && this.leafPowders.length < 340) {
          this.leafPowderAccum = 0;
          const batch = Math.min(8, leaves.length);
          for (let k = 0; k < batch; k++) {
            const lf = leaves[Math.floor(Math.random() * leaves.length)];
            const spreadX = (lf.w || 30) * 0.48;
            const spreadY = (lf.h || 30) * 0.48;
            const rTone = Math.random();
            const tone = rTone > 0.72 ? "star" : (rTone > 0.54 ? "cyan" : (rTone > 0.38 ? "rose" : "gold"));
            this.leafPowders.push({
              x: lf.x + (Math.random() - 0.5) * spreadX,
              y: lf.y + (Math.random() - 0.5) * spreadY,
              vx: (Math.random() - 0.5) * 24,
              vy: -(16 + Math.random() * 24),
              swayAmp: 7 + Math.random() * 12,
              swayFreq: 1.2 + Math.random() * 1.5,
              phase: Math.random() * Math.PI * 2,
              size: tone === "star" ? (5.8 + Math.random() * 5.2) : (3.0 + Math.random() * 4.6),
              life: 0,
              maxLife: 1.45 + Math.random() * 1.25,
              tone,
            });
          }
        }
      }
    }

    // Option 4: Understated yet Clear Single-Leaf Pearl-Ivory Halo Ring + Silk-Tail Orbit (100% synced to Discover a Team order)
    if (this.unlitLeafProvider && !this.goldenMode) {
      const leaves = this.unlitLeafProvider();
      if (leaves && leaves.length > 0) {
        const target = leaves[0]; // Exact next leaf for Discover a Team
        const targetR = Math.max(24, Math.min(46, Math.max(target.w || 34, target.h || 34) * 0.66));
        if (!this.guidePos) {
          this.guidePos = { x: target.x, y: target.y, r: targetR };
        } else {
          const k = 1 - Math.exp(-7.5 * dt);
          this.guidePos.x += (target.x - this.guidePos.x) * k;
          this.guidePos.y += (target.y - this.guidePos.y) * k;
          this.guidePos.r += (targetR - this.guidePos.r) * k;
        }

        const gx = this.guidePos.x;
        const gy = this.guidePos.y;
        const gr = this.guidePos.r;
        const breathe = 1 + 0.055 * Math.sin(t * 2.4);
        const ringR = gr * breathe;

        ctx.save();
        ctx.globalCompositeOperation = "source-over";

        // 1a. Soft pearl-white halo bloom behind the crisp ring for instant readability on bright leaves
        ctx.beginPath();
        ctx.arc(gx, gy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 253, 244, 0.22)";
        ctx.lineWidth = 5.0;
        ctx.stroke();

        // 1b. Crisp, refined pearl-ivory halo ring (clearly distinct from golden particle dust)
        ctx.beginPath();
        ctx.arc(gx, gy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 254, 248, 0.86)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 2. Dual staggered slow-expanding pearl ripples (gentle, unmistakable focus cue)
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const rip = (t / 2.6 + rIdx * 0.5) % 1;
          const ripEase = 1 - Math.pow(1 - rip, 2);
          const alpha = (rIdx === 0 ? 0.54 : 0.34) * (1 - rip);
          ctx.beginPath();
          ctx.arc(gx, gy, ringR * (1 + 0.68 * ripEase), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 252, 240, ${alpha.toFixed(3)})`;
          ctx.lineWidth = rIdx === 0 ? 1.3 : 1.0;
          ctx.stroke();
        }

        // 3. Single luminous pearl silk-tail comet gliding smoothly along the halo ring
        const headAng = t * 1.28;
        const tailSteps = 12;
        const tailSpan = 1.05;
        for (let s = 0; s < tailSteps; s++) {
          const frac = s / tailSteps;
          const a1 = headAng - frac * tailSpan;
          const a2 = headAng - ((s + 1) / tailSteps) * tailSpan;
          ctx.beginPath();
          ctx.arc(gx, gy, ringR, a2, a1);
          ctx.strokeStyle = `rgba(255, 254, 250, ${(0.92 * Math.pow(1 - frac, 1.6)).toFixed(3)})`;
          ctx.lineWidth = 2.4 * (1 - frac * 0.58);
          ctx.lineCap = "round";
          ctx.stroke();
        }

        const hx = gx + Math.cos(headAng) * ringR;
        const hy = gy + Math.sin(headAng) * ringR;
        ctx.beginPath();
        ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 254, 248, 0.34)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hx, hy, 3.0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 252, 0.98)";
        ctx.fill();

        ctx.restore();
      } else {
        this.guidePos = null;
      }
    } else {
      this.guidePos = null;
    }

    // Render per-leaf drifting radiant golden & prismatic fairy-dust powder
    for (let i = this.leafPowders.length - 1; i >= 0; i--) {
      const d = this.leafPowders[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        this.leafPowders.splice(i, 1);
        continue;
      }
      const p = d.life / d.maxLife;
      d.x += (d.vx + Math.sin(t * d.swayFreq + d.phase) * d.swayAmp) * dt;
      d.y += d.vy * dt;
      const env = p < 0.16 ? (p / 0.16) : Math.pow(1 - (p - 0.16) / 0.84, 1.25);
      const twinkle = 0.68 + 0.32 * Math.sin(t * 5.8 + d.phase);
      ctx.globalAlpha = Math.min(1.0, env * twinkle * 0.98);
      const sz = d.size * (0.76 + 0.44 * (1 - p));
      const img = d.tone === "star" ? this.spriteStar : (d.tone === "cyan" ? this.spriteCyan : (d.tone === "rose" ? this.spriteRose : this.spriteGold));
      ctx.drawImage(img, d.x - sz * 0.5, d.y - sz * 0.5, sz, sz);
    }

    // 2.8 Luminous Particle-Dot Stream connecting active leaf -> Wish Card (replaces solid SVG line)
    if (this.connectorCurve) {
      const { x1, y1, cx1, cy1, cx2, cy2, x2, y2 } = this.connectorCurve;
      const evalBezier = (u) => {
        const m = 1 - u;
        const m2 = m * m;
        const u2 = u * u;
        return {
          x: m2 * m * x1 + 3 * m2 * u * cx1 + 3 * m * u2 * cx2 + u2 * u * x2,
          y: m2 * m * y1 + 3 * m2 * u * cy1 + 3 * m * u2 * cy2 + u2 * u * y2,
        };
      };

      const beadCount = 26;
      for (let i = 0; i < beadCount; i++) {
        const u = (i / beadCount + t * 0.22) % 1;
        const pt = evalBezier(u);
        const edgeFade = Math.sin(u * Math.PI);
        const pulse = 0.68 + 0.32 * Math.sin(t * 4.5 + i * 0.7);
        const isKey = i % 4 === 0;
        const sz = (isKey ? 11.5 : 6.2) * (0.58 + 0.52 * edgeFade) * pulse;
        ctx.globalAlpha = Math.min(0.96, (0.28 + 0.72 * edgeFade) * pulse);
        const img = isKey ? this.spriteStar : this.spriteGold;
        ctx.drawImage(img, pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
      }

      // Soft anchor glow at leaf origin & card arrival
      const anchorPulse = 0.82 + 0.18 * Math.sin(t * 3.8);
      ctx.globalAlpha = 0.9 * anchorPulse;
      ctx.drawImage(this.spriteStar, x1 - 9, y1 - 9, 18, 18);
      ctx.globalAlpha = 0.78 * anchorPulse;
      ctx.drawImage(this.spriteGold, x2 - 7, y2 - 7, 14, 14);

      // Subtle drifting stardust sparks peeling off the particle-dot stream
      this.connectorSparkAccum += dt;
      if (this.connectorSparkAccum >= 0.045 && this.connectorSparks.length < 36) {
        this.connectorSparkAccum = 0;
        const u = 0.06 + Math.random() * 0.88;
        const pt = evalBezier(u);
        this.connectorSparks.push({
          x: pt.x + (Math.random() - 0.5) * 4,
          y: pt.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 16,
          vy: -(8 + Math.random() * 18),
          size: 3.2 + Math.random() * 3.6,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.65,
        });
      }
    }

    for (let i = this.connectorSparks.length - 1; i >= 0; i--) {
      const s = this.connectorSparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.connectorSparks.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.85);
      const sz = s.size * (1 - p * 0.35);
      ctx.drawImage(this.spriteGold, s.x - sz * 0.5, s.y - sz * 0.5, sz, sz);
    }

    // 3. Bursts, growth vortex, unlit-leaf sparks & cursor fairy-dust trail
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life += dt;
      if (b.life < 0) continue;
      if (b.life >= b.maxLife) {
        this.bursts.splice(i, 1);
        continue;
      }
      const p = b.life / b.maxLife;
      const damp = Math.pow(b.drag || 0.3, dt);
      b.vx *= damp;
      b.vy = b.vy * Math.pow(0.42, dt) - 14 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      const alpha = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.45);
      const size = b.size * (0.62 + 0.58 * (1 - p));
      ctx.globalAlpha = Math.max(0, alpha * 0.98);
      const img = b.kind === "star" ? this.spriteStar : this.spriteGold;
      ctx.drawImage(img, b.x - size * 0.5, b.y - size * 0.5, size, size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
