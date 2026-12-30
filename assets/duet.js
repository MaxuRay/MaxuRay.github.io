(()=>{
  'use strict';
  const {$,$$,routes,go,english,pick,quiet}=Maxr;
  const home=$('#software'),bar=$('.shelf'),fam=$('#family'),lab=$('#lab'),doc=document.documentElement;
  const tools=new Set(['rayorder','raydisk','raycore','rayguard','rayport','oneray']);
  const old={letters:'timeline',ideas:'tide',releases:'iterations','pta-copy':'pta',onerayfamily:'family',history:'timeline',experiments:'lab'};
  const parts=new Set(['family','work','iterations','timeline','family-ui','letters','highlights','lab','tide','pta','software','top','','covers','projects']);
  let current='',previous='',restore=null,lastKey='';
  const cleaned=()=>location.hash.slice(1).toLowerCase();
  function title(){
    if($('#app-dialog')?.open)return;
    document.title=current==='lab'?'Maxr Lab | Maxr':current==='family'?pick('OneRay 睿 | Maxr','OneRay | Maxr'):pick('软件与程序设计 | Maxr','Software | Maxr');
  }
  window.updateShelfTitle=title;
  function setPage(key,force=false){
    if(!key&&current==='family'&&tools.has(lastKey)&&$('#app-dialog').open){
      key='family';history.replaceState(null,'','#family');
    }
    const actual=old[key]||key;
    const isProduct=tools.has(actual);
    if(actual==='contact'||actual==='about'){if(current)return false}
    if(!parts.has(actual)&&!isProduct&&current)return false;
    const isLab=['lab','tide','pta'].includes(actual);
    const productBase=current==='software'&&history.state?.modal?'software':'family';
    const view=isProduct?productBase:isLab?'lab':['','top','software','about','contact','covers','projects'].includes(actual)||!parts.has(actual)?'software':'family';
    if(!isProduct&&view==='software'&&actual!=='about'&&actual!=='contact')
      $('#covers').hidden=actual!=='covers'&&actual!=='projects';
    const changed=view!==current;
    const returning=$('#app-dialog').open||$('#about').open;
    if(changed){
      previous=current;current=view;doc.dataset.view=view;
      home.hidden=view!=='software';fam.hidden=view!=='family';lab.hidden=view!=='lab';bar.hidden=view==='software';
      for(const a of $$('a',bar)){
        if(a.hash==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      }
      document.dispatchEvent(new CustomEvent('maxr:view',{detail:view}));
    }
    title();
    if(!returning&&!isProduct&&parts.has(actual)&&(force||lastKey!==key||changed)){
      const anchor=actual&&document.getElementById(actual);
      const pageTop=!actual||['family','lab','software','top'].includes(actual);
      const move=()=>{
        if(cleaned()!==key)return;
        const y=pageTop||actual==='tide'?0:anchor?anchor.getBoundingClientRect().top+window.scrollY-(bar.offsetHeight||0)-22:0;
        const smooth=force&&!changed&&!returning&&!quiet.matches&&Math.abs(y-window.scrollY)<innerHeight*3.6;
        scrollTo({top:Math.max(0,y),behavior:smooth?'smooth':'instant'});
        if(changed&&!isProduct&&previous){
          const target=pageTop?(restore?.isConnected&&view==='software'?restore:$('#main')):anchor;
          if(target){if(!target.matches('a,button'))target.tabIndex=-1;target.focus({preventScroll:true})}
        }
      };
      requestAnimationFrame(move);
    }
    lastKey=key;
    return false;
  }
  routes.unshift(key=>setPage(key.toLowerCase()));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.hasAttribute('data-about'))return;
    let key=a.hash.slice(1);
    if(key==='top'&&current!=='software'){e.preventDefault();if(location.hash!=='#'+current)history.pushState(null,'','#'+current);setPage(current,true);return}
    if(a.closest('.gate'))restore=a;
    if(tools.has(key)){e.preventDefault();a.focus({preventScroll:true});go(key);return}
    if(!parts.has(key)&&!old[key])return;
    e.preventDefault();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    setPage(key,true);
  });
  document.addEventListener('maxr:language',title);
  $('#app-dialog').addEventListener('close',title);
  const labels={rayorder:['追踪照片和同步文件','Photo tracking and sync'],raydisk:['硬盘体检和安全弹出','Drive health and ejection'],raycore:['日志、版本和开发史','Logs, versions and history'],rayguard:['外设管理和文件整理','Devices and cleanup'],rayport:['桌面侧栏和快捷启动','Desktop panel and launcher'],tide:['拖动玻璃滑块，改变波形','Drag the glass to shape the wave'],pta:['看一段代码逐字出现','Watch a snippet take shape']};
  const tiles=['rayorder','raydisk','raycore','rayport','rayguard'];
  $$('.gate').forEach((zone,n)=>{
   const note=$('.line-note',zone); const idle=[note.dataset.zh||note.textContent,note.dataset.en];
   const links=$$('.fast-path a',zone);
   function mark(key){
      const pair=labels[key]||idle;note.textContent=pick(...pair);
      zone.dataset.hint=key;
      links.forEach(el=>el.classList.toggle('chosen',key===el.hash.slice(1)));
      $$('.glyph',zone).forEach((el,i)=>el.classList.toggle('chosen',key===tiles[i]));
   }
   links.forEach(a=>{
      const show=()=>mark(a.hash.slice(1));
      a.onpointerenter=e=>{if(e.pointerType!=='touch')show()};
      a.onfocus=show;a.onblur=()=>mark('');a.onpointerleave=()=>mark('');
   });
   const icons=$$('.glyph',zone).slice(0,5);
   icons.forEach((g,i)=>{
      g.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')mark(tiles[i])});
      g.addEventListener('pointerleave',()=>mark(''));
   });
   const cover=$('.door',zone);
   let contact;
   if(icons.length){
      cover.addEventListener('pointerdown',e=>{
        contact=e.isPrimary&&e.pointerType!=='mouse'&&e.button===0?{x:e.clientX,y:e.clientY,at:e.timeStamp}:null;
      },{passive:true});
      cover.addEventListener('pointercancel',()=>{contact=null},{passive:true});
   }
   if(icons.length)cover.addEventListener('click',e=>{
      const tap=contact;contact=null;
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      let i=icons.indexOf(e.target.closest('.glyph'));
      // After closing a dialog a moving 3D layer may still target the cover.
      // Preserve keyboard navigation and the spaces between the five icons.
      if(i<0&&e.detail>0&&!e.target.closest('.glyph')){
         // A synthesized click can be snapped toward the larger parent link.
         const near=tap&&e.timeStamp-tap.at<1200&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<24;
         const x=near?tap.x:e.clientX,y=near?tap.y:e.clientY,area=$('.ray-art',zone).getBoundingClientRect();
         if(x<area.left||x>area.right||y<area.top||y>area.bottom)return;
         const hit=document.elementFromPoint(x,y)?.closest('.glyph');
         if(hit)i=icons.indexOf(hit);
         else i=icons.findIndex(g=>{
           const r=g.getBoundingClientRect();
           return r.width>0&&r.height>0&&Math.hypot((x-r.left)/r.width-.5,(y-r.top)/r.height-.5)<.37;
         })
      }
      if(i<0)return;
      const key=tiles[i],link=links.find(a=>a.hash==='#'+key);
      if(!link)return;
      e.preventDefault();e.stopPropagation();mark('');link.focus({preventScroll:true});go(key)
   });
   document.addEventListener('maxr:language',()=>mark(''));
   document.addEventListener('maxr:view',()=>mark(''))
  });
  setPage(cleaned());
})();
