/*
 * These paper layers are temporary. The underlying, accessible album commits its
 * destination immediately, so any new gesture can safely finish a motion early.
 */
const PAPER_EASE = "cubic-bezier(.4,0,.2,1)";
const PAPER_LAND = "cubic-bezier(.18,.78,.22,1)";
const bounds = el => el.getBoundingClientRect();

function layer(parent, className, tag = "div") {
  const node = document.createElement(tag);
  node.className = className;
  node.setAttribute("aria-hidden", "true");
  parent.append(node);
  return node;
}

function place(node, rect, parent) {
  Object.assign(node.style, {
    left: (rect.left - parent.left) + "px", top: (rect.top - parent.top) + "px",
    width: rect.width + "px", height: rect.height + "px",
  });
}

// All pieces share a clock. Reverse playback mirrors the delays as well as the frames.
class PaperSequence {
  constructor(cleanup, reverseAt = 0) {
    this.settled = new Promise(resolve => { this.resolve = resolve; });
    this.cleanup = cleanup;
    this.reverseAt = reverseAt;
    this.tracks = [];
  }
  add(node, frames, duration, delay = 0, easing = PAPER_EASE) {
    const speed = this.reverseAt ? .72 : (this.speed ?? 1);
    const start = this.reverseAt ? this.reverseAt - delay - duration : delay;
    this.tracks.push(node.animate(frames, {
      duration: duration * speed, delay: Math.max(0, start) * speed, fill: "both", easing,
      direction: this.reverseAt ? "reverse" : "normal",
    }));
  }
  play() {
    Promise.all(this.tracks.map(track => track.finished))
      .then(() => this.finish(), () => this.finish());
  }
  finish() {
    if (!this.cleanup) return;
    const release = this.cleanup;
    this.cleanup = null;
    this.tracks.forEach(a => a.cancel());
    this.tracks.length = 0;
    release();
    this.resolve();
  }
}

export class AlbumMotion {
  constructor(book, viewer) {
    this.book = book;
    this.viewer = viewer;
    this.packet = book.querySelector(".memory-packet");
    this.face = book.querySelector(".memory-print");
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.packet.onclick = () => this.finish("pack");
    this.packet.querySelector(".pack-stamp").append(book.querySelector(".memory-seal svg").cloneNode(true));
    for (let i = 0; i < 14; i++) layer(this.packet.querySelector(".pack-stack"), "pack-spark", "span");
    this.reduced.addEventListener?.("change", () => { this.optIn = false; this.stop(); });
    window.addEventListener("resize", () => this.stop(), { passive: true });
  }
  get enabled() {
    return (!this.reduced.matches || this.optIn) && this.book.open &&
      typeof this.book.animate === "function" && bounds(this.book).width > 0;
  }
  sequence(key, cleanup, reverseAt) {
    this.finish(key);
    const seq = new PaperSequence(() => {
      if (this[key] === seq) this[key] = null;
      cleanup();
    }, reverseAt);
    if (key === "folding" && !reverseAt) seq.speed = .8;
    this[key] = seq;
    return seq;
  }
  finish(key) { this[key]?.finish(); }
  stop() {
    for (const key of ["pack", "slide", "folding", "snap"]) this.finish(key);
    this.releaseDrag();
  }

  unwrap(src) {
    this.stop();
    if (!this.enabled) return;
    const packet = this.packet;
    const pages = this.book.querySelector(".memory-pages");
    const art = packet.querySelector(".pack-face img");
    const stack = packet.querySelector(".pack-stack");
    art.src = src;
    packet.hidden = false;
    const to = bounds(this.face);
    const from = bounds(stack);
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    const scale = to.width / from.width;
    const arrive = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    packet.focus({ preventScroll: true });
    pages.inert = true;
    pages.style.visibility = "hidden";
    this.face.style.visibility = "hidden";
    let timer;
    const seq = this.sequence("pack", () => {
      window.clearTimeout(timer);
      const restoreFocus = document.activeElement === packet;
      packet.hidden = true;
      pages.inert = false;
      pages.style.visibility = this.face.style.visibility = "";
      if (restoreFocus) this.book.querySelector(".memory-forward").focus({ preventScroll: true });
    });
    // Lift the wrapped stack immediately, even while the artwork decodes.
    seq.add(stack, [
      { opacity: 0, transform: "translateY(24%) rotate(-9deg) scale(.68)" },
      { opacity: 1, transform: "translateY(-2%) rotate(1.5deg) scale(1.025)", offset: .74 },
      { opacity: 1, transform: "none" },
    ], 570, 0, PAPER_LAND);
    const start = () => {
      if (this.pack !== seq || seq.tracks.length > 1) return;
      window.clearTimeout(timer);
      pages.style.visibility = "";
      seq.add(packet.querySelector(".pack-gloss"), [
        { transform: "translateX(-95%)" }, { transform: "translateX(95%)" },
      ], 690, 235);
      seq.add(packet.querySelector(".pack-stamp"), [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: "translate(-50%,-48%) scale(.90) rotate(-9deg)", offset: .23 },
        { transform: "translate(-45%,-78%) scale(1.32) rotate(14deg)", opacity: 1, offset: .58 },
        { transform: "translate(-28%,-160%) scale(1.55) rotate(39deg)", opacity: 0 },
      ], 480, 650);
      packet.querySelectorAll(".pack-spark").forEach((spark, i) => {
        const angle = i * 2.4;
        const r = from.width * (.18 + .05 * (i % 4));
        seq.add(spark, [
          { opacity: 0, transform: "scale(.2)" },
          { opacity: 1, offset: .32 },
          { opacity: 0, transform: `translate(${r * Math.cos(angle)}px,${r * Math.sin(angle) - 24}px) rotate(80deg) scale(.35)` },
        ], 460 + i % 3 * 70, 850 + i % 4 * 32, PAPER_LAND);
      });
      for (const side of [-1, 1]) {
        const ribbon = packet.querySelector(side < 0 ? ".ribbon-left" : ".ribbon-right");
        const backing = packet.querySelector(side < 0 ? ".pack-back-left" : ".pack-back-right");
        seq.add(ribbon, [
          { transform: "none", opacity: 1 },
          { transform: `perspective(720px) translateX(${side * 19}%) rotateY(${side * 48}deg) rotate(${side * 7}deg)`, opacity: 1, offset: .46 },
          { transform: `perspective(720px) translate(${side * 85}%,68%) rotateY(${side * 125}deg) rotate(${side * 26}deg)`, opacity: 0 },
        ], 560, 846 + 30 * side);
        seq.add(backing, [
          { transform: `rotate(${side * 4}deg)`, opacity: 1 },
          { transform: `translate(${side * 22}%,-5%) rotate(${side * 17}deg)`, opacity: 1, offset: .42 },
          { transform: arrive + ` rotate(${side * 2}deg)`, opacity: 1, offset: .94 },
          { transform: arrive + ` rotate(${side * 2}deg)`, opacity: 0 },
        ], 950, 985);
      }
      seq.add(packet.querySelector(".pack-face"), [
        { transform: "none" },
        { transform: "perspective(1100px) translateY(-8%) rotateX(-11deg) rotateZ(-3deg) scale(1.06)", offset: .34 },
        { transform: arrive },
      ], 810, 1140);
      seq.add(pages, [
        { opacity: 0, transform: "perspective(1600px) rotateX(12deg) scale(.76)" },
        { opacity: 1, transform: "none" },
      ], 620, 1220);
      if (!window.matchMedia("(max-width: 740px)").matches) {
        seq.add(this.book.querySelector(".memory-letter"), [
          { opacity: 0, transform: "perspective(1200px) rotateY(-58deg) translateX(-15%)", transformOrigin: "left center" },
          { opacity: 1, transform: "none", transformOrigin: "left center" },
        ], 600, 1380);
      }
      seq.play();
    };
    // Avoid playing the whole reveal over a blank cover on slow connections.
    if (art.complete && art.naturalWidth) start();
    else if (art.decode) {
      timer = window.setTimeout(start, 450);
      art.decode().then(start, start);
    } else start();
    return seq.settled;
  }

  capture(image, direction) {
    this.finish("pack");
    this.finish("slide");
    this.finish("snap");
    const expanded = this.viewer.open;
    const target = expanded ? this.viewer.querySelector(".memory-viewport img") : this.face;
    const drag = target.style.transform;
    target.style.transform = "";
    this.releaseDrag();
    if (!this.enabled || !image.getAttribute("src")) return null;
    const host = expanded ? this.viewer : this.face.parentElement;
    const box = bounds(target);
    if (!box.width || !box.height) return null;
    const note = this.face.querySelector(".memory-note");
    const hasNote = !expanded && !note.hidden;
    const card = layer(host, "card-leaving", hasNote ? "div" : "img");
    place(card, box, bounds(host));
    if (hasNote) {
      // Animate the exact text layout being read, including its scroll position.
      const copy = note.cloneNode(true);
      copy.removeAttribute("tabindex");
      card.inert = true;
      card.append(copy);
      copy.scrollTop = note.scrollTop;
    } else {
      card.src = image.src;
      card.alt = "";
    }
    return { card, target, direction, drag, expanded };
  }

  turn(snapshot, caption, automatic = false) {
    if (!snapshot) return;
    const { card, target, direction: side, drag, expanded } = snapshot;
    const seq = this.sequence("slide", () => card.remove());
    seq.add(card, [
      { transform: drag || "none", opacity: 1 },
      { transform: `perspective(1050px) translate3d(${-side * 29}%,-7%,36px) rotateY(${side * 19}deg) rotateZ(${-side * 9}deg)`, opacity: 1, offset: .50 },
      { transform: `perspective(1050px) translate3d(${-side * 87}%,2%,0) rotateY(${side * 56}deg) rotateZ(${-side * 16}deg)`, opacity: 0 },
    ], automatic ? 510 : 560);
    seq.add(target, [
      { transform: `perspective(1100px) translate3d(${side * 24}%,5%,-105px) rotateY(${-side * 22}deg) rotateZ(${side * 7}deg)`, opacity: .45 },
      { transform: `perspective(1100px) translate3d(${side * 8}%,-2%,0) rotateY(${-side * 8}deg) rotateZ(${side * 2}deg)`, opacity: 1, offset: .63 },
      { transform: "none", opacity: 1 },
    ], automatic ? 570 : 610);
    seq.add(expanded ? this.viewer.querySelector(".memory-viewer-title") : caption,
      [{ transform: `translateX(${side * 16}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], 320, 180, PAPER_LAND);
    seq.play();
  }

  drag(target, dx) {
    if (!this.enabled) return;
    this.finish("slide");
    this.finish("snap");
    this.dragged = target;
    const fraction = Math.max(-.46, Math.min(.46, dx / (target.offsetWidth || 320)));
    target.style.transform = `perspective(1100px) translateX(${fraction * 80}%) rotateY(${-fraction * 25}deg) rotateZ(${fraction * 15}deg)`;
    target.classList.add("is-dragging");
  }
  releaseDrag(animate = false) {
    const el = this.dragged;
    if (!el) return;
    this.dragged = null;
    const old = el.style.transform;
    el.style.transform = "";
    el.classList.remove("is-dragging");
    if (animate && this.enabled) {
      const seq = this.sequence("snap", () => {});
      seq.add(el, [{ transform: old }, { transform: "none" }], 320, 0, PAPER_LAND);
      seq.play();
    }
  }

  // Capture the closed and open geometry on either side of the layout change.
  fold(open, paper, envelope, commit) {
    this.finish("folding");
    if (!this.enabled) { commit(); return; }
    const spread = paper.closest(".memory-spread");
    const narrow = window.matchMedia("(max-width: 740px)").matches;
    if (narrow) {
      this.finish("pack");
      this.finish("slide");
    }
    let jacket, sheet, copy, scroll;
    const measureSheet = () => {
      sheet = bounds(paper);
      scroll = paper.scrollTop;
      copy = paper.cloneNode(true);
      copy.removeAttribute("id");
      copy.removeAttribute("tabindex");
      copy.querySelectorAll("[id], button").forEach(el => {
        if (el.tagName === "BUTTON") el.remove();
        else el.removeAttribute("id");
      });
    };
    if (open) jacket = bounds(envelope);
    else measureSheet();
    commit();
    if (open) measureSheet();
    else jacket = bounds(envelope);
    const { width: w, height: h } = sheet;
    if (!w || !h) return;
    const flight = layer(spread, "memory-flight");
    flight.inert = true;
    place(flight, sheet, bounds(spread));
    const wash = layer(flight, "flight-wash");
    const back = layer(flight, "flight-envelope");
    const flap = layer(back, "memory-flap", "span");
    const inside = layer(flight, "fold-model reading");
    const pocket = layer(flight, "flight-front");
    layer(pocket, "flight-pocket");
    const seal = envelope.querySelector(".memory-seal").cloneNode(true);
    const address = envelope.querySelector(".memory-addressee").cloneNode(true);
    const label = envelope.querySelector(".memory-open-label").cloneNode(true);
    pocket.append(address, seal, label);
    // Mobile has a letter button rather than a permanently visible envelope.
    if (narrow || !jacket.width) {
      const width = Math.min(w * .85, h * .88);
      jacket = { left: sheet.left + (w - width) / 2, top: sheet.top + h * .54 - width / 3.36,
        width, height: width / 1.68 };
    }
    place(back, jacket, sheet);
    place(pocket, jacket, sheet);
    const seq = this.sequence("folding", () => flight.remove(), open ? 0 : 1640);
    const surfaces = [];
    let hinge = inside;
    for (let i = 0; i < 3; i++) {
      // Each new panel is a child of the previous one: their shared edges stay joined.
      hinge = layer(hinge, "fold-panel");
      const face = layer(hinge, "fold-front");
      const page = copy.cloneNode(true);
      page.style.top = (-100 * i) + "%";
      face.append(page);
      surfaces.push(page);
      const shade = layer(face, "fold-shade");
      layer(hinge, "fold-back");
      if (i) {
        seq.add(hinge, [
          { transform: `rotateX(${i === 1 ? -172 : 171}deg)` },
          { transform: "rotateX(0deg)" },
        ], 625, i === 1 ? 760 : 1000);
      }
      seq.add(shade, [{ opacity: i === 1 ? 1 : .68 }, { opacity: 0 }], 480, 675 + i * 160);
    }
    if (scroll) surfaces.forEach(page => { page.scrollTop = scroll; });
    const cx = jacket.left - sheet.left + (jacket.width - w) / 2;
    const top = jacket.top - sheet.top;
    const s = Math.min(.9 * jacket.width / w, jacket.height * 2.75 / h);
    const lift = Math.max(5, top - h * s / 3 - 12);
    seq.add(wash, [{ opacity: 1 }, { opacity: 1, offset: .92 }, { opacity: 0 }], 1640);
    // Start lifting the seal as soon as the pack lands, even on phones.
    for (const part of [back, pocket]) {
      seq.add(part, [
        { opacity: 1, transform: narrow ? "translateY(14%) rotate(-4deg) scale(.9)" : "none" },
        { opacity: 1, transform: "none", offset: .19 },
        { opacity: 1, transform: "none", offset: .57 },
        { opacity: 0, transform: "translateY(105%) rotate(5deg)" },
      ], 1110, 0, "linear");
    }
    seq.add(seal, [
      { opacity: 1, transform: "translate(-50%,-50%) rotate(-8deg)" },
      { opacity: 1, transform: "translate(-50%,-76%) rotate(10deg) scale(1.32)", offset: .54 },
      { opacity: 0, transform: "translate(-16%,-158%) rotate(42deg) scale(1.42)" },
    ], 355);
    seq.add(flap, [
      { transform: "rotateX(0deg)" }, { transform: "rotateX(176deg)" },
    ], 430, 183);
    for (const node of [address, label]) seq.add(node, [{ opacity: 1 }, { opacity: 0 }], 180, 105);
    seq.add(inside, [
      { opacity: 0, transform: `translate(${cx}px,${top + jacket.height * .18}px) scale(${s})` },
      { opacity: 1, transform: `translate(${cx}px,${top - jacket.height * .1}px) scale(${s})`, offset: .18 },
      { opacity: 1, transform: `translate(${cx}px,${lift}px) rotate(-2deg) scale(${s})`, offset: .54 },
      { opacity: 1, transform: "none" },
    ], 690, 405);
    seq.add(inside.firstElementChild, [
      { opacity: 1 }, { opacity: 0 },
    ], 100, 1540);
    seq.play();
  }
}
