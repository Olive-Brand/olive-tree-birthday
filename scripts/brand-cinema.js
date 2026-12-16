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
    if (shown===i) return;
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
  on(document,'visibilitychange',schedule);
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
  if (reduced.addEventListener) on(reduced,'change',land);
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
