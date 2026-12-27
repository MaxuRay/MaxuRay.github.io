/* Shared navigation, language, accessibility and deep links. No network dependency. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (sel,base=document)=>base.querySelector(sel);
  const $$ = (sel,base=document)=>Array.from(base.querySelectorAll(sel));
  const page = root.dataset.page;
  const local = location.protocol==='file:';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const english = ()=>root.lang==='en';
  const pick = (zh,en)=>english()?en:zh;
  const icon = name=>'<svg class="ico i-'+name+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+name+'"></use></svg>';
  const themeBtn=$('.theme'), langBtn=$('.lang'), menu=$('.menu-trigger'), nav=$('#main-nav');
  let returnFocus=null, toastTimer=0;
  const setLabel=(el,label)=>{el.setAttribute('aria-label',label);el.title=label};
  const store=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
  const htmlEsc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));

  function localLinks(){
    if(!local)return;
    // A file:// page may have a separate storage partition for every document.
    for(const a of $$('a[href^="./"][href*=".html"]')){
      const [base,anchor]=a.getAttribute('href').split('#');
      a.setAttribute('href',base.split('?')[0]+'?lang='+pick('zh','en')+'&mode='+(root.dataset.theme==='dark'?1:0)+(anchor?'#'+anchor:''));
    }
  }
  function theme(){
    const dark=root.dataset.theme==='dark';
    $('meta[name="theme-color"]').content=dark?'#101114':'#ffffff';
    setLabel(themeBtn,dark?pick('切换至浅色模式','Switch to light mode'):pick('切换至深色模式','Switch to dark mode'));
    localLinks();
  }
  function translate(){
    const en=english();
    $$('[data-en]').forEach(node=>{
      node.dataset.zh??=node.textContent;
      node.textContent=en?node.dataset.en:node.dataset.zh;
    });
    $$('[data-label-en]').forEach(node=>{
      node.dataset.labelZh??=node.getAttribute('aria-label');
      node.setAttribute('aria-label',en?node.dataset.labelEn:node.dataset.labelZh);
    });
    langBtn.textContent=en?'中文':'EN';
    theme();
    document.dispatchEvent(new Event('maxr:language'));
  }
  function setMenu(open){
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',()=>setMenu(false));
  document.addEventListener('click',e=>{if(!e.target.closest('.mast'))setMenu(false)});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))setMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}
  });
  matchMedia('(max-width: 900px)').addEventListener('change',()=>setMenu(false));
  langBtn.addEventListener('click',()=>{
    root.lang=english()?'zh-CN':'en';
    store('maxrLang',pick('zh','en'));translate();
  });
  themeBtn.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    store('maxrDark',root.dataset.theme==='dark'?'1':'0');theme();
  });
  window.addEventListener('pageshow',e=>{
    if(!e.persisted||local)return;
    try{
      if(localStorage.maxrLang)root.lang=localStorage.maxrLang==='en'?'en':'zh-CN';
      if(localStorage.maxrDark)root.dataset.theme=localStorage.maxrDark==='1'?'dark':'light';
      translate();
    }catch{}
  });

  function notice(s){
    const box=$('#notice');box.textContent=s;box.classList.add('visible');
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('visible'),2300);
  }
  async function copyLink(button){
    const d=button.closest('dialog')||document.body;
    const done=pick('链接已复制','Link copied');
    const msg=local?pick('链接已复制，仅在本机有效','Local preview links only work on this computer'):done;
    const label=button.querySelector('.copy-message');
    try{
      if(!navigator.clipboard)throw new Error('fallback');
      await navigator.clipboard.writeText(location.href);
    }catch{
      const input=document.createElement('textarea');
      input.value=location.href;input.readOnly=true;input.style.cssText='position:fixed;width:2px;height:2px;opacity:0';
      d.append(input);input.select();
      let copied=false;
      try{copied=document.execCommand('copy')}catch{}
      input.remove();button.focus({preventScroll:true});
      if(!copied){window.prompt(pick('请手动复制下方链接','Copy this link'),location.href);return}
    }
    if(label){label.textContent=msg;label.classList.add('show');clearTimeout(button.timer);button.timer=setTimeout(()=>label.classList.remove('show'),2300)}
    else notice(msg);
  }

  // One history entry per dialog, even when paging through a whole set of photos.
  const routes=[];
  function show(dialog){
    if(dialog.open)return;
    const previous=$('dialog[open]');
    if(previous)previous.close();
    if(!previous)returnFocus=document.activeElement;
    dialog.showModal();dialog.scrollTop=0;
  }
  function route(){
    const hash=location.hash.slice(1);
    for(const fn of routes)if(fn(hash))return;
    const d=$('dialog[open]');
    if(d)d.close();
  }
  function go(hash,replace=false){
    if(location.hash==='#'+hash){route();return}
    const state={...history.state,modal:true};
    if(replace)history.replaceState(history.state,'','#'+hash);
    else history.pushState(state,'','#'+hash);
    route();
  }
  function dismiss(){
    if(history.state?.modal){history.back();return}
    history.replaceState(null,'',location.pathname+location.search);
    route();
  }
  $$('dialog').forEach(d=>{
    d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    d.addEventListener('click',e=>{
      if(e.target.closest('[data-close]'))dismiss();
      else if(e.target===d){
        const r=d.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
      }
    });
    d.addEventListener('close',()=>{
      if(!$('dialog[open]')&&returnFocus?.isConnected){
        const target=returnFocus.getClientRects().length?returnFocus:menu;
        target.focus({preventScroll:true});
      }
    });
  });
  document.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(e.target.closest('[data-about]')){e.preventDefault();go('about')}
    const copy=e.target.closest('[data-copy]');
    if(copy)copyLink(copy);
  });
  routes.push(key=>{
    if(key==='about'||key==='contact'){show($('#about'));return true}
    return false;
  });
  if(page==='index'){
    // Old public bookmarks continue to land on the matching sections.
    routes.push(key=>{
      const target={photos:'photography.html#collection',gear:'photography.html#gear',work:'software.html#work',ideas:'software.html#ideas','family-ui':'software.html#family-ui',timeline:'software.html#timeline'}[key];
      if(typeof target==='string'){location.replace('./'+target);return true}
      return false;
    });
  }
  window.addEventListener('hashchange',route);
  window.addEventListener('DOMContentLoaded',route);
  window.Maxr={$, $$, page, quiet, english, pick, icon, setLabel, htmlEsc, go, show, dismiss, routes, notice, localLinks};
  translate();
})();
