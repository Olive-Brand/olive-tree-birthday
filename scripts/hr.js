// A single, undistorted photograph. All motion is on the stationery, flame and water.
function makeDiary(root) {
  const sheet = root.querySelector(".hr-leaflet");
  const rows = sheet.querySelector(".hr-slots");
  for (const hour of ["09","10","11","14","15","16","17"]) {
    const row = document.createElement("div");
    row.textContent = hour + ":00";
    rows.append(row);
  }
  root.querySelector(".hr-right").append(sheet.cloneNode(true));
  // A shared torn edge means the two halves still line up before the tear.
  const edge = Array.from({length:91}, (_,i) => {
    const x = 50 + Math.sin(i*.25)*1.4 + Math.sin(i*3.8)*.72 + Math.cos(i*1.53)*.48;
    return [x, 100*i/90];
  });
  for (const [side,margin,overlap] of [["left",0,.14],["right",100,-.14]]) {
    const points = edge.map(([x,y]) => (x+overlap).toFixed(2)+"% "+y.toFixed(2)+"%");
    root.querySelector(".hr-"+side+" .hr-leaflet").style.clipPath =
      "polygon("+margin+"% 0,"+points.join(",")+","+margin+"% 100%)";
  }
  const sea = root.querySelector(".hr-sea");
  for (const [x,y] of [[29,57.1],[34,58.6],[28.1,60.2],[32,61.4],[68.2,58.7],[66,60.5],[30,59.3],[68.5,61.9]]) {
    const glint = document.createElement("i");
    glint.style.left = x+"%";
    glint.style.top = y+"%";
    glint.style.animationDelay = -(x*y%3.7)+"s";
    sea.append(glint);
  }
  const bits = root.querySelector(".hr-paperbits");
  for (let i=0;i<18;i++) {
    const bit = document.createElement("i");
    const angle = (i+.45)*Math.PI/18;
    const distance = 13+8*Math.sin(i*3.5);
    bit.style.setProperty("--dx",(-Math.cos(angle)*distance).toFixed(1)+"cqw");
    bit.style.setProperty("--dy",(-Math.sin(angle)*distance).toFixed(1)+"cqw");
    bit.style.setProperty("--turn",(i%2?-1:1)*(80+i*18)+"deg");
    bit.style.animationDelay = (1.63+i%5*.014)+"s";
    bits.append(bit);
  }
}

export function mountHR(root, info, {close, next, last}) {
  const find = selector => root.querySelector(".hr-"+selector);
  const page = find("page"), stage = find("stage"), poster = find("poster");
  const replay = find("replay"), zoom = find("zoom"), back = find("back");
  const forward = find("next"), failure = find("failure"), retry = find("retry");
  const under = [document.getElementById("sanctuary-stage"),document.querySelector(".top-controls")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const on = (el,name,fn) => el.addEventListener(name,fn,{signal:events.signal});
  let timer, zoomed = false, ready = false, attempt = 0;
  if (!find("slots").childElementCount) makeDiary(root);
  root.hidden = false;
  root.setAttribute("aria-hidden","false");
  under.forEach(el=>{el.inert=true});
  forward.textContent = last ? "点亮金树 ✦" : "下一片叶子 →";
  back.focus({preventScroll:true});

  function finish() {
    clearTimeout(timer);
    root.dataset.phase = "open";
    page.setAttribute("aria-label",zoomed ? "还原海报" : "放大海报");
  }
  function setZoom(enabled) {
    zoomed = enabled;
    root.classList.toggle("enlarged",zoomed);
    zoom.setAttribute("aria-pressed",String(zoomed));
    zoom.querySelector("span").textContent = zoomed ? "还原海报" : "放大海报";
    finish();
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth)/2;
    stage.scrollTop = zoomed ? Math.max(0,page.offsetHeight*.59 - stage.clientHeight/2) : 0;
  }
  function present() {
    if (!ready) return;
    setZoom(false);
    if (reduced.matches) return;
    // Reset before replay, including a replay during the stamp impact.
    void page.offsetWidth;
    page.setAttribute("aria-label","跳过开场");
    root.dataset.phase = "opening";
    timer = setTimeout(finish,2780);
  }
  function load() {
    const ticket = ++attempt;
    const active = () => ticket === attempt && !events.signal.aborted;
    failure.hidden = true;
    root.dataset.phase = "waiting";
    replay.disabled = zoom.disabled = true;
    page.setAttribute("aria-busy","true");
    function fail() {
      if (!active() || ready) return;
      clearTimeout(timer);
      ++attempt;
      root.dataset.phase = "failed";
      failure.hidden = false;
      page.setAttribute("aria-busy","false");
    }
    async function loaded() {
      if (!active() || ready || !poster.naturalWidth) return;
      try { await poster.decode?.(); } catch { if (!poster.naturalWidth) return fail(); }
      if (!active() || ready) return;
      clearTimeout(timer);
      ready = true;
      page.setAttribute("aria-busy","false");
      replay.disabled = zoom.disabled = false;
      present();
    }
    timer = setTimeout(fail,15000);
    poster.onload = loaded;
    poster.onerror = fail;
    poster.src = info.src;
    if (poster.complete && poster.naturalWidth) loaded();
  }
  function tap() {
    if (!ready) return;
    if (root.dataset.phase === "opening") finish();
    else setZoom(!zoomed);
  }
  on(back,"click",close);
  on(forward,"click",next);
  on(retry,"click",load);
  on(replay,"click",present);
  on(zoom,"click",()=>setZoom(!zoomed));
  on(page,"click",tap);
  on(page,"keydown",e=>{
    if (e.key==="Enter" || e.key===" ") { e.preventDefault(); tap(); }
  });
  on(root,"keydown",e=>{
    if (e.key==="Escape") {
      e.stopPropagation();
      if (zoomed) setZoom(false); else close();
    } else if (e.key==="Tab") {
      const last = zoom.disabled ? (failure.hidden ? forward : retry) : zoom;
      if (e.shiftKey && e.target===back) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && e.target===last) {e.preventDefault(); back.focus();}
    }
  });
  if (reduced.addEventListener) on(reduced,"change",()=>{if (ready && reduced.matches) finish()});
  load();
  return () => {
    events.abort();
    clearTimeout(timer);
    poster.onload = poster.onerror = null;
    root.hidden = true;
    root.setAttribute("aria-hidden","true");
    root.classList.remove("enlarged");
    delete root.dataset.phase;
    poster.removeAttribute("src");
    under.forEach(el=>{el.inert=false});
  };
}
