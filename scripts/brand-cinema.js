// 12.25 special edition. The two sides of each sheet are independent page
// faces. Only the optional automatic reading mode uses the original cut times.
export function mountBrandCinema(root, book, {origin, target, close, next, nextLabel}) {
  const q = selector => root.querySelector(selector);
  const surface = q('.cinema-surface'), space = q('.book-space');
  const left = q('.paper-left'), right = q('.paper-right'), wing = q('.book-wing');
  const front = q('.leaf-front'), back = q('.leaf-back');
  const prev = q('.book-backward'), forward = q('.book-forward'), auto = q('.book-auto');
  const leftTap = q('.book-left'), rightTap = q('.book-right'), invite = q('.book-invite');
  const lines = q('.cinema-lines'), dismiss = q('.cinema-close'), retry = q('.book-retry');
  const rotate = q('.cinema-rotate'), nextLeaf = q('.cinema-next');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const under = [document.getElementById('sanctuary-stage'),document.querySelector('.top-controls')];
  const events = new AbortController();
  const on = (el, name, handler) => el.addEventListener(name, handler, {signal:events.signal});
  const pages = book.pages, last = pages.length - 1;
  const textures = new Map();
  let shown = -1, requested = 0, turn = null, automatic = false, failed = -1;
  let clock, fallBack, drag, suppressClick = false;

  // A quick return to this same leaf may interrupt the previous exit.
  clearTimeout(root.exitTimer);
  root.classList.remove('arriving','leaving','wide','bound','unavailable');
  delete root.dataset.turn;
  root.hidden = false;
  root.inert = false;
  root.setAttribute('aria-hidden','false');
  under.forEach(el=>{el.inert=true});
  root.dataset.page = '0';
  root.dataset.open = '0';
  root.classList.add('arriving');
  wing.hidden = true;
  retry.hidden = true;
  nextLeaf.textContent = nextLabel;
  rotate.setAttribute('aria-label','横向阅读');
  rotate.setAttribute('aria-pressed','false');
  dismiss.focus({preventScroll:true});
  function leafPosition(x,y) {
    const w=window.innerWidth, h=window.innerHeight;
    root.style.setProperty('--lx', (Math.max(12,Math.min(w-12,x))-w/2)+'px');
    root.style.setProperty('--ly', (Math.max(12,Math.min(h-12,y))-h/2)+'px');
  }
  leafPosition(origin.x,origin.y);
  const tabs = pages.map(({name},i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.dataset.jump=i;
    btn.textContent=name;
    on(btn,'click',()=>choose(i));
    return btn;
  });
  q('.book-index').replaceChildren(...tabs);
  const gleams = [[.28,.42],[.49,.31],[.74,.44],[.36,.63],[.7,.59],[.16,.55],[.54,.72]];
  q('.book-glisten').replaceChildren(...gleams.map(([x,y],i)=>{
    const e=document.createElement('i');
    e.style.cssText='left:'+x*100+'%;top:'+y*100+'%;animation-delay:'+(-i*.72)+'s';
    return e;
  }));

  const illuminate = bookLights(q('.book-glisten'), reduced, events.signal);
  function refreshLight() {
    illuminate(turn===null && failed<0 ? shown : 0);
  }

  function describe(i) {
    const content = document.createElement('div');
    for (const line of pages[i].lines) {
      const span=document.createElement('span');
      span.textContent=line;
      content.append(span);
    }
    const accent=document.createElement('strong');
    accent.textContent=pages[i].gold;
    content.append(accent);
    lines.replaceChildren(content);
  }
  function controls() {
    root.dataset.page = String(requested);
    prev.disabled = requested===0;
    leftTap.disabled = requested===0;
    const action = requested===0?'翻开特刊':requested===last?'让金叶回到橄榄树':'下一页';
    forward.setAttribute('aria-label',action);
    rightTap.setAttribute('aria-label',action);
    forward.title=action;
    tabs.forEach((button,i)=>{
      if (i===requested) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
    invite.querySelector('span').textContent=requested===0?'轻触翻开':'合卷归树';
    invite.hidden = requested!==0 && requested!==last;
  }

  function schedule() {
    clearTimeout(clock);
    if (!automatic || document.hidden || failed>=0 || shown<0 || shown!==requested) return;
    // The time spent physically turning the sheet counts toward each spread.
    const end = pages[shown+1]?.at ?? 20.5;
    clock = setTimeout(()=>advance(1,true),(end-pages[shown].at)*1000);
  }
  function setAuto(value) {
    automatic=value;
    auto.setAttribute('aria-pressed', String(value));
    auto.querySelector('span').textContent=value?'暂停翻页':'自动翻页';
    schedule();
  }

  // Portrait text also provides a readable fallback if a texture is unavailable.
  function requestImage(i) {
    if (!pages[i] || textures.has(i)) return;
    const image=new Image();
    image.alt='';
    image.draggable=false;
    image.fetchPriority = (i===requested || i===0)?'high':'low';
    const state = {image,ready:false,failed:false};
    textures.set(i,state);
    const finish=ok=>{
      if (events.signal.aborted || state.ready || state.failed) return;
      clearTimeout(state.timeout);
      state.ready=ok;
      state.failed=!ok;
      if (i===requested) paint();
    };
    state.timeout=setTimeout(()=>finish(false),12000);
    image.onerror=()=>finish(false);
    image.onload=()=>{
      if (!image.decode) return finish(true);
      image.decode().then(()=>finish(true),()=>finish(!!image.naturalWidth));
    };
    image.src=pages[i].image;
    if (image.complete && image.naturalWidth) finish(true);
  }
  function paintFace(node,i,side) {
    if (i===0 && side==='left') {
      node.replaceChildren();
      node.hidden=true;
      return;
    }
    node.hidden=false;
    node.dataset.side=i===0?'cover':side;
    const source=textures.get(i).image;
    if (node.firstChild?.getAttribute('src')!==source.getAttribute('src'))
      node.replaceChildren(source.cloneNode());
  }
  function resting(i) {
    paintFace(left,i,'left');
    paintFace(right,i,'right');
    wing.hidden=true;
    front.replaceChildren();
    back.replaceChildren();
    delete root.dataset.turn;
    root.dataset.open=String(i);
    turn=null;
    refreshLight();
    clearTimeout(fallBack);
    if (requested!==shown) paint();
    else if (!window.navigator.connection?.saveData) {
      requestImage(i+1);
      requestImage(i-1);
    }
  }
  function land() {
    if (turn!==null) resting(shown);
  }
  function paint() {
    if (turn!==null || events.signal.aborted) return;
    const i=requested;
    const state=textures.get(i);
    if (!state) { requestImage(i); return; }
    if (!state.ready) {
      if (state.failed) {
        failed=i;
        refreshLight();
        describe(i);
        root.classList.add('unavailable');
        setAuto(false);
        retry.hidden=false;
        root.removeAttribute('aria-busy');
      } else root.setAttribute('aria-busy','true');
      return;
    }
    root.removeAttribute('aria-busy');
    if (root.classList.contains('unavailable')) {
      root.classList.remove('unavailable');
      if (shown===i) describe(i);
    }
    if (shown===i) { refreshLight(); return; }
    const previous=shown;
    shown=i;
    describe(i);
    schedule();
    if (previous<0 || reduced.matches) {
      resting(i);
      root.classList.add('bound');
      return;
    }
    // When turning forward the old right leaf lifts to reveal the next
    // right page. The reverse of that same sheet is the new left artwork.
    const descending = i<previous;
    const a=descending?i:previous, b=descending?previous:i;
    paintFace(left,a,'left');
    paintFace(right,b,'right');
    paintFace(front,a,'right');
    paintFace(back,b,'left');
    turn=i;
    refreshLight();
    wing.hidden=false;
    void wing.offsetWidth;
    root.dataset.turn=descending?'back':'forward';
    root.dataset.open=String(i);
    fallBack=setTimeout(land,835);
  }
  function choose(index,fromClock=false) {
    if (index<0 || index>last) return;
    if (!fromClock) setAuto(false);
    failed=-1;
    retry.hidden=true;
    requested=index;
    controls();
    paint();
  }
  function advance(direction,fromClock=false) {
    if (direction>0 && requested===last) {
      if (shown===last && turn===null && failed<0) close();
      return;
    }
    choose(requested+direction,fromClock);
  }
  function wide(value) {
    root.classList.toggle('wide',value);
    rotate.setAttribute('aria-pressed',String(value));
    rotate.setAttribute('aria-label',value?'还原竖屏':'横向阅读');
  }
  function cancel() {
    if (root.classList.contains('wide')) wide(false);
    else close();
  }
  on(wing,'animationend',e=>{if(e.target===wing && e.animationName==='leafTurn')land()});
  on(surface,'animationend',e=>{
    if(e.animationName==='bookSettle') root.classList.remove('arriving');
  });
  on(auto,'click',()=>setAuto(!automatic));
  on(dismiss,'click',close);
  on(nextLeaf,'click',next);
  on(rotate,'click',()=>wide(!root.classList.contains('wide')));
  on(retry,'click',()=>{
    if(failed<0)return;
    textures.delete(failed);
    choose(failed);
  });
  on(prev,'click',()=>advance(-1));
  on(forward,'click',()=>advance(1));
  on(leftTap,'click',()=>{if(!suppressClick)advance(-1)});
  on(rightTap,'click',()=>{if(!suppressClick)advance(1)});
  on(invite,'click',()=>advance(1));
  on(space,'pointerdown',e=>{
    suppressClick=false;
    if (e.isPrimary===false || e.button!==0 || e.target.closest('.book-retry,.book-invite')) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  on(window,'pointercancel',()=>{drag=null});
  on(window,'pointerup',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    drag=null;
    const [axis,across]=root.classList.contains('wide')?[dy,dx]:[dx,dy];
    if (Math.abs(axis)>34 && Math.abs(axis)>Math.abs(across)*1.35) {
      suppressClick=true;
      advance(axis<0?1:-1);
    }
  });
  on(window,'resize',()=>{if(window.innerWidth>window.innerHeight) wide(false)});
  on(document,'visibilitychange',()=>{ schedule(); refreshLight(); });
  on(root,'keydown',e=>{
    suppressClick=false;
    if (e.key==='Tab') {
      const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled && b.offsetWidth);
      const first=buttons[0],last=buttons[buttons.length-1];
      if (e.shiftKey && e.target===first) {e.preventDefault();last.focus()}
      if (!e.shiftKey && e.target===last) {e.preventDefault();first.focus()}
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const actions={Escape:cancel,ArrowRight:()=>advance(1),ArrowLeft:()=>advance(-1),
      Home:()=>choose(0),End:()=>choose(last)};
    if (!Object.hasOwn(actions,e.key)) return;
    e.stopPropagation();
    e.preventDefault();
    if (!e.repeat) actions[e.key]();
  });
  if (reduced.addEventListener) on(reduced,'change',()=>{ land(); refreshLight(); });
  controls();
  describe(0);
  setAuto(false);
  paint();

  return function release(toTree) {
    events.abort();
    clearTimeout(clock);
    clearTimeout(fallBack);
    textures.forEach(({image,timeout})=>{
      clearTimeout(timeout);
      image.onload=image.onerror=null;
    });
    under.forEach(el=>{el.inert=false});
    if (root.contains(document.activeElement)) document.activeElement.blur();
    root.inert=true;
    root.setAttribute('aria-hidden','true');
    root.removeAttribute('aria-busy');
    const finish=()=>{
      root.hidden=true;
      root.classList.remove('leaving','wide','bound','unavailable');
      [left,right,front,back,lines].forEach(el=>el.replaceChildren());
    };
    root.classList.remove('arriving');
    if (!toTree || reduced.matches || shown<0) {finish();return}
    const box=rightTap.getBoundingClientRect(), leaf=target.getBoundingClientRect();
    leafPosition(leaf.x+leaf.width/2,leaf.y+leaf.height/2);
    root.style.setProperty('--paper-x',(box.left+box.width*.5-window.innerWidth/2)+'px');
    root.style.setProperty('--paper-y',(box.top+box.height*.5-window.innerHeight/2)+'px');
    root.classList.add('leaving');
    root.exitTimer=setTimeout(finish,1120);
  };
}

// Artwork coordinates are from the 864 × 540 reference. The left page starts
// at (57,27). Light cues are relative to the instant each sheet settles.
const foilScenes = {
  1: {
    period: 4.3,
    sparks: [[129,277],[166,278],[204,272],[172,229],[193,199],[235,202],
      [261,229],[286,251],[316,197],[344,163],[379,145]],
    // Follow the engraved sprig, then catch the tiny arcs of gold dust.
    trails: [
      [0, 2.35, 1, 'M117 312 C123 282 159 295 183 266 S237 237 274 226 Q308 216 326 187 T378 146'],
      [.52, 1.04, .58, 'M142 274 Q161 204 179 266 C174 246 178 181 214 190 Q232 195 220 221'],
      [2.07, 1.54, .72, 'M328 138 C363 100 406 176 357 211 C332 210 357 262 288 254']
    ],
    // [peak time, x, y, radius, half duration]
    flares: [[.53,156,272,8,.47],[.94,200,234,10,.46],[1.28,232,257,9,.39],
      [1.68,301,202,10,.49],[2.15,349,179,9,.45],[2.53,333,123,12,.55],
      [3.18,352,211,9,.46],[3.52,285,251,8,.4],[3.8,273,165,11,.46]]
  },
  2: {
    period: 4.2,
    // The bright reflection travels from the barrel to the nib in 1.5 s.
    trails: [
      [0, 1.53, 1.12, 'M321 205 Q268 267 219 328'],
      [1.58, 1.43, .66, 'M167 298 C175 277 243 288 216 272 C153 249 282 250 250 229'],
      [2.38, 1.56, .74, 'M244 132 C297 114 371 117 382 188']
    ],
    flares: [[.35,176,133,8,.38],[1.72,218,328,15,.51],[2.28,202,386,11,.52],
      [2.68,325,329,8,.4],[3.12,301,123,10,.6],[3.92,134,254,8,.38]]
  },
  3: {
    period: 5,
    // Sunlight, two highlights on the pastry tin, then three on the branch.
    trails: [
      [.12, 1.19, .66, 'M205 134 Q333 58 387 181'],
      [1.39, .66, .64, 'M249 323 Q255 308 272 313 L347 330 Q362 334 356 345'],
      [2.49, 1.03, .85, 'M315 276 Q371 265 374 198'],
      [3.47, 1.36, .72, 'M302 408 C245 441 144 405 130 381']
    ],
    flares: [[.18,294,167,26,.64],[1.55,252,322,15,.5],[1.85,356,345,15,.5],
      [2.65,320,268,13,.48],[2.95,354,251,13,.48],[3.25,374,207,13,.48],
      [4.04,234,417,12,.48],[4.54,170,371,8,.42]]
  },
  4: {
    period: 3.92,
    sparks: [[141,344],[176,349],[300,343],[331,345],[137,232],[152,196],
      [165,151],[211,145],[256,192],[262,149],[324,233],[355,242],[377,169]],
    // Roots join at the base; the light then splits along the tree's limbs.
    trails: [
      [0, 1.58, 1.05, 'M105 352 C165 337 213 380 244 321 S284 277 269 231'],
      [.08, .97, .74, 'M391 353 C341 338 278 383 270 307'],
      [1.02, 1.31, .88, 'M252 302 Q243 249 201 256 T113 265'],
      [1.22, 1.36, .97, 'M268 276 C292 233 309 282 345 235 Q355 220 389 216'],
      [1.56, 1.28, .85, 'M269 232 Q272 205 237 209 Q219 210 191 152'],
      [1.78, 1.47, .92, 'M265 216 Q258 192 281 186 T324 150']
    ],
    flares: [[.54,192,351,9,.42],[.65,308,350,9,.44],[1.04,259,303,13,.49],
      [1.55,269,232,12,.55],[1.86,171,225,11,.49],[2.18,351,256,10,.48],
      [2.49,136,203,10,.43],[2.85,222,171,11,.53],[3.07,364,191,11,.46],
      [3.32,290,152,12,.54],[3.55,332,308,8,.4],[3.72,165,303,8,.43]]
  }
};

function bookLights(host, reduced, signal) {
  if (!window.CanvasRenderingContext2D) return () => {};
  const canvas = document.createElement('canvas');
  canvas.width = 750;
  canvas.height = 978;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  ctx.setTransform(2, 0, 0, 2, -114, -54);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  host.append(canvas);

  // Reuse one soft, amber highlight. Sharp rays are drawn separately so
  // that the glints keep their fine points even at the smallest book size.
  const halo = document.createElement('canvas');
  halo.width = halo.height = 128;
  const brush = halo.getContext('2d');
  const gradient = brush.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#fffde4');
  gradient.addColorStop(.1,'#ffdc79cf');
  gradient.addColorStop(.32,'#ffb32c61');
  gradient.addColorStop(.62,'#ff8c0d21');
  gradient.addColorStop(1,'#ff810000');
  brush.fillStyle = gradient;
  brush.fillRect(0,0,128,128);

  function glow(x,y,r,alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(halo,x-r,y-r,2*r,2*r);
  }
  function star(x,y,r,intensity) {
    const size = r * (.45 + .55 * intensity);
    glow(x,y,size*2.55,intensity*.97);
    glow(x,y,size*.63,intensity);
    ctx.globalAlpha = intensity;
    // Two tapered reflections. Only the intersection reaches white.
    const ray=size*1.72, width=size*.14;
    ctx.drawImage(halo,x-ray,y-width,2*ray,2*width);
    ctx.drawImage(halo,x-width,y-ray,2*width,2*ray);
  }

  // Cache arc-length samples once per path, outside the animation loop.
  const paths = new Map();
  function samples(d) {
    if (!paths.has(d)) {
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      const length=path.getTotalLength(), count=Math.ceil(length);
      paths.set(d, Array.from({length:count+1},(_,i)=>path.getPointAtLength(i*length/count)));
    }
    return paths.get(d);
  }
  function trace(d,progress,scale) {
    const points=samples(d);
    const head=progress*(points.length-1);
    const tail=68*scale;
    const start=Math.max(1,Math.floor(head-tail));
    const end=Math.min(points.length-1,Math.round(head));
    ctx.strokeStyle='#ffd467';
    for (let i=start;i<=end;i++) {
      const {x,y}=points[i], behind=(head-i)/tail;
      const light=(1-Math.max(0,behind))**2;
      ctx.globalAlpha=.82*light;
      ctx.lineWidth=scale*(.45+1.5*light);
      ctx.beginPath();
      ctx.moveTo(points[i-1].x,points[i-1].y);
      ctx.lineTo(x,y);
      ctx.stroke();
      if (i%3===0) glow(x,y,11*scale,.32*light);
      // Fixed seeds keep each suspended mote in place as the trail passes.
      if (i%4===0) {
        const spread=3+behind*11;
        glow(x+spread*Math.cos(i*13),y+spread*Math.sin(i*37),2.5+i%3,.94*Math.sqrt(light));
      }
    }
    if (progress<1) {
      const i=Math.floor(head), a=points[i], b=points[i+1], t=head-i;
      star(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,13*scale,Math.min(1,progress*8,(1-progress)*10));
    }
  }
  let scene, frame, epoch, lastTime;
  function render(time) {
    ctx.clearRect(57,27,375,489);
    for (const [start,duration,scale,d] of scene.trails) {
      const p=((time-start+scene.period)%scene.period)/duration;
      if (p>=0 && p<1.8) trace(d,p,scale);
    }
    scene.sparks?.forEach(([x,y],i)=>{
      const pulse=Math.sin(time*2*Math.PI/scene.period + i*2.4);
      if (pulse>.5) star(x,y,6+i%3,(pulse-.5)**2*2.8);
    });
    for (const [peak,x,y,size,span] of scene.flares) {
      const delta=Math.abs(time-peak), age=Math.min(delta,scene.period-delta);
      if (age<span) star(x,y,size,Math.cos(age/span*Math.PI/2)**2);
    }
  }
  function tick(now) {
    if (now-lastTime>=32) {
      lastTime=now;
      render(((now-epoch)/1000)%scene.period);
    }
    frame=requestAnimationFrame(tick);
  }
  function show(page) {
    const next = !reduced.matches && !document.hidden ? foilScenes[page] : null;
    if (scene && next===scene) return;
    cancelAnimationFrame(frame);
    scene=next;
    canvas.hidden=!scene;
    if (canvas.hidden) return;
    epoch=lastTime=performance.now();
    render(0);
    frame=requestAnimationFrame(tick);
  }
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    canvas.remove();
  },{once:true});
  return show;
}
