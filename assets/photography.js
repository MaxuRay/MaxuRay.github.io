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
    const isZoom=zoom>1.01;
    stage.classList.toggle('magnified',isZoom);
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
      const refocus=document.activeElement===retry;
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
    loadPhoto(item);show(viewer);thumbnails(i);fullState();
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
    if(e.ctrlKey||e.metaKey||e.altKey)return;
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
  // A fast pan can suppress the next toolbar tap as a native fling on Chromium.
  stage.addEventListener('touchmove',e=>{
    if(zoom>1&&e.cancelable)e.preventDefault();
  },{passive:false});
  const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){
      origin={x:e.clientX,y:e.clientY,px:panX,py:panY,scale:zoom,inside:e.target===large};
      swiped=false;
    }else if(pointers.size===2){pinch={start:distance(),scale:zoom};swiped=true}
  });
  stage.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!origin)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pointers.size===2){
      transform(pinch.scale*distance()/Math.max(1,pinch.start),panX,panY);return;
    }
    if(swiped||origin.scale<=1)return;
    transform(zoom,origin.px+e.clientX-origin.x,origin.py+e.clientY-origin.y);
  });
  stage.addEventListener('pointercancel',()=>{pointers.clear();origin=pinch=null});
  stage.addEventListener('pointerup',e=>{
    pointers.delete(e.pointerId);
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
  let lastPhoto='';
  function rememberGear(e){
    const a=e.target.closest('a[href]');
    if(!a)return;
    const u=new URL(a.href);
    if(u.pathname.split('/').pop()!=='equipment.html')return;
    const focused=shown.find(it=>it.id===lastPhoto);
    const item=focused||shown[0];
    u.searchParams.set('topic',category);u.searchParams.set('view',view);
    if(item)u.searchParams.set('shot',item.id);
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
  const back=new URLSearchParams(location.search);
  const returning=back.get('back')==='gear' && available.includes(back.get('topic'));
  if(returning){
    category=back.get('topic');
    if($$('.view-modes button').some(b=>b.dataset.view===back.get('view')))view=back.get('view');
  }
  render();
  if(returning&&!location.hash){
    lastPhoto=shown.find(it=>it.id===back.get('shot'))?.id||shown[0]?.id||'';
    const clean=new URL(location.href);
    for(const k of ['back','topic','view','shot','offset'])clean.searchParams.delete(k);
    try{history.replaceState(history.state,'',clean)}catch{}
    window.addEventListener('load',()=>requestAnimationFrame(()=>{
      const label=Array.from(album.querySelectorAll('.print')).find(b=>b.dataset.id===lastPhoto);
      if(!label||location.hash)return;
      label.focus({preventScroll:true});
      const offset=Number(back.get('offset'));
      const y=offset>=92&&offset<innerHeight-label.offsetHeight?offset:Math.max(96,(innerHeight-label.offsetHeight)/2);
      window.scrollBy({top:label.getBoundingClientRect().top-y,behavior:'instant'});
    }),{once:true});
  }
})();
