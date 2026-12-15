import { OLIVE_WISHES } from "./wishes-data.js?v=80436ee0f761";
import { StardustEngine } from "./particles.js";
import { MemoryBook } from "./memory-book.js?v=080dd7d14515";
import { mountWishFilm } from "./wish-film.js?v=ca0872824594";
import { BrandBook } from "./brand-book.js?v=2999d5f8500d";
import { OliveAudio } from "./audio.js";

const TOTAL_LEAVES = OLIVE_WISHES.length; // 22
const SVG_NS = "http://www.w3.org/2000/svg";
const IMG_W = 2720;
const IMG_H = 1530;

/** A single photo can be read at full size without starting the secondary album. */
function bindPhotoViewer(trigger, viewer, currentPhoto) {
  const pane = viewer.querySelector(".memory-viewport");
  const zoom = viewer.querySelector(".memory-zoom");
  const title = viewer.querySelector(".memory-viewer-title");
  function setZoom(large, x = .5, y = .5) {
    pane.classList.toggle("zoomed", large);
    zoom.textContent = large ? "适屏" : "放大";
    zoom.setAttribute("aria-pressed", String(large));
    pane.scrollLeft = large ? x * pane.scrollWidth - pane.clientWidth / 2 : 0;
    pane.scrollTop = large ? y * pane.scrollHeight - pane.clientHeight / 2 : 0;
  }
  trigger.onclick = () => {
    const source = currentPhoto();
    if (trigger.hidden || !source.classList.contains("is-ready")) return;
    const image = new Image();
    image.src = source.src;
    image.alt = source.alt;
    image.draggable = false;
    image.onclick = event => {
      const box = image.getBoundingClientRect();
      setZoom(!pane.classList.contains("zoomed"),
        (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    };
    pane.replaceChildren(image);
    title.textContent = trigger.getAttribute("aria-label");
    viewer.showModal();
    setZoom(false);
  };
  zoom.onclick = () => setZoom(!pane.classList.contains("zoomed"));
  viewer.querySelector(".memory-close").onclick = () => viewer.close();
  viewer.onclose = () => { if (!viewer.open) pane.replaceChildren(); };
  viewer.onclick = event => { if (event.target === pane) viewer.close(); };
}

/** Keep the current department's crest visible until its own artwork is ready. */
function watchPhotos(frame, images, onChange) {
  function refresh() {
    const ready = images.map(image => {
      const loaded = image.complete && image.naturalWidth > 0;
      image.classList.toggle("is-ready", loaded);
      return loaded;
    });
    const visible = ready.some(Boolean);
    frame.classList.toggle("has-photo", visible);
    frame.setAttribute("aria-busy", String(!visible && images.some(image => !image.complete)));
    onChange?.(...ready);
  }
  for (const image of images) {
    image.addEventListener("load", refresh);
    image.addEventListener("error", refresh);
  }
  refresh(); // A preloaded or cached image may already be complete.
  return () => {
    for (const image of images) {
      image.removeEventListener("load", refresh);
      image.removeEventListener("error", refresh);
    }
    frame.classList.remove("has-photo");
    frame.removeAttribute("aria-busy");
  };
}

/** Keep the ordinary department card and caption stationary while two illustrations alternate. */
function startPhotoPair(frame, first, alternate) {
  const second = document.createElement("img");
  second.className = "dept-photo-img photo-alternate";
  second.alt = alternate.alt;
  second.draggable = false;
  first.after(second);
  frame.classList.add("has-photo-pair");

  const controls = document.createElement("div");
  controls.className = "photo-pair-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "祝福图片轮播");
  controls.hidden = true;
  frame.after(controls);

  let selected = 0;
  let timer;
  const schedule = () => {
    window.clearTimeout(timer);
    if (!document.hidden && !controls.hidden) {
      timer = window.setTimeout(() => select(1 - selected), 2500);
    }
  };
  const buttons = [first, second].map((image, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "photo-pair-dot";
    button.setAttribute("aria-label", "显示第 " + (index + 1) + " 张祝福图");
    button.onclick = () => select(index);
    controls.append(button);
    return button;
  });
  function select(index) {
    selected = index;
    frame.classList.toggle("show-alternate", index === 1);
    first.setAttribute("aria-hidden", String(index !== 0));
    second.setAttribute("aria-hidden", String(index !== 1));
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    schedule();
  }
  second.src = alternate.src;
  const unwatch = watchPhotos(frame, [first, second], (firstReady, secondReady) => {
    controls.hidden = !(firstReady && secondReady);
    // If the alternate arrived first, let it finish its turn without a flash.
    select(controls.hidden ? Number(secondReady) : selected);
  });
  document.addEventListener("visibilitychange", schedule);

  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", schedule);
    unwatch();
    first.removeAttribute("aria-hidden");
    frame.classList.remove("has-photo-pair", "show-alternate");
    second.remove();
    controls.remove();
  };
}

class OliveTreeSanctuary {
  constructor() {
    this.scene = "intro"; // intro | growing | book | tree | wish | golden
    this.discovered = new Set();
    this.activeWishId = null;
    this.leafButtons = new Map();
    this.leafMasks = new Map();
    this.unlitLeafMasks = new Map();
    this.constellationDots = new Map();
    this.drawerItems = new Map();
    this.connectorRaf = null;
    this.growthTimer = null;
    this.finaleAnimRaf = null;
    this.finaleRadius = 0;

    // Smooth 60 FPS parallax & cursor lantern state
    this.pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, nx: 0, ny: 0, active: false };
    this.smooth = { nx: 0, ny: 0, lx: window.innerWidth * 0.5, ly: window.innerHeight * 0.5 };

    // DOM refs
    this.body = document.body;
    this.parallaxBg = document.getElementById("parallax-bg");
    this.parallaxTree = document.getElementById("parallax-tree");
    this.cameraRig = document.getElementById("camera-rig");
    this.cursorLantern = document.getElementById("cursor-lantern");

    this.leafMaskGroup = document.getElementById("leaf-mask-group");
    this.unlitLeafMaskGroup = document.getElementById("unlit-leaf-mask-group");
    this.finaleMaskCircle = document.getElementById("finale-mask-circle");
    this.leavesLayer = document.getElementById("leaves-layer");

    this.sproutRitualBtn = document.getElementById("sprout-ritual-btn");
    this.enterBtn = document.getElementById("enter-btn");
    this.discoverBtn = document.getElementById("discover-btn");
    this.previewGoldBtn = document.getElementById("preview-gold-btn");
    this.returnWishesBtn = document.getElementById("return-wishes-btn");
    this.saveKeepsakeBtn = document.getElementById("save-keepsake-btn");
    this.replayGrowthBtn = document.getElementById("replay-growth-btn");
    this.soundToggle = document.getElementById("sound-toggle");

    this.progressText = document.getElementById("progress-text");
    this.constellationDotsEl = document.getElementById("constellation-dots");

    this.wishCard = document.getElementById("wish-card");
    this.wishCardTilt = document.getElementById("wish-card-tilt");
    this.wishClose = document.getElementById("wish-close");
    this.wishNext = document.getElementById("wish-next");
    this.wishPhotoFrame = document.getElementById("wish-photo-frame");
    this.wishPhotoImg = document.getElementById("wish-photo-img");
    this.wishAvatar = document.getElementById("wish-avatar");
    this.wishName = document.getElementById("wish-name");
    this.wishOffice = document.getElementById("wish-office");
    this.wishMessage = document.getElementById("wish-message");
    this.wishLeafIndex = document.getElementById("wish-leaf-index");
    this.finalePanel = document.getElementById("finale-panel");

    this.drawer = document.getElementById("wish-drawer");
    this.drawerToggle = document.getElementById("drawer-toggle");
    this.drawerClose = document.getElementById("drawer-close");
    this.drawerList = document.getElementById("drawer-list");

    this.connectorSvg = document.getElementById("connector-svg");
    this.connectorPath = document.getElementById("connector-path");
    this.connectorGlow = document.getElementById("connector-glow");
    this.connectorDot = document.getElementById("connector-dot");

    this.memory = new MemoryBook({
      onDismiss: () => this.closeWish(),
      onContinue: () => this.discoverNextWish(),
    });

    // Engines
    this.stardust = new StardustEngine(document.getElementById("stardust-canvas"));
    this.audio = new OliveAudio();
    this.brand = OLIVE_WISHES.find(w => w.brandBook);
    this.prologue = new BrandBook({
      onTurn: page => this.audio._playNote([440, 554.37, 659.25, 739.99][page], 0, 1.55, .016),
      onLand: () => this._landBrandLeaf(),
    });

    this.scene2Hydrated = false;
    this._build22LeavesAndMasks();
    this._buildConstellationHUD();
    this.leavesLayer.inert = true;
    this._bindEvents();
    this._updateProgress();
    this.stardust.setUnlitLeafProvider(() => this._getUnlitLeafCenters());
    this.stardust.start();
    this._startParallaxLoop();
    this._scheduleScene2Preload();
  }

  /**
   * Prioritizes Scene 1 (bg + sprout) for instant first paint, then silently
   * downloads & decodes the 4K Scene 2 tree WebP layers in the background.
   */
  _scheduleScene2Preload() {
    const startPreload = () => this._hydrateScene2Assets();
    if (document.readyState === "complete") {
      window.setTimeout(startPreload, 120);
    } else {
      window.addEventListener("load", () => window.setTimeout(startPreload, 120), { once: true });
    }
  }

  _hydrateScene2Assets() {
    if (this.scene2Hydrated) return;
    this.scene2Hydrated = true;
    this.prologue.preload();

    const deferredImages = document.querySelectorAll("#tree-composite-svg image[data-src]");
    const uniqueUrls = new Set();
    deferredImages.forEach((el) => {
      const url = el.getAttribute("data-src");
      if (url) uniqueUrls.add(url);
    });

    uniqueUrls.forEach((url) => {
      const preloader = new Image();
      preloader.decoding = "async";
      preloader.src = url;
      const applyHref = () => {
        deferredImages.forEach((el) => {
          if (el.getAttribute("data-src") === url && !el.getAttribute("href")) {
            el.setAttribute("href", url);
          }
        });
      };
      if (typeof preloader.decode === "function") {
        preloader.decode().then(applyHref).catch(applyHref);
      } else {
        preloader.onload = applyHref;
        preloader.onerror = applyHref;
      }
    });
  }

  /**
   * Builds:
   * 1) 22 pixel-exact SVG <ellipse> masks inside #leaf-mask-group -> reveals REAL 4K golden leaf pixels from scene4_tree_golden_4k.jpg!
   * 2) 22 interactive leaf triggers with whisper-light champagne dewdrop glints.
   */
  _build22LeavesAndMasks() {
    const btnFrag = document.createDocumentFragment();
    const maskFrag = document.createDocumentFragment();
    const unlitMaskFrag = document.createDocumentFragment();

    OLIVE_WISHES.forEach((wish, idx) => {
      const { x, y, w, h, rot } = wish.leaf;

      // 1. Real 4K SVG mask ellipse (exact pixel coords in 2720x1530 space)
      const cx = (x / 100) * IMG_W;
      const cy = (y / 100) * IMG_H;
      const rx = ((w / 100) * IMG_W) * 0.50;
      const ry = ((h / 100) * IMG_H) * 0.50;

      const ell = document.createElementNS(SVG_NS, "ellipse");
      ell.setAttribute("cx", cx.toFixed(1));
      ell.setAttribute("cy", cy.toFixed(1));
      ell.setAttribute("rx", rx.toFixed(1));
      ell.setAttribute("ry", ry.toFixed(1));
      ell.setAttribute("transform", `rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})`);
      ell.setAttribute("fill", "white");
      ell.setAttribute("class", "leaf-mask-shape");
      this.leafMasks.set(wish.id, ell);
      maskFrag.appendChild(ell);

      // 1b. Matching unlit-leaf shimmer mask (reveals real 4K leaf silhouette shimmer ONLY before lit!)
      const unlitEll = document.createElementNS(SVG_NS, "ellipse");
      unlitEll.setAttribute("cx", cx.toFixed(1));
      unlitEll.setAttribute("cy", cy.toFixed(1));
      unlitEll.setAttribute("rx", rx.toFixed(1));
      unlitEll.setAttribute("ry", ry.toFixed(1));
      unlitEll.setAttribute("transform", `rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})`);
      unlitEll.setAttribute("fill", "white");
      unlitEll.setAttribute("class", "unlit-mask-shape");
      this.unlitLeafMasks.set(wish.id, unlitEll);
      unlitMaskFrag.appendChild(unlitEll);

      // 2. Interactive DOM trigger positioned 1:1 over the leaf (zero fake oval overlay)
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "leaf-node";
      btn.dataset.wishId = String(wish.id);
      btn.setAttribute("aria-label", `Leaf ${idx + 1}: Wish from ${wish.department} (${wish.division})`);

      btn.style.setProperty("--lx", `${x}%`);
      btn.style.setProperty("--ly", `${y}%`);
      btn.style.setProperty("--lw", `${w}%`);
      btn.style.setProperty("--lh", `${h}%`);
      btn.style.setProperty("--lrot", `${rot}deg`);

      const dist = Math.hypot(x - 50, (y - 78) * 0.72);
      btn.style.setProperty("--appear-delay", `${(dist * 0.01).toFixed(2)}s`);
      btn.style.setProperty("--twinkle-delay", `${((idx * 0.37) % 3.2).toFixed(2)}s`);

      const halo = document.createElement("span");
      halo.className = "leaf-selected-halo";

      const glint = document.createElement("span");
      glint.className = "leaf-glint";

      btn.appendChild(halo);
      btn.appendChild(glint);

      // Hover reveals real 4K golden leaf shimmer via SVG mask (unlit leaves only)
      btn.addEventListener("mouseenter", () => {
        if (this.discovered.has(wish.id)) return;
        const m = this.leafMasks.get(wish.id);
        if (m) m.classList.add("is-hover");
      });
      btn.addEventListener("mouseleave", () => {
        const m = this.leafMasks.get(wish.id);
        if (m) m.classList.remove("is-hover");
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        // Lit leaves cannot be clicked again on the tree to avoid accidental re-opening
        if (this.discovered.has(wish.id)) return;
        this.openWish(wish.id);
      });

      this.leafButtons.set(wish.id, btn);
      btnFrag.appendChild(btn);
    });

    this.leafMaskGroup.appendChild(maskFrag);
    this.unlitLeafMaskGroup.appendChild(unlitMaskFrag);
    this.leavesLayer.appendChild(btnFrag);
  }

  _buildConstellationHUD() {
    const dotFrag = document.createDocumentFragment();
    const listFrag = document.createDocumentFragment();

    OLIVE_WISHES.forEach((wish, idx) => {
      const dot = document.createElement("span");
      dot.className = "c-dot";
      this.constellationDots.set(wish.id, dot);
      dotFrag.appendChild(dot);

      const li = document.createElement("li");
      li.className = "drawer-item";
      li.innerHTML = `
        <span class="drawer-num">${String(idx + 1).padStart(2, "0")}</span>
        <div class="drawer-info">
          <div class="drawer-name">${wish.department}</div>
          <div class="drawer-office">${wish.division}</div>
        </div>
        <span class="drawer-dot"></span>
      `;
      li.addEventListener("click", () => {
        this.closeDrawer();
        if (this.scene === "golden") this._animateFinaleMask(0, 650);
        this.openWish(wish.id);
      });
      this.drawerItems.set(wish.id, li);
      listFrag.appendChild(li);
    });

    this.constellationDotsEl.appendChild(dotFrag);
    this.drawerList.appendChild(listFrag);
  }

  _bindEvents() {
    this.sproutRitualBtn.addEventListener("click", () => this.startGrowthTransition());
    this.enterBtn.addEventListener("click", () => this.startGrowthTransition());
    this.discoverBtn.addEventListener("click", () => this.discoverNextWish());
    this.previewGoldBtn.addEventListener("click", () => this.enterGoldenFinale());
    this.returnWishesBtn.addEventListener("click", () => this.returnToTree());
    this.replayGrowthBtn.addEventListener("click", () => this.replayGrowth());
    this.saveKeepsakeBtn.addEventListener("click", () => this.exportKeepsakeCard());
    this.wishClose.addEventListener("click", () => this.closeWish());
    this.wishNext.addEventListener("click", () => this.discoverNextWish());
    this.artExpand = document.getElementById("wish-art-expand");
    this.artViewer = document.getElementById("wish-art-viewer");
    bindPhotoViewer(this.artExpand, this.artViewer, () => this.wishPhotoImg);

    this.drawerToggle.addEventListener("click", () => this.toggleDrawer());
    this.drawerClose.addEventListener("click", () => this.closeDrawer());

    this.soundToggle.addEventListener("click", () => {
      const muted = this.audio.toggleMute();
      this.soundToggle.classList.toggle("is-muted", muted);
    });

    // Global mouse tracking for 3D parallax & warm cursor lantern
    window.addEventListener("pointermove", (e) => {
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.pointer.nx = (e.clientX / window.innerWidth - 0.5) * 2;
      this.pointer.ny = (e.clientY / window.innerHeight - 0.5) * 2;
      this.stardust.emitCursorTrail(e.clientX, e.clientY);
      if (!this.pointer.active) {
        this.pointer.active = true;
        this.cursorLantern.classList.add("is-active");
      }
    }, { passive: true });

    // Tactile 3D tilt + moving champagne-gold foil specular on Wish Letter Card
    this.wishCardTilt.addEventListener("pointermove", (e) => {
      if (this.wishCard.dataset.variant === "film") return;
      const rect = this.wishCardTilt.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 8;
      const rotX = (0.5 - py) * 7;
      this.wishCardTilt.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      this.wishCardTilt.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      this.wishCardTilt.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    }, { passive: true });

    this.wishCardTilt.addEventListener("pointerleave", () => {
      this.wishCardTilt.style.transform = "rotateX(0deg) rotateY(0deg)";
    });

    // Click outside slide-out drawer closes only the drawer; never dismiss wish card on empty backdrop clicks
    document.getElementById("sanctuary-stage").addEventListener("click", (e) => {
      if (this.drawer.classList.contains("is-open") && !e.target.closest("#wish-drawer") && !e.target.closest("#drawer-toggle")) {
        this.closeDrawer();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (this.scene === "book" || this.memory.book.open || this.artViewer.open) return;
      if (e.key === "Escape") {
        if (this.drawer.classList.contains("is-open")) this.closeDrawer();
        else if (this.scene === "wish") this.closeWish();
      } else if (e.key === "ArrowRight" && (this.scene === "tree" || this.scene === "wish")) {
        this.discoverNextWish();
      }
    });

    window.addEventListener("resize", () => {
      if (this.scene === "wish" && this.activeWishId !== null) {
        this._updateConnector(false);
      }
    }, { passive: true });
  }

  /**
   * 60 FPS damped 3D spatial parallax + warm cursor lantern loop
   */
  _startParallaxLoop() {
    const tick = () => {
      const ease = 0.065;
      this.smooth.nx += (this.pointer.nx - this.smooth.nx) * ease;
      this.smooth.ny += (this.pointer.ny - this.smooth.ny) * ease;
      this.smooth.lx += (this.pointer.x - this.smooth.lx) * 0.14;
      this.smooth.ly += (this.pointer.y - this.smooth.ly) * 0.14;

      // Foreground/background depth separation
      const bgX = (-this.smooth.nx * 14).toFixed(2);
      const bgY = (-this.smooth.ny * 10).toFixed(2);
      this.parallaxBg.style.transform = `translate3d(${bgX}px, ${bgY}px, 0)`;

      const treeX = (this.smooth.nx * 7).toFixed(2);
      const treeY = (this.smooth.ny * 5).toFixed(2);
      this.parallaxTree.style.transform = `translate3d(${treeX}px, ${treeY}px, 0)`;

      this.cursorLantern.style.transform = `translate3d(${(this.smooth.lx - 170).toFixed(1)}px, ${(this.smooth.ly - 170).toFixed(1)}px, 0)`;

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  _setScene(next) {
    if (next !== "wish") {
      this.memory.close();
      this.stopPhotos?.();
      this.stopPhotos = null;
    }
    this.scene = next;
    const reading = next === "book" || next === "growing";
    document.getElementById("sanctuary-stage").inert = reading;
    this.drawerToggle.inert = this.replayGrowthBtn.inert = reading;
    this.leavesLayer.inert = next !== "tree" && next !== "wish";
    this.body.dataset.scene = next;
    this.wishCard.setAttribute("aria-hidden", String(next !== "wish" || this.memory.book.open));
    this.finalePanel.setAttribute("aria-hidden", String(next !== "golden"));
    this.stardust.setGoldenMode(next === "golden");
  }

  /**
   * Scene ① -> Scene ②: Ritual Sprout-to-Tree Botanical Growth Choreography
   */
  _getUnlitLeafCenters() {
    if (this.scene !== "tree" && this.scene !== "wish") return null;
    const pts = [];
    this.leafButtons.forEach((btn, id) => {
      if (this.discovered.has(id)) return;
      const r = btn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        pts.push({ id, x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, w: r.width, h: r.height });
      }
    });
    return pts;
  }

  startGrowthTransition() {
    if (this.scene !== "intro") return;
    if (this.growthTimer) clearTimeout(this.growthTimer);
    this._hydrateScene2Assets();

    this._setScene("growing");
    this.audio.playGrowthSwell();

    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.70;
    this.stardust.emitGrowthStream(cx, cy, Math.min(window.innerWidth * 0.44, 460), 115);

    window.setTimeout(() => {
      if (this.scene === "growing") {
        this.stardust.emitGrowthStream(cx, window.innerHeight * 0.46, Math.min(window.innerWidth * 0.56, 580), 75);
      }
    }, 620);

    this.growthTimer = window.setTimeout(() => {
      if (this.scene === "growing") this._readPrologue();
    }, 2150);
  }

  _readPrologue() {
    if (this.scene === "book") return;
    if (this.scene === "wish") this.closeWish();
    this.closeDrawer();
    this._setScene("book");
    this.prologue.open(this.leafButtons.get(this.brand.id));
  }

  _landBrandLeaf() {
    if (this.scene !== "book") return;
    const id = this.brand.id;
    this._markRead(id, false);
    this._updateProgress();
    this._setScene("tree");
    const r = this.leafButtons.get(id).getBoundingClientRect();
    this.stardust.emitLeafBurst(r.left + r.width / 2, r.top + r.height / 2, 32);
    this.audio.playLeafChime(id);
    this._warmNextPhoto();
    this.discoverBtn.focus({preventScroll:true});
  }

  replayGrowth() {
    this.prologue.stop();
    if (this.growthTimer) clearTimeout(this.growthTimer);
    this.closeDrawer();
    this.discovered.clear();
    this.activeWishId = null;
    this._animateFinaleMask(0, 450);
    this.leafButtons.forEach((btn) => {
      btn.classList.remove("is-lit", "is-selected");
      btn.disabled = false;
      btn.removeAttribute("aria-disabled");
    });
    this.leafMasks.forEach((m) => m.classList.remove("is-lit", "is-selected", "is-hover"));
    this.unlitLeafMasks.forEach((m) => m.classList.remove("is-lit"));
    this.constellationDots.forEach((dot) => dot.classList.remove("is-lit"));
    this.drawerItems.forEach((item) => item.classList.remove("is-lit"));
    this._updateProgress();
    this.stardust.clearConnectorCurve();
    if (this.connectorRaf) {
      cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
    }
    this.cameraRig.style.removeProperty("--cam-x");
    this.cameraRig.style.removeProperty("--cam-y");
    this.cameraRig.style.removeProperty("--cam-s");
    this._setScene("intro");
  }

  _markRead(wishId, selected) {
    this.discovered.add(wishId);
    this.activeWishId = selected ? wishId : null;

    this.leafButtons.forEach((btn, id) => {
      const isLit = this.discovered.has(id);
      btn.classList.toggle("is-lit", isLit);
      btn.classList.toggle("is-selected", id === this.activeWishId);
      btn.disabled = isLit;
      if (isLit) btn.setAttribute("aria-disabled", "true");
    });
    this.leafMasks.forEach((m, id) => {
      m.classList.toggle("is-lit", this.discovered.has(id));
      m.classList.toggle("is-selected", id === this.activeWishId);
    });
    this.unlitLeafMasks.forEach((m, id) => {
      m.classList.toggle("is-lit", this.discovered.has(id));
    });
    this.constellationDots.forEach((dot, id) => {
      dot.classList.toggle("is-lit", this.discovered.has(id));
    });
    this.drawerItems.forEach((item, id) => {
      item.classList.toggle("is-lit", this.discovered.has(id));
    });
  }

  /**
   * Illuminates the EXACT 4K golden leaf via SVG mask, glides & gently zooms camera toward it,
   * and unfolds the tactile 3D foil letter card with an animated golden thread.
   */
  openWish(wishId) {
    const wish = OLIVE_WISHES.find((w) => w.id === wishId);
    if (!wish || this.scene === "book" || this.scene === "growing") return;
    if (wish.brandBook) {
      this._readPrologue();
      return;
    }

    const wasNew = !this.discovered.has(wishId);
    this._markRead(wishId, true);

    const badge = `DEPT ${String(wishId + 1).padStart(2, "0")} / ${TOTAL_LEAVES}`;
    const nextLabel = this.discovered.size < TOTAL_LEAVES ? "Next Department →" : "Reveal Golden Finale ✦";
    this.stopPhotos?.();
    this.stopPhotos = null;
    this.wishCard.classList.toggle("has-poster", wish.photoLayout === "poster");
    this.wishCard.classList.toggle("has-portrait", wish.photoOrientation === "portrait");
    this.wishCard.dataset.variant = wish.cardVariant || "";
    this.artExpand.hidden = !wish.photoZoom;
    if (wish.photoZoom) this.artExpand.setAttribute("aria-label", wish.department + " · 查看大图");
    const paragraphs = wish.messageLayout === "paragraphs";
    this.wishMessage.classList.toggle("is-letter", paragraphs);
    this.wishCardTilt.scrollTop = 0;
    if (wish.film) this.wishCardTilt.style.transform = "none";
    if (wish.memoryBook) {
      this.memory.open(wish, badge, nextLabel);
    } else {
      this.memory.close();
      if (wish.photoUrl) {
        // Changing src on a painted <img> can keep the previous pixels visible.
        // Only mount a fresh image or the one prepared for this exact URL.
        const warm = this.upcomingPhoto;
        const useWarm = warm?.getAttribute("src") === wish.photoUrl && !(warm.complete && !warm.naturalWidth);
        const image = useWarm ? warm : new Image();
        image.id = "wish-photo-img";
        image.className = "dept-photo-img";
        image.alt = wish.photoAlt || `${wish.department} Group Photo`;
        image.fetchPriority = "high";
        if (useWarm) this.upcomingPhoto = null;
        else image.src = wish.photoUrl;
        this.wishPhotoImg.replaceWith(image);
        this.wishPhotoImg = image;
        this.stopPhotos = wish.alternatePhoto
          ? startPhotoPair(this.wishPhotoFrame, image, wish.alternatePhoto)
          : watchPhotos(this.wishPhotoFrame, [image]);
      } else {
        this.wishPhotoImg.removeAttribute("src");
        this.wishPhotoImg.alt = "";
        this.wishPhotoFrame.classList.remove("has-photo");
      }
      this.wishAvatar.textContent = wish.initials;
      this.wishName.textContent = wish.department;
      this.wishOffice.textContent = wish.division;
      this.wishMessage.textContent = wish.message;
      if (wish.photoLayout === "poster") {
        // Keep the submitted line breaks and prefer wrapping at sentence boundaries.
        const lines = wish.message.split("\n");
        const phrasePattern = wish.cardVariant === "risk" ? /[^！。：]+[！。：]?/gu : /[^！。]+[！。]?/gu;
        this.wishMessage.replaceChildren();
        lines.forEach((line, n) => {
          if (n) this.wishMessage.append("\n");
          if (!line) return;
          const phrases = paragraphs ? [line] : line.match(phrasePattern) || [line];
          for (const sentence of phrases) {
            const phrase = document.createElement("span");
            phrase.textContent = sentence;
            this.wishMessage.append(phrase);
          }
        });
      }
      this.wishLeafIndex.textContent = badge;
      this.wishNext.textContent = nextLabel;
    }

    this._updateProgress();
    this.audio.playLeafChime(wishId);

    // Emit golden burst right from the exact leaf
    const btn = this.leafButtons.get(wishId);
    if (btn) {
      const rect = btn.getBoundingClientRect();
      this.stardust.emitLeafBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, wasNew ? 44 : 22);
    }

    // Dynamic cinematic camera focus (glide tree left to balance the larger Department Folio Card)
    if (window.innerWidth > 960) {
      const offsetY = (50 - wish.leaf.y) * 0.10;
      const offsetX = -20.5 + (50 - wish.leaf.x) * 0.05;
      this.cameraRig.style.setProperty("--cam-x", `${offsetX.toFixed(2)}%`);
      this.cameraRig.style.setProperty("--cam-y", `${(2 + offsetY).toFixed(2)}%`);
      this.cameraRig.style.setProperty("--cam-s", "0.98");
    } else {
      this.cameraRig.style.setProperty("--cam-x", "0%");
      this.cameraRig.style.setProperty("--cam-y", "-6%");
      this.cameraRig.style.setProperty("--cam-s", "0.94");
    }

    this._setScene("wish");
    if (wish.film) {
      const releasePhoto = this.stopPhotos;
      const releaseFilm = mountWishFilm(this.wishPhotoFrame, this.wishMessage, wish.film);
      this.stopPhotos = () => { releaseFilm(); releasePhoto?.(); };
    }
    this._animateConnectorTracking(920);
    this._warmNextPhoto();
  }

  closeWish() {
    if (this.scene !== "wish") return;
    this.activeWishId = null;
    this.leafButtons.forEach((btn) => btn.classList.remove("is-selected"));
    this.leafMasks.forEach((m) => m.classList.remove("is-selected"));
    this.stardust.clearConnectorCurve();
    if (this.connectorRaf) {
      cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
    }
    this.cameraRig.style.removeProperty("--cam-x");
    this.cameraRig.style.removeProperty("--cam-y");
    this.cameraRig.style.removeProperty("--cam-s");
    this._setScene("tree");
  }

  _nextWish() {
    return OLIVE_WISHES.find(wish => !this.discovered.has(wish.id));
  }

  _warmNextPhoto() {
    // One low-priority request, following the same order as Next Department.
    const src = this._nextWish()?.photoUrl;
    if (!src || window.navigator.connection?.saveData) {
      this.upcomingPhoto = null;
      return;
    }
    if (this.upcomingPhoto?.getAttribute("src") === src) return;
    this.upcomingPhoto = new Image();
    this.upcomingPhoto.fetchPriority = "low";
    this.upcomingPhoto.decoding = "async";
    this.upcomingPhoto.src = src;
  }

  discoverNextWish() {
    if (this.scene === "book" || this.scene === "growing") return;
    if (this.scene === "intro") {
      this.startGrowthTransition();
      return;
    }
    const nextWish = this._nextWish();
    if (!nextWish) {
      this.enterGoldenFinale();
      return;
    }
    this.openWish(nextWish.id);
  }

  /**
   * Scene ④: Seamless 4K Radial Golden Wave Finale via SVG <mask>
   */
  enterGoldenFinale() {
    if (this.scene === "book" || this.scene === "growing") return;
    this.closeDrawer();
    this.activeWishId = null;
    this.leafButtons.forEach((btn) => btn.classList.remove("is-selected"));
    this.leafMasks.forEach((m) => m.classList.remove("is-selected"));
    this.stardust.clearConnectorCurve();
    if (this.connectorRaf) {
      cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
    }
    this.cameraRig.style.removeProperty("--cam-x");
    this.cameraRig.style.removeProperty("--cam-y");
    this.cameraRig.style.removeProperty("--cam-s");

    this._setScene("golden");
    this._animateFinaleMask(2200, 1750);
    this.audio.playGoldenFinale();
    this.stardust.emitGrowthStream(
      window.innerWidth * 0.34,
      window.innerHeight * 0.66,
      Math.min(window.innerWidth * 0.44, 440),
      135
    );
  }

  returnToTree() {
    if (this.scene !== "golden") return;
    this._animateFinaleMask(0, 1150);
    this._setScene("tree");
  }

  _animateFinaleMask(targetR, durationMs) {
    if (this.finaleAnimRaf) cancelAnimationFrame(this.finaleAnimRaf);
    const startR = this.finaleRadius;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out luxury curve
      const eased = 1 - Math.pow(1 - t, 3);
      this.finaleRadius = startR + (targetR - startR) * eased;
      this.finaleMaskCircle.setAttribute("r", this.finaleRadius.toFixed(1));
      if (t < 1) {
        this.finaleAnimRaf = requestAnimationFrame(step);
      } else {
        this.finaleAnimRaf = null;
      }
    };
    this.finaleAnimRaf = requestAnimationFrame(step);
  }

  toggleDrawer() {
    if (this.scene === "book" || this.scene === "growing") return;
    const open = !this.drawer.classList.contains("is-open");
    this.drawer.classList.toggle("is-open", open);
    this.drawer.setAttribute("aria-hidden", String(!open));
  }

  closeDrawer() {
    this.drawer.classList.remove("is-open");
    this.drawer.setAttribute("aria-hidden", "true");
  }

  _updateProgress() {
    const count = this.discovered.size;
    this.progressText.textContent = `${count} / ${TOTAL_LEAVES}`;
  }

  _animateConnectorTracking(durationMs) {
    if (this.connectorRaf) cancelAnimationFrame(this.connectorRaf);
    const start = performance.now();
    this._updateConnector(true);

    const step = (now) => {
      if (this.scene !== "wish" || this.activeWishId === null) {
        this.connectorRaf = null;
        return;
      }
      this._updateConnector(false);
      if (now - start < durationMs) {
        this.connectorRaf = requestAnimationFrame(step);
      } else {
        this.connectorRaf = null;
      }
    };
    this.connectorRaf = requestAnimationFrame(step);
  }

  _updateConnector() {
    if (this.memory.book.open || window.innerWidth <= 960 || this.activeWishId === null) {
      this.stardust.clearConnectorCurve();
      return;
    }
    const btn = this.leafButtons.get(this.activeWishId);
    if (!btn) return;

    const leafRect = btn.getBoundingClientRect();
    const cardRect = this.wishCard.getBoundingClientRect();

    const x1 = leafRect.left + leafRect.width * 0.5;
    const y1 = leafRect.top + leafRect.height * 0.5;
    const x2 = cardRect.left + 2;
    const y2 = Math.max(cardRect.top + 48, Math.min(cardRect.bottom - 48, y1));
    const dx = Math.max(54, (x2 - x1) * 0.48);

    this.stardust.setConnectorCurve({
      x1,
      y1,
      cx1: x1 + dx,
      cy1: y1,
      cx2: x2 - dx,
      cy2: y2,
      x2,
      y2,
    });
  }

  /**
   * Exports a high-resolution commemorative Golden Olive Tree Birthday Keepsake PNG
   */
  exportKeepsakeCard() {
    const imgBg = new Image();
    const imgGold = new Image();
    imgBg.crossOrigin = "anonymous";
    imgGold.crossOrigin = "anonymous";

    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded < 2) return;

      const W = 2400, H = 1350;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(imgBg, 0, 0, W, H);
      ctx.drawImage(imgGold, -280, 30, W * 0.92, H * 0.92);

      // Champagne gold editorial typography on right
      const rx = W * 0.76;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5d0";
      ctx.font = "italic 500 72px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("You Make Us Grow.", rx, H * 0.42);

      ctx.fillStyle = "rgba(244, 224, 168, 0.9)";
      ctx.font = "italic 400 36px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("Today, we wish the same for you.", rx, H * 0.48);

      ctx.strokeStyle = "rgba(233, 201, 123, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx - 110, H * 0.53);
      ctx.lineTo(rx + 110, H * 0.53);
      ctx.stroke();

      ctx.fillStyle = "#fff8dc";
      ctx.font = "italic 500 68px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("Happy Birthday.", rx, H * 0.62);

      ctx.fillStyle = "rgba(233, 201, 123, 0.8)";
      ctx.font = "400 20px 'Inter', sans-serif";
      ctx.fillText("WITH LOVE, FROM ALL OF US AT OLIVE", rx, H * 0.70);

      const link = document.createElement("a");
      link.download = "The_Olive_Tree_Birthday_Keepsake.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    imgBg.onload = onLoad;
    imgGold.onload = onLoad;
    imgBg.src = "assets/bg_sanctuary_4k.webp";
    imgGold.src = "assets/scene2_tree_golden_exact.webp";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new OliveTreeSanctuary();
});
