(()=>{
'use strict';
const {$,$$,pick:t,english,quiet}=Maxr, doc=document.documentElement;
const btn=(el,yes)=>el.setAttribute('aria-pressed',String(yes));
const labels={
 rayorder:['找回原片','Relink photos','照片搬家了，原片呢？','Where did the originals go?'],
 raydisk:['查占用','Drive in use','硬盘弹不出来？','Can’t eject a drive?'],
 raycore:['看迭代','Version log','哪天改得最多？','Which day was busiest?'],
 rayguard:['理文件','Sort files','归档时，哪些会留下？','Which files stay put?'],
 rayport:['收侧栏','Side panel','侧栏挡住窗口了？','Is the sidebar in the way?'],
 tide:['拖动波纹','Move the wave'],pta:['试打代码','Type a sample']
};
const art={
 tide:'<svg viewBox="0 0 44 44" aria-hidden="true">'+Array.from({length:11},(_,i)=>'<path d="M1 '+(16+i*.97)+'C13 '+(-3+i*1.43)+' 21 '+(53-i*1.37)+' 43 '+(21-i*.73)+'" stroke="currentColor" opacity="'+(.53+.04*i)+'" fill="none" stroke-width=".9"/>').join('')+'</svg>',
 pta:'<svg viewBox="0 0 44 44" aria-hidden="true"><path d="m9 15 7 7-7 7m11 0h13" stroke-width="3.1" fill="none" stroke="currentColor" stroke-linejoin="round"/></svg>'
};
const tools=MAXR_APPS.filter(a=>labels[a.id]), data=MAXR_EDITIONS;
const counts=data.db.reduce((n,d)=>n+d.count,0),archive=data.db.find(d=>d.id==='oneray').count;
const right=$('#trial-right'),left=$('#trial-left'),mount=$('#try-demo'),slot=$('#try-live');
const shelves={};
for(const [id,cls] of [['tide','.tide-stage'],['pta','.type-stage']]){
 const stage=$(cls),home=document.createComment('home of '+id);stage.before(home);shelves[id]={stage,home};
}
const labs=[{id:'tide',cn:'潮汐',name:'Tide'},{id:'pta',cn:'PTA Copy',name:'PTA Copy'}];
const canUse=()=>doc.dataset.view==='software';
const rail=document.createElement('div');
rail.className='trial-jumps';rail.setAttribute('role','group');
rail.innerHTML='<button type="button" data-part="one" aria-controls="try-one">OneRay</button><button type="button" data-part="lab" aria-controls="try-lab">Maxr Lab</button>';
$('.trial-pair').before(rail);
const narrow=matchMedia('(max-width:810px)');
const col=$('.trial-pair');
function section(id){
 col.dataset.part=id;
 $$('#try-front .trial-jumps button').forEach(b=>btn(b,b.dataset.part===id));
 if(id==='one'&&narrow.matches)pauseType();
}
rail.onclick=e=>{if(e.target.dataset.part)section(e.target.dataset.part)};
narrow.addEventListener('change',()=>section(col.dataset.part));
function pauseType(){if($('.editor').dataset.state==='typing')$('#type-key').click()}
function attach(){
 const active=canUse()?right.dataset.id:'';
 for(const id of ['pta','tide']){
  const {stage,home}=shelves[id];
  if(active===id){if(stage.parentNode!==slot)slot.append(stage)}
  else if(stage.parentNode===slot){if(id==='pta')pauseType();home.after(stage)}
 }
 $('#try-expand').href='#'+right.dataset.id;
 $('#try-lab-title').textContent=right.dataset.id==='pta'?'PTA Copy':t('潮汐','Tide');
}
function animate(el){
 if(!quiet.matches&&el&&canUse()&&el.getClientRects().length)el.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,.85,.25,1)'})
}
function name(item){return english()?item.name:item.cn}
function choices(el,items,side){
 for(const app of items){
  const b=document.createElement('button');b.type='button';b.dataset.trial=app.id;
  const info=labels[app.id],title=name(app);
  b.setAttribute('aria-controls',side==='one'?'trial-left':'trial-right');
  b.innerHTML=(art[app.id]?'<i class="try-'+app.id+'">'+art[app.id]+'</i>':'<img alt="" width="44" height="44" src="./assets/apps/'+app.id+'.webp">')+'<span><b>'+title+'</b><small>'+t(info[0],info[1])+'</small></span>';
  b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;
   if(side==='one'){chosen=true;loadTool(app.id);animate($('.sample',mount))}
   else{selectLab(app.id);animate(slot.firstElementChild)}
  };
  el.append(b);
 }
 el.onkeydown=e=>{
   const b=e.target.closest('button');if(!b||e.ctrlKey||e.altKey||e.metaKey)return;
   const items=$$('button',el),n=items.indexOf(b),size=items.length;
   const i={ArrowLeft:(n-1+size)%size,ArrowRight:(n+1)%size,Home:0,End:size-1}[e.key];
   if(typeof i==='number'){e.preventDefault();items[i].focus({preventScroll:true});items[i].click()}
 };
}
function selectLab(id){
 right.dataset.id=id;
 $$('#try-experiments button').forEach(b=>btn(b,b.dataset.trial===id));
 attach();
}
function loadTool(id){
 const app=tools.find(a=>a.id===id),entry=data.db.find(a=>a.id===id);
 left.dataset.id=id;
 $$('#try-tools button').forEach(b=>btn(b,b.dataset.trial===id));
 $('#try-case').textContent=t(...labels[id].slice(2));
 const details=$('#try-full');details.href='#'+id;details.setAttribute('aria-label',t('看'+app.cn+'详情','View '+app.name+' details'));
 left.style.setProperty('--hue',entry.c);
 window.MAXR_DEMO(id,mount);
 if(id==='raydisk'){
  $$('.drive i',mount).forEach((el,n)=>{
    el.innerHTML='<b>'+(n?'F':'E')+'</b><u></u><em></em>';
  });
 }
 const story=app.changes?.[0]||{date:data.end,summary:[app.cn,app.name]};
 $('#try-history').style.setProperty('--dot',entry.c);
 $('#try-read').textContent=name(app)+' · '+entry.count+t(' 次迭代',' iterations');
 $('#try-chart').setAttribute('aria-label',t('OneRay · 展开'+app.cn+'的 '+entry.count+' 次迭代点阵','OneRay · Open '+app.name+'’s '+entry.count+' iterations'));
 $('#try-versions').dataset.ray='versions:'+entry.lane+':';
 $('#try-versions').textContent=t('查'+app.cn+'版本',app.name+' versions');
 $('#try-line').textContent=t(app.cn+'的来历',app.name+' origins');
 $('#try-story-date').dateTime=story.date;
 $('#try-story-date').textContent=story.date.replaceAll('-','.');
 $('#try-story-text').textContent=story.summary[+english()];
 $('#try-story-text').lang=english()?'en':'zh-CN';
 redraw();
}
const story=document.createElement('div');story.id='try-story';
story.innerHTML='<time id="try-story-date"></time><p id="try-story-text"></p>';
$('#try-history').append(story);
// A compact second view of the same registration points used by the family timeline.
const letterCanvas=$('#try-dots'), atlas=$('#word-dots'), toggle=$('#try-layout');
let layout=0, morphFrame=0, target=0, chosen=false;
function layoutLabel(){
 const label=target?t('显示字标','Wordmark'):t('看分布','Grid');
 toggle.textContent=label;
 toggle.setAttribute('aria-label',target?t('显示 OneRay 点阵字标','Show OneRay wordmark'):t('查看各软件版本点阵分布','Show release counts by app'));
}
function redraw(){
 const map=atlas.rayDots;
 if(!map||!canUse())return;
 const {points,aspect,pitch,colors}=map;
 const c=letterCanvas,b=c.getBoundingClientRect(),w=b.width,h=b.height;
 if(w<1||h<1)return;
 const ctx=c.getContext('2d'),d=Math.min(3,Math.max(2,devicePixelRatio||1));
 if(!ctx)return;
 if(c.width!==Math.round(w*d))c.width=Math.round(w*d);
 if(c.height!==Math.round(h*d))c.height=Math.round(h*d);
 ctx.setTransform(c.width/w,0,0,c.height/h,0,0);ctx.clearRect(0,0,w,h);
 const pw=Math.min(w,h*aspect),ph=pw/aspect,offset=(h-ph)/2;
 const rows=Math.max(1,Math.round(Math.sqrt(points.length*h/w)));
 const cols=Math.ceil(points.length/rows),step=Math.min(w/cols,h/rows);
 const x0=(w-step*cols)*.5,y0=(h-step*rows)*.5;
 const dark=doc.dataset.theme==='dark',selected=data.db.findIndex(o=>o.id===left.dataset.id);
 for(let id=0;id<data.db.length;id++){
  const focus=id===selected;
  ctx.fillStyle=colors[id];
  const alpha=chosen?(focus?1:dark?.69:.6):1;
  ctx.globalAlpha=alpha+(focus?1:dark?.57:.42)*layout-alpha*layout;
  const r=Math.max(.65,(pw*pitch*(focus&&chosen?.463:.407))*(1-layout)+step*(focus?.422:.31)*layout);
  ctx.beginPath();
  for(let i=0;i<points.length;i++){
   const p=points[i];if(p.owner!==id)continue;
   const x=p.x*pw,y=p.y*ph+offset,gx=x0+(Math.floor(i/rows)+.5)*step,gy=y0+(i%rows+.5)*step;
   const px=x+(gx-x)*layout,py=y+(gy-y)*layout;
   ctx.moveTo(px+r,py);ctx.arc(px,py,r,0,Math.PI*2);
  }
  ctx.fill();
 }
 ctx.globalAlpha=1;
 c.dataset.count=points.length;c.dataset.layout=layout===1?'grid':layout===0?'OneRay':'moving';
}
function switchLayout(){
 cancelAnimationFrame(morphFrame);
 target=1-target;layoutLabel();
 const from=layout,t0=performance.now();
 function drawAt(now){
  const n=quiet.matches?1:Math.max(0,Math.min(1,(now-t0)/440));
  layout=from+(target-from)*(n*n*(3-2*n));
  if(n===1)layout=target;
  redraw();if(n<1)morphFrame=requestAnimationFrame(drawAt);
 }
 drawAt(t0);
}
toggle.onclick=switchLayout;
function fitWord(){
 const a=atlas.rayDots?.aspect;
 if(a)letterCanvas.style.aspectRatio=String(a);
 redraw();
}
layoutLabel();atlas.addEventListener('maxr:wordmark',fitWord);
document.addEventListener('maxr:language',layoutLabel);
fitWord();

new ResizeObserver(redraw).observe($('#try-dots'));
new MutationObserver(redraw).observe(doc,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('maxr:view',e=>{
 attach();
 if(e.detail==='software')redraw();
});
section('one');
// The family already has filters and a lineage view. Carry the chosen tool into both.
$('#try-history').addEventListener('click',e=>{
 const a=e.target.closest('a[data-inspect]');
 if(!a||e.button||e.metaKey||e.altKey||e.shiftKey||e.ctrlKey)return;
 const id=left.dataset.id,index=data.db.findIndex(d=>d.id===id);
 if(index<0)return;
 const kind=a.dataset.inspect;
 requestAnimationFrame(()=>{
   if(location.hash!==a.hash||doc.dataset.view!=='family')return;
   if(kind==='line'){$('#thread-graph .branch-tab[data-flow="'+index+'"]')?.click();return}
   const picks=$$('#iterations .series-choice');
   const active=picks.findIndex(b=>b.getAttribute('aria-pressed')==='true');
   if(kind==='all'){if(active>=0)picks[active].click()}
   else if(active!==index)picks[index]?.click();
 });
});
function setup(){
 for(const [container,items,side] of [['#try-tools',tools,'one'],['#try-experiments',labs,'lab']]){
   const el=$(container);el.replaceChildren();choices(el,items,side);
 }
 rail.setAttribute('aria-label',t('选择系列','Collection'));
 $('#try-stats').textContent=t('截至 '+data.end.replaceAll('-','.')+'，五款工具 '+(counts-archive)+' 次，旧门户 '+archive+' 次。','Through '+data.end+', '+(counts-archive)+' across five tools, '+archive+' for the old portal.');
 $('#trial-history-title').textContent=t(counts+' 次家族迭代',counts+' family iterations');

 loadTool(left.dataset.id);selectLab(right.dataset.id);
}
setup();
 document.addEventListener('maxr:language',setup);
 $('#try-front').hidden=false;doc.classList.add('quick-ready');
 redraw();
 
})();
