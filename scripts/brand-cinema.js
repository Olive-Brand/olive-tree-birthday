// A separate stage for the brand film. The media clock owns all page changes.
// The two-page spread already contains the text. Portrait mode sets it in larger
// type in the free space below the film without covering or cropping either page.
export function mountBrandCinema(root, film, { origin, close, next, nextLabel, target }) {
  const find = name => root.querySelector('.cinema-' + name);
  const surface = find('surface'), screen = find('screen'), viewport = find('viewport');
  const toggle = find('toggle'), seek = find('seek'), timer = find('time');
  const dismiss = find('close'), forward = find('next'), rotate = find('rotate');
  const lines = find('lines'), notice = find('notice'), still = find('still');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const manual = reduced || window.navigator.connection?.saveData;
  const video = document.createElement('video');
  const events = new AbortController();
  const on = (node, type, callback) => node.addEventListener(type, callback, {signal:events.signal});
  let idle, lastPage = -1, resume = false, failed = false, ended = false, frame = 0;

  // A fast reopen must not inherit an outgoing frame, timer, or old media node.
  root.getAnimations?.({subtree:true}).forEach(animation=>animation.cancel());
  root.hidden = false;
  root.dataset.mode = 'paused';
  root.classList.remove('quiet', 'wide', 'leaving');
  root.style.setProperty('--from-x', origin.x + 'px');
  root.style.setProperty('--from-y', origin.y + 'px');
  root.setAttribute('aria-hidden', 'false');
  root.classList.add('arriving');
  const under = [document.getElementById('sanctuary-stage'), document.querySelector('.top-controls')].filter(Boolean);
  under.forEach(el => el.inert = true);
  forward.textContent = nextLabel;
  dismiss.focus({preventScroll:true});
  rotate.setAttribute('aria-pressed','false');
  rotate.setAttribute('aria-label','横向观看');
  still.src = film.poster;
  still.hidden = false;
  video.setAttribute('aria-label', film.title);
  video.setAttribute('playsinline','');
  video.setAttribute('webkit-playsinline','');
  video.muted = video.defaultMuted = video.playsInline = true;
  video.disablePictureInPicture = true;
  video.poster = film.poster;
  video.preload = manual ? 'metadata' : 'auto';
  video.defaultPlaybackRate = video.playbackRate = 1;
  video.controls = false;
  viewport.prepend(video);
  const tail = new Image();
  tail.src = film.lastFrame;
  seek.max = film.duration;
  seek.disabled = true;
  notice.textContent = '';

  function showControls() {
    clearTimeout(idle);
    root.classList.remove('quiet');
    if (root.dataset.mode === 'playing') {
      idle = setTimeout(() => root.classList.add('quiet'), 1750);
    }
  }
  function mode(state) {
    root.dataset.mode = state;
    const label = {paused:'播放短片', playing:'暂停短片', retry:'重新加载短片', waiting:'暂停短片'}[state];
    toggle.setAttribute('aria-label',label);
    screen.setAttribute('aria-label',label);
    showControls();
  }
  function time(t) { return '0:' + String(Math.floor(t)).padStart(2,'0'); }
  function sync(t) {
    if (events.signal.aborted || ended) return;
    t = Math.max(0,Math.min(t,film.duration));
    seek.value = t;
    seek.style.setProperty('--played', 100 * t / film.duration + '%');
    const stamp = time(t) + ' / ' + time(film.duration);
    // Pull back just before the cover turns, while both edges are still clear.
    if (root.hasAttribute('data-jacket') !== (t < 1.02)) root.toggleAttribute('data-jacket', t < 1.02);
    if (timer.textContent !== stamp) {
      timer.textContent = stamp;
      seek.setAttribute('aria-valuetext', stamp);
    }
    const i = film.pages.reduce((n,p,j)=>t >= p.at ? j : n,0);
    if (lastPage === i) return;
    lastPage = i;
    root.dataset.page = String(i);
    const current = film.pages[i], text = document.createElement('div');
    for (const line of current.lines) {
      const span = document.createElement('span');
      span.textContent = line;
      text.appendChild(span);
    }
    if (current.gold) {
      const accent = document.createElement('strong');
      accent.textContent = current.gold;
      text.appendChild(accent);
    }
    lines.replaceChildren(text);
  }
  // Follow the decoded frame on supporting devices, and timeupdate elsewhere.
  function follow() {
    if (!video.requestVideoFrameCallback || frame || events.signal.aborted) return;
    frame = video.requestVideoFrameCallback((_, data) => {
      frame = 0;
      if (events.signal.aborted || video.paused || ended) return;
      sync(data.mediaTime);
      follow();
    });
  }
  function error() {
    if (events.signal.aborted || ended) return;
    failed = true;
    seek.disabled = true;
    still.hidden = false;
    notice.textContent = '短片加载失败，轻点重试';
    mode('retry');
  }
  function play() {
    if (failed) {
      failed = false;
      notice.textContent = '';
      video.load();
    }
    const p = video.play();
    p?.catch(e=>{
      if (events.signal.aborted || failed || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') mode('paused');
      else error();
    });
  }
  function togglePlay() {
    if (failed || video.paused) play();
    else video.pause();
  }
  function setWide(active) {
    root.classList.toggle('wide',active);
    rotate.setAttribute('aria-pressed',String(active));
    rotate.setAttribute('aria-label',active?'还原竖屏':'横向观看');
    showControls();
  }
  on(root,'animationend',e=>{ if(e.animationName==='brandEnter') root.classList.remove('arriving'); });
  on(video,'loadedmetadata',()=>{seek.disabled=false;sync(video.currentTime)});
  on(video,'playing',()=>{still.hidden=true;mode('playing');follow()});
  on(video,'waiting',()=>{if (!failed && !video.paused) mode('waiting')});
  on(video,'pause',()=>{if (!failed && !video.ended) mode('paused')});
  on(video,'seeked',()=>{still.hidden=video.readyState>=2;sync(video.currentTime)});
  on(video,'timeupdate',()=>{ if (!frame || video.paused || video.seeking) sync(video.currentTime) });
  on(video,'error',error);
  on(video,'ended',()=>{
    if (failed || ended) return;
    ended = true;
    still.src = tail.src;
    still.hidden = false;
    close();
  });
  on(toggle,'click',togglePlay);
  on(screen,'click',togglePlay);
  on(rotate,'click',()=>setWide(!root.classList.contains('wide')));
  on(window,'resize',()=>{if(window.innerWidth>window.innerHeight)setWide(false)});
  on(seek,'input',()=>{video.currentTime=Number(seek.value);sync(video.currentTime);showControls()});
  on(dismiss,'click',close);
  on(forward,'click',next);
  on(surface,'pointermove',e=>{if(e.pointerType!=='touch')showControls()});
  on(surface,'pointerdown',showControls);
  on(surface,'focusin',showControls);
  on(root,'keydown',e=>{
    if (e.key==='Escape') {
      e.preventDefault();e.stopPropagation();
      if (root.classList.contains('wide')) setWide(false);
      else close();
    } else if (e.key==='Tab') {
      showControls();
      const buttons=[...root.querySelectorAll('button,input')].filter(b=>!b.disabled && b.offsetWidth);
      const first=buttons[0],last=buttons[buttons.length-1];
      if (e.shiftKey && e.target===first){e.preventDefault();last.focus()}
      if (!e.shiftKey && e.target===last){e.preventDefault();first.focus()}
    } else if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.stopPropagation();
      if(e.target===seek || failed)return;
      e.preventDefault();
      video.currentTime=Math.max(0,Math.min(film.duration,video.currentTime+(e.key==='ArrowRight'?3:-3)));
      sync(video.currentTime);
      showControls();
    }
  });
  on(document,'visibilitychange',()=>{
    if (document.hidden) {resume=!video.paused && !failed; if(resume)video.pause()}
    else if(resume){resume=false;play()}
  });
  sync(0);
  mode('paused');
  video.src=film.src;
  if (!manual && !document.hidden) play();

  return function release(goBack) {
    if (events.signal.aborted) return;
    events.abort();
    clearTimeout(idle);
    if (frame) video.cancelVideoFrameCallback?.(frame);
    under.forEach(el => el.inert = false);
    if (root.contains(document.activeElement)) document.activeElement.blur();
    root.setAttribute('aria-hidden','true');
    root.classList.remove('arriving');
    const finish = () => {
      root.hidden = true;
      root.classList.remove('leaving','wide');
      still.removeAttribute('src');
      lines.replaceChildren();
    };
    if (goBack && ended && !reduced && root.animate) {
      // Match the movie's final crown to the actual live tree, including parallax.
      const a = viewport.getBoundingClientRect(), b = target.getBoundingClientRect();
      const dx=b.left+b.width*.5-a.left-a.width*.5;
      const dy=b.top+b.height*.50-a.top-a.height*.50;
      const scale = b.width*.965 / Math.max(a.width,1);
      root.classList.add('leaving');
      const rotated=root.classList.contains('wide');
      if (!rotated) viewport.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}],
        {duration:840, easing:'cubic-bezier(.22,.64,.25,1)', fill:'forwards'});
      const dissolve=root.animate([{opacity:1},{opacity:1,offset:rotated ? .02 : .34},{opacity:0}],{duration:rotated?480:920,fill:'forwards'});
      dissolve.onfinish=()=>{if(root.classList.contains('leaving'))finish()};
    } else finish();
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  };
}
