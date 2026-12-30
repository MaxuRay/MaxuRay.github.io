(() => {
  'use strict';
  const {$,$$,pick,icon,htmlEsc:esc,setLabel,go,show,dismiss,routes,quiet}=Maxr;
  const items=MAXR_GALLERY.items;
  const verses=new Map(Object.entries({
  "lane": "楼那么高，电线垂得那么低。",
  "guitar": "头发还没落下来。",
  "sun": "窗边有一长条阴凉。",
  "live": "两个人恰好走在同一拍上。",
  "skyline": "塔吊底下，还有一角旧屋檐。"
}));
  const verse=item=>pick(verses.get(item.id)||'','');
  const topics={all:['全部','All'],city:['城市','City'],stage:['舞台','Stage'],life:['日常','Life'],nature:['自然','Nature'],travel:['旅行','Travel'],other:['其他','Other']};
  const available=Object.keys(topics).filter(key=>key==='all'||items.some(a=>a.category===key));
  const title=item=>pick(...item.title)||item.title[0];
  const description=item=>pick(...item.alt)||title(item);
  const topic=item=>pick(...(topics[item.category]||topics.other));
  const src=(item,small=true)=>!small&&item.id===MAXR_GALLERY.cover?'./assets/portrait.webp':'./assets/photos/'+item.id+(small?'-sm':'')+'.webp';
  const loop=(i,n)=>(i+n)%n;
  const format=n=>String(n).padStart(2,'0');
  const picture=(item,lazy=true)=>'<img width="'+item.width+'" height="'+item.height+'" alt="'+esc(description(item))+'" src="'+src(item)+'" '+(lazy?'loading="lazy" ':'')+'decoding="async" draggable="false">';
  const reel=$('#reel'), album=$('#album'), viewer=$('#viewer'), stage=$('#stage'), strip=$('#strip');
  let feature=0, category='all', view='grid', shown=items.slice(), active=null, scope=[];
  try{if(localStorage.maxrView==='list')view='list'}catch{}

  // The five frames are positioned by distance to the selected work, independent of catalog size.
  function drawReel(motion=false){
    const previous=new Map($$('button',reel).map(el=>[el.dataset.id,el.getBoundingClientRect()]));
    const buttons=new Map($$('button',reel).map(el=>[el.dataset.id,el]));
    const n=Math.min(5,items.length);
    const offsets=n===1?[0]:n===2?[0,1]:n===3?[-1,0,1]:n===4?[-1,0,1,2]:[-2,-1,0,1,2];
    const desired=offsets.map(off=>items[loop(feature+off,items.length)].id);
    const restoreFocus=reel.contains(document.activeElement);
    for(const [id,b] of buttons)if(!desired.includes(id))b.remove();
    reel.dataset.count=n;
    for(const offset of offsets){
      const i=loop(feature+offset,items.length), item=items[i];
      const b=buttons.get(item.id)||document.createElement('button');
      if(!b.isConnected){
        b.dataset.id=item.id;b.innerHTML=picture(item,false);
        b.addEventListener('click',e=>{
          if(e.detail&&suppressClick){suppressClick=false;return}
          if(i===feature)openPhoto(item,items);
          else{feature=i;drawReel(true)}
        });
      }
      b.dataset.offset=offset;b.firstElementChild.alt=description(item);
      b.setAttribute('aria-current',String(!offset));
      b.setAttribute('aria-label',(offset?pick('切换到','Show '):pick('查看大图，','Enlarge '))+title(item));
      b.tabIndex=offset===0?0:-1;
      b.style.order=offset;
      if(!b.isConnected)reel.append(b);
    }
    if(motion&&!quiet.matches){
      for(const el of $$('button',reel)){
        el.getAnimations().forEach(a=>a.cancel());
        const a=previous.get(el.dataset.id),b=el.getBoundingClientRect();
        if(!b.width)continue;
        // Fade the frame that wraps around instead of sliding it across the whole strip.
        if(!a||!a.width||Math.abs(a.x-b.x)>reel.clientWidth*.52){
          el.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'});
        }else{
          const dx=a.x+a.width/2-b.x-b.width/2,dy=a.y+a.height/2-b.y-b.height/2;
          const scale=Math.min(1.9,Math.max(.54,a.height/b.height));
          el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.23,.76,.18,1)'});
        }
      }
    }
    if(restoreFocus)$('[aria-current=true]',reel).focus({preventScroll:true});
    const poem=$('#reel-verse');
    poem.textContent=verse(items[feature]);poem.hidden=!poem.textContent;
    $('#reel-name').textContent=title(items[feature])+' · '+(feature+1)+' / '+items.length+(poem.textContent?'。'+poem.textContent:'');
    $$('.step').forEach(b=>b.hidden=items.length===1);
  }
  function shift(delta){feature=loop(feature+delta,items.length);drawReel(true)}
  $('#reel-prev').onclick=()=>shift(-1);$('#reel-next').onclick=()=>shift(1);
  $('.exhibit').addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}
  });
  let touch=null,suppressClick=false;
  reel.addEventListener('pointerdown',e=>{
    if(e.isPrimary){touch=[e.clientX,e.clientY,e.target.closest('button')];suppressClick=false}
    else touch=null;
  });
  reel.addEventListener('pointercancel',()=>{touch=null});
  reel.addEventListener('pointerup',e=>{
    if(!touch)return;
    const dx=e.clientX-touch[0],dy=e.clientY-touch[1],button=touch[2];touch=null;
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.4){
      suppressClick=true;shift(dx<0?1:-1);
    }else if(e.pointerType==='touch'&&button&&Math.hypot(dx,dy)<9){
      // A browser can drop the compatibility click just after a swipe.
      // Handle the tap once on pointerup and ignore a subsequent synthetic click.
      suppressClick=true;button.click();
    }
  });

  function filters(){
    const host=$('#topics');host.replaceChildren();
    for(const id of available){
      const b=document.createElement('button');b.dataset.key=id;b.textContent=pick(...topics[id]);
      b.onclick=()=>{category=id;lastPhoto='';renderAlbum()};
      host.append(b);
    }
  }
  function rows(list){
    // Choose rows of 2–3 photographs, retaining each frame's natural ratio.
    const out=[];let index=0;
    while(index<list.length){
      const remaining=list.length-index;
      const pair=list.slice(index,index+2).reduce((v,it)=>v+it.width/it.height,0);
      let count=(remaining<=3?remaining:remaining===4?2:pair<2.18?3:2);
      if(remaining===5&&pair>2.55)count=3;
      out.push(list.slice(index,index+count));index+=count;
    }
    return out;
  }
  function renderAlbum(){
    shown=items.filter(it=>category==='all'||it.category===category);
    $$('#topics button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===category)));
    $$('.view-modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    $('.album-count').textContent=shown.length+pick(' 张',shown.length===1?' photo':' photos');
    album.dataset.view=view;
    album.replaceChildren();
    for(const group of rows(shown)){
      const row=document.createElement('div');row.className='album-row';
      for(const item of group){
        const b=document.createElement('button');b.className='print';b.dataset.id=item.id;
        b.style.setProperty('--ratio',item.width/item.height);
        b.setAttribute('aria-label',pick('查看大图，','Enlarge ')+title(item));
        b.innerHTML='<span class="print-thumb">'+picture(item)+'</span><span class="print-title">'+esc(title(item))+'</span><span class="print-category">'+esc(topic(item))+'</span><span class="print-size">'+item.width+' × '+item.height+'</span>'+icon('ne');
        b.onclick=()=>openPhoto(item,shown);
        row.append(b);
      }
      album.append(row);
    }
  }
  $$('.view-modes button').forEach(b=>b.onclick=()=>{
    view=b.dataset.view;
    try{localStorage.maxrView=view}catch{}
    renderAlbum();
  });
  function openPhoto(item,selection){
    scope=selection;go('photo-'+item.id);
  }
  function advance(dx){
    if(scope.length<=1)return;
    const i=loop(scope.indexOf(active)+dx,scope.length);
    go('photo-'+scope[i].id,true);
  }
  function thumbnails(index){
    if(strip.dataset.ids!==scope.map(item=>item.id).join('/')){
      strip.dataset.ids=scope.map(item=>item.id).join('/');
      strip.replaceChildren();
      for(const it of scope){
        const b=document.createElement('button');b.innerHTML=picture(it);
        b.setAttribute('aria-label',title(it));b.onclick=()=>go('photo-'+it.id,true);strip.append(b);
      }
    }
    [...strip.children].forEach((b,i)=>b.setAttribute('aria-current',String(index===i)));
    const b=strip.children[index];
    if(b)strip.scrollTo({left:b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2,behavior:quiet.matches?'instant':'smooth'});
  }
  const pointers=new Map();
  let zoom=1,panX=0,panY=0,origin=null,pinch=null,swiped=false;
  function transform(scale,x=0,y=0){
    if(!photoReady)scale=1;
    zoom=Math.max(1,Math.min(4,scale));
    const maxX=Math.max(0,(large.offsetWidth*zoom-stage.clientWidth)/2);
    const maxY=Math.max(0,(large.offsetHeight*zoom-stage.clientHeight)/2);
    panX=Math.min(maxX,Math.max(-maxX,x));panY=Math.min(maxY,Math.max(-maxY,y));
    large.style.transform='translate3d('+panX+'px,'+panY+'px,0) scale('+zoom+')';
    const isZoom=zoom>1.001;
    stage.classList.toggle('magnified',isZoom);syncMagnification();
    if($('#zoom').dataset.active!==String(isZoom)){
      $('#zoom').dataset.active=String(isZoom);$('#zoom').innerHTML=icon(isZoom?'reduce':'zoom');
      setLabel($('#zoom'),isZoom?pick('适应窗口','Fit image'):pick('放大','Zoom in'));
      $('#zoom').setAttribute('aria-pressed',String(isZoom));
    }
  }
  function toggleZoom(x=0,y=0){if(zoom>1)transform(1);else transform(2.25,-x*1.25,-y*1.25)}
  let large=$('#large');
  let opener=null;
  let loadId=0,photoReady=false;
  const notice=document.createElement('div'),feedback=document.createElement('span'),retry=document.createElement('button');
  notice.className='photo-notice';notice.hidden=true;
  feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  retry.type='button';retry.id='retry-photo';
  notice.append(feedback,retry);stage.after(notice);
  function loadPhoto(item){
    const id=++loadId,image=new Image(),zoomBtn=$('#zoom');
    const current=()=>id===loadId&&viewer.open&&active===item;
    // Disabling the focused button can send the next keystroke outside the dialog.
    const fromZoom=document.activeElement===zoomBtn;
    if(fromZoom)viewer.focus({preventScroll:true});
    photoReady=false;zoomBtn.disabled=true;
    pointers.clear();origin=pinch=null;transform(1);
    large.alt=description(item);large.width=item.width;large.height=item.height;
    large.hidden=false;large.src=src(item);stage.classList.add('preview-only');
    large.onerror=()=>{if(current()&&!photoReady)large.hidden=true};
    const wasRetry=document.activeElement===retry;
    retry.textContent=pick('重试','Retry');retry.hidden=!wasRetry;
    retry.setAttribute('aria-disabled','true');
    notice.hidden=false;
    feedback.textContent=pick('正在加载大图…','Loading full image…');
    image.onload=()=>{
      if(!current())return;
      const refocus=document.activeElement===retry||(fromZoom&&document.activeElement===viewer);
      large.onerror=null;image.id='large';image.alt=description(item);image.draggable=false;
      image.width=item.width;image.height=item.height;large.replaceWith(image);large=image;
      photoReady=true;stage.classList.remove('preview-only');zoomBtn.disabled=false;
      notice.hidden=true;feedback.textContent='';transform(1);
      if(refocus)zoomBtn.focus({preventScroll:true});
      if(!quiet.matches)large.animate({opacity:[.55,1]},{duration:180});
    };
    image.onerror=()=>{
      if(!current())return;
      retry.hidden=false;retry.removeAttribute('aria-disabled');
      feedback.textContent=pick('大图加载失败','Full image unavailable');
    };
    image.src=src(item,false);
  }
  retry.onclick=()=>{if(active&&viewer.open&&!retry.hasAttribute('aria-disabled'))loadPhoto(active)};


  function displayPhoto(item){
    active=item;lastPhoto=item.id;
    if(!scope.includes(item))scope=items;
    const i=scope.indexOf(item);
    $('#viewer-title').textContent=title(item);$('#viewer-cat').textContent=topic(item);
    $('#photo-count').textContent=format(i+1)+' / '+format(scope.length);
    $('#resolution').textContent=item.width+' × '+item.height;
    $$('.viewport .icon-btn').forEach(btn=>btn.hidden=scope.length===1);
    if(!viewer.open)opener=document.activeElement?.closest('#reel button,#album .print');
    loadPhoto(item);show(viewer);thumbnails(i);fullState();updatePrint(item,i);
    document.title=title(item)+pick(' | 摄影 | Maxr',' | Photography | Maxr');
  }
  routes.push(hash=>{
    if(!hash.startsWith('photo-'))return false;
    const item=items.find(it=>it.id===hash.slice(6));
    if(!item)return false;
    displayPhoto(item);return true;
  });
  viewer.addEventListener('close',()=>{
    if(viewer.open)return;
    if(!$('dialog[open]')){
      const valid=opener?.isConnected&&opener.getClientRects().length&&!opener.disabled;
      const card=valid?opener:Array.from(album.querySelectorAll('.print')).find(b=>b.dataset.id===active?.id);
      const target=card||$('#collection-title');
      if(!card)target.tabIndex=-1;
      target.focus({preventScroll:true});
      const rect=target.getBoundingClientRect();
      if(rect.bottom<=0||rect.top>=innerHeight)target.scrollIntoView({block:'center',behavior:'instant'});
    }
    opener=null;
    ++loadId;notice.hidden=true;photoReady=false;large.onerror=null;active=null;scope=[];large.removeAttribute('src');pointers.clear();
    document.title=pick('摄影 | Maxr','Photography | Maxr');
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  });
  $('.prev',viewer).onclick=()=>advance(-1);$('.next',viewer).onclick=()=>advance(1);
  $('#zoom').onclick=()=>toggleZoom();
  function fullState(){
    $('#full').hidden=!document.fullscreenEnabled;
    const on=!!document.fullscreenElement;
    setLabel($('#full'),on?pick('退出全屏','Exit fullscreen'):pick('全屏','Fullscreen'));
    $('#full').innerHTML=icon(on?'collapse':'expand');
  }
  document.addEventListener('fullscreenchange',fullState);
  $('#full').onclick=async()=>{
    // Keep the viewer's own controls and image above the dialog backdrop on WebKit.
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await $('.view-shell', viewer).requestFullscreen();
    }catch{$('#full').hidden=true}
  };
  viewer.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
    switch(e.key){
      case 'ArrowRight':advance(1);break;
      case 'ArrowLeft':advance(-1);break;
      case 'Home':go('photo-'+scope[0].id,true);break;
      case 'End':go('photo-'+scope.at(-1).id,true);break;
      case '+':case '=':transform(zoom+.5,panX,panY);break;
      case '-':transform(zoom-.5,panX,panY);break;
      case '0':transform(1);break;
      case 'f':case 'F':if(!$('#full').hidden)$('#full').click();break;
      default:return;
    }
    e.preventDefault();
  });
  // Keep image gestures local so a native fling cannot swallow the next tap.
  stage.addEventListener('touchmove',e=>{
    if(pointers.size&&e.cancelable)e.preventDefault();
  },{passive:false});
  const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){
      origin={x:e.clientX,y:e.clientY,px:panX,py:panY,scale:zoom,inside:e.target===large};
      swiped=false;
    }else if(pointers.size===2){pinch={start:distance(),scale:zoom,centre:midpoint(),x:panX,y:panY};swiped=true}
  });
  stage.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!origin)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pointers.size===2){
      const scale=Math.max(1,Math.min(4,pinch.scale*distance()/Math.max(1,pinch.start)));
      const centre=midpoint(),ratio=scale/pinch.scale;
      transform(scale,centre.x-(pinch.centre.x-pinch.x)*ratio,centre.y-(pinch.centre.y-pinch.y)*ratio);return;
    }
    if((swiped&&!origin.afterPinch)||origin.scale<=1)return;
    transform(zoom,origin.px+e.clientX-origin.x,origin.py+e.clientY-origin.y);
  });
  stage.addEventListener('pointercancel',()=>{pointers.clear();origin=pinch=null});
  stage.addEventListener('pointerup',e=>{
    pointers.delete(e.pointerId);
    if(pinch&&pointers.size===1){
      const remaining=pointers.values().next().value;
      pinch=null;
      origin={x:remaining.x,y:remaining.y,scale:zoom,px:panX,py:panY,afterPinch:true};
    }
    if(pointers.size||!origin)return;
    const o=origin;origin=pinch=null;
    if(swiped)return;
    const dx=e.clientX-o.x,dy=e.clientY-o.y;
    if(o.scale===1&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25)advance(dx<0?1:-1);
    else if(o.scale===1&&dy>110&&dy>Math.abs(dx)*1.5)dismiss();
    else if(Math.hypot(dx,dy)<7){
      if(!o.inside&&o.scale===1){dismiss();return}
      const r=stage.getBoundingClientRect();
      toggleZoom(o.x-r.left-r.width/2,o.y-r.top-r.height/2);
    }
  });
  window.addEventListener('resize',()=>{if(viewer.open)transform(zoom,panX,panY)});
/* Works stay uncropped at rest. All dimensions and captions come from the album. */
  function midpoint(){
    const [a,b]=pointers.values(),r=stage.getBoundingClientRect();
    return {x:(a.x+b.x-r.width)/2-r.left,y:(a.y+b.y-r.height)/2-r.top}
  }
  const printTools=(()=>{
    const shell=$('.view-shell',viewer),bar=$('.view-controls',shell),view=$('.viewport',shell),footer=$('.viewer-bottom',shell);
    const arrow=(d)=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
    const help=arrow('<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5h1M11.9 7.6h.2"/>');
    const eye=arrow('<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>');
    const panel=arrow('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M6 6.5h.2M9 6.5h.2"/>');
    const btn=(id,cls,label,markup,shortcut)=>{
      const el=document.createElement('button');el.id=id;el.className=cls;el.type='button';el.innerHTML=markup;
      setLabel(el,label);
      if(shortcut){el.setAttribute('aria-keyshortcuts',shortcut);el.title=label+'  ·  '+shortcut}
      return el
    };
    const info=btn('print-info','icon-btn',pick('作品信息','Photo details'),help,'I');
    const hide=btn('print-quiet','icon-btn',pick('沉浸看图','Hide controls'),eye,'H');
    const back=btn('print-return','quiet-return',pick('显示工具栏','Show controls'),panel,'H');
    bar.prepend(info);$('#full',bar).before(hide);view.append(back);back.hidden=true;
    const card=document.createElement('aside');card.id='print-card';card.hidden=true;
    card.setAttribute('aria-label',pick('作品信息','Photo details'));card.tabIndex=0;
    card.innerHTML='<div class="print-index"></div><h3></h3><p class="print-line" lang="zh-CN"></p><p class="print-description"></p><dl><div><dt>'+pick('画幅','Frame')+'</dt><dd class="print-ratio"></dd></div><div><dt>'+pick('尺寸','Dimensions')+'</dt><dd class="frame-pixels"></dd></div></dl>';
    const close=btn('print-close','',pick('收起作品信息','Close photo details'),icon('cross'));
    card.prepend(close);view.after(card);
    info.setAttribute('aria-controls','print-card');info.setAttribute('aria-expanded','false');
    const dock=document.createElement('div');dock.id='magnification';dock.setAttribute('role','group');dock.setAttribute('aria-label',pick('图片缩放','Magnification'));
    const minus=btn('print-minus','',pick('缩小','Zoom out'),arrow('<path d="M6 12h12"/>'),'-');
    const plus=btn('print-plus','',pick('放大一级','Zoom in one step'),arrow('<path d="M6 12h12M12 6v12"/>'),'+');
    const fit=btn('print-fit','',pick('适应窗口','Fit image'),'1×','0');
    dock.append(minus,fit,plus);footer.append(dock);
    const res=$('#resolution');
    const numbers=document.createElement('div');numbers.className='frame-numbers';footer.prepend(numbers);numbers.append($('#photo-count'),res);
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const snapped=()=>shell.classList.contains('quiet-view');
    function realign(){
      if(!viewer.open)return;
      transform(zoom,panX,panY);
      const current=$('[aria-current="true"]',strip);
      if(current&&!snapped())strip.scrollLeft=current.offsetLeft-(strip.clientWidth-current.offsetWidth)/2
    }
    function details(on,focusButton=false){
      card.hidden=!on;shell.classList.toggle('with-print',on);
      info.setAttribute('aria-expanded',String(on));
      if(focusButton)info.focus({preventScroll:true});
      if(on){
        card.scrollTop=0;
        if(!quiet.matches)card.animate([{opacity:.25,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'})
      }
      realign()
    }
    function clean(on,move=true){
      details(false);shell.classList.toggle('quiet-view',on);back.hidden=!on;
      if(move)(on?back:hide).focus({preventScroll:true});
      realign()
    }
    function translateTools(){
      for(const [b,cn,english] of [[info,'作品信息','Photo details'],[hide,'沉浸看图','Hide controls'],[back,'显示工具栏','Show controls'],[close,'收起作品信息','Close photo details'],[minus,'缩小','Zoom out'],[plus,'放大一级','Zoom in one step'],[fit,'适应窗口','Fit image']]){
         const label=pick(cn,english),key=b.getAttribute('aria-keyshortcuts');
         setLabel(b,label);b.title=label+(key?'  ·  '+key:'')
      }
      card.setAttribute('aria-label',pick('作品信息','Photo details'));
      dock.setAttribute('aria-label',pick('图片缩放','Magnification'));
      const terms=$$('dt',card);
      terms[0].textContent=pick('画幅','Frame');terms[1].textContent=pick('尺寸','Dimensions');
      if(viewer.open&&active)apply(active,scope.indexOf(active))
    }
    document.addEventListener('maxr:language',translateTools);
    function magnification(){
      const scale=Number(zoom.toFixed(2))+'×';
      if(fit.textContent!==scale){
        fit.textContent=scale;
        setLabel(fit,scale+pick('，适应窗口',', fit image'));fit.title=pick('适应窗口','Fit image')+'  ·  0'
      }
      if(shell.dataset.scaled!==String(zoom>1.001))shell.dataset.scaled=String(zoom>1.001);
      if(zoom<=1.001&&dock.contains(document.activeElement)&&!dock.getClientRects().length&&photoReady)$('#zoom').focus({preventScroll:true});
      for(const b of [minus,fit,plus]){
        const off=(!photoReady||(b===plus?zoom>=4:zoom<=1));
        if(b.getAttribute('aria-disabled')!==String(off))b.setAttribute('aria-disabled',String(off))
      }
    }
    function apply(item,i){
      $('.print-index',card).textContent=format(i+1)+'  /  '+topic(item);
      $('h3',card).textContent=title(item);
      const line=$('.print-line',card);line.textContent=verse(item);line.hidden=!line.textContent;
      $('.print-description',card).textContent=description(item);
      const g=gcd(item.width,item.height);
      $('.print-ratio',card).textContent=(item.width===item.height?pick('方形','Square'):item.width>item.height?pick('横幅','Landscape'):pick('竖幅','Portrait'))+(item.width/g<=32?'  '+item.width/g+' ∶ '+item.height/g:'');
      $('.frame-pixels',card).textContent=item.width+' × '+item.height+' px';
      card.scrollTop=0;
      for(const [sel,dir,label]of [['.prev',-1,pick('上一张','Previous')],['.next',1,pick('下一张','Next')]]){
        const dest=scope[loop(i+dir,scope.length)];
        $(sel,viewer).title=label+' · '+title(dest)
      }
      for(const [n,child]of [...strip.children].entries())child.title=title(scope[n]);
      magnification()
    }
    function step(n){
      const next=Math.min(4,Math.max(1,zoom+n));
      transform(next,panX*next/zoom,panY*next/zoom)
    }
    minus.onclick=()=>step(-.5);plus.onclick=()=>step(.5);fit.onclick=()=>transform(1);
    info.onclick=()=>details(card.hidden);close.onclick=()=>details(false,true);
    hide.onclick=()=>clean(true);back.onclick=()=>clean(false);
    function backOne(){
      if(snapped()){clean(false);return true}
      if(!card.hidden){details(false,true);return true}
      return false
    }
    viewer.addEventListener('cancel',e=>{if(backOne()){e.preventDefault();e.stopImmediatePropagation()}},true);
    viewer.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
      const key=e.key.toLowerCase();
      if(key==='escape'){
        if(document.fullscreenElement||!backOne())return
      }else if(key==='i'&&!e.repeat){
        if(snapped())clean(false);details(card.hidden,true)
      }else if(key==='h'&&!e.repeat)clean(!snapped());
      else if(e.shiftKey&&zoom>1&&['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
        const dx=key==='arrowleft'?1:key==='arrowright'?-1:0;
        const dy=key==='arrowup'?1:key==='arrowdown'?-1:0;
        transform(zoom,panX+dx*stage.clientWidth*.14,panY+dy*stage.clientHeight*.14)
      }else return;
      e.preventDefault();e.stopPropagation()
    },true);
    viewer.addEventListener('close',()=>{if(!viewer.open)clean(false,false)});
    if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(viewer.open&&photoReady)transform(zoom,panX,panY)}).observe(stage);
    return {apply,magnification}
  })();
  function syncMagnification(){printTools.magnification()}
  function updatePrint(item,i){printTools.apply(item,i)}
  let lastPhoto='';
  function rememberGear(e){
    const a=e.target.closest('a[href]');
    if(!a)return;
    const u=new URL(a.href);
    if(u.pathname.split('/').pop()!=='equipment.html')return;
    const focused=shown.find(it=>it.id===lastPhoto);
    const item=focused||shown[0];
    // Keep the selection on this history entry only, including browsers that rebuild the page.
    if(e.type==='click'&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
      try{history.replaceState({...history.state,maxrAlbum:{category,view,lastPhoto}},'')}catch{}
    }
    u.searchParams.set('topic',category);u.searchParams.set('view',view);
    // The top navigation returns to the page header, not an unseen first print.
    if(!a.matches('.equipment-link')){
      u.searchParams.delete('shot');u.searchParams.delete('offset');
      a.href=u.href;
      return;
    }
    if(focused){
      u.searchParams.set('shot',focused.id);u.searchParams.delete('returnTo');
    }else{
      u.searchParams.delete('shot');u.searchParams.delete('offset');u.searchParams.set('returnTo','kit');
    }
    const label=Array.from(album.querySelectorAll('.print')).find(b=>b.dataset.id===item?.id);
    if(label){
      const y=Math.round(label.getBoundingClientRect().top);
      if(y>=0&&y<innerHeight)u.searchParams.set('offset',y);else u.searchParams.delete('offset');
    }
    a.href=u.href;
  }
  for(const kind of ['click','auxclick','contextmenu'])document.addEventListener(kind,rememberGear,true);
  function render(){
    filters();renderAlbum();drawReel();
    if(active&&viewer.open){
      retry.textContent=pick('重试','Retry');
      if(!notice.hidden)feedback.textContent=retry.hasAttribute('aria-disabled')?pick('正在加载大图…','Loading full image…'):pick('大图加载失败','Full image unavailable');
    }
  }
  document.addEventListener('maxr:language',render);
  const savedAlbum=history.state?.maxrAlbum;
  window.addEventListener('pageshow',()=>{
    if(!history.state?.maxrAlbum)return;
    const state={...history.state};
    delete state.maxrAlbum;
    try{history.replaceState(state,'')}catch{}
  });
  const back=new URLSearchParams(location.search);
  const returning=back.get('back')==='gear' && available.includes(back.get('topic'));
  if(returning){
    category=back.get('topic');
    if($$('.view-modes button').some(b=>b.dataset.view===back.get('view')))view=back.get('view');
  }else if(savedAlbum&&available.includes(savedAlbum.category)){
    category=savedAlbum.category;
    if(['grid','list'].includes(savedAlbum.view))view=savedAlbum.view;
    lastPhoto=items.find(it=>it.id===savedAlbum.lastPhoto)?.id||'';
  }
  render();
  if(returning&&(!location.hash||/^#gear(?:-[a-z0-9-]+)?$/i.test(location.hash))){
    lastPhoto=shown.find(it=>it.id===back.get('shot'))?.id||'';
    const clean=new URL(location.href);
    for(const k of ['back','topic','view','shot','offset'])clean.searchParams.delete(k);
    try{history.replaceState(history.state,'',clean)}catch{}
    if(back.has('shot'))window.addEventListener('load',()=>requestAnimationFrame(()=>{
      const label=Array.from(album.querySelectorAll('.print')).find(b=>b.dataset.id===lastPhoto);
      if(!label||location.hash)return;
      label.focus({preventScroll:true});
      const offset=Number(back.get('offset'));
      const y=offset>=92&&offset<innerHeight-label.offsetHeight?offset:Math.max(96,(innerHeight-label.offsetHeight)/2);
      window.scrollBy({top:label.getBoundingClientRect().top-y,behavior:'instant'});
    }),{once:true});
  }
})();

// The camera index belongs to the photo collection. Only mount the interactive drawings near it.
;(() => {
  const gear=document.getElementById('gear');
  if(!gear?.querySelector('#kit-stage'))return;
  const doc=document.documentElement,box=gear.querySelector('#kit-stage'),open=gear.querySelector('.equipment-link');
  const caption=gear.querySelector('.kit-loading'),retry=gear.querySelector('#kit-retry');
  const origin=location.protocol==='file:'?'*':location.origin;
  const en=()=>doc.lang.startsWith('en'),mode=()=>doc.dataset.theme==='dark'?'1':'0';
  const key=hash=>/^#gear-([a-z0-9-]{1,48})$/i.exec(hash)?.[1]||'';
  const inside=()=>location.hash==='#gear'||!!key(location.hash);
  let frame,language,active=key(location.hash),held=false,timer,observer;
  function syncLink(){
    const target=new URL(open.href);
    target.hash=active;
    target.searchParams.set('lang',en()?'en':'zh');
    target.searchParams.set('mode',mode());
    open.setAttribute('href','./equipment.html'+target.search+target.hash);
  }
  function tell(extra={}){
    frame?.contentWindow?.postMessage({type:'maxr:photo-view',theme:mode(),...extra},origin);
  }
  function mount(force=false){
    if(frame&&!force)return;
    observer?.disconnect();
    clearTimeout(timer);
    language=en();syncLink();
    const target=new URL(open.href);
    for(const k of ['topic','view','shot','offset','back'])target.searchParams.delete(k);
    target.searchParams.set('embed','1');
    if(held)target.searchParams.set('held','1');
    frame?.remove();
    frame=document.createElement('iframe');
    frame.id='kit-view';
    frame.title=language?'Camera kit and lens controls':'相机包与镜头互动图鉴';
    frame.src=target.href;
    frame.setAttribute('aria-labelledby','gear-title');
    box.setAttribute('aria-busy','true');
    caption.hidden=false;retry.hidden=true;
    box.append(frame);
    timer=setTimeout(()=>{
      box.removeAttribute('aria-busy');caption.hidden=true;retry.hidden=false;
    },10000);
  }
  function anchor(){
    if(!inside())return;
    const requested=key(location.hash);
    if(requested)active=requested;
    syncLink();
    if(!frame)mount();
    else if(requested)tell({model:requested});
    if(requested)requestAnimationFrame(()=>{if(inside())gear.scrollIntoView({block:'start',behavior:'instant'})});
  }
  window.addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||(e.origin!==location.origin&&!(location.protocol==='file:'&&e.origin==='null'))||e.data?.type!=='maxr:kit')return;
    const data=e.data;
    if(data.ready){
      clearTimeout(timer);box.removeAttribute('aria-busy');caption.hidden=true;retry.hidden=true;tell();
    }
    if(typeof data.held==='boolean')held=data.held;
    if(typeof data.model!=='string'||!/^[a-z0-9-]{1,48}$/.test(data.model))return;
    active=data.model;syncLink();
    if(!data.selected||document.querySelector('dialog[open]'))return;
    const url=new URL(location.href);url.hash='gear-'+active;
    try{history.replaceState(history.state,'',url)}catch{}
  });
  retry.onclick=()=>mount(true);
  window.addEventListener('hashchange',anchor);
  new MutationObserver(()=>{
    syncLink();
    if(!frame)return;
    if(language!==en())mount(true);
    else tell();
  }).observe(doc,{attributes:true,attributeFilter:['lang','data-theme']});
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))mount()},{rootMargin:'480px 0px'});
    observer.observe(gear);
  }else mount();
  gear.addEventListener('focusin',()=>mount());
  for(const link of document.querySelectorAll('a[href="#gear"]'))link.addEventListener('click',()=>mount());
  anchor();
})();
