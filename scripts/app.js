import { OLIVE_WISHES } from "./wishes-data.js";
import { StardustEngine } from "./particles.js";
import { OliveAudio } from "./audio.js";

const TOTAL_LEAVES = OLIVE_WISHES.length; // 22
const SVG_NS = "http://www.w3.org/2000/svg";
const IMG_W = 2720;
const IMG_H = 1530;

class OliveTreeSanctuary {
  constructor() {
    this.scene = "intro"; // intro | growing | tree | wish | golden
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

    // Engines
    this.stardust = new StardustEngine(document.getElementById("stardust-canvas"));
    this.audio = new OliveAudio();

    this.scene2Hydrated = false;
    this._build22LeavesAndMasks();
    this._buildConstellationHUD();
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
      const rx = ((w / 100) * IMG_W) * 0.54;
      const ry = ((h / 100) * IMG_H) * 0.54;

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

      // Hover reveals real 4K golden leaf shimmer via SVG mask!
      btn.addEventListener("mouseenter", () => {
        const m = this.leafMasks.get(wish.id);
        if (m) m.classList.add("is-hover");
      });
      btn.addEventListener("mouseleave", () => {
        const m = this.leafMasks.get(wish.id);
        if (m) m.classList.remove("is-hover");
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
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

    // Click empty backdrop to dismiss wish card or drawer
    document.getElementById("sanctuary-stage").addEventListener("click", (e) => {
      if (this.drawer.classList.contains("is-open") && !e.target.closest("#wish-drawer") && !e.target.closest("#drawer-toggle")) {
        this.closeDrawer();
      }
      if (this.scene !== "wish") return;
      if (
        e.target.closest("#wish-card") ||
        e.target.closest(".leaf-node") ||
        e.target.closest("#gallery-hud") ||
        e.target.closest(".top-controls") ||
        e.target.closest("#wish-drawer")
      ) {
        return;
      }
      this.closeWish();
    });

    window.addEventListener("keydown", (e) => {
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
    this.scene = next;
    this.body.dataset.scene = next;
    this.wishCard.setAttribute("aria-hidden", String(next !== "wish"));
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
      if (this.scene === "growing") {
        this._setScene("tree");
      }
    }, 2150);
  }

  replayGrowth() {
    if (this.growthTimer) clearTimeout(this.growthTimer);
    this.closeDrawer();
    this.activeWishId = null;
    this._animateFinaleMask(0, 450);
    this.leafButtons.forEach((btn) => btn.classList.remove("is-selected"));
    this.leafMasks.forEach((m) => m.classList.remove("is-selected"));
    this.connectorSvg.classList.remove("is-visible");
    if (this.connectorRaf) {
      cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
    }
    this.cameraRig.style.removeProperty("--cam-x");
    this.cameraRig.style.removeProperty("--cam-y");
    this.cameraRig.style.removeProperty("--cam-s");
    this._setScene("intro");
  }

  /**
   * Illuminates the EXACT 4K golden leaf via SVG mask, glides & gently zooms camera toward it,
   * and unfolds the tactile 3D foil letter card with an animated golden thread.
   */
  openWish(wishId) {
    const wish = OLIVE_WISHES.find((w) => w.id === wishId);
    if (!wish) return;

    const wasNew = !this.discovered.has(wishId);
    this.discovered.add(wishId);
    this.activeWishId = wishId;

    this.leafButtons.forEach((btn, id) => {
      btn.classList.toggle("is-lit", this.discovered.has(id));
      btn.classList.toggle("is-selected", id === wishId);
    });
    this.leafMasks.forEach((m, id) => {
      m.classList.toggle("is-lit", this.discovered.has(id));
      m.classList.toggle("is-selected", id === wishId);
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

    // Populate Grand Editorial Department Folio Card
    if (wish.photoUrl) {
      this.wishPhotoImg.src = wish.photoUrl;
      this.wishPhotoImg.alt = `${wish.department} Group Photo`;
      this.wishPhotoFrame.classList.add("has-photo");
    } else {
      this.wishPhotoImg.removeAttribute("src");
      this.wishPhotoFrame.classList.remove("has-photo");
    }
    this.wishAvatar.textContent = wish.initials;
    this.wishName.textContent = wish.department;
    this.wishOffice.textContent = wish.division;
    this.wishMessage.textContent = wish.message;
    this.wishLeafIndex.textContent = `DEPT ${String(wishId + 1).padStart(2, "0")} / ${TOTAL_LEAVES}`;

    const remaining = TOTAL_LEAVES - this.discovered.size;
    this.wishNext.textContent = remaining > 0 ? "Next Department →" : "Reveal Golden Finale ✦";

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
      this.cameraRig.style.setProperty("--cam-y", "-14%");
      this.cameraRig.style.setProperty("--cam-s", "0.88");
    }

    this._setScene("wish");
    this._animateConnectorTracking(920);
  }

  closeWish() {
    if (this.scene !== "wish") return;
    this.activeWishId = null;
    this.leafButtons.forEach((btn) => btn.classList.remove("is-selected"));
    this.leafMasks.forEach((m) => m.classList.remove("is-selected"));
    this.connectorSvg.classList.remove("is-visible");
    if (this.connectorRaf) {
      cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
    }
    this.cameraRig.style.removeProperty("--cam-x");
    this.cameraRig.style.removeProperty("--cam-y");
    this.cameraRig.style.removeProperty("--cam-s");
    this._setScene("tree");
  }

  discoverNextWish() {
    if (this.scene === "intro") {
      this.startGrowthTransition();
      return;
    }
    const undiscovered = OLIVE_WISHES.filter((w) => !this.discovered.has(w.id));
    if (undiscovered.length === 0) {
      this.enterGoldenFinale();
      return;
    }
    const pick = undiscovered[Math.floor(Math.random() * undiscovered.length)];
    this.openWish(pick.id);
  }

  /**
   * Scene ④: Seamless 4K Radial Golden Wave Finale via SVG <mask>
   */
  enterGoldenFinale() {
    this.closeDrawer();
    this.activeWishId = null;
    this.leafButtons.forEach((btn) => btn.classList.remove("is-selected"));
    this.leafMasks.forEach((m) => m.classList.remove("is-selected"));
    this.connectorSvg.classList.remove("is-visible");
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

  _updateConnector(animateStroke) {
    if (window.innerWidth <= 960 || this.activeWishId === null) {
      this.connectorSvg.classList.remove("is-visible");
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
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    this.connectorPath.setAttribute("d", d);
    this.connectorGlow.setAttribute("d", d);
    this.connectorDot.setAttribute("cx", x1.toFixed(1));
    this.connectorDot.setAttribute("cy", y1.toFixed(1));

    if (animateStroke) {
      const len = this.connectorPath.getTotalLength();
      this.connectorPath.style.transition = "none";
      this.connectorPath.style.strokeDasharray = `${len}`;
      this.connectorPath.style.strokeDashoffset = `${len}`;
      this.connectorPath.getBoundingClientRect();
      this.connectorPath.style.transition = "stroke-dashoffset 0.72s cubic-bezier(0.22, 1, 0.36, 1)";
      this.connectorPath.style.strokeDashoffset = "0";
    } else {
      const len = this.connectorPath.getTotalLength();
      this.connectorPath.style.strokeDasharray = `${len}`;
      this.connectorPath.style.strokeDashoffset = "0";
    }

    this.connectorSvg.classList.add("is-visible");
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
