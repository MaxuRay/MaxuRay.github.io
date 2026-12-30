/* A dispersive glass sphere above the Lab's drawn filaments. */
(()=>{
 const {$,quiet}=Maxr,canvas=$('#lumen'),stage=$('.ray-art'),gate=$('.lab-art');
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const pi=Math.PI,ta=2*pi,clamp=(a,x,b)=>Math.min(b,Math.max(a,x));
 let W=0,H=0,R=0,S=0,base,glass,pixels,buf,xMap,yMap,deltaX,deltaY,mapped,shine,active=0;
 const ctx=canvas.getContext('2d',{alpha:false});
 function coat(g,x,y,w,h,r,col,blend='source-over'){
   g.save();g.globalCompositeOperation=blend;g.translate(x,y);g.rotate(r);g.scale(w,h);
   const rad=g.createRadialGradient(0,0,0,0,0,1);
   col.forEach(([n,v])=>rad.addColorStop(n,v));
   g.fillStyle=rad;g.fillRect(-1,-1,2,2);g.restore();
 }
 function glow(g,x,y,rx,ry,angle,c,p=0.85){coat(g,x,y,rx,ry,angle,[[0,'rgba('+c+','+p+')'],[.44,'rgba('+c+','+p*.42+')'],[1,'rgba('+c+',0)']],'screen')}
 function waves(){
  const bg=make(W,H),b=bg.getContext('2d',{willReadFrequently:true});
  const dark=b.createLinearGradient(0,0,0,H);
  dark.addColorStop(0,'#0d1024');dark.addColorStop(.52,'#111330');dark.addColorStop(1,'#070b1c');
  b.fillStyle=dark;b.fillRect(0,0,W,H);
  glow(b,.20*W,.52*H,.64*W,.56*H,-.22,'11,84,163',.47);
  glow(b,.86*W,.45*H,.57*W,.42*H,-.5,'121,39,174',.58);
  glow(b,1.03*W,.33*H,.32*W,.32*H,-.21,'236,101,115',.31);
  glow(b,.26*W,.6*H,.42*W,.155*H,.41,'28,158,251',.42);
  glow(b,.74*W,.47*H,.42*W,.14*H,-.43,'239,112,226',.51);
  glow(b,.52*W,.80*H,.23*W,.07*H,.04,'76,49,217',.34);
  glow(b,.48*W,.843*H,.19*W,.018*H,.02,'153,137,255',.35);
  let rand=193227;function random(){rand=(Math.imul(rand,1664525)+1013904223)>>>0;return rand/4294967296}
  for(let k=0;k<265;k++){
   let x=W*random(),y=H*random(),r=(.25+random()**3*1.2)*W/1170;
   b.fillStyle='rgba(225,234,255,'+(random()**2*.69+.06)+')';b.beginPath();b.arc(x,y,r,0,ta);b.fill()
  }
  const gradient=stops=>{const grad=b.createLinearGradient(0,0,W,0);stops.forEach((c,i)=>grad.addColorStop(i/(stops.length-1),c));return grad};
  const mint=gradient(['#3affde','#6cf7ff','#65adff','#a1a0ff','#efa9ff','#ffbeaa','#ff9e7a']);
  const azure=gradient(['#3da3ff','#2ae6fd','#a3abff','#6345ff','#c474ff','#f182bf','#ffbb9f']);
  const silk=gradient(['#55fff5','#d6fffc','#98dbff','#eeeaff','#ffd6ff','#fff4eb','#ffcf94']);
  function line(a,k){
    b.beginPath();
    for(let j=0;j<=345;j++){
     const x=j/345,v=x*ta;
     let y=0;
     if(k===0)y=.51+.137*Math.sin(v*1.21-2.20+a*1.74)+.074*Math.sin(v*1.79+1.4-a*2.25)+a*.04;
     if(k===1)y=.538+.133*Math.sin(v*1.04+1.12+a*1.32)-.087*Math.cos(v*1.81-1.38+.82*a)+.069*a;
     if(k===2)y=.542+.134*Math.sin(v*1.21-1.82+a*.71)+.058*Math.sin(v*1.35+.95+a*2.56)+.028*a;
     if(k===3)y=.50+.24*Math.sin(v*1.11+1.1+a*1.85)-.08*Math.sin(v*1.78+a*2)-.14*a;
     if(k===4)y=.50+.175*Math.sin(v*1.36+1.84+a*1.24)+.06*a+.035*Math.sin(v*2.56-a);
     if(j===0)b.moveTo(x*W,y*H);else b.lineTo(x*W,y*H);
    }
  }
  b.save();b.globalCompositeOperation='screen';
  for(const [k,n,stroke,alpha,weight] of [[3,31,azure,.13,.95],[4,32,mint,.22,.87],[1,51,azure,.59,1.03],[0,45,mint,.66,1.03],[2,21,silk,.67,1.12]]){
   b.strokeStyle=stroke;
   for(let j=0;j<n;j++){
    const a=(j/(n-1))-.5;
    b.lineWidth=Math.max(.56,weight*W/1120*(j%9===1?1.5:.96));b.globalAlpha=alpha*(.67+.33*Math.cos(a*ta*.9));
    line(a,k);b.stroke();
   }
   if(k<3){
    b.strokeStyle=silk;b.globalAlpha=.83;b.lineWidth=Math.max(1,W/820);
    b.shadowColor=k===0?'#4cbcff':'#b887ff';b.shadowBlur=W/175;line(k===0?.38:-.41,k);b.stroke();b.shadowBlur=0;
   }
  }
  b.restore();
  glow(b,W*.055,H*.592,W*.20,H*.095,.30,'81,236,248',.43);
  base=bg;
  pixels=b.getImageData(0,0,W,H).data;
 }
 function mapGlass(){
  S=2*R+2;glass=make(S,S);let g=glass.getContext('2d');
  buf=g.createImageData(S,S);const len=S*S;xMap=new Int16Array(len);yMap=new Int16Array(len);
  deltaX=new Int8Array(len);deltaY=new Int8Array(len);mapped=new Uint8Array(len);
  const D=R+1;
  for(let j=0,i=0;j<S;j++)for(let k=0;k<S;k++,i++){
   const x=(k-D+.5)/R,y=(j-D+.5)/R,d=x*x+y*y;
   if(d>1)continue;
   const z=Math.sqrt(1-d),f=Math.pow(1-z,1.6);
   const focus=.70-.24*d-.3*(1-z)-.95*f+.175*Math.sin(3.5*z);
   const a=R*focus;
   xMap[i]=Math.round(x*a+R*(.085*y+.04)*d);
   yMap[i]=Math.round(y*a-R*.12*(1-d)+R*(.18*x-.05)*d);
   deltaX[i]=Math.round(R*x*(.004+.051*f));deltaY[i]=Math.round(R*y*(.004+.062*f));
   mapped[i]=Math.min(255,Math.round((1-Math.sqrt(d))*R*255));
  }
  shine=make(S,S);const o=shine.getContext('2d');
  o.translate(D,D);o.scale(R,R);o.save();
  o.beginPath();o.arc(0,0,1,0,ta);o.clip();
  const shade=o.createLinearGradient(-.4,-1,.05,1);
  [[0,'#9bb4ff20'],[.25,'#5164a733'],[.5,'#32266820'],[.92,'#27185240'],[1,'#c195ff66']].forEach(([a,b])=>shade.addColorStop(a,b));
  o.fillStyle=shade;o.fillRect(-1,-1,2,2);
  const edge=o.createRadialGradient(0,0,0,0,0,1);
  [[0,'#7571ef00'],[.57,'#938cff0b'],[.78,'#7468f52e'],[.86,'#7d8dff82'],[.902,'#16224599'],[.943,'#7e73dae0'],[.968,'#cac9ff91'],[.987,'#282d5cab'],[1,'#eeecffd4']].forEach(([a,b])=>edge.addColorStop(a,b));
  o.fillStyle=edge;o.fillRect(-1,-1,2,2);
  glow(o,-.62,-.62,.73,.28,-.68,'110,211,255',.65);
  glow(o,.69,-.50,.42,.20,.7,'255,162,198',.64);
  glow(o,-.15,.87,.61,.21,.13,'173,132,255',.9);
  glow(o,.81,.31,.09,.35,.45,'255,172,216',.81);
  glow(o,-.7,.53,.19,.48,-.97,'56,226,252',.66);
  function arc(r,a,b,l,color,c=0,dy=0){
   const m=(a+b)/2;const col=o.createLinearGradient(c+r*Math.cos(a),dy+r*Math.sin(a),c+r*Math.cos(b),dy+r*Math.sin(b));
   col.addColorStop(0,'#ffffff00');col.addColorStop(.53,color);col.addColorStop(1,'#ffffff00');
   o.save();o.strokeStyle=col;o.lineWidth=l;o.beginPath();o.arc(c,dy,r,a,b);o.stroke();o.restore()
  }
  o.globalCompositeOperation='screen';
  arc(.991,2.9,5.0,.015,'#ecffff');arc(.969,3.68,4.87,.028,'#c1dfff');
  arc(.943,3.8,4.49,.044,'#d4faff');arc(.965,4.9,6.21,.013,'#fff6fb');
  arc(.982,.27,2.49,.014,'#ffebfe');arc(.93,.61,1.84,.033,'#e7caed');arc(.939,2.03,3.53,.02,'#95ffff');
  arc(.90,4.4,5.97,.009,'#cdbedc');arc(.8,.79,2.34,.011,'#e2c0fa',.03,.067);
  arc(.83,2.8,4.03,.012,'#88dbff',0,-.05);arc(.746,3.8,5.28,.008,'#a9caff',-.08,-.14);
  glow(o,-.54,-.77,.215,.025,-.61,'255,255,255',.98);
  glow(o,-.56,-.78,.54,.092,-.56,'200,237,255',.72);
  glow(o,.41,.845,.195,.027,-.41,'255,243,255',.8);
  o.restore();
 }
 function draw(mx,my){
  if(!W||!H||!base)return;
  const cx=Math.round(W*(.5+.105*mx)),cy=Math.round(H*(.495+.094*my));
  ctx.drawImage(base,0,0);
  const pix=buf.data;
  for(let i=0;i<mapped.length;i++){
   if(!mapped[i])continue;
   let a=4*((cy+yMap[i])*W+cx+xMap[i]),b=i*4,t=4*(deltaY[i]*W+deltaX[i]);
   pix[b]=pixels[a-t]*1.12+4;pix[b+1]=pixels[a+1]*1.07+4;pix[b+2]=pixels[a+t+2]*1.17+6;pix[b+3]=mapped[i];
  }
  glass.getContext('2d').putImageData(buf,0,0);
  ctx.save();ctx.shadowBlur=R*.24;ctx.shadowOffsetY=R*.12;ctx.shadowColor='#01042375';
  ctx.drawImage(glass,cx-R-1,cy-R-1);ctx.restore();ctx.drawImage(shine,cx-R-1,cy-R-1);
 }
 function size(){
   if(!gate.clientWidth||!gate.clientHeight)return;
   const ratio=Math.min(2.2,Math.max(1.4,devicePixelRatio),1620/gate.clientWidth);
   const w=Math.round(gate.clientWidth*ratio),h=Math.round(gate.clientHeight*ratio);
   if(w===W&&h===H)return;
   W=canvas.width=w;H=canvas.height=h;R=Math.max(12,Math.round(Math.min(W*.256,H*.32)));
   waves();mapGlass();draw(0,0);
 }
 function animate(target,paint){
  let x=0,y=0,a=0,b=0,frame=0;
  const update=()=>{frame=0;x+=(a-x)*.17;y+=(b-y)*.17;
    const near=Math.abs(a-x)+Math.abs(b-y)<.002;
    if(near){x=a;y=b}
    paint(x,y);
    if(!near&&target.clientWidth)frame=requestAnimationFrame(update)
  };
  function move(ev){
   if(quiet.matches||ev.pointerType==='touch')return;
   const r=target.getBoundingClientRect(),off=ev.type!=='pointermove';
   a=off?0:clamp(-1,(ev.clientX-r.left)*2/r.width-1,1);
   b=off?0:clamp(-1,(ev.clientY-r.top)*2/r.height-1,1);
   if(!frame)frame=requestAnimationFrame(update)
  }
  target.addEventListener('pointermove',move);target.addEventListener('pointerleave',move);
  target.addEventListener('pointercancel',move);
 }
 animate(gate,draw);
 animate(stage,(x,y)=>{stage.style.setProperty('--tx',x);stage.style.setProperty('--ty',y)});
 new ResizeObserver(size).observe(gate);
 document.addEventListener('maxr:view',()=>{if(!gate.clientWidth)return;size();draw(0,0);stage.style.setProperty('--tx',0);stage.style.setProperty('--ty',0)});
 size();
})();
