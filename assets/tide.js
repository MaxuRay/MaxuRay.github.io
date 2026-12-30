
/* Tide. Logical coordinates and palettes from SkinPreview, Snapshot and TidePalette.
   All actions below are confined to this page. */
(()=>{
 'use strict';
 const {$,$$,quiet,pick,icon,setLabel,htmlEsc}=Maxr;
 const stage=$('.tide-stage'),panel=$('#instrument'),canvas=$('#wave'),ctx=canvas.getContext('2d'),
   track=$('.water-panel'),knob=$('.disc'),range=$('#power'),fastButton=$('#fast'),team=$('#team-control'),modelButton=$('#model-choice'),
   pop=$('#instrument-pop'),infinity=$('#persistent'),play=$('#play'),theme=$('#wave-theme'),caption=$('#wave-state'),title=$('#level-name');
 const full=['Light','Medium','High','Extra High','Max','Ultra','Persistent'],small=['Light','High','Max','Persistent'],TAU=Math.PI*2;
 const labels=['GPT-6.3 Astra','DeepSeek 1214'];
 const colors=[
   ['20AF9B 2A9FC7 4488DD 6373DB 815FD7 A263CF AD82E8','F2B14C F18A51 EA705E DE5C73 CD508A BA4D9F D271AD',
   '75DBBC 65CBE2 7AB4FE 99A9FF AE9CFE CEA3F8 DDBFFF','FFCF80 FFAF78 FF987F FF8E96 FE8AB5 F191D3 FFABCC',
   '007463 036C89 2360A8 4D52B7 6146B9 803CA9 7951B8','99570F AE4916 B03F32 AD324F A53161 943077 871C77'],
   ['496BC6 6A7DE3 8378DF A173D8 BC75C6 DF8CAF FFB699','BD566D D75A70 EA746A ED8965 F89D63 FFBD6F FFE2AB',
   '86BFFE 9FAFFF B8A4FF D59FF1 EDA4D8 FFB2BF FFD0A6','FF92C7 FF91A3 FFA48E FFB27B FFCB86 FFDE90 FFF0BD',
   '245EA2 4154A5 5E49AA 7D42A5 953784 A13D5C A24231','A33268 AA334B A83E30 A64A1B 97590E 845F0E 77630D']
 ].map(s=>s.map(c=>c.split(' ').map(k=>'#'+k)));
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>x*x*(3-2*x);
 const W=382,H=149,L=37.44,E=290.56,R=343,Y=113;
 let scale=0,skin=1,fast=false,light=false,teams=0,model=0,menu='',names=full;
 let value=3,last=3,drag=null,x=L+(E-L)*.6,target=x,v=0,velocity=0,pulse=0;
 let t=2.28,visible=false,prior=0,raf=0,playing=!quiet.matches,charge=0,flow=0,heat=0,flare=0;
 const press=(node,on)=>node.setAttribute('aria-pressed',String(on));
 const max=()=>names.length-1, at=k=>k===max()?R:L+(E-L)*k/(max()-1);
 const pos=z=>z>E+25?max():Math.round(clamp((z-L)/(E-L))*(max()-1));
 const ink=()=>colors[+(skin===1)];
 const mixStops=(cold,hot,n)=>n===0?cold:n===1?hot:cold.map((x,i)=>'#'+[1,3,5].map(k=>{
    const base=parseInt(x.slice(k,k+2),16);
    return Math.round(base+(parseInt(hot[i].slice(k,k+2),16)-base)*n).toString(16).padStart(2,'0')
 }).join(''));
 const sky=()=>mixStops(ink()[0],ink()[1],heat),type=()=>ink()[(light?4:2)+(+fast)];
 const make=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c};
 const lens=make(164,120),lc=lens.getContext('2d');
 function resize(){
   if(!panel.clientWidth)return;
   const s=Math.min(3.5,Math.max(1.5,(devicePixelRatio||1)*panel.clientWidth/W*1.4));
   canvas.width=Math.round(W*s);scale=canvas.width/W;
   canvas.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0);render();schedule()
 }
 function line(x0,y0,x1,y1,stops){
    const g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g
 }
 function ellipse(a,b,r,fill){
    ctx.beginPath();ctx.arc(a,b,r,0,TAU);ctx.fillStyle=fill;ctx.fill()
 }
 function glow(cx,cy,rx,ry,c){
    ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,.02,0,0,1);
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');ctx.fillStyle=g;
    ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function trace(fn,paint,thick,area=false,a=-2,b=W+2){
   ctx.beginPath();for(let u=a;u<=b;u+=2){const y=fn(u);u===a?ctx.moveTo(u,y):ctx.lineTo(u,y)}
   if(area){ctx.lineTo(b,H);ctx.lineTo(a,H);ctx.closePath();ctx.fillStyle=paint;ctx.fill()}
   else{ctx.strokeStyle=paint;ctx.lineWidth=thick;ctx.stroke()}
 }
 function sunset(k){
   const warm=fast,base=sky();
   const sunX=x+(191-x)*k, sunY=Y-3.75-7.6*k-1.05*Math.cos(t*.8);
   const gradient=line(0,0,W,0,base);
   glow(74,115,179,66,base[1]+(light?'51':'65'));
   glow(282,119,237,86,base[4]+(light?'4c':'50'));
   glow(369,114,95,70,base[6]+'35');
   if(heat){
      ctx.save();ctx.globalAlpha=heat;ctx.globalCompositeOperation=light?'source-over':'screen';
      for(let j=0;j<8;j++){
        const a=26,b=31,dx=34+j*53+8*Math.sin(t*.63+j),dy=144-j*5;
        const theta=Math.atan2(dy-b,dx-a),len=Math.hypot(dy-b,dx-a);
        ctx.save();ctx.translate(a,b);ctx.rotate(theta);
        glow(len*.63,0,len*.68,5+j*.93,'#ffc6732e');ctx.restore()
      }
      glow(204,98,189,52,'#ffc37033');ctx.restore()
   }
   const suns=mixStops(['#ffe4a3','#ffb05d','#ff6c6c'],['#fff6cc','#ffbc4e','#fc8269'],heat);
   glow(sunX,sunY,27+k*21,26,'#ffc27861');glow(sunX,sunY,15,15,'#ffd58177');
   ellipse(sunX,sunY,6.45+1.5*k,line(0,sunY-8,0,sunY+7,k>.75?['#fffde5','#ffedbd','#ffb16e']:suns));
   for(let n=0;n<3;n++){
      const a=n*1.95+t*(.34+.125*n)*(n===1?-1:1);
      const phase=t*.72;
      const f=q=>{
        const u=q/W,drift=.038*Math.sin(2.3*phase)+velocity*.12;
        const y=n===0?.39-.121*Math.sin(7.3*u+1.65-phase*.82)+.041*Math.sin(12.8*u+.4+phase*.56)+drift*.56:
          n===1?.558+.148*Math.sin(6.95*u-.36-phase*.93)+.047*Math.sin(13.4*u+.63-phase*.44)+drift*.94:
          .741+.121*Math.sin(8.7*u+1.43+phase*.67)+.044*Math.sin(11.7*u+.83-phase*1.25)+drift*.76;
        return 95+y*36
      };
      ctx.save();ctx.globalAlpha=.22+n*.037;trace(f,gradient,1,true);ctx.restore();
      ctx.save();ctx.shadowColor=warm?'#ffdf9b':'#efc6f1';ctx.shadowBlur=scale*2.4;
      trace(f,line(0,0,W,0,warm?['#ffe09934','#fff5bfa8','#fff6cd99']:['#88cbff21','#ffc9f043','#ffe6f147']),1.05);
      if(warm){
        for(let i=0;i<3;i++){const q=clamp((Math.PI*1.5-a+i*TAU)/.0152,2,380);glow(q,f(q),18,2.25,'#ffedacb9')}
      }
      ctx.restore()
   }
   const f=q=>Y-.45+1.09*Math.sin(q/50+t*.3);
   ctx.save();ctx.shadowBlur=scale*3;ctx.shadowColor=warm?'#ffb757':'#c1a5ff';
   trace(f,line(26,0,320,0,['#ffffff00','#ffffff9b','#fff8f1ea','#fff2ff86','#f7bbfa00']),1.35);
   ctx.restore();
   glow(sunX,Y+4,51,9,'#ffe09934');
   for(let n=0;n<7;n++){
     const dx=sunX+Math.sin(n*9+t)*4,h=17+10*Math.cos(t+n*3);
     ctx.fillStyle=line(dx-h,0,dx+h,0,['#ffde8400','#ffebb036','#ffdbaf00']);
     ctx.fillRect(dx-h,Y+2+n*2.6,2*h,.84)
   }
   if(k>0){
     ctx.save();ctx.globalAlpha=k;ctx.shadowColor='#ffdf90';ctx.shadowBlur=3.2*scale;
     for(let n=0;n<2;n++)trace(q=>Y+Math.sin(q*.016+t*.47+n*2.86)*(9+n*2.7)+n*4,
       line(0,0,W,0,['#ffda9045','#fff3c8ef','#ffdd907d']),1.6);ctx.restore()
   }
   const low=light?'#fafafc':'#2d2c2f';
   ctx.fillStyle=line(0,130,0,H,[low+'00',low+'27',low+'bd']);ctx.fillRect(0,130,W,19)
 }
 function original(k){
   const shades=sky(),grad=line(18,0,366,0,shades);
   const width=292+k*54;
   ctx.save();ctx.beginPath();ctx.roundRect(18,95,width,36,18);ctx.clip();
   ctx.fillStyle=light?'#cfcdd6':'#49474e';ctx.fillRect(18,95,width,36);
   ctx.save();ctx.beginPath();ctx.rect(18,94,width,38);ctx.clip();
   ctx.fillStyle=grad;ctx.fillRect(17,94,width+3,38);
   for(let n=0;n<3;n++){
     const fn=q=>Y+Math.sin(q*.0316+t*(.82+.1*n)+n*1.31)*(8+n);
     trace(fn,n===0?'#07204e1a':'#ffffff1a',0,true)
   }
   ctx.fillStyle=line(0,95,0,131,['#14225614','#ffffff20','#06133717']);ctx.fillRect(18,95,width,36);
   const rest=light?'#cfcdd6':'#49474e';
   ctx.fillStyle=line(x-19,0,x+28,0,[rest+'00',rest+'37',rest+'d2',rest+'ff']);
   ctx.globalAlpha=1-k;ctx.fillRect(x-19,94,390-x+19,39);ctx.globalAlpha=1;
   if(k>.005){
     ctx.globalAlpha=k;ctx.shadowColor='#fff';ctx.shadowBlur=scale*4.3;
     for(let n=0;n<2;n++)trace(q=>Y+Math.sin(q*.042+t*1.18+n*Math.PI)*9,line(18,0,355,0,['#d6ffffcd','#fff9','#f6d9ffad']),2.2)
   }
   ctx.restore();
   glow(x,Y,58,24,(fast?'#ff9d76':'#b7aeff')+'4f');
   ctx.restore();
   for(let n=0;n<max();n++)if(at(n)>x+12)ellipse(at(n),Y,3,light?'#74738173':'#ffffff40')
 }

 function threads(k){
   const inks=mixStops(light?['#168776','#137dba','#6c55c7','#af56a5']:['#53efd5','#66baff','#ab91fd','#dba0fc'],['#ffbd6b','#ff967b','#ff81af','#e873e9'],heat);
   const paint=line(13,0,365,0,inks),len=350,n=30;
   glow(107,Y,146,43,inks[0]+'17');glow(278,Y,138,46,inks[3]+'1d');
   // Filament.Strand and Column share three frequencies. In persistent mode
   // two currents traverse the canvas in opposing directions.
   const level=clamp((x-L)/(R-L));
   const amp=15+level*13+Math.abs(velocity)*7;
   const sin=Math.sin,cos=Math.cos;
   const wavelet=(a,b,c,z)=>.8*sin(a+3.2*z)+.33*sin(b-2.5*z)+.19*cos(c+3*z);
   const phase=t*.66;
   for(let i=0;i<n;i++){
     const z=i/(n-1),east=i<n*.5,local=i%(n*.5)/(n*.5-1),u=local*.76+(east?0:.24);
     ctx.globalAlpha=.19+.49*z**3;
     ctx.beginPath();
     for(let j=0;j<=171;j++){
       const q=j/171,fx=13+len*q;
       const drift=q+(east?-.112:.098)*t;
       const ordinary=wavelet((8.8+4*level)*q-1.5*phase,7.1*q+1.2*phase,19*q-.9*phase,z);
       const current=k>0?(east?wavelet(11.65*drift,7.1*drift+.8,18.7*drift-.2,u):wavelet(13.1*drift+1.2,7.7*drift-1.2,19.5*drift+1.8,u)):0;
       const depth=amp*Math.pow(Math.max(0,sin(q*Math.PI)),.75)*(1-.51*ease(clamp(1-Math.abs(fx-x)/61)));
       const travel=depth*(ordinary+k*(.81*current-.90*ordinary));
       const fy=Y+travel/(1+.001*Math.pow(Math.max(0,Math.abs(travel)-18),2));
       if(j)ctx.lineTo(fx,fy);else ctx.moveTo(fx,fy)
     }
     ctx.strokeStyle=paint;ctx.lineWidth=i===0||i===n-1?.86:.51;ctx.stroke()
   }
   ctx.globalAlpha=1;
   if(k>.2)for(let i=0;i<4;i++)glow(39+(66*i+(t*12)%51),Y+3*sin(i+t),18,4,'#bbfaff54')
 }
 function energy(){
   if(!flare||quiet.matches)return;
   // Launch, contact and return timings follow the desktop Bolt gesture.
   const age=flare,down=fast,s=down?clamp((age-.06)/.062):1-ease(clamp((age-.413)/.152));
   const dx=26+(x-26)*s,dy=31+(Y-31)*s-16*Math.sin(Math.PI*s);
   if(down&&age<.145||!down&&age>.407&&age<.564){
      ctx.save();ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(down?26:x,down?31:Y);
      ctx.quadraticCurveTo(26+(x-26)*(.5*s+(down?0:.5)),dy*.5+(down?31:Y)*.5-9,dx,dy);
      ctx.strokeStyle=line(down?26:x,down?31:Y,dx,dy,['#ffc55500','#ffcc8273','#ffdc98fc']);
      ctx.stroke();glow(dx,dy,14,13,'#ffe4a6dd');ellipse(dx,dy,2.1,'#ffedbb');ctx.restore()
   }
   const power=down?ease(clamp((age-.118)/.05))*(1-ease(clamp((age-.21)/.54))):Math.max(0,1-age/.405);
   if(power){
     ctx.save();ctx.globalAlpha=power;
     glow(x,Y,22+power*38,29,'#ffdea7a0');
     for(let d of [-1,1]){
       const u=x+d*(down?Math.max(0,age-.12)*500:(.41-age)*421);
       glow(u,Y,42,8,'#fff4c366')
     }
     ctx.restore()
   }
 }
 function render(){
   if(!scale)return;
   ctx.clearRect(0,0,W,H);
   const k=ease(clamp(flow));
   if(skin===1)sunset(k);else if(skin===0)original(k);else threads(k);
   energy();
   const stretch=quiet.matches?0:Math.min(.45,Math.abs(velocity)*.72)+pulse;
   const a=20.55*(1+stretch),b=20.55*(1-.34*stretch);
   const cx=x-(quiet.matches?0:velocity*3.4);
   // Sample the live water through a circular lens. The optical displacement tapers at the rim.
   lc.clearRect(0,0,lens.width,lens.height);
   lc.drawImage(canvas,(cx-a)*scale,(Y-b)*scale,2*a*scale,2*b*scale,0,0,164,120);
   ctx.save();ctx.beginPath();ctx.ellipse(cx,Y,Math.max(5,a-.6),b-.25,0,0,TAU);ctx.clip();
   for(let j=0;j<16;j++){
     const sl=j/16,g=1-.18*Math.sin(sl*Math.PI);
     lc.imageSmoothingEnabled=true;
     ctx.drawImage(lens,82+(sl-.5)*164*g,60*(1-g),10.6*g,120*g,cx-a+sl*2*a,Y-b,2*a/16+.34,2*b)
   }
   if(skin===1&&k>.1){
     ctx.globalAlpha=k;glow(cx,Y-13,6.4,2.7,'#ffc35aef');
     ctx.fillStyle='#ffad45';ctx.beginPath();ctx.ellipse(cx,Y-12.8,4.3,1.8,0,0,TAU);ctx.fill()
   }
   ctx.restore();
   if(drag?.from===max()&&drag.proposed<max()&&!drag.ready){
     ellipse(drag.pos,Y,9.3,'#f6edbd38');ctx.strokeStyle='#ffe393';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(drag.pos,Y,9,-Math.PI*.5,TAU*charge-Math.PI*.5);ctx.stroke()
   }
   track.style.setProperty('--pos',100*(cx-L)/(R-L)+'%');
   knob.style.transform='scale('+(a/20.55)+','+(b/20.55)+') skewX('+(-velocity*6)+'deg)';
   panel.dataset.over=String(x>R-16)
 }

 const paintButton=$('#paint'),selectors={skins:paintButton,groups:team,models:modelButton};
 const tag=()=>[pick('团队','Team'),pick('混合','Mix'),'GPT','DS'][teams];
 function speedIcon(){
   const bolt='<defs><linearGradient id="bolt" x2=".45" y2="1"><stop stop-color="#fff99a"/><stop offset="1" stop-color="#ffad1c"/></linearGradient></defs><path fill="url(#bolt)" d="M18.3 5.7Q20 5 19.7 7.5L18 13h4.7q2 .2 1 2.1L14 25.6q-2 .7-1.7-1.8l1.6-5.5h-5q-2-.2-.6-2.2Z"/>';
   const horizon='<defs><linearGradient id="dawn" x2=".36" y2="1"><stop stop-color="#ffd085"/><stop offset="1" stop-color="#f991a1"/></linearGradient></defs><circle cx="16" cy="16" r="11" fill="#ffab7470" opacity=".3"/><path fill="url(#dawn)" d="M8.4 17.8a7.6 7.6 0 0 1 15.2 0z"/><g fill="none" stroke="#ffbf8e" stroke-linecap="round"><path stroke-width="1.6" d="M5.2 18H27m-18 3h14m-10 2.7h6"/><path d="M16 6v1m-7 1 1 1m12 0 1-1"/></g>';
   const lines=[10,13,16,19].map((y,i)=>`<path stroke="${['#71e1c9','#8fddff','#a8c4fe','#c0b8ff'][i]}" d="M6 ${y+3}q5 -9 10 -1t10 -1" stroke-width="1.82" stroke-linecap="round" fill="none"/>`).join('');
   const noon='<g stroke="#55203e" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M6 18q4-2 10 0t10 0M9 21q3-1 7 0t7 0m-10 3h6M16 3v2m-7 1 1 1m12 0 1-1M6 13l2-.3m16 0 2 .3"/></g><circle cx="16" cy="12" r="4.9" fill="#481b3d"/>';
   const disc=fast?[bolt.replace('#fff99a','#3a163b').replace('#ffad1c','#96394a'),noon,lines.replace(/stroke="#\w{6}"/g,'stroke="#551837"')][skin]:[bolt,horizon,lines][skin];
   $('#fast svg').innerHTML=disc
 }
 function refresh(){
   stage.dataset.skin=String(skin);stage.dataset.fast=String(fast);stage.dataset.light=String(light);
   press(infinity,value===max());press(fastButton,fast);press(theme,light);
   $$('.skin-picker button').forEach(b=>press(b,+b.dataset.skin===skin));
   play.innerHTML=icon(playing?'pause':'play')+'<span>'+ (playing?pick('暂停波纹','Pause waves'):pick('播放波纹','Play waves'))+'</span>';
   stage.dataset.playing=String(playing);
   setLabel(play,playing?pick('暂停波纹','Pause waves'):pick('播放波纹','Play waves'));
   setLabel(theme,light?pick('切换为深色面板','Use dark panel'):pick('切换为浅色面板','Use light panel'));
   speedIcon();team.textContent=tag();team.dataset.on=String(!!teams);$('#model-choice span').textContent=labels[model];
   range.max=max();readout();render();schedule()
 }
 function readout(){
   const entering=drag&&drag.from!==max(), waiting=drag?.threshold&&!drag.ready;
   const active=drag?(waiting?(entering?max()-1:max()):drag.proposed):value;
   const name=names[active];
   title.textContent=name;range.value=active;
   range.setAttribute('aria-valuetext',name);
   const shades=type(),c=shades[model?[0,2,4,6][active]:active];
   stage.style.setProperty('--label',c);
   stage.style.setProperty('--title-wash','linear-gradient(90deg,'+(active===max()?shades.join(','):c+','+c)+')');
   stage.style.setProperty('--infinity',skin===1?(fast?'#803432':'#85386f'):(skin===0?'#533bb8':'#1961c4'));
   let hint=pick('拖到 ∞ 停留 1 秒，或直接点按 ∞。','Hold at ∞ for 1 second or tap ∞.');
   if(value===max())hint=pick('向左拉住 0.6 秒后松手，拖回 ∞ 可取消。','Hold left for 0.6 seconds. Return to ∞ to cancel.');
   if(drag){
     if(drag.threshold)hint=drag.ready?(entering?pick('松手进入持续模式','Release for Persistent'):pick('松手切换至 ','Release for ')+name):
      (entering?pick('停留 1 秒，等圆环合上。','Hold for a second to fill the ring.'):pick('向左拉住 0.6 秒，拖回 ∞ 可取消。','Hold for 0.6 seconds or drag back to cancel.'));
     else if(!entering)hint=pick('松手保持持续模式。','Release to stay in Persistent.');
     else hint=pick('松手切换至 ','Release for ')+name;
   }
   if(caption.textContent!==hint)caption.textContent=hint;
 }
 function schedule(){
   if(!raf&&visible&&!document.hidden&&scale)raf=requestAnimationFrame(frame)
 }
 function frame(now){
   raf=0;
   if(!visible||document.hidden)return;
   const steady=value===max()?1:0;
   const moving=flare||drag||Math.abs(target-x)>.015||Math.abs(v)>.01||pulse>.001||Math.abs(velocity)>.001||Math.abs(flow-steady)>.001;
   if(!moving&&playing&&now-prior<30){schedule();return}
   const dt=prior?clamp((now-prior)/1000,.003,.05):.016;
   prior=now;
   if(playing)t+=dt*(.95+1.27*heat);
   if(flare){
     flare+=dt;
     heat=fast?ease(clamp((flare-.09)/.32)):1-ease(clamp(flare/.57));
     if(flare>(fast?.81:.76)||quiet.matches){flare=0;heat=+fast}
   }
   if(drag?.threshold){
      charge=clamp((now-drag.start)/drag.threshold);
      track.style.setProperty('--hold',100*charge+'%');track.classList.toggle('charging',charge>0);
      if(charge>=1&&!drag.ready){drag.ready=true;if(drag.from===max())target=drag.pos;readout()}
   }
   if(quiet.matches){x=target;v=0;velocity=0;pulse=0;flow=steady}
   else{
     if(drag){x=target;v=0}
     else{
       for(let n=0;n<4;n++){
         const s=dt/4;v+=((target-x)*490-v*29)*s;
         x=clamp(x+v*s,L-6,R+6)
       }
       if(Math.abs(target-x)<.015&&Math.abs(v)<.01){x=target;v=0}
     }
     flow+=(steady-flow)*(1-Math.exp(-dt*5.6));
     if(Math.abs(flow-steady)<.001)flow=steady;
     velocity*=Math.exp(-dt*11);pulse*=Math.exp(-dt*14);
   }
   render();if(playing||moving)schedule()
 }
 function choose(k){
   value=clamp(Math.round(k),0,max());if(value<max())last=value;
   target=at(value);charge=0;track.style.setProperty('--hold','0%');track.classList.remove('charging');
   pulse=.09;if(quiet.matches){x=target;flow=+(value===max())}refresh()
 }
 function updateDrag(e){
   if(!drag||drag.id!==e.pointerId)return;
   const b=track.getBoundingClientRect(),now=performance.now();
   const next=L+clamp((e.clientX-b.left)/b.width)*(R-L);
   const proposed=pos(next),was=drag.from===max();
   if(Math.abs(e.clientX-drag.left)>5||Math.abs(e.clientY-drag.top)>6)drag.moved=true;
   velocity=clamp((next-drag.pos)/Math.max(12,now-drag.time)*.48,-.61,.61);
   drag.time=now;drag.pos=next;drag.proposed=proposed;
   const need=was?(proposed<max()?600:0):proposed===max()?1000:0;
   if(drag.threshold!==need){
      drag.threshold=need;drag.start=now;drag.ready=false;
      charge=0;track.style.setProperty('--hold','0%');track.classList.remove('charging');
   }
   target=x=was&&(!need||!drag.ready)?R:next;
   readout();render();schedule()
 }
 function end(cancel,e){
   if(!drag||e&&e.pointerId!==drag.id)return;
   if(!cancel&&e)updateDrag(e);
   const d=drag;drag=null;
   if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
   if(cancel)choose(d.from);
   else if(d.el===infinity&&!d.moved)choose(d.from===max()?last:max());
   else if(d.threshold&&performance.now()-d.start<d.threshold)choose(d.from);
   else choose(d.proposed)
 }
 for(const el of [range,infinity]){
   el.addEventListener('pointerdown',e=>{
     if(e.button!==0||drag||!e.isPrimary)return;
     e.preventDefault();el.focus({preventScroll:true});
     drag={id:e.pointerId,el,from:value,pos:x,time:performance.now(),proposed:value,threshold:0,left:e.clientX,top:e.clientY};
     el.setPointerCapture(e.pointerId);updateDrag(e)
   });
   el.addEventListener('pointermove',updateDrag);
   el.addEventListener('pointerup',e=>end(false,e));
   for(const evt of ['pointercancel','lostpointercapture'])el.addEventListener(evt,e=>end(true,e))
 }
 range.oninput=()=>{if(!drag)choose(+range.value)};
 infinity.onclick=e=>{if(!e.detail&&!drag)choose(value===max()?last:max())};
 fastButton.onclick=()=>{
    fast=!fast;flare=quiet.matches?0:.001;
    if(!flare)heat=+fast;
    if(!quiet.matches)fastButton.animate([{scale:1},{scale:.87,offset:.22},{scale:1.06,offset:.63},{scale:1}],{duration:410,easing:'ease-out'});
    refresh()
 };
 play.onclick=()=>{playing=!playing;prior=0;refresh()};
 theme.onclick=()=>{light=!light;refresh()};
 $$('.skin-picker button').forEach(b=>b.onclick=()=>{skin=+b.dataset.skin;refresh()});

 function closeTray(focus=false){
   if(!menu)return;
   const btn=selectors[menu];menu='';pop.hidden=true;
   btn.setAttribute('aria-expanded','false');if(focus)btn.focus({preventScroll:true})
 }
 function showTray(which){
   if(which===menu){closeTray(true);return}
   closeTray();menu=which;
   const [name,items,index]={
     skins:[pick('潮汐皮肤','Skins'),$$('.skin-picker span').map(n=>n.textContent),skin],
     groups:[pick('团队模式','Team mode'),[pick('关闭','Off'),pick('混合','Mixed'),'GPT','DS 1214'],teams],
     models:[pick('选择模型','Select model'),labels,model]
   }[which];
   const btn=selectors[which];btn.setAttribute('aria-expanded','true');setLabel(pop,name);
   pop.innerHTML=`<div class="pop-top"><strong>${name}</strong><button type="button" aria-label="${pick('关闭','Close')}">×</button></div><div class="pop-list">${items.map((l,i)=>`<button type="button" class="pop-item" data-index="${i}" aria-pressed="${index===i}" ${which==='skins'?'data-skin="'+i+'"':''}>${which==='skins'?'<i></i>':''}${l}</button>`).join('')}</div>`;
   pop.hidden=false;
   if(!quiet.matches)pop.animate([{opacity:0,scale:'.94'},{opacity:1,scale:1}],{duration:195,easing:'cubic-bezier(.22,.85,.31,1.2)'});
   $('.pop-top button').onclick=()=>closeTray(true);
   $$('.pop-item').forEach(b=>b.onclick=()=>{
     const i=+b.dataset.index;
     closeTray(true);
     if(which==='models'){
       const ongoing=value===max(),prev=names[last];
       model=i;names=i?small:full;
       last=names.includes(prev)?names.indexOf(prev):(prev==='Ultra'?2:1);
       choose(ongoing?max():last)
     }else{
       if(which==='groups')teams=i;else skin=i;
       refresh()
     }
   });
   $('.pop-item[aria-pressed=true]').focus({preventScroll:true})
 }
 for(const [kind,button] of Object.entries(selectors))button.onclick=()=>showTray(kind);
 function outside(e){if(menu&&!pop.contains(e.target)&&!e.target.closest('.mini-pop'))closeTray()}
 document.addEventListener('pointerdown',outside);
 document.addEventListener('focusin',outside);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
     if(menu){e.preventDefault();closeTray(true)}
     if(drag){e.preventDefault();end(true)}
   }
   if(menu&&e.target.closest('.pop-item')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
     e.preventDefault();
     const items=$$('.pop-item'),i=items.indexOf(e.target);
     const delta=e.key==='ArrowLeft'?-1:1;
     items[e.key==='Home'?0:e.key==='End'?items.length-1:(i+delta+items.length)%items.length].focus({preventScroll:true})
   }
 });
 $('#restore-tide').onclick=()=>{
   end(true);closeTray();teams=model=0;names=full;skin=1;fast=light=false;heat=flare=0;
   playing=!quiet.matches;prior=0;choose(3)
 };
 new ResizeObserver(resize).observe(panel);
 new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;prior=0;
    if(visible)resize();else{end(true);closeTray()}
 }).observe(panel);
 quiet.addEventListener('change',()=>{playing=!quiet.matches;refresh()});
 window.addEventListener('blur',()=>end(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end(true);else{prior=0;schedule()}});
 document.addEventListener('maxr:language',()=>{closeTray();refresh()});
 refresh();
 /* Typing sample. No focus interception or device calls. */
 const box=$('#type-output'),counter=$('#line-count'),meter=$('#type-meter'),key=$('#type-key'),reset=$('#type-reset'),state=$('#type-state');
 const source=['from math import log2','','def stops(a, b):','    ratio = b / a','    return 2 * log2(ratio)','','print(stops(2.0, 4.0))','# 2.0'].join('\n');
 const code=raw=>htmlEsc(raw).replace(/#[^\n]*|\b(from|import|def|return)\b|\b(stops|log2|print)\b|\d+(\.\d*)?/g,(w,k,n)=>
    '<span class="'+(k?'keyword':n?'name':w.startsWith('#')?'comment':'value')+'">'+w+'</span>');
 const codes=[...source],rates=[110,49,15];
 let rate=1,step=0,mode='ready',timer=0;
 const scrub=$('#type-scrub');
 scrub.max=String(codes.length);
 scrub.addEventListener('input',()=>{
    clearTimeout(timer);step=Number(scrub.value);
    mode=step===codes.length?'done':'paused';
    paint();
 });
 scrub.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.altKey||e.metaKey||e.ctrlKey)return;
    e.preventDefault();key.click()
 });
 function paint(){
    const initial=mode==='ready';
    const part=initial?source:codes.slice(0,step).join('');
    box.innerHTML=code(part);
    counter.textContent=part.split('\n').map((_,i)=>i+1).join('\n');
    meter.textContent=(initial?'0':Math.floor(100*step/codes.length))+'%';
    scrub.value=String(step);
    scrub.style.setProperty('--typed',meter.textContent);
    scrub.setAttribute('aria-valuetext',meter.textContent);
    scrub.title=pick('拖动进度，按回车键播放或暂停','Drag to seek. Enter to play or pause');
    box.closest('.editor').dataset.state=mode;
    key.textContent=({ready:pick('试打示例','Type sample'),typing:pick('暂停','Pause'),paused:pick('继续','Resume'),done:pick('再试一次','Replay')})[mode];
    const line=({ready:pick('示例预览','Sample preview'),typing:pick('输入中 · Esc 暂停','Typing · Esc to pause'),paused:pick('已暂停','Paused'),done:pick('输入完成','Complete')})[mode];
    if(state.textContent!==line)state.textContent=line
 }
 function tick(){
    clearTimeout(timer);
    if(mode!=='typing')return;
    if(++step>=codes.length)mode='done';
    paint();
    if(mode==='typing')timer=setTimeout(tick,rates[rate]*(codes[step-1]==='\n'?2.15:1))
 }
 function pause(){if(mode==='typing'){clearTimeout(timer);mode='paused';paint()}}
 key.onclick=()=>{
    if(mode==='typing')return pause();
    if(mode!=='paused')step=0;
    mode='typing';tick()
 };
 reset.onclick=()=>{clearTimeout(timer);step=0;mode='ready';paint()};
 $$('.speed-options button').forEach(b=>b.onclick=()=>{
    rate=+b.dataset.rate;$$('.speed-options button').forEach(k=>press(k,k===b))
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='typing'&&!$('dialog[open]'))pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.addEventListener('maxr:view',e=>{if(e.detail!=='lab'){pause();end(true)}});
 document.addEventListener('maxr:language',paint);paint()
})();
