// Keep playback on the illuminated leaf. The media clock also drives the larger
// typeset lines, so pausing, seeking and buffering never advance the text alone.
export function mountWishFilm(frame, message, film) {
  const label = film.label || "Olive US";
  const stage = frame.querySelector(".dept-photo-stage");
  const video = document.createElement("video");
  const still = new Image();
  const controls = document.getElementById("wish-film-controls").content.firstElementChild.cloneNode(true);
  const toggle = controls.querySelector(".film-toggle");
  const seek = controls.querySelector(".film-seek");
  const time = controls.querySelector(".film-time");
  const expand = controls.querySelector(".film-expand");
  const events = new window.AbortController();
  const { signal } = events;
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal });
  const clock = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  const manual = window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.navigator.connection?.saveData;
  let resume = false;
  let failed = false;
  let current = -1;
  let mode;
  let previousSecond = -1;
  const lines = film.cues.map(cue => {
    const line = document.createElement("span");
    line.className = "film-line";
    line.textContent = cue.text;
    line.setAttribute("aria-hidden", "true");
    return line;
  });
  message.replaceChildren(...lines);
  video.className = "wish-film";
  video.preload = manual ? "none" : "auto";
  video.playsInline = true;
  video.muted = true;
  video.defaultMuted = true;
  video.disablePictureInPicture = true;
  video.setAttribute("aria-label", label + " 生日短片");
  still.className = "film-ending";
  still.alt = "";
  still.src = film.lastFrame;
  seek.max = film.duration;
  stage.append(video, still);
  frame.append(controls);

  function sync() {
    const at = video.ended ? film.duration : Math.min(video.currentTime, film.duration);
    seek.value = at;
    seek.style.setProperty("--played", (100 * at / film.duration) + "%");
    seek.setAttribute("aria-valuetext", clock(at) + " / " + clock(film.duration));
    if (!failed && Math.floor(at) !== previousSecond) {
      previousSecond = Math.floor(at);
      time.textContent = clock(at) + " / " + clock(film.duration);
    }
    const index = film.cues.reduce((n, cue, i) => at >= cue.at ? i : n, 0);
    if (index !== current) {
      current = index;
      lines.forEach((line, i) => line.setAttribute("aria-hidden", String(index !== i)));
      video.setAttribute("aria-label", label + " · " + film.cues[index].title);
    }
    const next = failed ? "retry" : video.ended ? "ended" : video.paused ? "paused" : "playing";
    if (mode === next) return;
    mode = next;
    frame.dataset.film = mode;
    toggle.setAttribute("aria-label", { retry: "重新加载短片", ended: "重播短片", paused: "播放短片", playing: "暂停短片" }[mode]);
  }

  function fallback() {
    if (failed || signal.aborted) return;
    failed = true;
    resume = false;
    seek.disabled = true;
    message.textContent = film.cues.map(cue => cue.title + "\n" + cue.text).join("\n\n");
    sync();
    time.textContent = "重新加载短片";
  }
  function play() {
    if (failed) {
      failed = false;
      current = previousSecond = -1;
      message.replaceChildren(...lines);
      video.load();
    }
    if (video.ended) video.currentTime = 0;
    const pending = video.play();
    sync();
    pending?.catch(error => {
      if (signal.aborted || error.name === "AbortError" || failed) return;
      if (error.name === "NotAllowedError") sync();
      else fallback();
    });
  }
  function togglePlay() {
    if (video.paused || video.ended || failed) play();
    else video.pause();
  }
  // A top-layer view keeps the playing video and the card in the same
  // document, without moving the element or depending on native fullscreen.
  const inPage = typeof frame.showPopover === "function";
  function fullscreenState() {
    const expanded = frame.hasAttribute("popover") || document.fullscreenElement === frame;
    expand.setAttribute("aria-label", expanded ? "退出全屏" : "全屏播放");
  }
  function closeScreen() {
    if (!frame.hasAttribute("popover")) return;
    frame.hidePopover();
    frame.removeAttribute("popover");
    fullscreenState();
  }
  expand.hidden = !(inPage || (frame.requestFullscreen && document.fullscreenEnabled) || video.webkitEnterFullscreen);
  listen(expand, "click", () => {
    if (frame.hasAttribute("popover")) closeScreen();
    else if (inPage) {
      frame.setAttribute("popover", "manual");
      frame.showPopover();
      expand.focus({ preventScroll: true });
      fullscreenState();
    } else if (document.fullscreenElement === frame) document.exitFullscreen().catch(fullscreenState);
    else if (frame.requestFullscreen && document.fullscreenEnabled) frame.requestFullscreen().catch(fullscreenState);
    else if (video.webkitSupportsFullscreen) video.webkitEnterFullscreen();
  });
  listen(document, "keydown", event => {
    if (!frame.hasAttribute("popover")) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeScreen();
      expand.focus({ preventScroll: true });
    } else if (event.key === "Tab" && (event.shiftKey ? event.target === toggle : event.target === expand)) {
      event.preventDefault();
      (event.shiftKey ? expand : toggle).focus();
    } else if (event.key.startsWith("Arrow")) event.stopPropagation();
  });
  listen(document, "fullscreenchange", fullscreenState);
  listen(toggle, "click", togglePlay);
  listen(stage, "click", togglePlay);
  listen(seek, "input", () => {
    video.currentTime = Number(seek.value);
    sync();
  });
  // Arrow keys on the timeline must not also jump to the next department.
  listen(seek, "keydown", event => { if (event.key.startsWith("Arrow")) event.stopPropagation(); });
  listen(video, "loadedmetadata", () => { seek.disabled = failed; sync(); });
  listen(video, "loadeddata", () => video.classList.add("has-frame"));
  listen(video, "playing", () => video.classList.add("has-frame"));
  for (const type of ["playing", "play", "pause", "timeupdate", "seeked", "ended"]) listen(video, type, sync);
  listen(video, "error", fallback);
  listen(document, "visibilitychange", () => {
    if (document.hidden) {
      resume = !video.paused && !video.ended && !failed;
      if (resume) video.pause();
    } else if (resume) {
      resume = false;
      play();
    }
  });
  listen(frame, "keydown", event => {
    if (document.fullscreenElement === frame) event.stopPropagation();
  });
  video.src = film.src;
  sync();
  if (!manual && !document.hidden) play();

  return () => {
    events.abort();
    closeScreen();
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
    still.remove();
    controls.remove();
    delete frame.dataset.film;
  };
}
