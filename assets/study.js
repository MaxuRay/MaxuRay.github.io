(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const items = window.MAXR_GALLERY.items;
  const find = id => items.find(p => p.id === id);
  const deck = $('#reel'), album = $('#album'), positions = $('#positions');
  const verses = {
    lane: 'The towers rise. The wires hang low.',
    guitar: 'His hair has yet to fall.',
    sun: 'A long strip of shade by the window.',
    live: 'Two strangers in step, for a beat.',
    skyline: 'An old roof still peeks out beneath the crane.'
  };
  const en = () => document.documentElement.lang.startsWith('en');
  const pad = i => String(i).padStart(2,'0');
  function label(tag, text, language) {
    const span = document.createElement(tag);
    span.lang = language;
    span.textContent = text;
    return span;
  }
  function title(el, photo) {
    el.dataset.work = photo.id;
    el.replaceChildren(label('span',photo.title[0],'zh-CN'),label('i',photo.title[1],'en'));
  }
  function change(id) {
    const target = deck.querySelector('[data-id="'+id+'"]');
    if(target && target.dataset.offset!=='0') target.click();
  }
  for (const [n,photo] of items.entries()) {
    const b = document.createElement('button');
    b.type='button';
    b.dataset.id=photo.id;
    // A horizontal swipe can suppress the browser's next synthetic click.
    // Selecting an already active frame is a no-op, even if both events fire.
    let down;
    b.addEventListener('pointerdown',e=>{
      down=e.pointerType==='touch'&&e.isPrimary?[e.clientX,e.clientY]:null;
    });
    b.addEventListener('pointercancel',()=>{down=null});
    b.addEventListener('pointerup',e=>{
      if(down && Math.hypot(e.clientX-down[0],e.clientY-down[1])<9) change(photo.id);
      down=null;
    });
    b.addEventListener('click',()=>change(photo.id));
    b.textContent=pad(n+1);
    positions.append(b);
  }
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  let last;
  function refresh() {
    const center = deck.querySelector('[data-offset="0"]');
    if(!center) return;
    const photo=find(center.dataset.id);
    deck.style.setProperty('--ratio',photo.width/photo.height);
    for (const card of deck.querySelectorAll('button')) {
      const image=card.querySelector('img');
      card.getAnimations().filter(a=>!a.transitionProperty).forEach(a=>a.cancel());
      if(card===center && !image.dataset.full) {
        image.dataset.full='true';
        image.src='./assets/photos/'+photo.id+'.webp';
        image.fetchPriority='high';
      }
    }
    for(const button of positions.children) {
      button.setAttribute('aria-pressed',String(button.dataset.id===photo.id));
      button.setAttribute('aria-label',find(button.dataset.id).title[en()?1:0]);
    }
    title($('#photos-title'),photo);
    $('#line').textContent=en()?verses[photo.id]:$('#reel-verse').textContent;
    if(last && last!==photo.id && !motion.matches) {
      $('.print-caption').animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'});
    }
    last=photo.id;
  }
  function captionAlbum(){
    for(const b of album.querySelectorAll('.print')){
      const pic=find(b.dataset.id);
      if(album.dataset.view==='grid'){
        title(b.querySelector('.print-title'),pic);
        b.dataset.number=pad(items.indexOf(pic)+1);
      }
    }
  }
  new MutationObserver(refresh).observe(deck,{attributes:true,attributeFilter:['data-offset'],subtree:true,childList:true});
  new MutationObserver(captionAlbum).observe(album,{childList:true});
  window.addEventListener('maxr:language',refresh);
  refresh();captionAlbum();
  document.addEventListener('keydown', e=>{
    if(e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const rect=deck.getBoundingClientRect();
    if(rect.bottom<innerHeight*.22 || rect.top>innerHeight*.8)return;
    e.preventDefault();
    $(e.key==='ArrowLeft'?'#reel-prev':'#reel-next').click();
  });
})();
