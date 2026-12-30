(() => {
  'use strict';
  const { $, $$, pick, icon, go, show, dismiss, routes, quiet, setLabel, htmlEsc:esc }=Maxr;
  const approved=["rayorder","raydisk","raycore","rayguard","rayport"];
  const apps=approved.map(id=>window.MAXR_APPS.find(a=>a.id===id)).filter(Boolean);
  if(!apps.length)return;
  const scene=$('.showcase'),visual=$('#visual'),details=$('#app-dialog'),list=$('#app-list');
  const image=app=>'<img alt="" width="256" height="256" draggable="false" src="./assets/apps/'+app.id+'.webp">';
  const name=app=>pick(app.cn+' '+app.name,app.name);
  let selected=0, group=0, dragged=false, origin=null;
  function summary(pair){
  return pick(false,true)&&pair[0]===pair[1]?'<small>Chinese original</small> · <span lang="zh-CN">'+esc(pair[0])+'</span>':esc(pick(...pair));
 }
 let openedBy=null,activeDetails=null;
 function inspect(i,source){openedBy=source;go(apps[i].id)}
  function choose(i,animate=true){
    selected=(i+apps.length)%apps.length;
    const a=apps[selected];
    scene.dataset.palette=a.palette;
    $('.app-name').textContent=a.name;
    $('.app-label').textContent=pick(a.cn+'　'+a.tag[0],a.tag[1])+'   /   Windows';
    $('.app-intro').textContent=pick(...a.desc);
    $('#product-number').textContent='0'+(selected+1)+' / 0'+apps.length;
    $$('.piece',visual).forEach((el,n)=>{
      const place=(n-selected+apps.length)%apps.length;
      el.dataset.slot=place;el.tabIndex=place?-1:0;
      el.setAttribute('aria-pressed',String(!place));
      setLabel(el,(place?pick('切换到','Show '):pick('查看软件详情，','View details for '))+name(apps[n]));
    });
    document.dispatchEvent(new CustomEvent('maxr:feature',{detail:{id:a.id,animate}}));
    if(animate&&!quiet.matches)$('#hero-text').animate([{opacity:.28,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
  for(const [i,a] of apps.entries()){
    const el=document.createElement('button');el.className='piece';el.innerHTML=image(a);
    el.onclick=e=>{if(!dragged||!e.detail)(selected===i?inspect(i,el):choose(i))};
    visual.append(el);
  }
  $('#previous').onclick=()=>choose(selected-1);
  $('#following').onclick=()=>choose(selected+1);
  $('#details').onclick=e=>inspect(selected,e.currentTarget);
  scene.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(selected+(e.key==='ArrowRight'?1:-1));if(e.target.closest('.piece'))visual.children[selected].focus({preventScroll:true})}
  });
  visual.addEventListener('pointerdown',e=>{dragged=false;origin=[e.clientX,e.clientY]});
  visual.addEventListener('pointercancel',()=>origin=null);
  visual.addEventListener('pointerup',e=>{
    if(!origin)return;
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
      dragged=true;choose(selected+(dx<0?1:-1));setTimeout(()=>dragged=false,350);
    }
  });
  function filter(){
    $$('#groups button').forEach((b,i)=>b.setAttribute('aria-pressed',String(group===i)));
    $$('.entry').forEach((el,i)=>el.hidden=!!group&&apps[i].cat!==group);
  }
  $$('#groups button').forEach((b,i)=>b.onclick=()=>{group=i;filter()});
  function render(){
    choose(selected,false);list.replaceChildren();
    apps.forEach((a,i)=>{
      const b=document.createElement('button');
      b.className='entry';b.dataset.app=a.id;
      b.innerHTML=image(a)+'<span class="entry-copy"><span class="entry-heading"><b>'+esc(name(a))+'</b><small>'+pick('自用','Personal use')+'</small></span><span class="entry-desc">'+esc(pick(...a.desc))+'</span></span>'+icon('ne');
      b.onclick=()=>inspect(i,b);list.append(b);
    });
    filter();
  }
  const tasks={
    rayorder:[['把照片从源目录单向备份到目标盘','Make a one-way backup of a photo folder'],['总览 → 同步','Overview → Sync'],['写入目标目录，可能覆盖同名文件。执行前核对方向和范围。','Writes to the destination and may replace matching files. Check the direction and scope first.']],
    raydisk:[['拔盘前核对设备并排查占用','Check a drive and find what is using it before unplugging'],['磁盘工作台 → 安全弹出','Drive workspace → Safely eject'],['确认后请求系统卸载该盘。等到成功提示再拔盘。','Confirmation requests a system eject. Wait for success before unplugging.']],
    rayport:[['查看电脑状态并打开常用工具','Check system status and launch a tool'],['桌面面板 → 服务','Desktop panel → Services'],['布局保存在本机。打开备份或弹盘工具后，仍需在工具中确认。','Layout is saved locally. Backup and eject require confirmation in the opened tool.']],
    rayguard:[['查看外设记录，整理本地文件','Review device history and organize local files'],['空间整理 → 归档','Storage → Archive'],['查询只读取记录。确认归档会移动文件，清理可能删除文件。','Viewing records is read-only. Archiving moves files and cleanup may delete them.']],
    raycore:[['查找一次改名和对应的版本记录','Trace a product rename to its release'],['开发历史 → 名称变换','Development history → Names'],['查阅不会改写历史。每月恢复演练在本机生成独立副本和报告。','Browsing leaves history intact. Monthly recovery writes local copies and reports.']]
  };
  function brief(id){
    const [task,place,impact]=tasks[id];
    return '<section class="task-brief"><h3>'+pick(...task)+'</h3><p>'+pick(...place)+'</p><p>'+pick(...impact)+'</p><strong>'+pick('仅供自用 · 暂无公开下载','Personal use · No public download')+'</strong></section>';
  }
  let requestedProduct=null;
  function showProduct(id){
    requestedProduct=null;
    const changed=details.dataset.product!==id;
    details.dataset.product=id;
    show(details);
    if(changed){
      details.scrollTop=0;
      const close=details.querySelector('[data-close]');
      if(close)close.focus({preventScroll:true});
    }
  }
  routes.push(hash=>{
    if(hash.toLowerCase()==='oneray'){
      activeDetails='oneray';openedBy=document.activeElement?.closest('[data-archive]')||$('#portal-history');
      document.title=pick('OneRay 睿 · 桌面门户历史 | Maxr','OneRay · Desktop portal archive | Maxr');
      $('#app-content').innerHTML='<div class="product-head">'+image({id:'oneray'})+'<div><h2 id="product-title">'+pick('OneRay 睿 · 桌面门户','OneRay · Desktop portal')+'</h2><p>'+pick('已冻结 · 保留历史','Frozen · Archive')+'</p></div></div><p>'+pick('这里曾是五款工具共用的入口。2026 年 12 月 27 日，我让桌面门户停在 v2.5.2.17。OneRay 这个名字留给整个家族，五款工具照常更新。','I froze the desktop portal at v2.5.2.17 on 27 December 2026. OneRay lives on as the family name, with five tools still in development.')+'</p>';
      showProduct('oneray');return true;
    }
    const app=apps.find(a=>a.id===hash.toLowerCase());
    if(app){activeDetails=app.id;choose(apps.indexOf(app),false);}
    if(!app)return false;
    if(!openedBy)openedBy=document.activeElement?.closest('[data-detail]');
    const total=app.changes.length;
    const recent=[...app.changes].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
    const caption=pick('精选开发记录 · 共 '+total+' 条','Selected milestones · '+total+' total');
    const openAll=total>5?'<div class="highlight-tools"><button id="product-picks" type="button" aria-controls="highlights">'+
      pick('查看该产品全部精选','View all milestones for this product')+'</button></div>':'';
    const notes=recent.map(note=>'<li><time datetime="'+note.date+'">'+note.date+'</time><span>'+summary(note.summary)+'</span></li>').join('');
    const info=app.features.map(([title,body,en,detail])=>'<div><dt>'+esc(pick(title,en))+'</dt><dd>'+esc(pick(body,detail))+'</dd></div>').join('');
    const credit=app.id==='rayport'?$('.credit').outerHTML:'';
    $('#app-content').innerHTML='<div class="product-head">'+image(app)+'<div><h2 id="product-title">'+esc(name(app))+'</h2><p>'+esc(pick(...app.tag))+'　/　Windows　'+pick('维护中','Maintained')+'</p></div></div>'+
      '<div id="play-scene"></div>'+brief(app.id)+'<dl class="functions">'+info+'</dl>'+credit+(notes?'<h3>'+caption+'</h3><ol class="notes">'+notes+'</ol>'+openAll:'');
    const all=$('#product-picks');
    if(all)all.onclick=()=>{
      if(requestedProduct)return;
      requestedProduct=app.id;dismiss();
    };
    showProduct(app.id);window.MAXR_DEMO?.(app.id,$('#play-scene'));document.title=name(app)+' | Maxr';
    return true;
  });
  details.addEventListener('close',()=>{
    if(details.open)return;
    window.updateShelfTitle?.();
    const appId=activeDetails,source=openedBy;
    activeDetails=openedBy=null;
    const requested=requestedProduct;
    requestedProduct=null;
    if(!appId||$('dialog[open]'))return;
    if(requested===appId){showHighlights(appId);return}
    const target=source?.isConnected&&source.getClientRects().length?source:$('.piece[tabindex="0"]',visual);
    if(!target||!target.getClientRects().length)return;
    if(!target.matches(':focus-visible')&&target.matches('.piece'))target.classList.add('return-focus');
    target.focus({preventScroll:true});
    const rect=target.getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight||rect.left<0||rect.right>innerWidth)
      target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  });
  const milestones=apps.flatMap(a=>a.changes.map(c=>({...c,app:a}))).sort((a,b)=>b.date.localeCompare(a.date));
  const picks=$('#highlights'),feed=$('#highlight-list'),byYear=$('#highlight-year'),byApp=$('#highlight-app');
  const more=$('#more-highlights'),less=$('#less-highlights'),shown=$('#highlight-count');
  const pageSize=8;
  let limit=pageSize,previousFilters=null;
  const restore=document.createElement('button');
  restore.type='button';restore.id='restore-highlights';restore.hidden=true;
  restore.setAttribute('aria-controls','highlight-list');
  function applyHighlights({year,id,count}){
    byYear.value=year;byApp.value=id;limit=count;
    restore.hidden=!previousFilters;
    renderMilestones();
    byApp.focus({preventScroll:true});
    picks.scrollIntoView({block:'start',behavior:'instant'});
  }
  function showHighlights(id){
    if(!previousFilters)previousFilters={year:byYear.value,id:byApp.value,count:limit};
    applyHighlights({year:'',id,count:pageSize});
  }
  restore.onclick=()=>{
    if(!previousFilters)return;
    const previous=previousFilters;previousFilters=null;
    applyHighlights(previous);
  };
  function filters(){
    const year=byYear.value,id=byApp.value;
    byYear.replaceChildren(new Option(pick('全部年份','All years'),''));
    byApp.replaceChildren(new Option(pick('全部产品','All products'),''));
    for(const y of new Set(milestones.map(item=>item.date.slice(0,4))))byYear.add(new Option(y,y));
    for(const app of apps)if(app.changes.length)byApp.add(new Option(name(app),app.id));
    byYear.value=year;byApp.value=id;
    byYear.setAttribute('aria-label',pick('按年份筛选','Filter by year'));
    byApp.setAttribute('aria-label',pick('按产品筛选','Filter by product'));
    restore.textContent=pick('恢复原筛选','Restore previous filters');
    less.textContent=pick('收起','Show fewer');
  }
  function renderMilestones(start=0){
    const items=milestones.filter(item=>(!byYear.value||item.date.startsWith(byYear.value))&&(!byApp.value||item.app.id===byApp.value));
    const count=Math.min(limit,items.length),left=items.length-count;
    if(!start)feed.replaceChildren();
    const fragment=document.createDocumentFragment();
    for(const item of items.slice(start,count)){
      const li=document.createElement('li');li.className='from-core';li.tabIndex=-1;
      li.innerHTML='<time datetime="'+esc(item.date)+'">'+esc(item.date)+'</time><h3>'+esc(name(item.app))+'</h3><p>'+summary(item.summary)+'</p>';
      const key=RayHistory.picks[item.app.id];
      const link=document.createElement('button');
      link.className='ray-link rb-pick';link.type='button';
      link.dataset.ray=(RayHistory.events[key]?'n:':'v:')+key;
      link.textContent=pick('对照原记录 ↗','View record ↗');
      li.querySelector('p').append(document.createElement('br'),link);
      fragment.append(li);
    }
    feed.append(fragment);
    const total=milestones.length;
    shown.textContent=items.length===total?pick('显示 '+count+' / '+total+' 条','Showing '+count+' of '+total):items.length?pick('显示 '+count+' / '+items.length+' 条，共 '+total+' 条','Showing '+count+' of '+items.length+' · '+total+' total'):
      pick('没有符合条件的精选，请调整筛选。','No matches. Try a different year or product.');
    more.hidden=left===0;less.hidden=count<=pageSize;
    const step=Math.min(left,pageSize);
    more.textContent=pick('再看 '+step+' 条','Show '+step+' more');
    if(start&&feed.children[start]){
      const target=feed.children[start];target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  if(milestones.length){
    picks.hidden=false;shown.after(restore);
    byApp.onchange=byYear.onchange=()=>{limit=pageSize;renderMilestones()};
    more.onclick=()=>{const start=feed.children.length;limit=start+pageSize;renderMilestones(start)};
    less.onclick=()=>{limit=pageSize;renderMilestones();byYear.focus({preventScroll:true});picks.scrollIntoView({block:'start',behavior:'instant'})};
    document.addEventListener('maxr:language',()=>{filters();renderMilestones()});
    filters();renderMilestones();
  }


  const glass=$('#refraction');
  glass.oninput=()=>$('#material-track').style.setProperty('--cursor',glass.value+'%');
  glass.oninput();
  document.addEventListener('maxr:language',render);
  render();
})();
