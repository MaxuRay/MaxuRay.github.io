(()=>{
  'use strict';
  const {$,$$,routes,go,english,pick,quiet}=Maxr;
  const home=$('#software'),bar=$('.shelf'),fam=$('#family'),lab=$('#lab'),doc=document.documentElement;
  const tools=new Set(['rayorder','raydisk','raycore','rayguard','rayport','oneray']);
  const old={letters:'timeline',ideas:'tide',releases:'iterations','pta-copy':'pta',onerayfamily:'family',history:'timeline',experiments:'lab'};
  const parts=new Set(['family','work','iterations','timeline','family-ui','letters','highlights','lab','tide','pta','software','top','']);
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
    const view=isProduct?productBase:isLab?'lab':['','top','software','about','contact'].includes(actual)||!parts.has(actual)?'software':'family';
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
   $$('.glyph',zone).slice(0,5).forEach((g,i)=>{
      const key=tiles[i],link=links.find(a=>a.hash==='#'+key);
      g.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')mark(key)});
      g.addEventListener('pointerleave',()=>mark(''));
      g.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();mark('');link.focus({preventScroll:true});go(key)});
   });
   document.addEventListener('maxr:language',()=>mark(''));
   document.addEventListener('maxr:view',()=>mark(''))
  });
  setPage(cleaned());
})();
