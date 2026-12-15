// Physical leaves of the brand team's book. Scans are clean frames from the supplied
// MOV, with only the surrounding set removed. The camera and all motion are live.
const plates = [
  "./assets/departments/brand/00-cover.webp",
  "./assets/departments/brand/01-preface.webp",
  "./assets/departments/brand/02-autumn.webp",
  "./assets/departments/brand/03-matcha.webp",
  "./assets/departments/brand/04-blessing.webp",
];
const reading = [
  "The Olive Tree\nA Tree Grown Just for You.\nDecember 25, 2026",
  "献给彭总 · 序言\n平时我们做品牌，追求的是\n传播、触达、影响力，\n希望让更多人看到 Olive 的故事。\n但今天，\n众人执笔，只为一人。\n每一片橄榄叶，\n都是这个故事里的一页。",
  "有些故事，\n一写就是十二年。\n\n有些故事，一翻开，\n便是那年一起看过的\n满山秋色。",
  "还有人把您分享的\n那块低糖抹茶蛋糕，\n写进了给您的生日信。\n\n原来，一小块甜，\n也可以记很久。",
  "彭总，生日快乐。\n\n愿新的一岁，\n有许多日子，\n让您在翻过这一页时，\n忍不住想再读一遍。\n\nOlive 品牌部",
];
const holds = [2170, 6700, 4050, 4200, 4670];
const mix = (a,b,t) => a + (b-a)*t;
const unit = x => Math.min(1,Math.max(0,x));
function ease(x, a=0, b=1) {
  const t = unit((x-a)/(b-a));
  return t*t*(3-2*t);
}
const ratio = 750/978;
const ready = im => im && im.complete && im.naturalWidth > 0;

// The leather case stays at the same optical centre through the cover lift.
// In portrait the plate sits above the letter, at the full width of one page.
function geometry(W,H,turningCover,margin) {
  const single = W < H*1.09;
  const bottom = Math.max(H < 530 ? 51 : 72, margin || 0);
  const top = single ? 62 : (W < H*1.67 ? 50 : 28);
  const available = Math.max(110,H-top-bottom);
  const cy = (H+top-bottom)/2;
  const deskH = Math.min(available,W*.926/(2*ratio),1000);
  const board = single ? Math.min(.885*W,available*ratio,560) : deskH*ratio;
  const width = single ? Math.min(W*.92, available/1.74,570) : board;
  const height = single ? width*1.74 : deskH;
  const open = ease(turningCover,0,.95);
  const w = mix(board,width,open), h = mix(board/ratio,height,open);
  const spine = W*.5 - w*.5*(single ? 1 : 1-open);
  return {single,spine,w,h,cy,top:cy-h*.5,board,artHeight:single ? h-w/ratio : h};
}

function halo(c,x,y,r,alpha) {
  if (r<=0 || alpha<=0) return;
  c.save();
  c.globalAlpha*=alpha;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,"#fffad6"); g.addColorStop(.09,"#ffd677bc");
  g.addColorStop(.34,"#edaa4652"); g.addColorStop(1,"#eaa33100");
  c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);
  c.restore();
}

function glint(c,x,y,r) {
  if (r<.15) return;
  halo(c,x,y,2.3*r,.85);
  c.save(); c.translate(x,y); c.fillStyle="#fffae3";
  c.beginPath();
  for(let i=0;i<4;i++){
    c.moveTo(0,-r); c.quadraticCurveTo(r*.04,-r*.06,r*.8,0);
    c.lineTo(0,0); c.rotate(Math.PI/2);
  }
  c.fill(); c.restore();
}

function boardShadow(c,x,y,w,h,strength) {
  c.save();
  c.globalAlpha*=strength;
  c.shadowBlur=Math.min(h*.064,42); c.shadowColor="#000b";
  c.shadowOffsetY=h*.028;
  c.fillStyle="#06150eea"; c.fillRect(x+3,y+3,w-6,h-6);
  c.restore();
}

// Mobile binding: preserve the whole calligraphy plate at its native aspect,
// mounting the art above it in a gold-edged recess cut from the same green cloth.
function portrait(im,page) {
  const panel=document.createElement("canvas");
  panel.width=750; panel.height=1305;
  const c=panel.getContext("2d");
  c.fillStyle="#031c10"; c.fillRect(0,0,750,1305);
  // Bind each side of the plate with its own gold tooling. Feather the art
  // into the leather so no rectangular slice of the old frame can show through.
  c.drawImage(im,0,0,750,331,0,0,750,331);
  c.fillStyle="#031e10"; c.fillRect(70,48,627,283);
  const [x,y,w,h]=[[0],[102,166,569,566],[72,125,608,667],[73,141,606,644],[74,176,610,550]][page];
  const scale=271/h, w1=w*scale;
  const left=(750-w1)/2;
  c.drawImage(im,x,y,w,h,left,49,w1,271);
  const feather=(x,y,w,h,vertical)=>{
    const grad=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
    grad.addColorStop(0,"#031e10");
    grad.addColorStop(1,"#031e1000");
    c.fillStyle=grad; c.fillRect(x,y,w,h);
  };
  feather(left-2,49,18,271,false);
  feather(left+w1+2,49,-18,271,false);
  feather(left-2,48,w1+4,16,true);
  feather(left-2,325,w1+4,-16,true);
  for(const flip of [false,true]){
    c.save();
    if(flip){c.translate(750,0);c.scale(-1,1);}
    const gold=c.createLinearGradient(85,75,208,235);
    gold.addColorStop(0,"#775527"); gold.addColorStop(.58,"#e6c37c"); gold.addColorStop(1,"#8f713f");
    c.strokeStyle=gold; c.fillStyle=gold; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(114,242); c.quadraticCurveTo(135,182,196,136); c.stroke();
    for(let i=0;i<6;i++){
      const t=.14+i*.138;
      const px=114+42*t+40*t*t, py=242-120*t+14*t*t;
      c.save();c.translate(px,py);c.rotate((i%2?.87:-.36)+t*.37);
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-11,-16,1,-33);
      c.quadraticCurveTo(9,-15,0,0);c.fill();c.restore();
    }
    glint(c,196,136,8); c.restore();
  }
  c.drawImage(im,750,0,750,978,0,327,750,978);
  return panel;
}

// Keep the book readable even if a network image cannot be decoded.
function letterFallback(page) {
  const panel=document.createElement("canvas");
  panel.width=page?1500:750; panel.height=978;
  const c=panel.getContext("2d");
  c.fillStyle="#042717"; c.fillRect(0,0,panel.width,978);
  c.strokeStyle="#cfaa60"; c.lineWidth=3; c.strokeRect(26,25,698,928);
  c.textAlign="center"; c.fillStyle="#e9c881"; c.font="italic 56px Georgia,serif";
  if(page){
    c.fillText("The Olive Tree",375,490);
    c.fillStyle="#f9efdc"; c.fillRect(750,0,750,978);
    c.translate(750,0); c.fillStyle="#233d2a";
  }
  const lines=reading[page].split("\n");
  lines.forEach((s,i)=>{
    c.font=page?'37px "Songti SC",serif':"italic 54px Georgia,serif";
    c.fillText(s,375,503+80*(i-(lines.length-1)/2),674);
  });
  return panel;
}

function foil(c,x,y,w,h,t,intensity) {
  if(intensity<=0) return;
  c.save(); c.globalAlpha*=intensity;
  const centre=x+w*(t*1.8-.4);
  const beam=c.createLinearGradient(centre-w*.25,y,centre+w*.25,y+h*.15);
  beam.addColorStop(0,"#ab6a0000"); beam.addColorStop(.42,"#f1c97533");
  beam.addColorStop(.53,"#ffefbf96"); beam.addColorStop(.65,"#f0bd612b");
  beam.addColorStop(1,"#bd8a3700");
  c.fillStyle=beam; c.fillRect(x,y,w,h); c.restore();
}

// Project a sheet in narrow sections. Its leading edge lifts before the spine;
// the height, self-shadow and verso all follow the same cylindrical bend.
function turnSheet(c,g,front,verso,page,p) {
  const {spine,top,w,h,single}=g;
  const t=ease(p);
  const angle=Math.PI*t;
  const bend=Math.sin(angle);
  const rigid=page===0;
  const slices=rigid?74:112;
  const bow=rigid?.035:.35;
  function project(u) {
    const a=angle+bow*bend*(u-.36);
    const z=u*Math.sin(a);
    const k=1/(1-.094*z);
    const lift=h*(k-1)/2;
    return {x:spine+w*u*Math.cos(a)*k,y:top-lift*(1.35-.42*u),h:h*k};
  }
  const edge=project(1).x;
  const shade=c.createLinearGradient(edge-w*.55,0,edge+w*.55,0);
  shade.addColorStop(0,"#10090000"); shade.addColorStop(.46,"#130a00bd");
  shade.addColorStop(.54,"#130a00c4"); shade.addColorStop(1,"#130a0000");
  c.save(); c.globalAlpha*=bend*.65;
  c.beginPath(); c.rect(spine-(single||rigid?w*t:w),top,w*(single||rigid?1+t:2),h); c.clip();
  c.fillStyle=shade; c.fillRect(edge-w*.55,top,w*1.1,h);
  c.restore();
  if (single && t>.61) return;
  c.save();
  if(single) c.globalAlpha*=1-ease(t,.45,.61);
  const dpr=c.canvas.width/Math.max(1,window.innerWidth) || 1;
  const snap=x=>Math.round(x*dpr)/dpr;
  let a=project(0);
  for(let i=0;i<slices;i++){
    const b=project((i+1)/slices);
    const reverse=b.x<a.x;
    const img=reverse ? verso : front;
    // Align both paint and lighting to the same *physical* pixel edges.
    // Invert the projection at each edge so the calligraphy stays continuous.
    const left=Math.min(a.x,b.x), right=Math.max(a.x,b.x);
    const x=snap(left), end=snap(right), dw=end-x;
    if(dw<=0){a=b;continue;}
    const paper=(!reverse && !single && !rigid) ? 750 : 0;
    const sample=px=>paper+750*unit(((reverse?slices-i-1:i)+(px-left)/(right-left))/slices);
    const sx=sample(x), sw=sample(end)-sx;
    const y=(a.y+b.y)*.5, dh=(a.h+b.h)*.5;
    c.drawImage(img,sx,0,sw,img.naturalHeight||img.height,x,y,dw,dh);
    const u=i/slices;
    const light=Math.sin(u*3.45+angle*2.0-.4);
    c.fillStyle=light>0 ? "rgba(254,223,153,"+(bend*light*.16)+")" :
      "rgba(25,13,4,"+(-light*bend*.28)+")";
    c.fillRect(x,y,dw,dh);
    a=b;
  }
  c.fillStyle="rgba(230,194,111,"+bend*.84+")";
  c.fillRect(edge-1,a.y,1+2*bend,a.h);
  c.restore();
}

function flight(g,target,p) {
  const {spine,w,cy,h,single}=g;
  const t=ease(p,.24,.98);
  const startX=spine+w*.5, startY=cy+(single?g.artHeight/2:0);
  const x=mix(startX,target.x,t)+Math.sin(t*2*Math.PI)*w*.105;
  const y=mix(startY,target.y,t)-h*(.115*ease(p,0,.41)*(1-t)+.18*Math.sin(t*Math.PI));
  return {x,y};
}

function pageToLeaf(c,g,target,p,im,cover) {
  const {spine,w,h,top,single,artHeight}=g;
  const fold=ease(p,0,.44), glide=ease(p,.24,.975);
  const {x,y}=flight(g,target,p);
  const pageH=single?h-artHeight:h;
  const length=mix(mix(pageH, h*.31,fold), Math.max(16,target.height),glide);
  const breadth=mix(mix(w,h*.122,fold), Math.max(9,target.width*.7),glide);
  c.save();
  if(glide>0){
    for(let i=1;i<=25;i++){
      const a=flight(g,target,Math.max(.18,p-i*.0048));
      const k=1-i/26;
      const j=Math.sin(i*23.7)*16*(1-k);
      halo(c,a.x+j,a.y+Math.cos(i*8)*8,6*k+2,k*.8);
    }
  }
  c.translate(x,y);
  c.rotate(mix(-.74*fold,-.19,glide)+.38*Math.sin(glide*2.8*Math.PI)*Math.sin(glide*Math.PI));
  c.scale(1-.41*Math.pow(Math.sin(glide*2*Math.PI),2),1);
  c.shadowColor="#0c0a00ab"; c.shadowBlur=fold*18; c.shadowOffsetY=fold*12;
  const a=breadth/2,b=length/2;
  const corner=a*(1-fold);
  c.beginPath();
  c.moveTo(0,-b); c.lineTo(corner,-b);
  c.bezierCurveTo(a*(1+fold*.31),-b*(1-.57*fold),a*(1+.36*fold),b*(1-.58*fold),corner,b);
  c.lineTo(-corner,b);
  c.bezierCurveTo(-a*(1+.36*fold),b*(1-.58*fold),-a*(1+.31*fold),-b*(1-.57*fold),-corner,-b);
  c.closePath(); c.fillStyle="#d49846"; c.fill(); c.shadowColor="transparent"; c.clip();
  if(fold<1) c.drawImage(im,cover||single?0:750,!cover&&single?327:0,750,978,-a,-b,breadth,length);
  const gold=c.createLinearGradient(-a,b*.1,a,-b*.1);
  ["#8e511a","#ffe993","#e99d31","#fffacc","#ffcf54","#af640c","#ffea89"].forEach((s,i)=>gold.addColorStop([0,.16,.46,.5,.55,.88,1][i],s));
  c.globalAlpha*=ease(fold,.02,.9);
  c.fillStyle=gold; c.fillRect(-a,-b,breadth,length);
  c.strokeStyle="#fff2af"; c.lineWidth=Math.max(.65,breadth*.012);
  for(let i=-3;i<=3;i++) {
    const yy=i*.195*b;
    for (const side of [-1,1]) {
      c.beginPath();c.moveTo(-yy*.07,yy);
      c.quadraticCurveTo(side*a*.52,yy-b*.14,side*a*.99,yy-b*.42);
      c.stroke();
    }
  }
  foil(c,-a,-b,breadth,length,(glide*2)%1,.88);
  c.restore();
  halo(c,x,y,Math.max(24,breadth*.94),Math.sin(fold*Math.PI)*.47+.23*fold);
  glint(c,x,y,Math.max(12,w*.074)*Math.sin(ease(p,.85,1)*Math.PI));
}

export class BrandBook {
  constructor({onTurn,onLand}) {
    this.onTurn=onTurn; this.onLand=onLand;
    const el=id=>document.getElementById(id);
    this.root=el("brand-book");
    this.canvas=el("brand-folio");
    this.tree=el("tree-bloom-wrap");
    this.stage=el("tree-stage-box");
    this.reading=el("brand-reading");
    this.prev=el("brand-prev"); this.next=el("brand-next"); this.pause=el("brand-pause");
    this.lines=[...this.root.querySelectorAll(".brand-ribbon i")];
    this.tick=this.tick.bind(this);
    this.prev.onclick=()=>this.turn(-1);
    this.next.onclick=()=>this.turn(1);
    this.pause.onclick=()=>this.toggle();
    el("brand-skip").onclick=()=>this.leave(true);
    window.addEventListener("keydown",e=>{
      if (!this.active || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key==="Escape") this.leave(true);
      else if (e.key==="ArrowRight") this.turn(1);
      else if (e.key==="ArrowLeft") this.turn(-1);
      else if (e.key===" " && e.target.tagName!=="BUTTON") this.toggle();
      else return;
      e.preventDefault();
    });
    this.canvas.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return;
      this.touch={x:e.clientX,y:e.clientY};
    };
    this.canvas.onpointercancel=()=>{this.touch=null;};
    this.canvas.onpointerup=e=>{
      if (!e.isPrimary || !this.touch) return;
      const dx=e.clientX-this.touch.x, dy=e.clientY-this.touch.y;
      this.touch=null;
      if (Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)*1.3) this.turn(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<10) this.toggle();
    };
    document.addEventListener("visibilitychange",()=>{this.last=0;});
  }

  preload() {
    if(this.art) return;
    this.art=plates.map((url,i)=>{
      const im=new Image();
      im.decoding="async"; im.fetchPriority=i===0?"auto":"low";
      im.src=url;
      im.decode?.().catch(()=>{});
      return im;
    });
  }

  // Cache portrait mounts once per reading. A delayed asset can supersede
  // its typeset backup on the very next frame without pausing the clock.
  plate(page,single) {
    const im=this.art[page];
    this.stock ??= [];
    let slot=this.stock[page];
    if(!slot || (!slot.loaded && ready(im))) {
      const loaded=ready(im);
      slot=this.stock[page]={loaded,print:loaded?im:letterFallback(page)};
    }
    if(!single || !page) return slot.print;
    return slot.portrait ??= portrait(slot.print,page);
  }

  draw(c,W,H,{page,entry,exit,turn,time}) {
    const g=geometry(W,H,page?1:turn,this.margin);
    const {spine,w,h,top,cy,single}=g;
    const im=this.plate(page,single);
    const isOpen=page>0 && !single;
    const x=isOpen?spine-w:spine;
    const width=isOpen?w*2:w;
    const shade=ease(entry,.55,.99)*(1-ease(exit,.11,.48));
    c.save();
    c.globalAlpha=shade*.39; c.fillStyle="#00140e"; c.fillRect(0,0,W,H);
    c.restore();
    const alpha=ease(entry,.38,.93)*(1-ease(exit,.15,.52));
    c.save();
    c.globalAlpha=alpha;
    if (exit>0 && !this.reduced) {
      // Keep the illustrated tree in register as it becomes the real one.
      const emerge=ease(exit,.20,.84);
      const pivot=this.binding(g,page,emerge);
      c.translate(pivot.x,pivot.y);
      c.scale(pivot.zoom,pivot.zoom);
      c.translate(-pivot.ox,-pivot.oy);
    }
    if(alpha>0 && !(exit>0 && !page && !this.reduced)) {
      boardShadow(c,x,top,width,h,.95*alpha**3);
      if (turn>0 && page<4) {
        const to=this.plate(page+1,single);
        if (single) c.drawImage(to,spine,top,w,h);
        else {
          if (page) c.drawImage(im,0,0,750,978,spine-w,top,w+.4,h);
          c.drawImage(to,750,0,750,978,spine,top,w,h);
        }
        // The portrait mount can open taller, while the rigid jacket never stretches.
        const coverH=w/ratio;
        const sheet=single && !page ? {...g,top:cy-coverH/2,h:coverH} : g;
        turnSheet(c,sheet,im,to,page,turn);
      } else if(exit>0 && !this.reduced && page) {
        if (single) c.drawImage(im,0,0,750,327,x,top,w,g.artHeight);
        else c.drawImage(im,0,0,750,978,x,top,w,h);
        c.globalAlpha*=1-ease(exit,.17,.38);
        c.fillStyle="#032316"; c.fillRect(spine,single?top+g.artHeight:top,w,single?h-g.artHeight:h);
        c.strokeStyle="#b59452"; c.lineWidth=1;
        c.strokeRect(spine+7,(single?top+g.artHeight:top)+7,w-14,(single?h-g.artHeight:h)-14);
      } else {
        c.drawImage(im,x,top,width,h);
        if(!page && !this.reduced) foil(c,x,top,w,h,ease(entry,.45,1),.44*Math.sin(Math.PI*ease(entry,.45,1)));
        if(!this.reduced && !exit){
          // Moving flecks live only on the engraved half, never on the handwriting.
          const cx=page?(single?W/2:spine-w*.5):W/2;
          const mid=page && single ? top+g.artHeight*.52 : cy;
          const span=page && single ? g.artHeight*.39 : w*.37;
          for(let i=0;i<12;i++){
            const t=i*2.4+time*.00022;
            const sparkle=Math.pow(Math.max(0,Math.sin(time*.0026+i*13.17)),6);
            glint(c,cx+span*Math.sin(t),mid+span*.87*Math.cos(t),span*.048*sparkle);
          }
        }
      }
    }
    c.restore();
    if(entry<1 && !this.reduced) {
      const ink=ease(entry,.33,1);
      const energy=Math.sin(Math.PI*ink);
      halo(c,W/2,top+h*(.78-.46*ink),w*.57,energy*.47);
      for(let i=0;i<24;i++) {
        const theta=i*2.4+entry*4;
        const dist=w*(.32+.22*(i%5)/5)*(1-.3*ink);
        glint(c,W/2+Math.cos(theta)*dist,cy+Math.sin(theta)*dist*.84,w*.008*energy);
      }
    }
    if(exit>0 && !this.reduced) {
      pageToLeaf(c,page?g:{...g,artHeight:0},this.target,exit,im,!page);
    }
  }

  // The gold trunk on the jacket and on the final illustrated plate have
  // different bounding boxes. Match each one to the same live SVG.
  binding(g,page,t) {
    const {spine,w,top,cy,h,single,artHeight}=g;
    const ox=page ? spine+(single?.51:-.48)*w : spine+w*.518;
    const oy=page ? (single?top+artHeight*.49:top+h*.458) : cy+h*.022;
    const artWidth=page ? (single?artHeight*.93:w*.82) : w*.875;
    const r=this.bounds || {left:0,top:0,width:w*2,height:h};
    const zoom=mix(1,(r.width*.665)/artWidth,t);
    return {x:mix(ox,r.left+r.width/2,t),y:mix(oy,r.top+r.height*.495,t),ox,oy,zoom,scale:zoom*artWidth/(r.width*.665)};
  }

  open(button) {
    if(this.active) return;
    this.preload();
    this.button=button;
    this.reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    this.active=true; this.paused=false;
    this.last=0; this.time=0; this.stay=0; this.page=0;
    this.motion=null; this.queued=null; this.touch=null; this.lastDraw=-100;
    this.entry=this.reduced?1:0;
    this.root.hidden=false;
    this.root.dataset.page="cover";
    this.pause.setAttribute("aria-pressed","false");
    this.pause.setAttribute("aria-label","暂停翻页");
    this.setPage(0);
    this.ctx=this.canvas.getContext("2d");
    this.root.classList.toggle("text-only",!this.ctx);
    this.raf=requestAnimationFrame(this.tick);
  }

  setPage(page) {
    this.page=page; this.stay=0;
    this.prev.disabled=page===0;
    this.next.setAttribute("aria-label",page===4?"让书页化作金叶":"下一页");
    this.root.dataset.page=page?String(page):"cover";
    this.reading.textContent=reading[page];
  }

  toggle() {
    if(!this.active || this.motion?.leaving) return;
    this.paused=!this.paused;
    this.pause.setAttribute("aria-pressed",String(this.paused));
    this.pause.setAttribute("aria-label",this.paused?"继续翻页":"暂停翻页");
  }

  turn(dir) {
    if(!this.active || this.motion || (!this.page && dir<0)) return;
    if(this.entry<1){this.queued ??= "next";return;}
    if(this.page===4 && dir===1) return this.leave(false);
    const from=Math.min(this.page,this.page+dir);
    this.motion={from,dir,t:0,ms:this.reduced?80:from?920:1170};
    this.onTurn(from);
  }

  leave(fast) {
    if(!this.active || this.motion?.leaving) return;
    // Finish the moving sheet before lifting it. Never cut to a different pose.
    if(this.motion || this.entry<1) {this.queued="leave";return;}
    this.motion={leaving:true,t:0,ms:this.reduced?260:fast?1160:2620};
    this.root.dataset.page="return";
    this.reading.textContent="橄榄叶回到树上";
  }

  tick(now) {
    if(!this.active) return;
    this.raf=requestAnimationFrame(this.tick);
    if(document.hidden) {this.last=0;return;}
    const dt=this.last ? Math.min(100,Math.max(0,now-this.last)) : 0;
    this.last=now;
    this.time+=dt;
    this.entry=unit(this.entry+dt/(this.queued?280:1470));
    const m=this.motion;
    if(m) {
      m.t=unit(m.t+dt/(this.queued?260:m.ms));
      if(m.t>=1) {
        if(m.leaving) {this.stop();this.onLand();return;}
        this.setPage(this.page+m.dir);
        this.motion=null;
      }
    } else if(!this.paused) {
      this.stay+=dt;
      if(this.stay>=holds[this.page]) this.turn(1);
    }
    if(!this.motion && this.entry===1 && this.queued) {
      const action=this.queued; this.queued=null;
      if(action==="leave") this.leave(true); else this.turn(1);
    }
    const moving=this.motion;
    const page=moving && !moving.leaving ? moving.from : this.page;
    const turn=moving && !moving.leaving ? (moving.dir===1?moving.t:1-moving.t) : 0;
    const exit=moving?.leaving?moving.t:0;
    const entry=this.entry;
    const W=window.innerWidth,H=window.innerHeight;
    if(W<1 || H<1) return;
    if(this.ctx && (this.W!==W || this.H!==H)){
      this.lastDraw=-100;
      this.W=W; this.H=H;
      const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4200000/(W*H)));
      this.canvas.width=Math.round(W*d); this.canvas.height=Math.round(H*d);
      this.ctx.setTransform(d,0,0,d,0,0);
      this.ctx.imageSmoothingQuality="high";
      this.margin=(H<530?51:72)+Math.max(0,parseFloat(window.getComputedStyle(this.root.querySelector(".brand-tools")).bottom)-(H<530?2:12)||0);
    }
    // Only measure while the scene moves. Sleeping between pages avoids
    // re-projecting large textures at the display refresh rate.
    if(this.time-this.lastDraw < (moving || entry<1 ? 0 : this.paused || this.reduced ? 250 : 42)) return;
    this.lastDraw=this.time;
    if (exit>0 || entry<1) {
      const r=this.button.getBoundingClientRect();
      this.target={x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};
      this.bounds=this.stage.getBoundingClientRect();
      const g=geometry(W,H,page?1:turn,this.margin);
      const t=exit?ease(exit,.20,.84):1-ease(entry,0,.60);
      const pt=this.binding(g,page,t);
      const dx=pt.x-this.bounds.left-this.bounds.width/2;
      const dy=pt.y-this.bounds.top-this.bounds.height/2;
      const scale=this.reduced?1:pt.scale;
      this.tree.style.setProperty("--binding",this.reduced?"none":"translate3d("+dx+"px,"+dy+"px,0) scale("+scale+")");
    }
    const opacity=exit ? ease(exit,.16,.37) : 1-ease(entry,.81,.97);
    this.tree.style.setProperty("--canopy",String(opacity));
    if(this.ctx){
      this.ctx.clearRect(0,0,W,H);
      this.draw(this.ctx,W,H,{page,turn,entry,exit,time:this.time});
    }
    this.lines.forEach((bar,i)=>{
      const read=this.page>i+1 ? 1 : this.page===i+1 ? unit(this.stay/holds[this.page]) : 0;
      bar.style.setProperty("--read",String(read));
    });
  }

  stop() {
    if(!this.active) return;
    this.active=false; cancelAnimationFrame(this.raf);
    this.root.hidden=true; this.stock=null;
    this.tree.style.removeProperty("--binding"); this.tree.style.removeProperty("--canopy");
    this.W=this.H=0; this.canvas.width=this.canvas.height=1;
  }
}
