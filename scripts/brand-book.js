// Physical leaves of the brand team's book. Scans are clean frames from the supplied
// MOV, with only the surrounding set removed. The camera and all motion are live.
const plates = [
  "./assets/departments/brand/00-sapling.webp",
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
// One automatic beat includes both reading and the following page turn.
// The last spread has its own growth clock and goes directly into flight.
const autoInterval = 2500, growthOnPage = 3680;
const coverTurn = 780, pageTurn = 590, release = 2920;
const unfoldAt = .53;
const lead = (1-unfoldAt)*pageTurn;
const growDuration = growthOnPage+lead;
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
  if(strength<.001)return;
  c.save();
  c.globalAlpha*=strength;
  c.shadowBlur=Math.min(h*.064,42); c.shadowColor="#000b";
  c.shadowOffsetY=h*.028;
  c.fillStyle="#06150eea"; c.fillRect(x+3,y+3,w-6,h-6);
  c.restore();
}

// Mobile binding: preserve the whole calligraphy plate at its native aspect,
// mounting the art above it in a gold-edged recess cut from the same green cloth.
function portrait(im,page,panel=paper(750,1305)) {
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

function paper(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  return el;
}
function clonePage(art,w=art.width,h=art.height){
  const el=paper(w,h),p=el.getContext('2d');
  p.imageSmoothingQuality='high';p.drawImage(art,0,0,w,h);return el;
}
// A clean stretch of the original bookcloth, using the unprinted area above the engraving.
function unprinted(src,cloth,x,y,w,h){
  const sheet=clonePage(src),c=sheet.getContext('2d');
  const lining=paper(w,h),l=lining.getContext('2d');
  for(let n=0;n*65<h;n++){
    l.save();l.translate(0,65*n+(n%2?65:0));l.scale(1,n%2?-1:1);
    l.drawImage(cloth,72,114,628,65,0,0,w,65);l.restore();
  }
  l.globalCompositeOperation='destination-in';
  const g=l.createLinearGradient(0,0,0,h);
  for(const [k,a] of [[0,0],[.02,1],[.98,1],[1,0]])g.addColorStop(k,'rgba(0,0,0,'+a+')');
  l.fillStyle=g;l.fillRect(0,0,w,h);
  c.drawImage(lining,x,y);return sheet;
}
function softEdges(c,w,h,fx,fy){
  c.save();c.globalCompositeOperation='destination-in';
  for(const axis of [0,1]){
    const edge=axis?fy:fx;
    const g=c.createLinearGradient(0,0,axis?0:w,axis?h:0);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(edge,'#000');
    g.addColorStop(1-edge,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  c.restore();
}
const wood=[
  [0,.33,390,646,340,593,470,560,389,497],
  [.22,.54,400,532,369,482,451,445,377,390],
  [.45,.79,404,431,411,362,358,378,403,230],
  [.49,.76,385,390,348,347,316,342,288,220],
  [.57,.85,398,353,414,305,485,300,515,213],
  [.07,.43,376,635,305,624,258,658,114,642],
  [.07,.43,391,634,488,607,551,669,670,650],
  [.23,.62,412,539,437,472,545,440,655,496],
  [.37,.75,469,484,548,446,601,540,629,552],
  [.38,.8,458,482,523,382,613,449,688,368],
  [.44,.8,509,421,550,371,598,339,651,306],
  [.35,.78,408,464,447,369,543,372,559,253],
  [.45,.78,442,392,476,321,460,296,452,240],
  [.23,.6,403,524,317,526,335,428,175,459],
  [.33,.78,346,485,289,487,230,553,117,514],
  [.35,.77,346,483,289,394,170,448,93,371],
  [.31,.72,358,494,334,408,283,308,144,327],
  [.44,.78,321,412,335,362,209,337,201,254],
  [.49,.85,318,386,278,318,312,303,324,255],
  [.39,.81,351,467,303,427,268,563,210,556]
];
function twig(a,u){
  const k=1-u;
  const at=d=>k*k*k*a[d]+3*u*k*k*a[d+2]+3*u*u*k*a[d+4]+u*u*u*a[d+6];
  return [at(2),at(3)];
}
function growthField(w,h,x0,y0){
  const times=new Float32Array(w*h).fill(.96);
  for(const a of wood){
    for(let i=0;i<=30;i++){
      const u=i/30,[X,Y]=twig(a,u);
      const x=X-x0,y=Y-y0, z=mix(a[0],a[1],u);
      for(let v=Math.max(0,Math.floor(y-68));v<=Math.min(h-1,y+68);v++){
        const dy=(v-y)*(v-y);
        for(let j=Math.max(0,Math.floor(x-68));j<=Math.min(w-1,x+68);j++){
          const off=v*w+j,sq=(j-x)*(j-x)+dy;
          const when=z+sq*.000073;
          if(when<times[off])times[off]=when;
        }
      }
    }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=x+y*w;
    const dx=(x+x0-394)/317,dy=(y+y0-412)/201;
    const wiggle=.018*Math.sin(.101*x+.065*y)+.014*Math.cos(.07*y-.014*x);
    const rise=.68+.19*Math.hypot(dx,dy)-.054*dy;
    times[k]=Math.max(.004,Math.min(.896,Math.min(rise,times[k]) + wiggle));
  }
  return times;
}

function leafTip(c,x,y,angle,len,flip){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(len/45,(flip?-1:1)*len/45);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(10,-14,24,-16,45,0);c.quadraticCurveTo(19,17,0,0);c.closePath();
  const g=c.createLinearGradient(5,-10,20,12);
  g.addColorStop(0,'#b97b28');g.addColorStop(.37,'#eac060');g.addColorStop(.51,'#fff0a8');
  g.addColorStop(.55,'#f9d769');g.addColorStop(1,'#a87426');
  c.fillStyle=g;c.shadowColor='#efb844';c.shadowBlur=8;c.fill();
  c.shadowBlur=0;c.lineWidth=1;c.strokeStyle='#fff5bd';c.stroke();
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(20,-3,45,0);c.stroke();
  c.lineWidth=.52;c.beginPath();
  for(let i=1;i<=4;i++){
    c.moveTo(i*7,-1);c.quadraticCurveTo(i*7+4,-3,i*7+8,-8+i*.3);
    c.moveTo(i*7,-1);c.quadraticCurveTo(i*7+3,1,i*7+8,6-i*.2);
  }
  c.stroke();c.restore();
}

// The sprout is the same impression used on the front board. Read only
// the central motif, so no second large seedling image has to be fetched.
function lastSpread(original,cover){
  const x=70,y=169,w=632,h=565;
  const blank=unprinted(original,original,x,y,w,h);
  const endpaper=paper(750,978),end=endpaper.getContext('2d');
  end.translate(750,0);end.scale(-1,1);end.drawImage(blank,0,0);
  const sheet=clonePage(blank),c=sheet.getContext('2d');
  const piece=paper(w,h),ink=piece.getContext('2d');
  const art=ink.createImageData(w,h),alpha=art.data;
  const sprout=paper(w,h),stamp=sprout.getContext('2d');
  const scale=1000/1190;
  stamp.drawImage(cover,61,241,658,535,389-x-329*scale,642-y-397*scale,658*scale,535*scale);
  softEdges(stamp,w,h,.12,.12);
  const blooms=growthField(w,h,x,y);
  const gems=[[296,497],[491,456],[192,387],[569,363],[595,512],[252,328],[318,259],[474,288],[407,240],[128,418],[209,539],[656,386]];
  const buds=[
    [0,.12,.49,46,-.76],[1,.31,.64,48,-2.24],[10,.49,.81,27,-1.35],
    [14,.4,.76,35,-2.62],[11,.46,.79,32,-.6],[16,.45,.79,30,-2.8],
    [7,.32,.67,30,-.32],[2,.47,.76,29,-.68]
  ];
  let last=-1;
  function animate(p){
    if(p===last)return sheet;
    last=p;
    if(p===1){c.drawImage(original,x,y,w,h,x,y,w,h);return sheet}
    c.drawImage(blank,x,y,w,h,x,y,w,h);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    if(p<.45){
      const d=1-(1-unit(p/.415))**2;
      c.save();c.globalAlpha=1-ease(p,.145,.45);
      c.translate(389,642);
      c.transform(1+.047*d,0,-.026*Math.sin(d*Math.PI),1+.24*d,0,0);
      c.drawImage(sprout,x-389,y-642);
      c.restore();
    }
    if(p>0){
      // The trunk is painted from its roots upwards, masking only the ink as it reaches each branch.
      for(let i=0;i<blooms.length;i++){
        const r=unit((p-blooms[i])/.104);
        alpha[4*i+3]=Math.round(255*r*r*(3-2*r));
      }
      ink.putImageData(art,0,0);
      ink.globalCompositeOperation="source-in";
      ink.drawImage(original,x,y,w,h,0,0,w,h);
      c.drawImage(piece,x,y);
      if(p<.28){
        const wake=unit(p/.28);
        halo(c,389,642,101,.65*Math.sin(Math.PI*wake));
        const v=unit(p/.19);
        const px=389+110*Math.pow(v,3),py=642-249*v;
        glint(c,px,py,10*Math.sin(v*Math.PI));
      }
      c.lineCap='round';c.lineJoin='round';
      for(const [i,b] of wood.entries()){
        const f=unit((p-b[0])/(b[1]-b[0]));
        if(!f||f===1)continue;
        c.save();c.globalAlpha=Math.sin(f*Math.PI)*(i<3?.84:.59);
        c.strokeStyle='#fff6bd';c.lineWidth=i<3?2.65:1.25;
        c.shadowColor='#f6a62b';c.shadowBlur=5;
        c.beginPath();
        for(let j=0;j<=12;j++){
          const u=Math.max(0,f-.41*(1-j/12)),point=twig(b,u);
          if(j===0)c.moveTo(...point);else c.lineTo(...point);
        }
        c.stroke();
        const [a,d]=twig(b,f);
        c.shadowBlur=0;halo(c,a,d,i<3?40:22,.51);glint(c,a,d,i<3?9:5);
        c.restore();
      }
      for(const [index,start,finish,length,rot] of buds){
        if(p<=start||p>=finish)continue;
        const u=unit((p-start)/(finish-start)),force=Math.sin(u*Math.PI);
        const [tx,ty]=twig(wood[index],index===0?mix(.71,1,ease(u,0,.6)):mix(.1,.96,ease(u)));
        c.save();c.globalAlpha=force*.85;
        leafTip(c,tx,ty,rot+.21*(1-u),length*(.36+.64*force),false);
        if(index<2)leafTip(c,tx,ty+2,-Math.PI-rot,length*.69*(.4+.6*force),true);
        c.restore();
      }
      for(const [i,[xx,yy]] of gems.entries()){
        const when=Math.min(.843,blooms[(yy-y)*w+xx-x]+.05);
        glint(c,xx,yy,(7+i%5)*Math.sin(Math.PI*unit((p-when)/.156)));
      }
    }
    c.restore();return sheet;
  }
  return {animate,endpaper};
}

// The last warm speck follows the upper bough to the printed gold ornament.
function passLight(c,g,ms){
  if(ms<-650||ms>160)return;
  const k=unit((ms+650)/810);
  const route=g.single ? [0,1,492,120,634,202,497,336,375,334]
                       : [0,1,622,327,728,270,891,292,1100,292];
  c.save();c.translate(g.spine-(g.single?0:g.w),g.top);c.scale(g.w/750,g.w/750);
  c.globalCompositeOperation='screen';
  const power=Math.sin(k*Math.PI);
  for(let i=14;i>=0;i--){
    const p=unit(ease(k,0,.92)-i*.01);
    const [x,y]=twig(route,p);
    const r=(1-i/15)*power;
    halo(c,x,y,5+16*r,.62*r);
    if(!i)glint(c,x,y,11*power);
  }
  c.restore();
}
function flight(g,target,p){
  const t=unit(p),lift=ease(t,0,.49),v=ease(t,.155,.995);
  const sx=g.spine+g.w*.5,sy=g.cy+(g.single?g.artHeight/2:0);
  const x=mix(sx,target.x,v)+g.w*(.048*Math.sin(lift*Math.PI)+.048*Math.sin(2*v*Math.PI));
  const y=mix(sy,target.y,v)-g.h*(.129*lift*(1-v)+.18*Math.sin(Math.PI*v));
  return {x,y};
}
function pageToLeaf(c,g,target,p,im,cover){
  const {h,w}=g;
  const fold=ease(p,0,.43),drift=ease(p,.21,.985),curl=Math.sin(Math.PI*fold);
  const {x,y}=flight(g,target,p);
  const long=mix(mix(g.single?h-g.artHeight:h,h*.298,fold),Math.max(16,target.height),drift);
  const wide=mix(mix(w,h*.119,fold),Math.max(9,target.width*.73),drift);
  const a=wide*.5,b=long*.5;
  const flutter=Math.sin(Math.PI*drift);
  const quiet=1-ease(p,.76,.99);
  if(p>.23&&quiet>0){
    c.save();
    for(let i=14;i>0;i--){
      const prev=flight(g,target,p-.006*i);
      const r=(1-i/15)*quiet*ease(p,.22,.4);
      halo(c,prev.x+Math.sin(i)*3,prev.y+Math.cos(i*2.11)*4,5*r+1,.59*r);
    }
    c.restore();
  }
  const roll=mix(-.635*fold,-Math.PI/15,drift)+.32*flutter*Math.sin(2.35*Math.PI*drift);
  c.save();c.translate(x,y);c.rotate(roll);
  c.scale(1-.36*flutter*Math.sin(2.24*Math.PI*drift)**2,1);
  const taper=a*(1-fold),ridge=.074*a*fold;
  function silhouette(){c.beginPath();c.moveTo(0,-b);c.lineTo(taper,-b);
  c.bezierCurveTo(a*(1+.26*fold),-b*(1-.57*fold),a*(1+.39*fold),b*(1-.51*fold),taper,b);
  c.lineTo(-taper,b);
  c.bezierCurveTo(-a*(1+.37*fold),b*(1-.57*fold),-a*(1+.28*fold),-b*(1-.59*fold),-taper,-b);
  c.closePath()}
  silhouette();c.shadowColor='#0b1007a6';c.shadowBlur=(fold*15+curl*9)*quiet;
  c.shadowOffsetY=fold*12*quiet;c.shadowOffsetX=-8*curl;
  c.fillStyle='#cf9a41';c.fill();c.shadowColor='transparent';
  c.save();c.clip();
  if(fold<1)c.drawImage(im,cover||g.single?0:750,!cover&&g.single?327:0,750,978,-a,-b,wide,long);
  // Reflected light travels inward from the paper edge before reaching the midrib.
  if(curl>0){
    const u=mix(a*1.12,-a*1.1,fold);
    const band=c.createLinearGradient(u-.48*a,-b*.1,u+.48*a,b*.1);
    ['#87521300','#fffed498','#fffcdcca','#f6ca7788','#ab691e00'].forEach((co,i)=>band.addColorStop([0,.39,.52,.8,1][i],co));
    c.save();c.globalAlpha=curl*.76;c.fillStyle=band;c.fillRect(-a,-b,wide,long);c.restore();
  }
  const metal=ease(fold,.055,.86);
  if(metal>0){
    const gold=c.createLinearGradient(-a,0,a,0);
    const shift=.043*flutter*Math.cos(drift*Math.PI*3);
    ['#935923','#c7892a','#f5c762','#fff0a8','#b87318','#ecc363','#fde6a0','#b88640'].forEach((s,i)=>
      gold.addColorStop([0,.11,.34+shift,.506,.518,.68+shift,.88,1][i],s));
    c.globalAlpha=metal;c.fillStyle=gold;c.fillRect(-a,-b,wide,long);
    const veinAlpha=ease(fold,.35,.93);
    c.globalAlpha=veinAlpha;c.strokeStyle='#fff4c1';c.lineWidth=Math.max(.65,wide*.018);
    c.beginPath();c.moveTo(0,b);c.quadraticCurveTo(-ridge,.08*b,0,-b);c.stroke();
    c.lineWidth=Math.max(.36,wide*.009);
    for(let i=-3;i<=3;i++){
      for(const side of [-1,1]){
        const v=.205*i+.04+.03*side;
        const r=a*(1-v*v);
        c.beginPath();c.moveTo(-ridge*.5*(1-v*v),b*v);
        c.quadraticCurveTo(side*r*.45,b*(v-.065),side*r*1.12,b*(v-.38));
        c.stroke();
      }
    }
    foil(c,-a,-b,wide,long,ease(p,.3,.84),.64*quiet);
  }
  c.restore();
  if(fold>0){
    silhouette();c.lineWidth=Math.max(.7,1.75*(1-drift));c.strokeStyle='rgba(255,235,151,'+fold*.88+')';c.stroke();
  }
  c.restore();
  halo(c,x,y,Math.max(22,wide*.74),.21*Math.sin(Math.PI*fold)+.15*fold*quiet);
}

export class BrandBook {
  constructor({onTurn,onLand,onGrow}) {
    this.onGrow=onGrow;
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
    this.layoutCover();
    window.addEventListener("resize",()=>{ if(!this.active)this.layoutCover(); });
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

  // HTML jacket and canvas use identical board dimensions, even on rotation.
  bottomInset(H) {
    const min=H<530?51:72;
    return min+Math.max(0,parseFloat(window.getComputedStyle(this.root.querySelector(".brand-tools")).bottom)-(H<530?2:12)||0);
  }

  layoutCover() {
    const intro=document.getElementById("intro-hud");
    if(!intro)return;
    const W=window.innerWidth,H=window.innerHeight;
    const margin=this.bottomInset(H),g=geometry(W,H,0,margin);
    intro.style.setProperty("--board-w",g.w+"px");
    intro.style.setProperty("--board-y",g.cy+"px");
    const center=Math.min(g.cy+g.h*.5+(H<530?26:42),H-margin+(H<530?26:37));
    intro.style.setProperty("--open-y",center+"px");
  }

  preload() {
    if(this.art)return;
    this.art=plates.map((url,i)=>{
      const im=new Image();
      im.decoding="async";im.fetchPriority=i<2?"high":"low";
      im.src=url;
      im.decode?.().catch(()=>{});
      return im;
    });
  }

  prepareGrowth() {
    if(this.print || this.reduced || !ready(this.art[0]) || !ready(this.art[4]))return;
    const ctx=this.ctx;
    if(ctx && typeof ctx.createImageData!=="function")return;
    // All masks are built on a still page, not on the turning frame.
    this.print=lastSpread(this.art[4],this.art[0]);
  }

  plate(page,single) {
    const im=this.art[page];
    this.stock ??= [];
    let slot=this.stock[page];
    if(!slot || (!slot.loaded && ready(im))) {
      const loaded=ready(im);
      slot=this.stock[page]={loaded,print:loaded?im:letterFallback(page)};
    }
    if(page===4 && !this.reduced){
      this.prepareGrowth();
      if(this.print){
        const animated=this.print.animate(this.growth);
        if(!single)return animated;
        if(slot.progress!==this.growth){
          slot.portrait=portrait(animated,4,slot.portrait);
          slot.progress=this.growth;
        }
        return slot.portrait;
      }
    }
    if(!single || !page)return slot.print;
    return slot.portrait ??= portrait(slot.print,page);
  }

  draw(c,W,H,{page,entry,exit,turn,time,growth=0}) {
    this.growth=growth;
    const g=geometry(W,H,page?1:turn,this.margin);
    const {spine,w,h,top,cy,single}=g;
    const im=this.plate(page,single);
    const isOpen=page>0 && !single;
    const x=isOpen?spine-w:spine;
    const width=isOpen?w*2:w;
    const shade=ease(entry,.55,.99)*(1-ease(exit,.02,.32));
    c.save();
    if(shade>.001){c.globalAlpha=shade*.39; c.fillStyle="#00140e"; c.fillRect(0,0,W,H);}
    c.restore();
    const alpha=ease(entry,.38,.93)*(1-ease(exit,.15,.51));
    c.save();
    c.globalAlpha=alpha;
    if (exit>0 && !this.reduced) {
      // Keep the illustrated tree in register as it becomes the real one.
      const emerge=ease(exit,.115,.815);
      const pivot=this.binding(g,page,emerge);
      c.translate(pivot.x,pivot.y);
      c.scale(pivot.zoom,pivot.zoom);
      c.translate(-pivot.ox,-pivot.oy);
    }
    if(alpha>0 && !(exit>0 && !page && !this.reduced)) {
      if(exit<.19)boardShadow(c,x,top,width,h,.95*alpha**3*(1-ease(exit,.01,.19)));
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
        c.globalAlpha*=1-ease(exit,.085,.335);
        if(exit<.332 && this.print && page===4) {
          c.drawImage(this.print.endpaper,spine,single?top+g.artHeight:top,w,single?h-g.artHeight:h);
        }
      } else {
        c.drawImage(im,x,top,width,h);
        if(!page && !this.reduced) foil(c,x,top,w,h,ease(time,0,1300),.21);
        if(!this.reduced && !exit && page!==4 && page!==0){
          // Moving flecks live only on the engraved half, never on the handwriting.
          const cx=page?(single?W/2:spine-w*.5):W/2;
          const mid=page && single ? top+g.artHeight*.52 : cy;
          const span=page && single ? g.artHeight*.39 : w*.37;
          for(let i=0;i<7;i++){
            const t=i*2.4+time*.00022;
            const sparkle=Math.pow(Math.max(0,Math.sin(time*.0026+i*13.17)),6);
            glint(c,cx+span*Math.sin(t),mid+span*.87*Math.cos(t),span*.030*sparkle);
          }
        }
      }
    }
    c.restore();
    if(page===4 && !this.reduced && this.print){
      passLight(c,g,exit>0?exit*release:(growth-1)*growDuration);
    }
    if(exit>0 && !this.reduced) {
      pageToLeaf(c,page?g:{...g,artHeight:0},this.target,exit,im,!page);
      const land=unit((exit-.90)/.1);
      glint(c,this.target.x,this.target.y,11*Math.sin(Math.PI*land)**2);
    }
  }

  // Register the tree on the page with the real canopy underneath it.
  binding(g,page,t) {
    const {spine,w,top,cy,h,single,artHeight}=g;
    const ox=page ? spine+(single?.51:-.47267)*w : spine+w*.518;
    const oy=page ? (single?top+artHeight*.538:top+h*.44325) : cy+h*.022;
    const artWidth=page ? (single?artHeight*.936:w*.8286) : w*.875;
    const r=this.bounds || {left:0,top:0,width:w*2,height:h};
    const zoom=mix(1,(r.width*.665)/artWidth,t);
    return {x:mix(ox,r.left+r.width/2,t),y:mix(oy,r.top+r.height*.495,t),ox,oy,zoom,scale:zoom*artWidth/(r.width*.665)};
  }

  open(button,fromCover=false) {
    if(this.active) return;
    this.preload();
    this.button=button;
    this.reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    this.active=true; this.paused=false;
    this.last=0; this.time=0; this.stay=0; this.page=0;
    this.motion=null; this.queued=null; this.touch=null; this.lastDraw=-Infinity;
    this.growth=0; this.fastForward=false; this.growthSound=false;
    this.root.hidden=false;
    this.root.dataset.page="cover";
    this.pause.setAttribute("aria-pressed","false");
    this.pause.setAttribute("aria-label","暂停翻页");
    this.setPage(0);
    this.ctx=this.canvas.getContext("2d");
    this.root.classList.toggle("text-only",!this.ctx);
    if(fromCover)this.turn(1);
    this.tick(performance.now());
  }

  turnDuration(from) {
    return this.reduced ? 80 : from ? pageTurn : coverTurn;
  }

  setPage(page) {
    this.holdMs = page===4 ? growthOnPage : autoInterval-this.turnDuration(page);
    this.page=page; this.stay=0; this.lastDraw=-Infinity;
    this.fastForward=false;
    if(page<4)this.growthSound=false;
    if(page>0 && page<4 && !this.print) {
      const prepare=()=>{ if(this.active && this.ctx && !this.motion)this.prepareGrowth(); };
      if(window.requestIdleCallback)window.requestIdleCallback(prepare,{timeout:800});
      else window.setTimeout(prepare,120);
    }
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
    if(this.page===4 && dir===1){
      if(!this.reduced && this.stay<growthOnPage){
        this.fastForward=true;
        return;
      }
      return this.leave(false);
    }
    const from=Math.min(this.page,this.page+dir);
    this.fastForward=false;
    this.motion={from,dir,t:0,ms:this.turnDuration(from),
                 startGrowth:this.growth,wait:0};
    this.onTurn(from);
  }

  leave(fast) {
    if(!this.active || this.motion?.leaving) return;
    // Finish the moving sheet before lifting it. Never cut to a different pose.
    if(this.motion) {this.queued="leave";return;}
    // A large last frame on fast-forward must still finish the crown.
    // Only a skip lifts the paper in its current state.
    const startGrowth=(!fast && this.page===4) ? 1 : this.growth;
    this.motion={leaving:true,t:0,ms:this.reduced?260:fast?1160:release,startGrowth};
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

    const m=this.motion;
    if(m) {
      // Keep the actual jacket in place on slow connections until the verso
      // decodes. A failed request falls through to the typeset backup.
      const to=m.leaving?null:this.art[this.page+m.dir];
      const waiting=to && this.ctx && (!to.complete || !this.art[this.page].complete) && m.wait<2200 && !this.queued;
      if(waiting)m.wait+=dt;
      else {
        m.t=unit(m.t+(dt+(m.carry||0))/(this.queued?240:m.ms));
        m.carry=0;
      }
      if(m.t>=1-1e-9) {
        if(m.leaving) {this.stop();this.onLand();return;}
        this.setPage(this.page+m.dir);
        this.motion=null;
      }
    } else if(!this.paused || this.fastForward) {
      this.stay+=dt*(this.fastForward?7:1);
      if(this.stay>=this.holdMs) {
        this.turn(1);
        // Credit the part of this frame after the reading interval ended.
        if(this.motion && !this.motion.leaving)this.motion.carry=this.stay-this.holdMs;
      }
    }
    if(!this.motion && this.queued) {
      this.queued=null;
      this.leave(true);
    }
    const moving=this.motion;
    const page=moving && !moving.leaving ? moving.from : this.page;
    const turn=moving && !moving.leaving ? (moving.dir===1?moving.t:1-moving.t) : 0;
    const exit=moving?.leaving?moving.t:0;
    const entry=1;
    // The last verso starts sprouting as soon as the page rolls over the spine.
    // At landing the same continuous clock passes to the resting spread.
    let growth=0;
    if(this.reduced)growth=1;
    else if(moving?.leaving || moving?.dir===-1)growth=moving.startGrowth;
    else if(page===3 && turn>unfoldAt)growth=(turn-unfoldAt)*pageTurn/growDuration;
    else if(page===4)growth=unit((lead+this.stay)/growDuration);
    if(!this.reduced && growth>0 && !this.growthSound && !moving?.leaving && moving?.dir!==-1) {
      this.growthSound=true;
      this.onGrow?.();
    }
    const W=window.innerWidth,H=window.innerHeight;
    if(W<1 || H<1) return;
    if(this.ctx && (this.W!==W || this.H!==H)){
      this.lastDraw=-Infinity;
      this.W=W; this.H=H;
      const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4200000/(W*H)));
      this.canvas.width=Math.round(W*d); this.canvas.height=Math.round(H*d);
      this.ctx.setTransform(d,0,0,d,0,0);
      this.ctx.imageSmoothingQuality="high";
      this.margin=this.bottomInset(H);
    }
    // Only measure while the scene moves. Sleeping between pages avoids
    // re-projecting large textures at the display refresh rate.
    const minInterval=moving || this.fastForward ? 0 :
      this.paused || this.reduced ? 250 : page===4 ? 30 : 42;
    if(this.time-this.lastDraw < minInterval)return;
    this.lastDraw=this.time;
    if (exit>0) {
      const r=this.button.getBoundingClientRect();
      this.target={x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};
      this.bounds=this.stage.getBoundingClientRect();
      const g=geometry(W,H,page?1:turn,this.margin);
      const t=ease(exit,.115,.815);
      const pt=this.binding(g,page,t);
      const dx=pt.x-this.bounds.left-this.bounds.width/2;
      const dy=pt.y-this.bounds.top-this.bounds.height*(.5-.005*t);
      const scale=this.reduced?1:pt.scale;
      this.tree.style.setProperty("--binding",this.reduced?"none":"translate3d("+dx+"px,"+dy+"px,0) scale("+scale+","+(scale*mix(.961,1,t))+")");
    }
    const opacity=exit ? ease(exit,.075,.27) : 0;
    this.tree.style.setProperty("--canopy",String(opacity));
    if(this.ctx){
      this.ctx.clearRect(0,0,W,H);
      this.draw(this.ctx,W,H,{page,turn,entry,exit,time:this.time,growth});
    }
    this.lines.forEach((bar,i)=>{
      const read=this.page>i+1 ? 1 : this.page===i+1 ? unit(this.stay/this.holdMs) : 0;
      bar.style.setProperty("--read",String(read));
    });
  }

  stop() {
    if(!this.active) return;
    this.active=false; cancelAnimationFrame(this.raf);
    this.root.hidden=true; this.stock=null; this.print=null;
    this.tree.style.removeProperty("--binding"); this.tree.style.removeProperty("--canopy");
    this.W=this.H=0; this.canvas.width=this.canvas.height=1;
  }
}
