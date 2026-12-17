import { CARD_ART } from "./card-art.js?v=46336418ecb7";
import { mountHR } from "./hr.js?v=792cb1bb5231";
import { mountBrandCinema } from "./brand-cinema.js?v=7998be615afa";
import { OLIVE_WISHES } from "./wishes-data.js?v=f25e40ef79dc";
import { StardustEngine } from "./particles.js?v=25510eb6ec80";
import { MemoryBook } from "./memory-book.js?v=61274f1e30ef";
import { mountWishFilm } from "./wish-film.js?v=e2077ffbfda6";
import { OliveAudio } from "./audio.js?v=449d53f9cb40";

const TOTAL_LEAVES = OLIVE_WISHES.length;
const SVG_NS = "http://www.w3.org/2000/svg";
const IMG_W = 2720;
const IMG_H = 1530;

// Keep only a small working set. An intentional tap always wins over a prediction.
const warmImages = new Map();
const rendition = src => CARD_ART.get(src)?.src || src;
function warmPhoto(wish) {
  const connection = window.navigator.connection;
  if (!wish || document.hidden || connection?.saveData || /2g/.test(connection?.effectiveType)) return;
  warmImage(rendition(wish.photoUrl || wish.memoryBook?.cover || wish.hr?.src || wish.cinema?.pages[0].image));
}

function warmImage(src) {
  if (!src || warmImages.has(src)) return;
  if (warmImages.size >= 4) {
    const [key, stale] = warmImages.entries().next().value;
    warmImages.delete(key);
    if (!stale.complete) stale.removeAttribute("src");
  }
  const image = new Image();
  image.fetchPriority = "low";
  image.decoding = "async";
  warmImages.set(src, image);
  image.src = src;
  image.decode?.().catch(() => {
    if (warmImages.get(src) === image && !image.naturalWidth) warmImages.delete(src);
  });
}

function cardImage(original) {
  const src = rendition(original);
  let image = warmImages.get(src);
  warmImages.delete(src);
  if (!image || (image.complete && !image.naturalWidth)) image = new Image();
  image.fetchPriority = "high";
  image.decoding = "auto";
  if (src !== original) {
    image.addEventListener("error", () => { image.src = original; }, {once:true});
  }
  if (image.getAttribute("src") !== src) image.src = src;
  return image;
}

/** A single photo can be read at full size without starting the secondary album. */
function bindPhotoViewer(trigger, viewer, currentPhoto, originalUrl) {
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
    // Paint the already decoded rendition while the original loads for zoom.
    const full = originalUrl();
    if (full && full !== source.getAttribute("src")) {
      image.addEventListener("load", () => {
        if (!pane.contains(image)) return;
        image.addEventListener("error", () => { image.src = source.src; }, {once:true});
        image.src = full;
      }, {once:true});
    }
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

/** Only this card may change its own preview and loading state. */
function watchPhotos(frame, images, original, onChange) {
  // A fresh, department-specific thumbnail is available even on a cold, slow link.
  // Never retarget a visible image from a different card.
  const tiny = CARD_ART.get(original)?.tiny;
  let placeholder;
  if (tiny && !(images[0].complete && images[0].naturalWidth)) {
    placeholder = new Image();
    placeholder.className = "dept-photo-img card-preview";
    placeholder.alt = "";
    placeholder.decoding = "sync";
    placeholder.src = tiny;
    images[0].before(placeholder);
    frame.classList.add("has-preview");
  }
  function clearPreview() {
    placeholder?.remove();
    placeholder = null;
    frame.classList.remove("has-preview");
  }
  function refresh() {
    const ready = images.map(image => {
      const loaded = image.complete && image.naturalWidth > 0;
      image.classList.toggle("is-ready", loaded);
      return loaded;
    });
    const visible = ready.some(Boolean);
    if (visible) clearPreview();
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
    clearPreview();
    frame.removeAttribute("aria-busy");
  };
}

// Two windows onto one print. The full-size viewer keeps both pages together.
function mountTribute(header, wish) {
  const feature = document.createElement("figure");
  feature.className = "ops-tribute";
  const inset = document.createElement("div");
  inset.className = "ops-portrait";
  const portrait = cardImage(wish.photoUrl);
  portrait.alt = wish.tribute.alt;
  portrait.addEventListener("error", () => {
    if (portrait.getAttribute("src") === wish.photoUrl && !portrait.complete) return;
    inset.hidden = true;
  });
  inset.append(portrait);
  const caption = document.createElement("figcaption");
  const title = document.createElement("strong");
  title.textContent = wish.tribute.title;
  const edition = document.createElement("small");
  edition.textContent = wish.tribute.edition;
  caption.append(title, edition);
  feature.append(inset, caption);
  header.append(feature);
  return () => feature.remove();
}

/** Keep the ordinary department card and caption stationary while two illustrations alternate. */
function startPhotoPair(frame, first, original, alternate) {
  const second = cardImage(alternate.src);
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
  const unwatch = watchPhotos(frame, [first, second], original, (firstReady, secondReady) => {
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

// Create a fresh, isolated copy of the team's page on each visit. Removing it
// on exit releases the animation loop, the pending fireworks and the message bridge.
function mountTechnology(root, info, {origin, close, next, last, audio}) {
  const host = root.querySelector(".tech-host");
  const back = root.querySelector(".tech-back");
  const forward = root.querySelector(".tech-next");
  const waiting = root.querySelector(".tech-wait");
  const label = waiting.querySelector("span");
  const retry = root.querySelector(".tech-retry");
  const background = [document.getElementById("sanctuary-stage"), document.querySelector(".top-controls")];
  let frame, timer;
  function load() {
    clearTimeout(timer);
    frame?.remove();
    waiting.hidden = false;
    retry.hidden = true;
    label.textContent = "正在点亮生日星光";
    frame = document.createElement("iframe");
    frame.title = "Olive 科技部 · 旋转光树与生日信";
    frame.setAttribute("sandbox", "allow-scripts");
    frame.referrerPolicy = "no-referrer";
    frame.name = audio.off ? "tech-muted" : "tech";
    if (info.src.startsWith("data:text/html;base64,")) {
      const raw = atob(info.src.slice(info.src.indexOf(",") + 1));
      frame.srcdoc = new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0)));
    } else {
      frame.src = info.src;
    }
    host.appendChild(frame);
    timer = setTimeout(() => {
      label.textContent = "星光还在路上";
      retry.hidden = false;
    }, 12000);
  }
  function onMessage(event) {
    if (!event.source || event.source !== frame.contentWindow) return;
    if (event.data === "olive-tech:gesture") {
      audio.interact();
    } else if (event.data === "olive-tech:chime") {
      audio.interact();
      audio.playLeafChime(8);
    } else if (event.data === "olive-tech:ready") {
      clearTimeout(timer);
      waiting.hidden = true;
      frame.classList.add("ready");
    } else if (event.data === "olive-tech:close") close();
  }
  root.style.setProperty("--from-x", origin.x + "px");
  root.style.setProperty("--from-y", origin.y + "px");
  root.hidden = false;
  root.setAttribute("aria-hidden", "false");
  background.forEach(node => { node.inert = true; });
  forward.textContent = last ? "点亮金树 ✦" : "下一片叶子 →";
  back.onclick = close;
  forward.onclick = next;
  retry.onclick = load;
  window.addEventListener("message", onMessage);
  load();
  back.focus({preventScroll:true});
  return () => {
    clearTimeout(timer);
    window.removeEventListener("message", onMessage);
    back.onclick = forward.onclick = retry.onclick = null;
    frame.remove();
    root.hidden = true;
    root.setAttribute("aria-hidden", "true");
    background.forEach(node => { node.inert = false; });
  };
}

class OliveTreeSanctuary {
  constructor() {
    this.scene = "intro"; // intro | growing | tree | wish | cinema | technology | hr | golden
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
    this.audio = new OliveAudio(document.getElementById("birthday-music"), document.getElementById("sound-toggle"));

    this.scene2Hydrated = false;
    this._build22LeavesAndMasks();
    this.leavesLayer.inert = true;
    this._buildConstellationHUD();
    this._bindEvents();
    this._updateProgress();
    this.stardust.setUnlitLeafProvider(() => this._getUnlitLeafCenters());
    this.stardust.start();
    this.parallaxRaf = null;
    this._scheduleScene2Preload();
  }

  /**
   * Prioritizes Scene 1 (bg + sprout) for instant first paint, then silently
   * downloads & decodes the 4K Scene 2 tree WebP layers in the background.
   */
  _scheduleScene2Preload() {
    // Start as soon as the seedling is available. External fonts and audio
    // should not hold up the next scene on a slow connection.
    const hero = document.querySelector("#seedling-layer img");
    const prepare = () => window.setTimeout(() => this._hydrateScene2Assets(), 120);
    if (hero.complete) prepare();
    else {
      hero.addEventListener("load", prepare, {once:true});
      hero.addEventListener("error", prepare, {once:true});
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
   * 1) Pixel-exact SVG <ellipse> masks inside #leaf-mask-group -> reveals REAL 4K golden leaf pixels from scene4_tree_golden_4k.jpg!
   * 2) Interactive leaf triggers with whisper-light champagne dewdrop glints.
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
      if (wish.cinema || wish.technology || wish.hr) btn.dataset.replay = "true";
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

      for (const event of ["pointerenter", "focus"]) {
        btn.addEventListener(event, () => {
          if (!btn.disabled && this.activeWishId !== wish.id) warmPhoto(wish);
        });
      }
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
        // Immersive leaves allow repeat visits without counting a second discovery.
        if (this.discovered.has(wish.id) && !btn.dataset.replay) return;
        this.openWish(wish.id);
      });

      this.leafButtons.set(wish.id, btn);
      btnFrag.appendChild(btn);
    });

    this.leafMaskGroup.appendChild(maskFrag);
    this.unlitLeafMaskGroup.appendChild(unlitMaskFrag);
    this.leavesLayer.appendChild(btnFrag);
    // Resolve the extra touch padding geometrically. An enlarged hit box on a
    // later sibling must never steal a tap on another leaf's visible center.
    this.leavesLayer.addEventListener("click", event => {
      if (event.target !== this.leavesLayer || this.leavesLayer.inert) return;
      const bounds = this.leavesLayer.getBoundingClientRect();
      let best, radius = 24;
      for (const {id, leaf} of OLIVE_WISHES) {
        const btn = this.leafButtons.get(id);
        if (btn.disabled) continue;
        const distance = Math.hypot(event.clientX - bounds.left - leaf.x * bounds.width / 100,
                                    event.clientY - bounds.top - leaf.y * bounds.height / 100);
        if (distance < radius) { best = btn; radius = distance; }
      }
      best?.click();
    });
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
      li.addEventListener("pointerenter", () => warmPhoto(wish));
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
    bindPhotoViewer(this.artExpand, this.artViewer, () => this.wishPhotoImg,
      () => OLIVE_WISHES[this.activeWishId]?.photoUrl);

    this.drawerToggle.addEventListener("click", () => this.toggleDrawer());
    this.drawerClose.addEventListener("click", () => this.closeDrawer());

    // Global mouse tracking for 3D parallax & warm cursor lantern
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || document.hidden || this.scene === "technology") return;
      if (!this.parallaxRaf) this._startParallaxLoop();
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

    // Coalesce mouse events; touch drags scroll the card without tilting it.
    let tiltFrame = null, clientX, clientY;
    this.wishCardTilt.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || this.wishCard.dataset.variant === "film") return;
      clientX = e.clientX;
      clientY = e.clientY;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = null;
        if (this.scene !== "wish" || this.wishCard.dataset.variant === "film") return;
        const rect = this.wishCardTilt.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;
        const style = this.wishCardTilt.style;
        style.transform = "rotateX(" + ((.5 - py)*7).toFixed(2) + "deg) rotateY(" + ((px-.5)*8).toFixed(2) + "deg)";
        style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
    }, { passive: true });
    this.wishCardTilt.addEventListener("pointerleave", () => {
      if (tiltFrame) cancelAnimationFrame(tiltFrame);
      tiltFrame = null;
      this.wishCardTilt.style.transform = "";
    });

    // Click outside slide-out drawer closes only the drawer; never dismiss wish card on empty backdrop clicks
    document.getElementById("sanctuary-stage").addEventListener("click", (e) => {
      if (this.drawer.classList.contains("is-open") && !e.target.closest("#wish-drawer") && !e.target.closest("#drawer-toggle")) {
        this.closeDrawer();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (this.memory.book.open || this.artViewer.open) return;
      if (e.key === "Escape") {
        if (this.drawer.classList.contains("is-open")) this.closeDrawer();
        else if (["wish","cinema","technology","hr"].includes(this.scene)) this.closeWish();
      } else if (e.key === "ArrowRight" && (this.scene === "tree" || this.scene === "wish")) {
        this.discoverNextWish();
      }
    });

    let resizeFrame;
    window.addEventListener("resize", () => {
      if (resizeFrame || this.scene !== "wish") return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        if (this.scene !== "wish" || this.memory.book.open) return;
        this._frameTree();
        this._animateConnectorTracking(650);
      });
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

      const moving = Math.abs(this.pointer.nx - this.smooth.nx) + Math.abs(this.pointer.ny - this.smooth.ny) > .001
        || Math.abs(this.pointer.x - this.smooth.lx) + Math.abs(this.pointer.y - this.smooth.ly) > .1;
      this.parallaxRaf = moving ? requestAnimationFrame(tick) : null;
    };
    this.parallaxRaf = requestAnimationFrame(tick);
  }

  _setScene(next) {
    this.releaseHR?.();
    this.releaseHR = null;
    this.releaseTech?.();
    this.releaseTech = null;
    if (this.releaseCinema) {
      const release = this.releaseCinema;
      this.releaseCinema = null;
      release(next === "tree");
    }
    if (next !== "wish") {
      this.memory.close();
      this.stopPhotos?.();
      this.stopPhotos = null;
    }
    this.scene = next;
    this.audio.enterScene(next);
    this.leavesLayer.inert = next !== "tree" && (next !== "wish" || this.memory.book.open);
    this.body.dataset.scene = next;
    this.wishCard.setAttribute("aria-hidden", String(next !== "wish" || this.memory.book.open));
    this.finalePanel.setAttribute("aria-hidden", String(next !== "golden"));
    this.stardust.setGoldenMode(next === "golden");
    this.stardust.setCovered(next === "technology" || this.memory.book.open);
  }

  /**
   * Scene ① -> Scene ②: Ritual Sprout-to-Tree Botanical Growth Choreography
   */
  _getUnlitLeafCenters() {
    if ((this.scene !== "tree" && this.scene !== "wish") || this.memory.book.open) return null;
    // All leaves share a translated and uniformly scaled stage. Read it just once.
    const r = this.leavesLayer.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const pts = [];
    for (const {id, leaf} of OLIVE_WISHES) {
      if (this.discovered.has(id)) continue;
      const angle = leaf.rot * Math.PI / 180;
      const c = Math.abs(Math.cos(angle)), k = Math.abs(Math.sin(angle));
      const w = r.width * leaf.w / 100, h = r.height * leaf.h / 100;
      pts.push({id, x:r.left+r.width*leaf.x/100, y:r.top+r.height*leaf.y/100,
        w:w*c+h*k, h:w*k+h*c});
    }
    return pts;
  }

  startGrowthTransition() {
    if (this.scene !== "intro") return;
    if (this.growthTimer) clearTimeout(this.growthTimer);
    this._hydrateScene2Assets();

    this._setScene("growing");
    this.audio.playGrowthSwell();
    this._warmNextPhoto();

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
      const isLit = this.discovered.has(id);
      btn.classList.toggle("is-lit", isLit);
      btn.classList.toggle("is-selected", id === wishId);
      btn.disabled = isLit && !btn.dataset.replay;
      if (btn.disabled) btn.setAttribute("aria-disabled", "true");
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

    const badge = `DEPT ${String(wishId + 1).padStart(2, "0")} / ${TOTAL_LEAVES}`;
    const nextLabel = this.discovered.size < TOTAL_LEAVES ? "Next Department →" : "Reveal Golden Finale ✦";
    this.stopPhotos?.();
    this.stopPhotos = null;
    this._updateProgress();
    if (!wish.technology) this.audio.playLeafChime(wishId);

    // Emit golden burst right from the exact leaf
    const btn = this.leafButtons.get(wishId);
    if (btn) {
      const rect = btn.getBoundingClientRect();
      this.stardust.emitLeafBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, wasNew ? 44 : 22);
    }

    if (wish.cinema || wish.technology || wish.hr) {
      this.closeDrawer();
      this.stardust.clearConnectorCurve();
      if (this.connectorRaf) cancelAnimationFrame(this.connectorRaf);
      this.connectorRaf = null;
      for (const key of ["--cam-x","--cam-y","--cam-s"]) this.cameraRig.style.removeProperty(key);
      const rect = btn.getBoundingClientRect();
      if (wish.hr) {
        this._setScene("hr");
        this.releaseHR = mountHR(document.getElementById("hr-scene"), wish.hr, {
          close: () => this.closeWish(),
          next: () => this.discoverNextWish(),
          last: this.discovered.size === TOTAL_LEAVES,
        });
        this._warmNextPhoto();
        return;
      }
      if (wish.technology) {
        this._setScene("technology");
        this.releaseTech = mountTechnology(document.getElementById("tech-scene"), wish.technology, {
          origin: {x:rect.left+rect.width/2, y:rect.top+rect.height/2},
          close: () => this.closeWish(),
          next: () => this.discoverNextWish(),
          last: this.discovered.size === TOTAL_LEAVES,
          audio: this.audio,
        });
        this._warmNextPhoto();
        return;
      }
      this._setScene("cinema");
      this.releaseCinema = mountBrandCinema(document.getElementById("brand-cinema"), wish.cinema, {
        origin: {x:rect.left+rect.width/2, y:rect.top+rect.height/2},
        target: btn,
        close: () => this.closeWish(),
        next: () => this.discoverNextWish(),
        nextLabel: this.discovered.size < TOTAL_LEAVES ? "下一片叶子 →" : "点亮金树 ✦",
      });
      this._warmNextPhoto();
      return;
    }

    this.wishCard.classList.toggle("has-poster", wish.photoLayout === "poster");
    this.wishCard.classList.toggle("has-portrait", wish.photoOrientation === "portrait");
    this.wishCard.dataset.variant = wish.cardVariant || "";
    this.artExpand.hidden = !wish.photoZoom;
    if (wish.photoZoom) this.artExpand.setAttribute("aria-label", wish.department + " · 查看大图");
    const paragraphs = wish.messageLayout === "paragraphs";
    this.wishMessage.classList.toggle("is-letter", paragraphs);
    this.wishCardTilt.scrollTop = 0;
    this.wishCardTilt.style.transform = wish.film ? "none" : "";
    if (wish.memoryBook) {
      this.memory.open(wish, badge, nextLabel);
    } else {
      this.memory.close();
      if (wish.photoUrl) {
        const image = cardImage(wish.photoUrl);
        image.id = "wish-photo-img";
        image.className = "dept-photo-img";
        image.alt = wish.photoAlt || wish.department;
        this.wishPhotoImg.replaceWith(image);
        this.wishPhotoImg = image;
        this.stopPhotos = wish.alternatePhoto
          ? startPhotoPair(this.wishPhotoFrame, image, wish.photoUrl, wish.alternatePhoto)
          : watchPhotos(this.wishPhotoFrame, [image], wish.photoUrl);
        if (wish.tribute) {
          const stop = this.stopPhotos;
          const removeTribute = mountTribute(this.wishName.parentElement, wish);
          this.stopPhotos = () => { stop(); removeTribute(); };
        }
      } else {
        this.wishPhotoImg.removeAttribute("src");
        this.wishPhotoImg.alt = "";
        this.wishPhotoFrame.classList.remove("has-photo");
      }
      this.wishAvatar.textContent = wish.initials;
      this.wishName.textContent = wish.department;
      this.wishOffice.textContent = wish.tribute ? wish.department : wish.division;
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
            if (wish.tribute && sentence.includes("，")) {
              // Optional line endings match the print layout when the paper is wide enough.
              sentence.split("，").forEach((part, i) => {
                if (i) phrase.append("，", document.createElement("br"));
                phrase.append(part);
              });
            } else {
              phrase.textContent = sentence;
            }
            this.wishMessage.append(phrase);
          }
        });
      }
      this.wishLeafIndex.textContent = badge;
    }

    this._setScene("wish");
    if (!wish.memoryBook) {
      const upcoming = this._nextWish();
      this.wishNext.classList.toggle("next-hr", !!upcoming?.hr);
      this.wishNext.textContent = upcoming?.hr ? "Next · Olive HR →" : nextLabel;
      this.wishNext.setAttribute("aria-label", upcoming ? "下一片叶子 · " + upcoming.department : "点亮金树");
      this._frameTree();
    }
    if (wish.film) {
      const releasePhoto = this.stopPhotos;
      const releaseFilm = mountWishFilm(this.wishPhotoFrame, this.wishMessage, wish.film);
      this.stopPhotos = () => { releaseFilm(); releasePhoto?.(); };
    }
    this._animateConnectorTracking(650);
    this._warmNextPhoto();
  }

  _frameTree() {
    const w = window.innerWidth;
    const style = this.cameraRig.style;
    if (w <= 960) {
      style.setProperty("--cam-x", "0%");
      style.setProperty("--cam-y", "-6%");
      style.setProperty("--cam-s", ".94");
      return;
    }
    // offsetLeft ignores the entrance animation and card tilt. Fit the entire
    // interactive canopy (19–82% of the painting) in the space left of the card.
    const left = this.wishCard.offsetLeft;
    const stage = this.leavesLayer.offsetWidth;
    if (!left || !stage) return;
    const pad = Math.min(34, left * .075);
    const scale = Math.min(.98, (left - 2 * pad) / (.63 * stage));
    const center = left / 2 - .005 * scale * stage;
    style.setProperty("--cam-x", (center - w / 2).toFixed(1) + "px");
    style.setProperty("--cam-y", "2%");
    style.setProperty("--cam-s", scale.toFixed(4));
    this.body.style.setProperty("--tree-center", center.toFixed(1) + "px");
  }

  closeWish() {
    if (!["wish","cinema","technology","hr"].includes(this.scene)) return;
    const returnLeaf = this.scene !== "wish" ? this.leafButtons.get(this.activeWishId) : null;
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
    returnLeaf?.focus({preventScroll:true});
  }

  _nextWish() {
    return OLIVE_WISHES.find(wish => !this.discovered.has(wish.id));
  }

  _warmNextPhoto() {
    const next = OLIVE_WISHES.filter(wish => !this.discovered.has(wish.id));
    warmPhoto(next[0]);
    // Prepare one more small card, but don't compete with a video, book or iframe.
    if ((this.scene === "growing" || this.scene === "wish") &&
        !this.memory.book.open && !OLIVE_WISHES[this.activeWishId]?.film && next[1]?.photoUrl &&
        window.navigator.connection?.effectiveType !== "3g") warmPhoto(next[1]);
  }

  discoverNextWish() {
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
    const next = this._nextWish();
    this.leafButtons.forEach((btn, id) => btn.classList.toggle("is-next", id === next?.id));
    this.progressText.textContent = `${count} / ${TOTAL_LEAVES}`;
  }

  _animateConnectorTracking(durationMs) {
    if (this.connectorRaf) cancelAnimationFrame(this.connectorRaf);
    this.connectorRaf = null;
    if (this.memory.book.open || window.innerWidth <= 960) {
      this.stardust.clearConnectorCurve();
      return;
    }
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
      // Keep even wider fallback fonts clear of the rightmost gold leaves.
      const rx = W * 0.81;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5d0";
      ctx.font = "italic 500 72px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(this.finalePanel.querySelector(".finale-headline").textContent, rx, H * 0.42, W * 0.28);

      ctx.fillStyle = "rgba(244, 224, 168, 0.9)";
      ctx.font = "italic 400 36px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(this.finalePanel.querySelector(".finale-subline").textContent, rx, H * 0.48);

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
  const site = new OliveTreeSanctuary();
  const team = new URLSearchParams(window.location.search).get("team");
  // Resolve direct links by content so reordering the leaves cannot break them.
  const feature = new Map([["tech","technology"],["brand","cinema"],["hr","hr"]]).get(team);
  const directWish = feature && OLIVE_WISHES.find(wish => wish[feature]);
  if (directWish) {
    site._hydrateScene2Assets();
    site._setScene("tree");
    site.openWish(directWish.id);
  }
});
