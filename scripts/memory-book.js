import { CARD_ART } from "./card-art.js?v=b971ffeabc49";
import { AlbumMotion } from "./album-motion.js?v=f66647f91609";

// Start the reading clock after the package opens. Only time on the visible
// page counts toward a card's duration or the letter's scroll position.
const CARD_MS = 4500;
const BOTTOM_MS = 1500;
const PAPER_PX_PER_SECOND = 16;
const CARD_LEAD_MS = 1450;

class AlbumReading {
  constructor(album) {
    this.album = album;
    this.progress = album.book.querySelector(".note-progress");
    this.frame = time => {
      if (!album.book.open) return;
      const dt = this.last == null ? 0 : Math.max(0, time - this.last);
      this.last = time;
      if (!document.hidden && !album.viewer.open) this.tick(dt);
      if (album.book.open) this.id = requestAnimationFrame(this.frame);
    };
    const interact = (element, hold) => {
      for (const event of ["wheel", "pointerdown", "touchmove"]) {
        element.addEventListener(event, hold, { passive: true });
      }
      element.addEventListener("keydown", event => {
        if (["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", " "].includes(event.key)) hold();
      });
    };
    interact(album.paper, () => this.letterWait = 2400);
    interact(album.note, () => {
      this.cardWait = 2400;
      this.atBottom = 0;
    });
    album.book.addEventListener("pointerdown", event => {
      this.held = event.target.closest(".memory-album, .memory-letter");
    });
    const release = () => { this.held = null; };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", () => { this.last = null; release(); });
  }

  start() {
    this.stop();
    this.resetCard();
    this.last = null;
    this.id = requestAnimationFrame(this.frame);
  }

  stop() {
    if (this.id != null) cancelAnimationFrame(this.id);
    this.id = null;
    this.held = null;
  }

  resetCard() {
    this.elapsed = 0;
    this.cardWait = 0;
    this.atBottom = 0;
    this.cardY = 0;
    this.album.note.scrollTop = 0;
    this.progress.style.transform = "scaleX(0)";
  }

  resetLetter() {
    this.letterY = 0;
    this.letterWait = 550;
  }

  tick(dt) {
    const a = this.album;
    if (a.motion.reduced.matches && !a.motion.optIn) return;
    const selection = window.getSelection();
    const busy = el => el === this.held || (selection && !selection.isCollapsed && el.contains(selection.anchorNode));

    if (!a.letter.hidden && !a.motion.folding && !busy(a.paper.parentElement)) {
      if (this.letterWait > 0) {
        this.letterWait -= dt;
        this.letterY = a.paper.scrollTop;
      } else {
        const bottom = a.paper.scrollHeight - a.paper.clientHeight;
        if (this.letterY < bottom) {
          this.letterY = Math.min(bottom, this.letterY + Math.min(dt, 100) * PAPER_PX_PER_SECOND / 1000);
          if (Math.round(this.letterY) !== a.paper.scrollTop) a.paper.scrollTop = Math.round(this.letterY);
        }
      }
    }

    if (a.motion.pack || (a.narrow.matches && (!a.letter.hidden || a.motion.folding)) ||
        busy(a.album) || a.motion.dragged || a.motion.snap) return;
    if (this.cardWait > 0) {
      this.cardWait -= dt;
      this.cardY = a.note.scrollTop;
      return;
    }

    this.elapsed += dt;
    const end = a.index ? Math.max(0, a.note.scrollHeight - a.note.clientHeight) : 0;
    let fraction;
    if (end <= 1) {
      // The cover and every message that fits use the same interval.
      fraction = this.elapsed / CARD_MS;
      if (fraction >= 1) return a.showCard(a.index + 1, true, true);
    } else {
      // Measure the rendered card, not its character count. Allow the heading
      // and the first lines to settle, and show the last line for a full 1.5 s.
      const speed = Math.max(36, end / 8.8);
      const lead = Math.min(this.elapsed, CARD_LEAD_MS);
      const started = this.elapsed > CARD_LEAD_MS && !a.motion.slide;
      if (started && a.note.scrollTop >= end - .5) {
        this.atBottom += dt;
        if (this.atBottom >= BOTTOM_MS) return a.showCard(a.index + 1, true, true);
      } else if (started) {
        this.atBottom = 0;
        this.cardY = Math.min(end, this.cardY + Math.min(dt, this.elapsed - lead, 100) * speed / 1000);
        if (Math.round(this.cardY) !== a.note.scrollTop) a.note.scrollTop = Math.round(this.cardY);
      }
      fraction = (lead + a.note.scrollTop * 1000 / speed + this.atBottom) /
        (CARD_LEAD_MS + end * 1000 / speed + BOTTOM_MS);
    }
    this.progress.style.transform = "scaleX(" + Math.min(1, fraction) + ")";
  }
}

/** One department, one discovered leaf. Browsing the album never advances the tree. */
export class MemoryBook {
  constructor({ onDismiss, onContinue }) {
    this.book = document.getElementById("memory-book");
    this.viewer = document.getElementById("memory-viewer");
    const find = selector => this.book.querySelector(selector);
    this.paper = find(".memory-paper");
    this.letter = find("#memory-text");
    this.envelope = find(".memory-envelope");
    this.fold = find(".memory-fold");
    this.image = find(".memory-image img");
    this.album = find(".memory-album");
    this.note = find(".memory-note");
    this.original = find(".note-original");
    this.enlarge = find(".memory-enlarge");
    find(".note-divider").append(find(".memory-branch").cloneNode(true));
    this.portraits = find(".memory-portraits");
    this.caption = find(".memory-caption");
    this.viewport = this.viewer.querySelector(".memory-viewport");
    this.zoom = this.viewer.querySelector(".memory-zoom");
    this.fullImage = this.viewport.querySelector("img");
    this.narrow = window.matchMedia("(max-width: 740px)");
    this.motion = new AlbumMotion(this.book, this.viewer);
    this.reading = new AlbumReading(this);
    this.narrow.addEventListener?.("change", () => this.labelFold());
    this.replay = find(".memory-replay");
    this.replay.onclick = () => {
      // An explicit replay also lets reduced-motion users opt into the effects.
      this.motion.optIn = true;
      this.motion.stop();
      this.setLetter(false, false);
      this.showCard(0, false);
      this.reveal();
    };
    find(".memory-close").onclick = onDismiss;
    find(".memory-department-next").onclick = onContinue;
    this.envelope.onclick = () => this.setLetter(true);
    this.fold.onclick = () => this.setLetter(this.letter.hidden);
    this.caption.onclick = () => this.showCard(this.index ? 0 : 1);
    find(".memory-image").onclick = this.original.onclick = this.enlarge.onclick = () => {
      this.motion.stop();
      this.updateViewer();
      this.viewer.showModal();
    };
    this.viewer.querySelector(".memory-close").onclick = () => this.viewer.close();
    this.viewer.addEventListener("close", () => {
      if (!this.book.open || this.motion.pack) return;
      this.motion.stop();
      this.reading.resetCard();
      (this.index ? this.original : this.enlarge).focus({ preventScroll: true });
    });
    this.zoom.onclick = () => this.setZoom(!this.viewport.classList.contains("zoomed"));
    // On wide screens, a reader can drag a magnified card as well as scroll.
    let drag = null;
    let panned = false;
    this.fullImage.onpointerdown = e => {
      panned = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || !this.viewport.classList.contains("zoomed")) return;
      drag = { x: e.clientX, y: e.clientY, left: this.viewport.scrollLeft, top: this.viewport.scrollTop };
      this.fullImage.setPointerCapture(e.pointerId);
    };
    this.fullImage.onpointermove = e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) panned = true;
      if (panned) {
        this.viewport.scrollLeft = drag.left - dx;
        this.viewport.scrollTop = drag.top - dy;
      }
    };
    this.fullImage.onlostpointercapture = () => { drag = null; };
    this.fullImage.onclick = e => {
      if (panned) return;
      const rect = this.fullImage.getBoundingClientRect();
      this.setZoom(!this.viewport.classList.contains("zoomed"),
        (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    };

    // Let the native topmost dialog handle Escape, including mobile back gestures.
    this.book.addEventListener("cancel", event => {
      event.preventDefault();
      if (!this.letter.hidden) this.setLetter(false);
      else onDismiss();
    });
    for (const dialog of [this.book, this.viewer]) {
      dialog.querySelector(".memory-prev").onclick = () => this.showCard(this.index - 1);
      dialog.querySelector(".memory-forward").onclick = () => this.showCard(this.index + 1);
      dialog.addEventListener("keydown", event => {
        if (this.motion.pack || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        if (dialog === this.viewer && this.viewport.classList.contains("zoomed")) return;
        if (dialog === this.book && this.narrow.matches && !this.letter.hidden) return;
        event.preventDefault();
        this.showCard(this.index + (event.key === "ArrowRight" ? 1 : -1));
      });
    }
    this.bindSwipe(find(".memory-stage"));
    this.bindSwipe(this.viewport);
  }

  open(wish, badge, nextLabel) {
    this.motion.optIn = false;
    const { cover, cards } = wish.memoryBook;
    this.pages = [{ name: "封面", src: cover }, ...cards];
    const [title, subtitle, ...paragraphs] = wish.message.split("\n\n");
    const set = (selector, value) => { this.book.querySelector(selector).textContent = value; };
    set(".memory-index", badge);
    set("#memory-department", wish.department);
    set(".memory-division", wish.division);
    set(".memory-department-next", nextLabel);
    set(".memory-heading h3", title);
    set(".memory-heading p", subtitle);
    set(".memory-addressee", paragraphs[0]);

    this.letter.replaceChildren(...paragraphs.map(text => {
      const p = document.createElement("p");
      p.textContent = text;
      if (/^[A-Za-z]/.test(text)) p.lang = "en";
      return p;
    }));
    this.portraits.replaceChildren(...cards.map(({ name, x, y }, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "查看 " + name + " 的祝福");
      button.title = name;
      button.style.left = x + "%";
      button.style.top = y + "%";
      button.onclick = () => {
        this.showCard(i + 1);
        this.caption.focus({ preventScroll: true });
      };
      return button;
    }));
    this.setLetter(false, false);
    this.showCard(0, false);
    this.book.showModal();
    this.reveal();
  }

  reveal() {
    this.reading.stop();
    const opening = this.motion.unwrap(this.pages[0].src);
    this.opening = opening;
    const openLetter = () => {
      // Ignore a previous run that ended because the book closed or restarted.
      if (this.opening !== opening || !this.book.open) return;
      this.opening = null;
      this.setLetter(true, true, true);
      this.reading.start();
    };
    // Natural completion and tapping to skip share the very same handoff.
    // No timeout or extra animation frame between the pack and the seal.
    if (opening) opening.then(openLetter);
    else openLetter();
  }

  close() {
    this.opening = null;
    this.reading.stop();
    this.motion.stop();
    if (this.viewer.open) this.viewer.close();
    if (this.book.open) this.book.close();
  }

  labelFold() {
    const open = !this.letter.hidden;
    this.fold.querySelector("span").textContent = this.narrow.matches
      ? (open ? "看祝福卡" : "读联名信") : (open ? "收起信纸" : "展开信纸");
  }

  setLetter(open, animate = true, automatic = false) {
    if (animate && open === this.letter.hidden) {
      this.motion.fold(open, this.paper, this.envelope, () => this.setLetter(open, false, automatic));
      return;
    }
    this.book.classList.toggle("reading", open);
    this.letter.hidden = !open;
    this.envelope.hidden = open;
    this.envelope.setAttribute("aria-expanded", String(open));
    this.fold.setAttribute("aria-expanded", String(open));
    this.labelFold();
    this.reading.resetLetter();
    this.paper.tabIndex = open ? 0 : -1;
    this.paper.scrollTop = 0;
    if (this.book.open && (!automatic || this.narrow.matches || document.activeElement === this.envelope)) {
      const target = open ? this.paper : this.narrow.matches ? this.fold : this.envelope;
      target.focus({ preventScroll: true });
    }
  }

  renderNote(page) {
    const isNote = this.index !== 0;
    this.note.hidden = !isNote;
    this.image.parentElement.hidden = isNote;
    this.enlarge.hidden = isNote;
    this.original.hidden = !isNote;
    if (!isNote) return;
    const { text, name, signature, word } = page;
    const art = CARD_ART.get(page.src);
    const portrait = document.createElement("img");
    portrait.alt = "";
    portrait.draggable = false;
    this.note.querySelector(".note-portrait").replaceChildren(portrait);
    // The little WebP spans the same circle as the original poster, with 2px bleed.
    const display = (src, [cx, cy, width]) => {
      const diameter = page.portrait[2];
      portrait.style.width = 100 * width / diameter + "%";
      portrait.style.left = (50 - 100 * cx / diameter) + "%";
      portrait.style.top = (50 - 100 * cy / diameter) + "%";
      portrait.src = src;
    };
    const original = () => {
      portrait.onerror = () => { portrait.hidden = true; };
      display(page.src, [page.portrait[0], page.portrait[1], 941]);
    };
    if (art?.box) {
      portrait.onerror = original;
      display(art.src, art.box);
    } else original();
    portrait.parentElement.dataset.initial = name[0];
    this.note.classList.toggle("detailed", text.length > 100);
    this.note.classList.toggle("brief", text.length < 70);
    this.note.querySelector("h3").textContent = word;
    this.note.querySelector(".note-from").textContent = "From " + name + (signature ? " · " + signature : "");
    this.note.setAttribute("aria-label", name + " · " + word);
    this.note.querySelector(".note-copy").replaceChildren(...text.split("\n\n").map(line => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }));
  }

  showCard(index, animate = true, automatic = false) {
    const moveFocus = !this.viewer.open && (this.portraits.contains(document.activeElement)
      || [this.note, this.original, this.enlarge, this.image.parentElement].includes(document.activeElement));
    const count = this.pages.length;
    const current = this.index;
    const next = (index + count) % count;
    const side = next === 0 && current > 1 && index !== count ? -1 : index > current ? 1 : -1;
    const snapshot = animate && current !== next ? this.motion.capture(this.image, side) : null;
    this.index = next;
    const page = this.pages[this.index];
    this.image.alt = this.index ? page.name + " · " + page.word : "The Olive Tree of Memories · 二级市场团队封面";
    if (!this.index && this.image.getAttribute("src") !== page.src) this.image.src = page.src;
    this.portraits.hidden = this.index !== 0;
    this.book.classList.toggle("cover", !this.index);
    this.renderNote(page);
    this.reading.resetCard();
    this.caption.setAttribute("aria-live", automatic ? "off" : "polite");
    if (moveFocus) this.caption.focus({ preventScroll: true });
    this.caption.querySelector("span").textContent = this.index
      ? page.name + " · " + page.word : "封面 · " + (count - 1) + " 张祝福卡";
    this.caption.querySelector("small").textContent = this.index
      ? String(this.index).padStart(2, "0") + " / " + (count - 1) + "　回到封面" : "轻点头像或翻页，读我们的祝福";
    this.caption.title = this.index ? "回到封面" : "打开第一张卡片";
    if (this.viewer.open) this.updateViewer();
    this.motion.turn(snapshot, this.caption, automatic);
    // Only fetch this album after the leaf opens and warm just the next page.
    this.upcoming = new Image();
    this.upcoming.fetchPriority = "low";
    const upcoming = this.pages[(this.index + 1) % count].src;
    if (!window.navigator.connection?.saveData) this.upcoming.src = CARD_ART.get(upcoming)?.src || upcoming;
  }

  updateViewer() {
    this.fullImage.src = this.pages[this.index].src;
    this.fullImage.alt = this.image.alt;
    this.viewer.querySelector(".memory-viewer-title").textContent = this.pages[this.index].name
      + (this.index ? "  ·  " + this.index + " / " + (this.pages.length - 1) : "");
    this.setZoom(false);
  }

  setZoom(zoomed, x = 0.5, y = 0.5) {
    this.motion.finish("slide");
    this.viewport.classList.toggle("zoomed", zoomed);
    this.zoom.textContent = zoomed ? "适屏" : "放大";
    this.zoom.setAttribute("aria-pressed", String(zoomed));
    const frame = this.viewport;
    frame.scrollLeft = zoomed ? x * frame.scrollWidth - frame.clientWidth / 2 : 0;
    frame.scrollTop = zoomed ? y * frame.scrollHeight - frame.clientHeight / 2 : 0;
  }

  bindSwipe(area) {
    let start = null;
    area.addEventListener("touchstart", e => {
      start = e.touches.length === 1 && !area.classList.contains("zoomed") ? e.touches[0] : null;
    }, { passive: true });
    area.addEventListener("touchmove", e => {
      if (!start || e.touches.length !== 1) {
        start = null;
        this.motion.releaseDrag(true);
        return;
      }
      const dx = e.touches[0].clientX - start.clientX;
      const dy = e.touches[0].clientY - start.clientY;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        this.motion.drag(area === this.viewport ? this.fullImage : this.motion.face, dx);
      }
    }, { passive: true });
    area.addEventListener("touchcancel", () => {
      start = null;
      this.motion.releaseDrag(true);
    });
    area.addEventListener("touchend", e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.35) {
        if (this.motion.dragged && e.cancelable) e.preventDefault();
        this.motion.releaseDrag(true);
        return;
      }
      if (e.cancelable) e.preventDefault();
      this.showCard(this.index + (dx < 0 ? 1 : -1));
    }, { passive: false });
  }
}
