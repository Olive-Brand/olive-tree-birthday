import { AlbumMotion } from "./album-motion.js";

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
    this.portraits = find(".memory-portraits");
    this.caption = find(".memory-caption");
    this.viewport = this.viewer.querySelector(".memory-viewport");
    this.zoom = this.viewer.querySelector(".memory-zoom");
    this.fullImage = this.viewport.querySelector("img");
    this.narrow = window.matchMedia("(max-width: 740px)");
    this.motion = new AlbumMotion(this.book, this.viewer);
    this.replay = find(".memory-replay");
    this.replay.onclick = () => {
      // An explicit replay also lets reduced-motion users opt into the effects.
      this.motion.optIn = true;
      this.motion.stop();
      this.setLetter(false, false);
      this.showCard(0, false);
      this.motion.unwrap(this.pages[0].src);
    };
    find(".memory-close").onclick = onDismiss;
    find(".memory-department-next").onclick = onContinue;
    this.envelope.onclick = () => this.setLetter(true);
    this.fold.onclick = () => this.setLetter(this.letter.hidden);
    this.caption.onclick = () => this.showCard(this.index ? 0 : 1);
    find(".memory-image").onclick = find(".memory-enlarge").onclick = () => {
      this.motion.stop();
      this.updateViewer();
      this.viewer.showModal();
    };
    this.viewer.querySelector(".memory-close").onclick = () => this.viewer.close();
    this.viewer.addEventListener("close", () => this.motion.stop());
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
        if (event.altKey || event.ctrlKey || event.metaKey) return;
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
    this.motion.unwrap(cover);
  }

  close() {
    this.motion.stop();
    if (this.viewer.open) this.viewer.close();
    if (this.book.open) this.book.close();
  }

  setLetter(open, animate = true) {
    if (animate && open === this.letter.hidden) {
      this.motion.fold(open, this.paper, this.envelope, () => this.setLetter(open, false));
      return;
    }
    this.book.classList.toggle("reading", open);
    this.letter.hidden = !open;
    this.envelope.hidden = open;
    this.envelope.setAttribute("aria-expanded", String(open));
    this.fold.setAttribute("aria-expanded", String(open));
    this.fold.querySelector("span").textContent = open ? "收起信纸" : "展开信纸";
    this.paper.tabIndex = open ? 0 : -1;
    this.paper.scrollTop = 0;
    if (this.book.open) {
      const target = open ? this.paper : this.narrow.matches ? this.fold : this.envelope;
      target.focus({ preventScroll: true });
    }
  }

  showCard(index, animate = true) {
    const count = this.pages.length;
    const current = this.index;
    const next = (index + count) % count;
    const side = next === 0 && current > 1 && index !== count ? -1 : index > current ? 1 : -1;
    const snapshot = animate && current !== next ? this.motion.capture(this.image, side) : null;
    this.index = next;
    const page = this.pages[this.index];
    this.image.alt = this.index ? page.name + " · " + page.word : "The Olive Tree of Memories · 二级市场团队封面";
    this.image.src = page.src;
    this.portraits.hidden = this.index !== 0;
    this.book.classList.toggle("cover", !this.index);
    this.caption.querySelector("span").textContent = this.index
      ? page.name + " · " + page.word : "封面 · " + (count - 1) + " 张祝福卡";
    this.caption.querySelector("small").textContent = this.index
      ? String(this.index).padStart(2, "0") + " / " + (count - 1) + "　回到封面" : "轻点头像或翻页，读我们的祝福";
    this.caption.title = this.index ? "回到封面" : "打开第一张卡片";
    if (this.viewer.open) this.updateViewer();
    this.motion.turn(snapshot, this.caption);
    // Only fetch this album after the leaf opens and warm just the next page.
    this.upcoming = new Image();
    this.upcoming.fetchPriority = "low";
    this.upcoming.src = this.pages[(this.index + 1) % count].src;
  }

  updateViewer() {
    this.fullImage.src = this.image.src;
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
