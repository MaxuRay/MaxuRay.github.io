(()=>{
'use strict';
const H=window.RayHistory,N=H.events,V=H.versions,S=H.stories;
const $=id=>document.getElementById(id),root=document.documentElement,english=()=>root.lang==='en',t=(z,e)=>english()?e:z;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dialog=document.createElement('dialog');
dialog.id='ray-book';dialog.setAttribute('aria-labelledby','ray-title');
document.body.append(dialog);
const stamp=x=>x.time.slice(0,10),md=d=>d.slice(5,10).replace('-','.'),name=l=>english()&&H.apps[l]?H.apps[l]:H.short[l];
const eventIds=Object.keys(N),verIds=Object.keys(V).filter(k=>H.apps[V[k].lane]).sort((a,b)=>V[b].time.localeCompare(V[a].time)),extra=Object.keys(V).filter(k=>!H.apps[V[k].lane]);
const days=H.days.map(day=>({day,n:eventIds.filter(i=>stamp(N[i])===day),v:verIds.filter(i=>stamp(V[i])===day)}));
const btn=(key,text,cls='rb-action')=>'<button type="button" class="'+cls+'" data-ray="'+esc(key)+'">'+esc(text)+'</button>';
const row=(key,meta,title,detail='')=>'<button type="button" class="rb-row" data-ray="'+esc(key)+'"><small>'+esc(meta)+'</small><span><b>'+esc(title)+'</b>'+(detail?'<em>'+esc(detail)+'</em>':'')+'</span><i>↗</i></button>';
const eventRow=id=>{let n=N[id];return row('n:'+id,md(n.time)+'　'+name(n.lane),n.title,n.time.slice(11)+' · '+n.kind)};
const versionRow=id=>{let v=V[id];return row('v:'+id,md(v.time)+'　'+name(v.lane),v.ver,v.text)};
const storyRow=i=>row('c:'+i,t('考证','Study')+' '+String(H.studyPages[i]+1).padStart(2,'0'),H.titles[H.studyPages[i]][+english()],S[i][2]);
const section=(s,b)=>b?'<h3>'+esc(s)+'</h3>'+b:'',para=s=>'<p>'+esc(s)+'</p>';
const folio=(area,i,caption)=>{
 if(i<0)return '';
 let a=new URL('./journal.html',location.href);a.searchParams.set('lang',english()?'en':'zh');a.searchParams.set('mode',root.dataset.theme==='dark'?'1':'0');
 a.searchParams.set('via',new URLSearchParams(location.search).get('via')||(area==='tree'?'timeline':'highlights'));
 return '<a class="rb-action" data-leaf="'+area+'/'+(i+1)+'" href="'+esc(a.href)+'#'+area+'/'+(i+1)+'">'+esc(caption)+' ↗</a>'
};

const parentLane=k=>({L:'O',H:'D',E:'D',T:'C',S:'C',U:'P',W:'F'})[k]||k;
const dayLeaves=d=>H.leaf.map((k,i)=>stamp(N[k])===d?i:-1).filter(i=>i>=0);
function bridge(i,detail=''){
 const exact=H.tree.findIndex((k,z)=>k===H.leaf[i]&&H.treeLeaf[z]===i),node=exact<0?H.treeLeaf.indexOf(i):exact;
 return '<div class="rb-bridge"><small>'+esc(detail||md(N[H.leaf[i]].time))+'　'+String(i+1).padStart(2,'0')+' / 23</small><div class="rb-actions">'+folio('journal',i,H.shortTitles[i][+english()])+folio('tree',node,t('树上定位','On tree'))+'</div></div>'
}
function versionPages(key){
 const v=V[key],d=stamp(v),res=new Set();
 const specific=H.leaf.findIndex(k=>N[k].versions.includes(key));
 if(specific>=0)res.add(specific);
 S.forEach((story,i)=>{if(story[3].split(' ').some(k=>N[k].versions.includes(key)))res.add(H.studyPages[i])});
 if(v.aliases.some(a=>a[2].includes('异文')))res.add(H.studyPages[5]);
 if(v.lane==='P'&&v.aliases.some(a=>/^2[.]1[.]32[.]1[0-5]$/.test(a[0])))res.add(H.studyPages[10]);
 if(key==='O@0.0.6.1')res.add(H.studyPages[8]);
 if(v.lane==='D'&&d<'2026-12-01')res.add(H.studyPages[1]);
 if(res.size)return [...res].map(i=>bridge(i,t('相关篇目','Related'))).join('');
 const lane=parentLane(v.lane),same=dayLeaves(d).filter(i=>parentLane(N[H.leaf[i]].lane)===lane);
 if(same.length)return same.map(i=>bridge(i,t('同日同分支','Same day and branch'))).join('');
 const related=H.leaf.map((k,i)=>({i,n:N[k]})).filter(x=>parentLane(x.n.lane)===lane);
 const hit=related.filter(x=>x.n.time<=v.time).at(-1)||related[0];
 return hit?bridge(hit.i,t('分支参阅 · ','Branch · ')+md(hit.n.time)):''
}
function dayStrip(){
 return '<div class="rb-cal">'+['11','12'].map(m=>'<div class="rb-month"><b>'+m+t(' 月',' / 2026')+'</b><div>'+days.filter(o=>o.day.slice(5,7)===m).map(({day,n,v})=>{
 const title=day+' · '+n.length+t(' 个事件',' events')+' · '+v.length+t(' 条登记',' entries');
 return '<button data-ray="day:'+day+'" title="'+title+'" aria-label="'+title+'" class="'+(H.gaps.includes(day)?'rb-gap':'')+'"><span>'+day.slice(-2)+'</span><i style="height:'+Math.round(3*Math.sqrt(n.length))+'px"></i><i style="height:'+Math.round(3*Math.sqrt(v.length))+'px"></i></button>'
 }).join('')+'</div></div>').join('')+'</div>'
}
function calendar(){
 const el=$('ray-days');if(!el)return;
 el.innerHTML='<div class="rb-cap"><strong>'+t('五十天，逐日对照','Fifty days in detail')+'</strong><span>'+t('黑线为事件，朱线为版本登记，虚框为缺档','Ink for events, red for entries, dashes for gaps')+'</span></div>'+dayStrip();
 if(el.dataset.day)el.querySelector('[data-ray="day:'+el.dataset.day+'"]')?.setAttribute('aria-current','true')
}
calendar();
new MutationObserver(calendar).observe(root,{attributes:true,attributeFilter:['lang']});
const historyStack=[];
function update(){
 let state=historyStack.at(-1),[type,id,day]=state.key.split(':'),title='',meta='',body='',mode='';
 const dateActions=d=>'<div class="rb-actions">'+(H.days.includes(d)?btn('day:'+d,t('当天全貌','Day overview')):'')+btn('events::'+d,t('当天事件','Events'))+btn((d<H.days[0]?'extra::':'versions::')+d,t('当天登记','Entries'))+'</div>';
 if(type==='stories'){
  title=t('考证手记','Research notes');meta=t('十一篇 · 依原始记录编排','Eleven studies · Chinese originals');
  body=H.studyPages.map((_,i)=>i).sort((a,b)=>H.studyPages[a]-H.studyPages[b]).map(storyRow).join('')
 }else if(type==='c'){
  const [l,name0,text,refs]=S[id];title=H.titles[H.studyPages[id]][+english()];meta=t('考证手记','Study')+'　'+(H.studyPages[id]+1)+' / '+H.leaf.length;
  const ids=refs.split(' ');body=bridge(H.studyPages[id])+para(text);
  if(id==10)body+=section('六对重号',verIds.filter(k=>V[k].lane==='P'&&V[k].aliases.some(y=>/^2[.]1[.]32[.]1[0-5]$/.test(y[0]))).sort((a,b)=>V[a].aliases[0][0].localeCompare(V[b].aliases[0][0])).map(k=>row('v:'+k,V[k].aliases[0][0],V[k].aliases[0][2]+'　'+V[k].ver,V[k].text)).join(''));
  if(id==5)body+=section('同号异文',verIds.filter(k=>V[k].aliases.some(x=>x[2].includes('异文'))).map(versionRow).join(''));
  if(id==8)body+=versionRow('O@0.0.6.1');
  body+=section(t('查阅事件','Events'),ids.map(eventRow).join(''))
 }else if(type==='days'){
  title=t('五十天，逐日对照','Calendar');meta='2026.11.10 — 12.29';
  body=para(t('黑线为事件，朱线为版本登记。虚框里的两天暂缺直接材料。点一天，查看两份记录。','Ink marks events, red marks version entries. Dashed days lack direct evidence.'))+dayStrip()
 }else if(type==='day'){
  let i=days.findIndex(d=>d.day===id),o=days[i];
  title=id.replaceAll('-','.');meta=t('第 '+(i+1)+' 天','Day '+(i+1))+'　'+o.n.length+t(' 个事件',' events')+' · '+o.v.length+t(' 条登记',' entries');
  body='<div class="rb-actions">'+(i?btn('day:'+days[i-1].day,t('← 前一天','← Previous')):'')+btn('days',t('日历','Calendar'))+(i<days.length-1?btn('day:'+days[i+1].day,t('后一天 →','Next →')):'')+'</div>';
  body+=dayLeaves(id).map(i=>bridge(i)).join('');
  if(H.gaps.includes(id))body+=para(t('今天的家族活动缺少当日原件。','Direct evidence is missing.'))+storyRow(9);
  body+=section(t('历史事件','Events'),o.n.slice(0,5).map(eventRow).join('')+(o.n.length>5?btn('events::'+id,t('查看当天全部事件','All events')):'')||para(t('未收录当天事件。','No recorded events.')));
  body+=section(t('版本登记','Versions'),o.v.map(versionRow).join('')||para(t('当天没有版本登记。','No version entries.')))
 }else if(type==='n'){
  let n=N[id],d=stamp(n);title=n.title;meta=n.time+'　'+name(n.lane)+' · '+n.kind;
  let leaf=H.leaf.indexOf(id),tree=H.tree.findIndex((k,z)=>k===id&&H.treeLeaf[z]===leaf);
  if(tree<0)tree=H.tree.indexOf(id);
  if(tree<0&&leaf>=0)tree=H.treeLeaf.indexOf(leaf);
  if(leaf<0&&tree>=0)leaf=H.treeLeaf[tree];
  if(tree<0&&leaf>=0)tree=H.treeLeaf.indexOf(leaf);
  body=para(n.detail)+'<div class="rb-actions">'+folio('journal',leaf,t('翻到纸艺手记','Journal'))+folio('tree',tree,t('在树上定位','On the tree'))+'</div>'+dateActions(d);
  const siblings=[...new Set(H.treeLeaf.filter((x,z)=>H.tree[z]===id&&x!==leaf))];
  if(siblings.length)body+=siblings.map(x=>bridge(x,t('同一事件的另一篇手记','Another page on this event'))).join('');
  body+=section(t('材料类型','Source types'),para(n.evidence.join(' · ')));
  body+=section(t('材料中引用的版本','Referenced versions'),n.versions.map(versionRow).join(''));
  const aligned=verIds.filter(k=>V[k].lane===n.lane&&V[k].time===n.time&&!n.versions.includes(k));
  body+=section(t('同一时刻登记','Recorded at this time'),aligned.map(versionRow).join(''));
  body+=section(t('相关考证','Research notes'),S.map((x,i)=>x[3].split(' ').includes(id)?storyRow(i):'').join(''));
  body+=section(t('相关事件','Related events'),(H.related[id]||[]).map(eventRow).join(''))
 }else if(type==='v'){
  let v=V[id],d=stamp(v);title=name(v.lane)+'　'+v.ver;meta=t('登记于 ','Recorded ')+v.time;
  body=para(v.text);
  body+=section(t('早期编号与副本','Earlier numbers'),v.aliases.map(a=>para(a[0]+'　'+a[1]+'　'+a[2])).join(''));
  if(v.aliases.some(a=>a[2].includes('异文')))body+=storyRow(5);
  if(v.lane==='P'&&v.aliases.some(a=>/^2[.]1[.]32[.]1[0-5]$/.test(a[0])))body+=storyRow(10);
  if(id==='O@0.0.6.1')body+=storyRow(8);
  if(v.lane==='D'&&d<'2026-12-01')body+=storyRow(1);
  body+=versionPages(id)+dateActions(d)+section(t('引用此登记的事件','Citing events'),eventIds.filter(i=>N[i].versions.includes(id)).map(eventRow).join(''))
 }else{
  mode=type;const records=type==='versions',aux=type==='extra';
  title=records?t('版本记录','Version records'):aux?t('前身与上游','Earlier tools'):t('家族事件','Family events');
  meta=records?t('五款软件与旧门户 · 按登记时间','Five tools and the portal · Recorded dates'):aux?t('单独存档，不计入六份现表','Outside the six registers'):t('含上游、追记与图稿留样','Includes upstream and retrospective records');
  state.lane??=id||'';state.day??=day||'';state.q??='';state.max??=25;
  let lanes=records?Object.keys(H.apps):aux?['U','S','T']:Object.keys(H.short);
  body=(records?para(t('登记日期含后补记录。打开一条，可对照旧号、安装回执和当天事件。','Some dates were entered retrospectively. Open a record for earlier numbers, receipts and events.')):'')+
  '<div class="rb-filter"><input type="search" id="rb-q" placeholder="'+t('搜索名称、旧号或内容','Search names or versions')+'" aria-label="'+t('搜索','Search')+'"><select id="rb-lane" aria-label="'+t('分支','Branch')+'"><option value="">'+t('全部分支','All branches')+'</option>'+lanes.map(k=>'<option value="'+k+'">'+name(k)+'</option>').join('')+'</select><input id="rb-date" type="date" min="2026-10-27" max="'+H.days.at(-1)+'" aria-label="'+t('日期','Date')+'"><button id="rb-reset">'+t('重置','Reset')+'</button></div><div id="rb-total" aria-live="polite"></div><div id="rb-list"></div><button id="rb-more" class="rb-action">'+t('继续翻阅','Show more')+'</button>'
 }
 dialog.innerHTML='<div class="rb-top"><button id="rb-back">'+(historyStack.length>1?t('← 上一页','← Back'):t('← 返回','← Return'))+'</button><span>OneRay　/　'+t('第一卷','Vol. 1')+'</span><button id="rb-close" aria-label="'+t('关闭','Close')+'">×</button></div><article class="rb-page"><div class="rb-nav">'+[['stories','考证','Studies'],['days','日历','Days'],['events::','事件','Events'],['versions::','版本','Versions'],['extra::','前身','Origins']].map(([key,z,e])=>btn(key,t(z,e),key.split(':')[0]===type?'rb-current':'')).join('')+'</div><small>'+esc(meta)+'</small><h2 id="ray-title">'+esc(title)+'</h2>'+body+'</article>';
 if(mode){
  let sel=$('rb-lane'),input=$('rb-q'),when=$('rb-date'),more=$('rb-more');
  sel.value=state.lane;when.value=state.day;input.value=state.q;
  function filter(){
   let isEvent=mode==='events',base=isEvent?eventIds:mode==='extra'?extra:verIds;
   let list=base.filter(k=>{let item=(isEvent?N:V)[k];return (!state.lane||state.lane===item.lane)&&(!state.day||stamp(item)===state.day)&&(!state.q||[H.apps[item.lane],H.short[item.lane],k,isEvent?item.title+item.detail+item.kind:item.ver+item.text+item.aliases.flat().join(' ')].join(' ').toLowerCase().includes(state.q.toLowerCase().trim()))});
   $('rb-total').textContent=list.length+t(' 条记录',' records');
   $('rb-list').innerHTML=list.slice(0,state.max).map(isEvent?eventRow:versionRow).join('')||(H.gaps.includes(state.day)?storyRow(9):para(t('没有匹配项，可更改日期或重置。','No matches. Change the date or reset.')));
   more.hidden=state.max>=list.length
  }
  function change(){state.q=input.value;state.lane=sel.value;state.day=when.value;state.max=25;filter()}
  input.oninput=sel.onchange=when.onchange=change;
  $('rb-reset').onclick=()=>{input.value=sel.value=when.value='';change()};
  more.onclick=()=>{state.max+=25;filter()};filter()
 }
 $('rb-close').onclick=()=>dialog.close();
 $('rb-back').onclick=()=>{historyStack.pop();if(historyStack.length)update();else dialog.close()};
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=state.y||0;
 const prior=state.returnKey&&Array.from(dialog.querySelectorAll('[data-ray]')).find(b=>b.dataset.ray===state.returnKey);
 (prior||$('rb-close')).focus({preventScroll:true})
}
dialog.onclose=()=>historyStack.length=0;
dialog.addEventListener('keydown',e=>e.stopPropagation());
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-ray]'),a=e.target.closest('[data-leaf]');
 if(a&&$('sheet')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();dialog.close();const key=a.dataset.leaf;
 if(location.hash==='#'+key)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=key;return}
 if(!b)return;
 e.preventDefault();
 if(!dialog.open)historyStack.length=0;
 if(historyStack.length){historyStack.at(-1).y=dialog.scrollTop;historyStack.at(-1).returnKey=b.dataset.ray}
 historyStack.push({key:b.dataset.ray});update()
});
})();
