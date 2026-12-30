(()=>{
 'use strict';
/* Maxr paper instruments. Geometry in 1254-unit sheet coordinates.
   The supplied prints stay as the resting state and no-script fallback. */
const TAU=Math.PI*2,pi=Math.PI,sin=Math.sin,cos=Math.cos,rad=pi/180;
const bound=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=v=>bound(v)**2*(3-2*bound(v));
const mix=(a,b,n)=>a+(b-a)*n;
const dataCanvas=(w,h=w)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
const vec=(p,q)=>[q[0]-p[0],q[1]-p[1]];
const offset=(p,x,y)=>[p[0]+x,p[1]+y];
const linePath=(points,closed=true)=>{
  const path=new Path2D();path.moveTo(...points[0]);
  for(let j=1;j<points.length;j++)path.lineTo(...points[j]);
  if(closed)path.closePath();
  return path
};
function wash(ctx,x,y,tx,ty,stops){
  const g=ctx.createLinearGradient(x,y,tx,ty);
  stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(stops.length-1),s));return g
}
function fill(ctx,path,paint){
  ctx.fillStyle=paint;ctx.fill(path)
}
function stroke(ctx,path,paint,width){
  ctx.lineWidth=width;ctx.strokeStyle=paint;ctx.stroke(path)
}
function projectBase(ctx,path,dx,dy,width,colour){
  ctx.save();ctx.translate(dx,dy);fill(ctx,path,colour);
  if(width>0)stroke(ctx,path,colour,width);ctx.restore()
}
// A repeating, deterministic relief map. Its normals give the card stock
// a directional fibre sheen without reading any pixels from the original files.
let stock,wall;
function fibre(){
  if(stock)return stock;
  const W=256,N=W*W;
  let state=5347291;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)-.5;
  const heights=new Float32Array(N);
  const at=(m,x,y)=>m[((y&255)<<8)+(x&255)];
  for(let step=1;step<=8;step*=2){
    const a=new Float32Array(N);
    for(let y=0;y<W;y+=step)for(let x=0;x<W;x+=step)a[x+y*W]=random();
    const gain=[0,.46,.94,0,1.25,0,0,0,1.18][step];
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){
      const u=x-x%step,v=y-y%step,s=smooth((x-u)/step),t=smooth((y-v)/step);
      heights[x+W*y]+=gain*mix(mix(at(a,u,v),at(a,u+step,v),s),mix(at(a,u,v+step),at(a,u+step,v+step),s),t)
    }
  }
  stock=dataCanvas(W);
  const g=stock.getContext('2d'),pixels=g.createImageData(W,W);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const a=at(heights,x-1,y-1),b=at(heights,x+1,y+1);
    const i=(y*W+x)*4,t=127.6+(a-b)*48+random()*26;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=t;pixels.data[i+3]=255
  }
  g.putImageData(pixels,0,0);
  return stock
}
function grain(ctx,path,pattern,amount,angle=0,s=1,x=0,y=0){
  const ca=s*cos(angle),sa=s*sin(angle);
  pattern.setTransform(new DOMMatrix([ca,sa,-sa,ca,x,y]));
  ctx.save();ctx.globalCompositeOperation='overlay';ctx.globalAlpha=amount;fill(ctx,path,pattern);ctx.restore()
}
function stationery(){
  if(wall)return wall;
  // Indirect daylight and the penumbra of the window across the stationary sheet.
  const S=1254,w=418;
  const field=dataCanvas(w),fc=field.getContext('2d'),p=fc.createImageData(w,w);
  for(let i=0;i<w*w;i++){
    const x=(i%w)*3,y=(i/w|0)*3;
    const bright=249.5-.014*y-.009*x-4.4*Math.pow(Math.abs(x-520)/780,2);
    const cutoff=.455*x+.000121*x*x-12,soft=35+x*.117;
    const sun=smooth(.5+.5*(y-cutoff)/soft);
    const value=mix(185+.014*Math.min(365,y),bright,sun);
    const j=4*i;p.data[j]=value;p.data[j+1]=value-18.1+sun*1.45;
    p.data[j+2]=value-37.7+sun*2.17;p.data[j+3]=255
  }
  fc.putImageData(p,0,0);wall=dataCanvas(S);
  const c=wall.getContext('2d');
  c.drawImage(field,0,0,S,S);
  const swatch=c.createPattern(fibre(),'repeat'),plane=new Path2D();
  plane.rect(0,0,S,S);grain(c,plane,swatch,.185,.28,1.1);grain(c,plane,swatch,.105,.92,1.44);
  c.globalCompositeOperation='destination-in';
  const black='#000',clear='#0000';
  fill(c,plane,wash(c,0,0,0,S,[[0,clear],[.19,clear],[.278,black],[.773,black],[.907,clear],[1,clear]]));
  fill(c,plane,wash(c,0,0,S,0,[[0,clear],[.09,clear],[.195,black],[.85,black],[.98,clear],[1,clear]]));
  return wall
}
function projectedShade(ctx,hull,dx,dy,weight){
  // Sweep the outside edges along the light vector. Falloff grows with
  // distance from the edge, so the silhouette softens as the folds rise.
  let area=0;
  for(let j=0;j<hull.length;j++){
    const a=hull[j],b=hull[(j+1)%hull.length];area+=a[0]*b[1]-a[1]*b[0]
  }
  for(let j=0;j<hull.length;j++){
    const a=hull[j],b=hull[(j+1)%hull.length];
    const [u,v]=vec(a,b),proj=(u*dy-v*dx)/(u*u+v*v);
    if(proj*area>=0)continue;
    const span=Math.hypot(u,v)*Math.abs(proj);
    if(span<.1)continue;
    const p=linePath([a,b,offset(b,dx,dy),offset(a,dx,dy)]);
    const tone=k=>'rgba(61,32,10,'+k*weight+')';
    fill(ctx,p,wash(ctx,...a,a[0]-v*proj,a[1]+u*proj,[
      tone(.56),[.12,tone(.4)],[.3,tone(.25)],[.6,tone(.107)],[.92,tone(.015)],tone(0)]))
  }
}
function shadowLayers(){
   const surface=dataCanvas(627),c=surface.getContext('2d');
   return (ctx,parts)=>{
     c.setTransform(.5,0,0,.5,0,0);c.clearRect(0,0,1254,1254);
     c.lineJoin='round';
     for(const {rim,z} of parts){
       projectedShade(c,rim,137*z,134*z,.54);
       projectedShade(c,rim,239*z,218*z,.36)
     }
     ctx.save();
     ctx.filter='blur('+Math.max(1.3,ctx.getTransform().a*10)+'px)';
     ctx.drawImage(surface,0,0,1254,1254);
     c.clearRect(0,0,1254,1254);
     for(const {rim,z} of parts){
       const shape=linePath(rim);
       projectBase(c,shape,9*z,12*z,2,'#3d210c61');
       projectBase(c,shape,20*z,19*z,0,'#25100427')
     }
     ctx.filter='blur('+Math.max(1.4,ctx.getTransform().a*7.4)+'px)';
     ctx.drawImage(surface,0,0,1254,1254);ctx.restore()
   }
}

function codeSign(ctx){
  const pigment=ctx.createPattern(fibre(),'repeat'),cast=shadowLayers(),sheet=stationery();
  function crease(dir,s,fling){
    const left=dir===1;
    const shut=Math.max(-s,0),open=Math.max(s,0);
    const phi=(32.85+29*shut-12.3*open)*rad;
    const reach=(left?275:267)*cos(phi),rise=(left?275:267)*sin(phi);
    const corner=(left?250:998)-dir*(105*open-75*shut);
    const mid=628.1+fling*2.6,edge=(left?27.5:29.1)/Math.max(.615,cos(phi));
    const depth=35.7+3*open-7*shut;
    const border=corner+dir*reach;
    const joint=corner+dir*depth*reach/(rise+depth-edge);
    const A=[corner,mid-depth],B=[border,mid-rise-edge],C=[border-dir*1.1,mid-rise+edge];
    const D=[joint,mid],E=[corner-.35,mid+depth];
    const F=[border-dir*2.5,mid+rise-edge],G=[border-dir*2.6,mid+rise+edge];
    const p=linePath([A,B,C,D]),q=linePath([D,F,G,E]),fold=linePath([A,D,E]);
    const z=(left?.76:1.13)+.13*open-.21*shut+.08*fling;
    return {rim:[A,B,C,D,F,G,E],z,paint(){
      const base=linePath([A,B,C,D,F,G,E]);
      projectBase(ctx,base,1.2,2.65,1,'#201711');
      const a=left?['#171310','#302b27','#2a2522','#312c27']:['#1e1917','#25221f','#2a2624','#2d2926'];
      fill(ctx,p,wash(ctx,...A,...C,a));
      grain(ctx,p,pigment,.72,-phi*dir,1.12,corner,mid);
      const b=left?['#141311',[.23,'#24221f'],[.63,'#383431'],'#35302d']:['#110e0c',[.19,'#24201f'],[.61,'#514a45'],'#403b38'];
      fill(ctx,q,wash(ctx,...E,...F,b));
      grain(ctx,q,pigment,.64,phi*dir,1.14,corner,mid);
      fill(ctx,fold,wash(ctx,...A,...E,left?['#514640','#73665b','#493f38']:['#231e1b','#191412','#0e0b0a']));
      grain(ctx,fold,pigment,.73,.12*dir,.94,corner,mid);
      stroke(ctx,linePath([B,A,D],false),left?'#e9dccc9e':'#eed9cda9',1.4);
      stroke(ctx,linePath([E,D,F],false),left?'#c5b2a875':'#f4dbc1b1',1.3);
      stroke(ctx,linePath([F,G,E],false),'#0d0a08bd',1.24);
      stroke(ctx,linePath([B,C,D],false),'#170d0884',1);
      stroke(ctx,linePath([A,E],false),left?'#e7c0ab7d':'#100c0a7f',1.25);
      if(open>.02||shut>.02){
        fill(ctx,p,'rgba(255,235,212,'+(.023*open)+')');
        fill(ctx,q,'rgba(8,5,2,'+(.19*shut)+')');
        fill(ctx,fold,'rgba(255,228,208,'+(left?.13:.035)*open+')')
      }
    }}
  }
  function slash(amount,speed){
    const s=Math.min(amount,1),u=s>0?s:0,d=Math.max(0,-s);
    const tilt=21.56*rad*(1-u)+5*rad*d;
    const len=285-78*u-62*d;
    const half=19.6/cos(tilt)-6.2*u-1.1*d;
    const cx=628-4*u+2*speed,cy=624+4*u;
    const dx=len*sin(tilt),dy=len*cos(tilt);
    const A=[cx+dx-half,cy-dy],B=[cx+dx+half,cy-dy],C=[cx-dx+half,cy+dy],D=[cx-dx-half,cy+dy];
    const shape=linePath([A,B,C,D]);
    const z=1.05+.22*u-.2*d+.1*speed;
    return {rim:[A,B,C,D],z,paint(){
      projectBase(ctx,shape,1.5,3.5,1,'#67160d');
      fill(ctx,shape,wash(ctx,...D,...B,['#aa2a1f',[.27,'#c23729'],[.62,'#b33225'],'#a3281c']));
      grain(ctx,shape,pigment,.68,tilt+.49,1.22,cx,cy);
      stroke(ctx,linePath([D,A,B],false),'#ff9675ad',2.15);
      stroke(ctx,linePath([B,C,D],false),'#7a160fd4',1.6);
      if(u>.3)fill(ctx,shape,'rgba(247,62,33,'+smooth((u-.3)/.7)*.31+')')
    }}
  }
  return (v,impulse)=>{
    const bend=bound(v,-1,1.035),speed=bound(impulse,-1,1);
    const panels=[crease(1,bend,speed),crease(-1,bend,speed),slash(bend,speed)];
    ctx.clearRect(0,0,1254,1254);ctx.drawImage(sheet,0,0);
    ctx.lineJoin='round';cast(ctx,panels);
    for(const paper of panels)paper.paint()
  }
}

const opening=v=>Math.max(0,106.5+(v<=0?106.5:79.9)*v);
function diaphragm(ctx){
  const pigment=ctx.createPattern(fibre(),'repeat');
  const x=621.25,y=615.1,rx=249.45,ry=253.25;
  const aperture=new Path2D();aperture.ellipse(x,y,rx,ry,0,0,TAU);
  const curve=[.00119,.00206,.00138,.00169,.00191,.00097];
  const charcoal=[
    ['#d34331','#b53325','#97261a'],
    ['#4b4640','#393530','#2e2b26'],
    ['#524b42','#393330','#2b2825'],
    ['#514a42','#3b3730','#25211d'],
    ['#433e37','#332f2b','#26231f'],
    ['#554e47','#433f38','#2d2927']
  ];
  return (v,speed)=>{
    const r=opening(v),h=r/Math.sqrt(3);
    // All six blades pivot together. A straight tangent defines the aperture.
    // Its parabolic extension meets the fixed elliptical rim at a sliding seam.
    const turn=Math.asin(106.5/296)-Math.asin(r/296);
    const cx=x+.48,cy=y-6.45+2.45*v;
    const seams=curve.map((k,i)=>{
      const angle=(i-1)*pi/3+turn,U=cos(angle),V=sin(angle);
      const origin=[cx+h*U+r*V,cy+h*V-r*U];
      const point=len=>[origin[0]+len*U-k*len*len*V,origin[1]+len*V+k*len*len*U];
      let a=0,b=300;
      for(let j=0;j<14;j++){
        const m=(a+b)*.5,[px,py]=point(m);
        if(((px-x)/rx)**2+((py-y)/ry)**2<1)a=m;else b=m
      }
      const tip=point(b),ang=Math.atan2((tip[1]-y)/ry,(tip[0]-x)/rx);
      const pivot=offset(origin,U*b*.5,V*b*.5);
      const path=new Path2D();path.moveTo(...origin);path.quadraticCurveTo(...pivot,...tip);
      return {origin,pivot,tip,ang,path,angle}
    });
    ctx.save();ctx.clip(aperture);ctx.lineJoin='round';
    fill(ctx,aperture,wash(ctx,cx-145,cy-180,cx+145,cy+180,['#f1dfca','#eddcc9','#e5d3c0']));
    grain(ctx,aperture,pigment,.4,.28,1.13);
    // Project the occlusion cast by each inner blade edge onto the paper.
    for(const {origin,angle} of seams){
      const nx=-sin(angle),ny=cos(angle);
      const z=Math.max(0,(nx*.61+ny*.79));
      const length=(6+48*z)*(1.16-v*.16);
      const occl=wash(ctx,...origin,origin[0]+nx*length,origin[1]+ny*length,[
        'rgba(43,22,7,'+(.11+z*.54)+')',[.32,'rgba(52,27,8,'+(.067+z*.32)+')'],[.72,'rgba(63,33,9,'+.063*z+')'],'#35180100']);
      fill(ctx,aperture,occl)
    }
    const ring=new Path2D(aperture);ring.addPath(linePath(seams.map(s=>s.origin)));
    ctx.fillStyle='#191612';ctx.fill(ring,'evenodd');
    for(let i=0;i<6;i++){
      const start=seams[i],end=seams[(i+1)%6],path=new Path2D();
      path.moveTo(...start.origin);path.lineTo(...end.origin);
      path.quadraticCurveTo(...end.pivot,...end.tip);
      path.ellipse(x,y,rx,ry,0,end.ang,start.ang,true);
      path.quadraticCurveTo(...start.pivot,...start.origin);path.closePath();
      const palette=charcoal[i];
      const p=offset(start.origin,cos(end.angle)*-15,sin(end.angle)*-15);
      const col=wash(ctx,...p,...end.tip,palette);
      fill(ctx,path,col);
      grain(ctx,path,pigment,i?.6:.66,end.angle+.38,1.05,19*i+start.origin[0],i*13+start.origin[1]);
      ctx.save();ctx.clip(path);
      // The preceding leaf is above this one. Shade only its receiving side.
      const light=.52-.35*cos(start.angle+pi*.26);
      const depth=(i<2?1.17:.85)-.48*light+.06*bound(speed,-1,1);
      for(let j=10;j>=1;j--){
        const width=2+j*j*(.66+.22*depth);
        stroke(ctx,start.path,'rgba(8,3,1,'+(depth*.149*(1.43-j*.076))+')',width)
      }
      stroke(ctx,start.path,'#140a0569',3.1);
      ctx.restore();
      const facing=.46+.46*sin(start.angle+.22);
      stroke(ctx,start.path,'rgba(252,235,213,'+(.07+.61*facing)+')',.65+.72*facing);
      const cut=linePath([start.origin,end.origin],false);
      stroke(ctx,cut,i===0?'#5e1c13a8':'#130c0999',1.6);
      if(sin(end.angle-pi/2)>.1)stroke(ctx,cut,'#e8d6c49c',1.22)
    }
    stroke(ctx,aperture,wash(ctx,440,420,770,866,['#fff7de52','#0000001a','#0e0703b0']),2.1);
    ctx.restore()
  }
}
function paperScene(ctx,camera){
  const render=camera?diaphragm(ctx):codeSign(ctx);
  return function paint(value,speed,lift=0){
    const {width,height}=ctx.canvas;
    const unit=Math.max(width,height)/1254;
    ctx.setTransform(unit,0,0,unit,(width-1254*unit)/2,(height-1254*unit)/2-lift*unit);
    // Outside the iris keep the actual cast shadow from the original print.
    if(camera)ctx.clearRect(367,356,510,520);
    render(bound(value,-1,1),speed)
  }
}

const {quiet,pick}=window.Maxr;
const locale=(zh,en)=>pick(zh,en);
function addControls(art,photo){
  const host=art.closest('.portal,.photographic-intro'),link=art.closest('a');
  if(!host||!link||!window.Path2D||!window.DOMMatrix||!window.ResizeObserver)return;
  const dial=document.createElement('div'),canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  canvas.className='paper-screen';canvas.setAttribute('aria-hidden','true');
  dial.className='paper-dial';
  const ticks=Array.from({length:25},(_,i)=>'<i style="--stroke:'+(i%6?i%3?4:7:11)+'px"></i>').join('');
  dial.innerHTML='<button type="button" class="paper-play"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.7 2.7 Q3.7 1 5.2 1.9 L14 7.2 Q15.3 8 14 8.8 L5.2 14.1 Q3.7 15 3.7 13.3Z"/><path d="M3.8 2.2h3.2v11.6H3.8zm5.6 0h3.2v11.6H9.4z"/></svg><span></span></button>'+
    '<div class="paper-scale"><div class="engraved" aria-hidden="true">'+ticks+'<b></b></div><input type="range" min="-100" max="100" step="1" value="0" autocomplete="off"></div>'+
    '<button type="button" class="paper-zero"><span></span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4.4 8A6.1 6.1 0 1 1 5 13.4M4.4 3.8V8h4.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  const play=dial.querySelector('.paper-play'),read=dial.querySelector('.paper-zero'),output=read.querySelector('span'),slider=dial.querySelector('input');
  const text=play.querySelector('span');
  let render,box,engaged=false,inView=true,entered=false,control=false,manual=false,held=false;
  let value=0,home=0,velocity=0,dest=0,raf=0,prev=0,wait=0,stepAt=0,playing=false,drag=null,suppress=0,oldText='';
  const face=photo?'photo':'code';
  const val=(v)=>bound(v,-1,1);
  const badge=(node,label)=>node.setAttribute('aria-label',label);
  function readout(){
    const a=opening(value),n=372.75/Math.max(a,1);
    const fstop=a<4?locale('闭合','Shut'):'ƒ/'+(n<10?n.toFixed(1):Math.round(n));
    const tilt=Math.round(90-(value>=0?21.56*(1-value):21.56-5*value));
    const label=photo?fstop:tilt+'°';
    if(label!==oldText){
      oldText=label;output.textContent=label;
      slider.setAttribute('aria-valuetext',photo?label:locale('红色纸带角度 ','Paper angle ')+label);
    }
    dial.style.setProperty('--seek',(50+value*50).toFixed(2)+'%');
    if(!manual)slider.value=Math.round(value*100)
  }
  function accessible(){
    text.textContent=photo?locale('光圈','Iris'):locale('折纸','Fold');
    const desc=photo?locale('开合光圈','open and close the iris'):locale('折叠纸带','fold the brackets');
    badge(slider,locale('左右拖动，'+desc,'Drag to '+desc));
    badge(read,locale('恢复原位','Reset position'));read.title=read.getAttribute('aria-label');
    play.setAttribute('aria-pressed',String(playing));
    badge(play,quiet.matches?locale('切换'+(photo?'光圈大小':'折叠状态'),photo?'Toggle aperture':'Toggle folds'):
      playing?locale('停止演示','Stop motion'):locale(photo?'播放光圈开合':'播放纸带折叠',photo?'Play aperture motion':'Play folding motion'));
    play.title=play.getAttribute('aria-label');oldText='';readout()
  }
  function size(){
    const w=art.offsetWidth,h=art.offsetHeight;
    if(!w||!h)return;
    const q=Math.min(2.35,Math.max(1.55,devicePixelRatio||1),1650/Math.max(w,h));
    const lift=host.matches('.portal')?bound(44-h*.5+w*.234,0,Math.min(13,Math.max(0,(w-h)*.5))):0;
    art.style.setProperty('--paper-lift',lift.toFixed(2)+'px');
    box={w:Math.round(w*q),h:Math.round(h*q),lift:lift*1254/Math.max(w,h)};
    dial.style.left=(art.offsetLeft+w/2)+'px';
    dial.style.top=(art.offsetTop+h-bound(h*.077,23,44))+'px';
    dial.style.width=Math.min(w*.86,278)+'px';
    if(engaged)paint()
  }
  function paint(){
    if(!box)return;
    if(!render)render=paperScene(ctx,photo);
    if(canvas.width!==box.w||canvas.height!==box.h){
      canvas.width=box.w;canvas.height=box.h;
    }
    render(value,velocity*.16,box.lift);
    if(!engaged){
      engaged=true;art.classList.add('paper-live')
    }
    readout()
  }
  function show(){
    host.classList.toggle('paper-show',entered||control||!!drag||playing||dial.matches(':focus-within')||link.matches(':focus-visible'))
  }
  function stop(){
    if(!playing)return;
    playing=false;stepAt=0;accessible();show()
  }
  function schedule(){
    if(!raf&&inView&&!document.hidden)raf=requestAnimationFrame(frame)
  }
  function move(to,instant=false){
    dest=val(to);
    if(instant||quiet.matches){
      velocity=0;value=dest;
      if(value||engaged)paint();
    }
    schedule()
  }
  function frame(now){
    raf=0;if(!inView||document.hidden)return;
    if(prev&&now-prev<9.5&&!drag&&!manual){schedule();return}
    const dt=prev?bound((now-prev)/1000,.002,.044):.016;
    prev=now;
    if(playing){
      if(!stepAt)stepAt=now;
      const t=now-stepAt;
      if(t<615)dest=mix(home,-1,smooth(t/615));
      else if(t<820)dest=-1;
      else if(t<1710)dest=mix(-1,1,smooth((t-820)/890));
      else if(t<2050)dest=1;
      else if(t<2760)dest=mix(1,home,smooth((t-2050)/710));
      else{stop();dest=home}
    }
    const force=manual||drag?.moving?43:playing?29:17.2;
    if(quiet.matches){value=dest;velocity=0}
    else for(let i=0;i<5;i++){
      const slice=dt/5;
      velocity+=((dest-value)*force*force-velocity*force*1.74)*slice;
      value=val(value+velocity*slice)
    }
    const still=Math.abs(dest-value)<.00072&&Math.abs(velocity)<.006;
    if(still){value=dest;velocity=0}
    if(value!==0||engaged||playing)paint();
    if(!still||playing)schedule();
    else{
      prev=0;
      if(value===0){
        engaged=false;art.classList.remove('paper-live');readout()
      }
    }
  }
  function remember(n,immediate=false){
    stop();held=true;home=val(n);move(home,immediate)
  }
  function idle(){
    clearTimeout(wait);
    if(!entered&&!control&&!drag&&!playing){
      wait=setTimeout(()=>{if(!entered&&!drag&&!control&&!playing){show();move(home)}},95)
    }else show()
  }
  function preview(e){
    if(playing||drag||held||quiet.matches||!entered||e.pointerType==='touch')return;
    const r=art.getBoundingClientRect(),u=bound(((e.clientX-r.left)/r.width-.08)/.84);
    move(1-2*(1-u)**2.15)
  }
  function release(e,cancel=false){
    if(!drag||(e&&e.pointerId!==drag.id))return;
    const d=drag;drag=null;
    if(art.hasPointerCapture(d.id))art.releasePointerCapture(d.id);
    if(d.moving||cancel){
      suppress=performance.now()+530;
      remember(cancel?d.saved:dest)
    }
    show();idle()
  }
  host.addEventListener('pointerleave',()=>{held=false});
  art.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch')return;
    entered=true;clearTimeout(wait);show();preview(e)
  });
  art.addEventListener('pointerleave',()=>{entered=false;idle()});
  art.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||drag||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
    suppress=0;stop();clearTimeout(wait);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:value,saved:home,moving:false,span:art.getBoundingClientRect().width};
    dest=value;velocity=0;show()
  });
  art.addEventListener('pointermove',e=>{
    if(!drag){preview(e);return}
    if(drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moving){
      if(Math.abs(dx)<6||Math.abs(dx)<1.2*Math.abs(dy))return;
      drag.moving=true;art.setPointerCapture(e.pointerId);
    }
    move(drag.from+dx/(drag.span*.34))
  });
  art.addEventListener('pointerup',e=>release(e));
  for(const event of ['pointercancel','lostpointercapture'])art.addEventListener(event,e=>release(e,true));
  link.addEventListener('dragstart',e=>{if(art.contains(e.target)||drag)e.preventDefault()});
  link.addEventListener('click',e=>{
    if(e.detail&&performance.now()<suppress&&art.contains(e.target)){
      suppress=0;e.preventDefault();e.stopImmediatePropagation()
    }
  },true);

  dial.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){control=true;clearTimeout(wait);show()}});
  dial.addEventListener('pointerleave',()=>{control=false;idle()});
  dial.addEventListener('focusin',()=>{clearTimeout(wait);show()});
  dial.addEventListener('focusout',()=>queueMicrotask(idle));
  link.addEventListener('focus',show);
  link.addEventListener('blur',()=>queueMicrotask(idle));
  slider.addEventListener('pointerdown',()=>{stop();manual=true});
  for(const key of ['change','pointerup','blur','pointercancel'])slider.addEventListener(key,()=>{manual=false});
  slider.addEventListener('input',()=>{remember(+slider.value/100,true)});
  slider.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const skip=e.shiftKey?25:5;
    const bump={ArrowRight:skip,ArrowUp:skip,ArrowLeft:-skip,ArrowDown:-skip,PageUp:25,PageDown:-25};
    if(e.key in bump){
      e.preventDefault();remember((Number(slider.value)+bump[e.key])/100,true)
    }
  });
  play.addEventListener('click',()=>{
    if(quiet.matches){remember(value>.5?-1:1,true);return}
    if(playing){stop();move(home);return}
    clearTimeout(wait);manual=false;
    playing=true;stepAt=0;prev=0;accessible();show();schedule()
  });
  read.addEventListener('click',()=>{manual=false;remember(0)});
  function reset(e){
    if(e.key!=='Escape'||(!drag&&!playing&&!host.contains(document.activeElement)&&!entered))return;
    if(document.querySelector('dialog[open]'))return;
    e.preventDefault();
    if(drag){release(null,true);return}
    manual=false;remember(0)
  }
  document.addEventListener('keydown',reset);
  function park(){
    release(null,true);stop();clearTimeout(wait);
    if(raf)cancelAnimationFrame(raf);
    raf=0;prev=0;manual=held=false;entered=control=false;velocity=0;dest=value=home;
    if(home===0){
      engaged=false;art.classList.remove('paper-live');readout()
    }else if(inView&&!document.hidden)paint();
    show()
  }
  window.addEventListener('pagehide',park);window.addEventListener('blur',park);
  window.addEventListener('pageshow',()=>{size();if(home)move(home,true)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)park();else if(home)move(home,true)});
  quiet.addEventListener('change',()=>{park();accessible()});
  document.addEventListener('maxr:language',accessible);
  art.classList.add('paper-face');host.classList.add('paper-host');
  art.dataset.instrument=face;
  art.append(canvas);link.after(dial);accessible();size();
  new ResizeObserver(size).observe(art);
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(!inView)park();else{size();if(home)move(home,true)}
  },{rootMargin:'80px'}).observe(art)
}
for(const zone of document.querySelectorAll('.portal .cover-art,.photo-front')){
  addControls(zone,!zone.closest('.code-portal'))
}

})();
