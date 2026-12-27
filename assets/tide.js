/* An interactive study. All drawing stops offscreen or while a modal is open. */
(() => {
  'use strict';
  const {$,$$,pick,quiet,icon,setLabel}=Maxr;
  const lab=$('.tide'),canvas=$('#wave'),ctx=canvas.getContext('2d'),range=$('#power'),rail=$('.tide-rail');
  const auto=$('#play'),fast=$('#fast'),forever=$('#persistent'),theme=$('#wave-theme');
  const levels=['Light','Medium','High','Extra High','Max','Ultra','Persistent'];
  const keys=['Light','Medium','High','Extra High','Max','Ultra','∞'];
  const demo=[1,2,3,4,5,6,5,3,0,2];
  let level=3,last=3,playing=false,quick=false,light=false,inside=false,step=0;
  let phase=0,lastTime=0,impulse=0,frame=0,timer=0;
  let position=.5,velocity=0,target=.5,dragging=false,activeId=null,hold=0,ready=false;
  let w=0,h=0;
  function resize(){
    const d=Math.min(devicePixelRatio,2),r=canvas.getBoundingClientRect();
    w=r.width;h=r.height;
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);draw(0);
  }
  function draw(dt){
    if(!w||!h)return;
    phase+=dt*(quick?4.5:1)*(.7+position*1.05);
    const grad=ctx.createLinearGradient(0,0,w,0);
    const stops=quick?(light?['#8e3f00','#ef5800','#ce244b','#92308e']:['#ffd978','#ff9b42','#ff5370','#e57ef1']):(light?['#007e89','#116fd3','#4651d8','#a640ba']:['#69eed4','#60ccff','#9994ff','#ee9cfe']);
    stops.forEach((color,i)=>grad.addColorStop(i/3,color));
    ctx.clearRect(0,0,w,h);ctx.strokeStyle=grad;
    const middle=h*.5,amplitude=h*(.13+.24*position+impulse*.07);
    const count=w<450?30:43;
    for(let j=0;j<count;j++){
      const t=j/(count-1);
      ctx.beginPath();
      ctx.globalAlpha=.12+.47*Math.pow(t,3);
      ctx.lineWidth=j===count-1?1.38:.84;
      const steps=Math.ceil(w/2.4);
        for(let i=0;i<=steps;i++){
          const r=i/steps,x=w*r;
        const envelope=Math.max(0,Math.sin(Math.PI*r))**.75;
        const crest=Math.sin(r*(8.8+4*position)-phase*1.5+t*3.2)*.8;
        const swell=Math.sin(7.1*r+phase*1.2-t*2.5)*.33;
        const detail=Math.cos(r*19-phase*.9+t*3)*.19;
        const y=middle+envelope*amplitude*(crest+swell+detail);
        if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }


  function move(now){
    frame=0;
    const dt=Math.min(.04,(now-lastTime)/1000||.016);lastTime=now;
    if(!dragging){
      velocity+=(target-position)*dt*215;
      velocity*=Math.exp(-dt*17);
      position+=velocity*dt;
      if(Math.abs(position-target)<.0003&&Math.abs(velocity)<.003){position=target;velocity=0}
    }
    impulse*=Math.exp(-dt*5);
    thumb();draw(dt);
    if(inside&&!document.hidden&&!$('dialog[open]')&&(!quiet.matches||playing))frame=requestAnimationFrame(move);
  }
  function animate(){
    if(frame)cancelAnimationFrame(frame);frame=0;
    clearInterval(timer);
    if(!inside||document.hidden||$('dialog[open]'))return;
    if(playing)timer=setInterval(()=>{select(demo[step++%demo.length])},2350);
    if(!quiet.matches||playing){lastTime=performance.now();frame=requestAnimationFrame(move)}
    else{position=target;velocity=0;thumb();draw(0)}
  }
  function thumb(){rail.style.setProperty('--pct',Math.max(0,Math.min(1,position))*100+'%')}
  function update(){
    $('#level-name').textContent=levels[level];
    $('#wave-state').textContent=playing?pick('自动演示','Auto demo'):hold?pick('按住一秒','Hold for one second'):ready?pick('松手进入持续模式','Release to enter Persistent'):pick('第 '+(level+1)+' 档，共 7 档','Level '+(level+1)+' of 7');
    range.value=level;range.setAttribute('aria-valuetext',levels[level]);
    $$('.level-keys button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===level)));
    forever.setAttribute('aria-pressed',String(level===6));fast.setAttribute('aria-pressed',String(quick));
    theme.setAttribute('aria-pressed',String(light));
    lab.dataset.fast=String(quick);lab.dataset.light=String(light);
    auto.setAttribute('aria-pressed',String(playing));
    auto.innerHTML=icon(playing?'pause':'play');setLabel(auto,playing?pick('暂停演示','Pause demo'):pick('自动演示','Play demo'));
    if(quiet.matches&&!playing){position=target;thumb();draw(0)}
  }
  function select(n){
    if(n<6)last=n;
    if(level!==n)impulse=1;
    level=n;target=level/6;update();
  }
  function stop(){if(playing){playing=false;animate();update()}}
  function uncharge(){clearTimeout(hold);hold=0;ready=false;rail.classList.remove('charging')}
  for(const [i,key] of keys.entries()){
    const dot=document.createElement('span');$('.detents').append(dot);
    const b=document.createElement('button');b.textContent=key;b.setAttribute('aria-label',levels[i]);
    b.onclick=()=>{stop();select(i)};$('.level-keys').append(b);
  }
  function atPointer(e){
    const box=$('.track').getBoundingClientRect(),pos=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width));
    position=pos;thumb();
    if(pos>.935&&level!==6){
      if(!hold&&!ready){
        rail.classList.add('charging');
        hold=setTimeout(()=>{ready=true;hold=0;rail.classList.remove('charging');update()},1000);update();
      }
    }else{
      uncharge();const val=pos>.935&&level===6?6:Math.min(Math.round(pos*6),5);
      if(level!==val)select(val);else update();
    }
    if(quiet.matches&&!playing)draw(0);
  }
  range.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();range.focus({preventScroll:true});stop();
    activeId=e.pointerId;range.setPointerCapture(activeId);dragging=true;velocity=0;
    atPointer(e);
  });
  range.addEventListener('pointermove',e=>{if(e.pointerId===activeId)atPointer(e)});
  function finish(e){
    if(e.pointerId!==activeId)return;
    activeId=null;dragging=false;
    const commit=ready&&e.type==='pointerup';uncharge();select(commit?6:level);
  }
  range.addEventListener('pointerup',finish);
  range.addEventListener('pointercancel',finish);range.addEventListener('lostpointercapture',finish);
  range.addEventListener('input',()=>{if(!dragging){const n=+range.value;stop();select(n)}});
  fast.onclick=()=>{quick=!quick;impulse=1;update()};
  theme.onclick=()=>{light=!light;update()};
  auto.onclick=()=>{playing=!playing;update();animate()};
  forever.onclick=()=>{stop();select(level===6?last:6)};
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;animate()}).observe(lab);
  const modals=new MutationObserver(animate);
  $$('dialog').forEach(d=>modals.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',animate);
  quiet.addEventListener('change',()=>{if(quiet.matches)playing=false;update();animate()});
  document.addEventListener('maxr:language',update);
  update();resize();
})();
