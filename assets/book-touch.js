(()=>{
 'use strict';
 const {$,$$,quiet,english}=Maxr,doc=document.documentElement;
 const easing='cubic-bezier(.2,.78,.16,1)', active=new WeakMap();
 function animate(el,frames,ms=390,delay=0){
   if(!el||quiet.matches||!el.animate)return;
   const prior=active.get(el);if(prior)prior.cancel();
   const run=el.animate(frames,{duration:ms,easing,delay,fill:'backwards'});
   active.set(el,run)
 }
 let handover=false,transition;
 const theme=$('.theme');
 theme?.addEventListener('click',e=>{
    if(handover||quiet.matches||!document.startViewTransition)return;
    e.preventDefault();e.stopImmediatePropagation();
    transition?.skipTransition();
    const r=theme.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
    doc.dataset.wipe='on';
    let sent=false;
    const apply=()=>{if(sent)return;sent=true;handover=true;try{theme.click()}finally{handover=false}};
    try{
      const v=document.startViewTransition(apply);transition=v;
      v.ready.then(()=>doc.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},{duration:485,easing,pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
      v.finished.catch(apply).finally(()=>{if(transition===v){delete doc.dataset.wipe;transition=null}})
    }catch{delete doc.dataset.wipe;apply()}
 },true);
 $$('#topics,#groups,.view-modes').forEach(el=>el.classList.add('motion-rail'));
 function indicators(){
   for(const rail of $$('.motion-rail')){
     const item=$('[aria-current="page"],[aria-pressed="true"],[aria-selected="true"]',rail);
     if(!item||!rail.offsetWidth)continue;
     const css=rail.style;
     css.setProperty('--mx',item.offsetLeft+'px');css.setProperty('--my',item.offsetTop+'px');
     css.setProperty('--mw',item.offsetWidth+'px');css.setProperty('--mh',item.offsetHeight+'px');
     if(!rail.classList.contains('ready'))requestAnimationFrame(()=>rail.classList.add('ready'));
   }
 }
 const observe=new ResizeObserver(indicators);
 const track=new MutationObserver(indicators);
 for(const el of $$('.motion-rail')){
   observe.observe(el);track.observe(el,{attributes:true,subtree:true,attributeFilter:['aria-pressed','aria-current','aria-selected'],childList:true})
 }
 indicators();document.fonts.ready.then(indicators);document.addEventListener('maxr:language',indicators);
 const photo=$('.photo-portal .cover-art');
 if(photo)photo.insertAdjacentHTML('beforeend','<span class="finder" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
 $$('.portal,.gate').forEach(cover=>{
   const arrow=$('.enter',cover),art=$('.cover-art',cover);if(!arrow||!art)return;
   cover.addEventListener('pointermove',e=>{
     if(e.pointerType==='touch'||quiet.matches)return;
     const box=art.getBoundingClientRect(),a=arrow.getBoundingClientRect();
     const dx=e.clientX-(a.left+a.width/2),dy=e.clientY-(a.top+a.height/2);
     const pull=Math.max(0,1-Math.hypot(dx,dy)/120);
     arrow.style.translate=dx*pull*.28+'px '+dy*pull*.28+'px';
     art.style.setProperty('--beam-x',e.clientX-box.left+'px');art.style.setProperty('--beam-y',e.clientY-box.top+'px')
   });
   cover.addEventListener('pointerleave',()=>{arrow.style.translate='0px 0px'})
 });
 const intro=$('.photographic-intro');
 if(intro){
   const anchor=$('.photo-front');
   anchor.addEventListener('click',()=>{animate($('.finder',anchor),[{opacity:1,scale:1},{opacity:.8,scale:.73},{opacity:0,scale:.82}],320)});
 }
 // The gallery owns filtering and focus. Follow its native layout changes
 // without keeping duplicate prints or interfering with click handlers.
 const album=$('#album');
 if(album){
   document.addEventListener('click',e=>{
     if(quiet.matches||e.defaultPrevented||!e.target.closest('#topics button,.view-modes button'))return;
     const pressed=e.target.closest('button');
     if(pressed.getAttribute('aria-pressed')==='true')return;
     const before=new Map($$('.print',album).map(b=>[b.dataset.id,$('.print-thumb',b).getBoundingClientRect()]));
     requestAnimationFrame(()=>{
       if(!album.isConnected||!album.offsetWidth)return;
       const next=$$('.print',album).map(b=>({b,pic:$('.print-thumb',b)})).map(it=>({...it,r:it.pic.getBoundingClientRect()}));
       let slot=0;
       for(const {b,pic,r} of next){
         if(r.bottom<-10||r.top>innerHeight+24)continue;
         const a=before.get(b.dataset.id),delay=20*Math.min(slot++,5);
         if(a&&a.width>0&&a.top<innerHeight+150&&a.bottom>-80){
           const mx=a.left+a.width*.5-r.left-r.width*.5,my=a.top+a.height*.5-r.top-r.height*.5;
           const k=Math.max(.26,Math.min(3.8,Math.min(a.width/r.width,a.height/r.height)));
           animate(pic,[{translate:mx+'px '+my+'px',scale:k,opacity:.64},{translate:'0px 0px',scale:1,opacity:1}],445,delay);
           for(const label of $$('.print-title,.print-category,.print-size',b)){
             animate(label,[{translate:'0px 6px',opacity:0},{translate:'0px 0px',opacity:1}],285,delay+90)
           }
         }else animate(b,[{opacity:0,translate:'0px 11px'},{opacity:1,translate:'0px 0px'}],320,delay)
       }
     })
   },true)
 }
 if(!$('#software'))return;
 let oldView=doc.dataset.view;
 const sweep=e=>{
   const view=e.detail,direction=view==='software'?-1:oldView==='lab'?-1:1;
   oldView=view;indicators();
   const body=$('#'+view);
   const items=view==='software'?$$('.gate',body):view==='family'?[$('.showcase'),$('.installation'),$('#hero-text')]:[$('.tide-stage'),$('#instrument')];
   for(const [i,el] of items.entries()){
    if(!el)continue;
    animate(el,[{opacity:.24,translate:(direction*(i===1?23:13))+'px 8px'},{opacity:1,translate:'0px 0px'}],380+i*50,i*34)
   }
   updateBar()
 };
 const shelf=$('.shelf'),sections=$$('.chapters a');
 function updateBar(){
   if(!shelf||shelf.hidden)return;
   const height=shelf.getBoundingClientRect().height;
   const progress=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
   shelf.style.setProperty('--progress',progress);
   let chosen=null;
   sections.forEach(a=>{
      if(!a.offsetWidth)return;
      const node=$(a.hash);
      if(node&&node.getBoundingClientRect().top<Math.max(innerHeight*.29,height+95))chosen=a
   });
   if(progress>.992)chosen=sections.filter(a=>a.offsetWidth).at(-1);
   for(const a of sections)a.classList.toggle('is-reading',a===chosen);
 }
 window.addEventListener('scroll',updateBar,{passive:true});
 window.addEventListener('resize',updateBar,{passive:true});
 document.addEventListener('maxr:view',sweep);
 updateBar();
 const details=$('#app-dialog');
 const modalWatch=new MutationObserver(()=>{
   if(details.open)animate(details,[{opacity:0,translate:'0 14px',scale:.97},{opacity:1,translate:'0 0',scale:1}],300)
 });
 modalWatch.observe(details,{attributes:true,attributeFilter:['open']});
 $('.showcase')?.addEventListener('focusout',e=>e.target.classList.remove('return-focus'));
 document.addEventListener('keydown',e=>{if(e.key==='Tab')$$('.return-focus').forEach(x=>x.classList.remove('return-focus'))});
 const groups=$('#groups');
 groups?.addEventListener('click',e=>{
   if(!e.target.closest('button'))return;
   $$('.entry:not([hidden])').forEach((el,i)=>animate(el,[{opacity:.23,translate:'0 8px'},{opacity:1,translate:'0 0'}],275,i*35))
 });
 $$('.entry').forEach(el=>{
   el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')animate($('img',el),[{rotate:'0deg'},{rotate:'-5deg',offset:.5},{rotate:'0deg'}],340)})
 });
 if('IntersectionObserver'in window&&!quiet.matches){
   const io=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       io.unobserve(entry.target);
       if(entry.boundingClientRect.top>innerHeight*.36)animate(entry.target,[{opacity:.3,translate:'0 17px'},{opacity:1,translate:'0 0'}],460)
     }
   },{rootMargin:'20px'});
   $$('.section-top,.experiment-story,.type-stage,.ray-design,.collection-title').forEach(el=>io.observe(el))
 }
})();

/* The two collections share a reading position, not a second router. */
(()=>{
 'use strict';
 const {$,$$,pick,icon,quiet}=Maxr;
 const root=document.documentElement, shelf=$('.shelf'), kit=$('#gear .kit-heading');
 if(kit){
   const title=$('h2',kit);
   if(title){
     const label=document.createElement('span');label.className='kit-count';
     label.setAttribute('aria-hidden','true');
     title.after(label);
     label.hidden=true;
     window.addEventListener('message',event=>{
       if(event.source!==$('#kit-view')?.contentWindow||(event.origin!==location.origin&&!(location.protocol==='file:'&&event.origin==='null'))||event.data?.type!=='maxr:kit')return;
       const range=event.data.years;
       if(typeof range!=='string'||!/^\d{4} – \d{4}$/.test(range))return;
       label.textContent=range;label.hidden=false
     })
   }
 }
 if(!shelf)return;
 const chooser=$('.family-picker'), pieces=$$('#visual .piece'), nameCards=pieces.map(el=>{
   const id=$('img',el).getAttribute('src').split('/').pop().split('.')[0];
   return window.MAXR_APPS.find(item=>item.id===id)
 });
 const productBtns=pieces.map((piece,index)=>{
   const b=document.createElement('button');
   b.type='button'; b.dataset.product=nameCards[index].id;
   b.addEventListener('click',()=>{
     if(piece.getAttribute('aria-pressed')!=='true')piece.click()
   });
   chooser.append(b);return b
 });
 function reflect(){
   for(const [i,b] of productBtns.entries()){
     const current=pieces[i].getAttribute('aria-pressed')==='true';
     b.setAttribute('aria-pressed',String(current));
     b.tabIndex=current?0:-1;
   }
 }
 const compact=matchMedia('(max-width:760px)');
 const controls=$('.show-controls');
 function compactPicker(){
   if(compact.matches&&chooser.parentElement===controls)$('#visual').after(chooser);
   if(!compact.matches&&chooser.parentElement!==controls)controls.insertBefore(chooser,$('#product-number'));
   titles()
 }
 const products=new MutationObserver(reflect);
 products.observe($('#visual'),{attributes:true,attributeFilter:['aria-pressed'],subtree:true});
 reflect();
 // Keep the native link activation for chapter links. Option sets switch immediately.
 function arrows(group,sel,select=false){
   if(!group)return;
   group.addEventListener('keydown',e=>{
     if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
     const k=e.key;
     if(!['ArrowLeft','ArrowRight','Home','End'].includes(k))return;
     const options=$$(sel,group).filter(a=>a.offsetWidth&&!a.disabled),i=options.indexOf(e.target.closest(sel));
     if(i===-1)return;
     const to=k==='Home'?0:k==='End'?options.length-1:(i+(k==='ArrowRight'?1:-1)+options.length)%options.length;
     e.preventDefault();e.stopPropagation();
     const next=options[to];
     next.focus({preventScroll:true});
     if(select)next.click();
     const p=group.getBoundingClientRect(),q=next.getBoundingClientRect();
     if(q.left<p.left||q.right>p.right)group.scrollBy({left:(q.left+q.right-p.left-p.right)/2,behavior:quiet.matches?'instant':'smooth'})
   })
 }
 arrows(chooser,'button',true);
 for(const rail of $$('.shelf-switch,.chapters'))arrows(rail,'a');
 for(const rail of $$('#groups,.skin-picker,.speed-options,.chart-toggle'))arrows(rail,'button',true);
 const lanes=$$('.chapters a');
 function mark(){
   for(const a of lanes){
     if(a.classList.contains('is-reading')){
       a.setAttribute('aria-current','location');
       const rail=a.parentElement;
       if(rail.clientWidth<rail.scrollWidth-2){
         const p=rail.getBoundingClientRect(),q=a.getBoundingClientRect();
         if(q.left<p.left||q.right>p.right)rail.scrollBy({left:(q.left+q.right-p.left-p.right)/2,behavior:quiet.matches?'instant':'smooth'})
       }
     }else if(a.getAttribute('aria-current')==='location')a.removeAttribute('aria-current')
   }
 }
 const reading=new MutationObserver(mark);
 for(const a of lanes)reading.observe(a,{attributes:true,attributeFilter:['class']});
 document.addEventListener('maxr:view',mark);
 mark();
 // Turn within product details without adding an extra browser Back step.
 const dialog=$('#app-dialog'),pager=document.createElement('div');
 pager.className='detail-turn';pager.hidden=true;pager.setAttribute('role','group');
 pager.innerHTML='<button type="button" class="icon-btn" data-shift="-1">'+icon('left')+'</button><span role="status" aria-live="polite"></span><button type="button" class="icon-btn" data-shift="1">'+icon('right')+'</button>';
 $('.modal-tools',dialog).prepend(pager);
 const rank=()=>nameCards.findIndex(app=>app.id===dialog.dataset.product);
 const jump=delta=>nameCards[(rank()+delta+nameCards.length)%nameCards.length];
 function showIndex(){
   const pos=rank();pager.hidden=pos<0;
   if(pos<0)return;
   pager.setAttribute('aria-label',pick('切换软件详情','Browse product details'));
   const brief=$('span',pager);
   brief.textContent='0'+(pos+1)+' / 0'+nameCards.length;
   brief.setAttribute('aria-label',nameCards[pos].name+' · '+brief.textContent);
   for(const b of $$('button',pager)){
     const n=Number(b.dataset.shift),a=jump(n);
     Maxr.setLabel(b,(n>0?pick('下一款','Next'):pick('上一款','Previous'))+' · '+pick(a.cn,a.name))
   }
 }
 function shift(b,delta){
   if(!dialog.open||rank()<0)return;
   Maxr.go(jump(delta).id,true);
   b.focus({preventScroll:true});
   if(!quiet.matches)$('#app-content').animate([{opacity:.52,translate:(delta*9)+'px 0'},{opacity:1,translate:'0 0'}],{duration:225,easing:'ease-out'})
 }
 pager.addEventListener('click',e=>{const b=e.target.closest('button');if(b)shift(b,Number(b.dataset.shift))});
 pager.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   const b=$('[data-shift="'+(e.key==='ArrowLeft'?-1:1)+'"]',pager);
   e.preventDefault();shift(b,Number(b.dataset.shift))
 });
 new MutationObserver(showIndex).observe(dialog,{attributeFilter:['data-product','open']});
 document.addEventListener('maxr:language',showIndex);
 showIndex();
 const nextPages=[['family','lab','Maxr <em>Lab</em>'],['lab','family','OneRay']].map(([view,next,title])=>{
   const end=document.createElement('nav');
   end.className='series-turn inner';
   end.innerHTML='<a class="back-home" href="#software">'+icon('left')+'<span></span></a>'+
     '<a class="turn-to" href="#'+next+'"><span></span><b lang="en">'+title+'</b>'+icon('right')+'</a>';
   $('#'+view).append(end);
   return end
 });
 const stories=$$('.experiment-story h3').map((h,i)=>{
   const box=document.createElement('div');box.className='story-title';
   h.before(box);box.append(h);
   const a=document.createElement('a');a.className='text-link';a.href=i?'#tide':'#pta';
   a.innerHTML='<span></span>'+icon(i?'up':'down');
   box.append(a);return a
 });
 function titles(){
   productBtns.forEach((b,i)=>{
     const app=nameCards[i];
     b.textContent=pick(app.cn,compact.matches?app.name.replace('Ray','R').slice(0,2).toUpperCase():app.name);
     b.setAttribute('aria-label',pick(app.cn+' '+app.name,app.name));
     b.title=pick(app.cn+' · '+app.tag[0],app.name+' · '+app.tag[1]);
   });
   for(const nav of nextPages){
     nav.setAttribute('aria-label',pick('继续浏览','Keep exploring'));
     $('.back-home span',nav).textContent=pick('软件总览','All software');
     $('.turn-to span',nav).textContent=pick('继续浏览','Explore');
   }
   $('span',stories[0]).textContent=pick('试试 PTA Copy','Try PTA Copy');
   $('span',stories[1]).textContent=pick('回到 Tide','Back to Tide');
 }
 document.addEventListener('maxr:language',titles);
 compact.addEventListener('change',compactPicker);
 compactPicker();
 const panel=$('#highlights .mr-journal');
 if(panel)panel.addEventListener('click',e=>{
   if(e.defaultPrevented||e.target.closest('a')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||window.getSelection()?.toString())return;
   $('a.mr-open',panel)?.click()
 });
})();

/* Shared reading controls in the portfolio's detail dialogs. */
(()=>{
 'use strict';
 const {$,$$,pick:t,icon,quiet,localLinks}=Maxr;
 const make=(name,cls,body='')=>{const el=document.createElement(name);el.className=cls;el.innerHTML=body;return el};
 // About is another way into either collection, including on an offline copy.
 const bio=$('#about .dialog-in');
 if(bio){
   const contact=make('div','profile-actions');
   contact.append($('.action',bio));
   const jumps=make('div','profile-pages');
   for(const pair of [['software','软件与程序设计','Software'],['photography','摄影作品','Photography']]){
     const link=make('a','text-link','<span data-zh="'+pair[1]+'" data-en="'+pair[2]+'">'+t(pair[1],pair[2])+'</span>'+icon('ne'));
     link.href='./'+pair[0]+'.html';jumps.append(link)
   }
   bio.append(jumps,contact);localLinks()
 }
 $('#material-track')?.setAttribute('role','group');
 const dialog=$('#app-dialog'),content=$('#app-content');
 if(!dialog||!content)return;
 const lineage={"rayorder":{"key":"O","question":["照片搬了家，原片怎么找？","Where did the original go?"],"names":"MaSynX  →  RaySync  →  RayOrder","date":"2026-12-19","entry":9,"story":["照片还在，原片却找不到了","The missing original"]},"raydisk":{"key":"D","question":["拔不掉的硬盘，谁还在用？","What’s keeping the drive busy?"],"names":"MaXtore  →  MaDisX  →  RayDisk","date":"2026-12-01","entry":4,"story":["拔硬盘前的两件事","Before I unplug a drive"]},"raycore":{"key":"C","question":["这次更新，究竟改了什么？","What changed in this build?"],"names":"MaCorX  →  RayCore","date":"2026-12-02","entry":5,"story":["从两本日志到睿核","Two logs become RayCore"]},"rayguard":{"key":"G","question":["这台设备上次插在哪个口？","Which port did I use last time?"],"names":"MaInfoX  →  MaButlX  →  RayGuard","date":"2026-12-02","entry":6,"story":["一个名字有了新主人","A name finds a new home"]},"rayport":{"key":"P","question":["常用的东西，能不能更顺手？","Can my shortcuts stay in reach?"],"names":"DeskPanel  →  MaDesK  →  RayPort","date":"2026-12-16","entry":8,"story":["桌面边上的一小块地方","Along the edge of my desk"]}};
 const studio=make('div','detail-signature','<span lang="en">OneRay</span><i aria-hidden="true"></i><span></span>');
 $('.modal-tools',dialog).insertBefore(studio,$('[data-copy]',dialog));
 let activePane=0;
 const stacked=matchMedia('(max-width:900px)');
 function layOut(){
   if(!dialog.classList.contains('on-stage'))return;
   const left=$('.detail-stage',content),one=$('#inside-panel-0',content),sample=$('#play-scene',content),label=$('.detail-access',content);
   if(!sample||!label)return;
   const previous=document.activeElement;
   const single=stacked.matches&&!dialog.classList.contains("demo-wide");
   if(single&&sample.parentElement!==one)one.prepend(sample,label);
   if(!single&&sample.parentElement!==left)left.append(sample,label);
   if(sample.contains(previous))(one.hidden&&single?$('#inside-tab-1',content):previous).focus({preventScroll:true})
 }
 stacked.addEventListener('change',layOut);
 const resetImage='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.6 7M4 5v5h5"></path></svg>';
// Expand the user's live scene in place. The compact view and the desk share state.
 let priorScroll=0;
 const wide=()=>dialog.classList.contains('demo-wide');
 const goBack=make('button','demo-back');
 goBack.type='button';goBack.hidden=true;
 $('.modal-tools',dialog).prepend(goBack);
 function endRehearsal(restore=true){
   if(!wide())return;
   dialog.classList.remove('demo-wide');goBack.hidden=true;
   const btn=$('.expand-demo',content);
   btn?.setAttribute('aria-expanded','false');
   if(!restore)return;
   layOut();dialog.scrollTop=priorScroll;
   const focus=btn?.getClientRects().length?btn:$('#inside-tab-'+activePane);
   if(focus){focus.focus({preventScroll:true});
     const r=focus.getBoundingClientRect(),top=dialog.getBoundingClientRect().y+$('.modal-tools',dialog).offsetHeight;
     if(r.top<top||r.bottom>dialog.getBoundingClientRect().bottom)focus.scrollIntoView({block:'center',behavior:'instant'})
   }
 }
 goBack.onclick=()=>endRehearsal();
 dialog.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&wide()&&!e.isComposing){
      e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)endRehearsal()
   }
 },true);
 dialog.addEventListener('cancel',e=>{if(wide()){e.preventDefault();e.stopImmediatePropagation();endRehearsal()}},true);
 dialog.addEventListener('close',()=>{if(!dialog.open)endRehearsal(false)});
 function rehearsal(el,sample,id,holder){
   const button=(label,cls,action)=>{
     const b=make('button',cls);b.textContent=label;b.type='button';b.onclick=action;return b
   };
   const expand=button(t('展开演示','Expand demo'),'expand-demo',()=>{
      priorScroll=dialog.scrollTop;
      goBack.innerHTML=icon('left')+t('返回详情','Back to details');
      goBack.hidden=false;
      dialog.classList.add('demo-wide');expand.setAttribute('aria-expanded','true');
      layOut();dialog.scrollTop=0;goBack.focus({preventScroll:true});
      if(!quiet.matches)el.animate([{opacity:.62,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'ease-out'})
   });
   expand.insertAdjacentHTML('afterbegin',icon('expand'));
   expand.setAttribute('aria-expanded',String(wide()));
   expand.setAttribute('aria-controls','try-extra');
   holder.prepend(expand);
   const body=make('div','demo-body'),log=make('div','demo-log'),readout=make('div','demo-readout'),options=make('div','demo-options');
   log.id='try-extra';log.append(readout,options);el.append(body);body.append(sample,log);
   const mark=(btn,flag)=>btn.setAttribute('aria-pressed',String(flag));
   const note=(head,title,detail)=>{
     const h=make('span','demo-kicker'),titleNode=make('strong',''),p=make('p','');
     h.textContent=head;titleNode.textContent=title;p.textContent=detail;
     readout.replaceChildren(h,titleNode,p)
   };
   const select=(labels,cb)=>{
     const pair=make('div','demo-pair');
     const items=labels.map((txt,i)=>button(txt,'',()=>cb(i)));
     pair.append(...items);options.append(pair);
     return idx=>items.forEach((n,i)=>mark(n,idx===i))
   };
   let sync;
   if(id==='rayorder'||id==='raydisk'){
     const move=id==='rayorder',steps=make('ol','demo-phases');
     log.prepend(steps);
     const back=button(t('上一步','Previous step'),'back-step',()=>{sample.undo()});
     back.insertAdjacentHTML('afterbegin',icon('left'));options.append(back);
     sync=()=>{
       const d=+sample.dataset.step,backup=!move&&$('.drive:last-child',sample).matches('[aria-pressed=true]');
       const phases=move?[t('原位置','Source'),t('移动','Move'),t('关联','Relink')]:
         [t('选盘','Pick'),t('占用','Busy'),t('空闲','Free'),t('弹出','Eject')];
       const nodes=phases.map((label,i)=>{
         const row=make('li','');row.textContent=label;
         if(i===d)row.setAttribute('aria-current','step');else if(i<d)row.classList.add('done');
         return row
       });
       if(backup)nodes.splice(1,1);
       steps.replaceChildren(...nodes);
       back.disabled=!d;
       if(!d&&document.activeElement===back)$('.advance',sample).focus({preventScroll:true});
       const disk=backup?t('备份盘 F','Backup F'):t('工作盘 E','Work E');
       if(move)note('Lightroom  /  '+t('原片路径','Original'),
           [t('相机卡 / 城市.CR3','Card / City.CR3'),t('旧位置找不到原片','Original missing'),t('照片库 / 城市.CR3','Library / City.CR3')][d],
           [t('目录指向相机卡。把这张照片拖到照片库，试试在目录外移动文件。','The catalog points to the card. Move the picture outside the catalog.'),
            t('照片已经到了照片库，目录还指向相机卡。用睿序的移动记录找到新位置。','The catalog still points to the card. Use the move record to find the new location.'),
            t('目录改指向照片库。只更新了路径，原片仍留在新位置。','The catalog points to the library. The original stays in its new location.')][d]);
       else note(disk,[t('先确认盘符','Check the drive letter'),t('1 个文件占用','1 open file'),t('可以模拟弹出','Ready to eject'),t('已断开连接','Disconnected')][d],
           [t('两块盘外观一样，选中另一块可以对比检查结果。','The drives look alike. Try the other letter to compare.'),
            t('Lightroom 正在读照片。先关掉示例照片，再检查占用情况。','Lightroom is reading a photo. Close it here to free the drive.'),
            t('当前没有文件在用，下一步只会弹出选中的这块示例盘。','No files are open. Only the selected demo drive will be removed.'),
            t('指示灯熄灭，另一块盘保持连接。','The light is off. The other drive stays connected.')][d])
     }
   }else if(id==='raycore'){
     const data=window.MAXR_EDITIONS,totals=data.dates.map((_,i)=>data.db.reduce((n,b)=>n+b.days[i],0));
     const graph=make('div','demo-days'),max=Math.max(...totals);
     const sticks=totals.map((v,i)=>{
       const b=make('i','');b.style.height=v?Math.max(5,100*v/max)+'%':'2px';b.setAttribute('aria-hidden','true');return b
     });
     const range=make('input','day-control');range.type='range';range.min=0;range.max=totals.length-1;
     range.setAttribute('aria-label',t('按日期查版本','Browse by date'));
     range.oninput=()=>sample.showDate(+range.value);
     const prev=button('','day-arrow',()=>sample.showDate(+range.value-1)),next=button('','day-arrow',()=>sample.showDate(+range.value+1));
     prev.innerHTML=icon('left');next.innerHTML=icon('right');
     Maxr.setLabel(prev,t('前一天','Previous day'));Maxr.setLabel(next,t('后一天','Next day'));
     graph.append(...sticks,range);
     const caption=make('span','demo-dates');
     caption.textContent=data.dates[0].slice(5).replace('-','.')+' — '+data.dates.at(-1).slice(5).replace('-','.');
     const row=make('div','demo-date-nav');row.append(prev,caption,next);options.append(graph,row);
     sync=()=>{
       const i=+sample.dataset.date;
       range.value=i;range.setAttribute('aria-valuetext',data.dates[i]+' · '+totals[i]);
       prev.disabled=i===0;next.disabled=i===totals.length-1;
       sticks.forEach((el,n)=>el.classList.toggle('on',i===n));
       const days=data.db.filter(p=>p.days[i]).sort((a,b)=>b.days[i]-a.days[i]);
       const title=days.length?t(days[0].zh+' · '+days[0].days[i]+' 条',days[0].name+' · '+days[0].days[i]):t('暂无收录','No entries');
       note(t('当日记录最多','Most records that day'),title,t('滑动下方时间轴，逐天看家族的开发记录。','Slide along the timeline to explore the archive day by day.'))
     }
   }else if(id==='rayguard'){
     const apply=select([t('月份和类型','Month + type'),t('仅按类型','Type only')],i=>sample.rule(i===0));
     sync=()=>{
       const {preview,byDate,tab}=sample.dataset,skip=+tab===1,month=byDate==='true';
       apply(month?0:1);
       const row=$('.docket [aria-pressed=true]',sample)||$('.docket button',sample);
       const name=$('span',row).textContent;
       const ext=name.split('.').pop().toUpperCase();
       note(skip?t('保留原位','Leave in place'):t('归档后的位置','Proposed location'),
         (skip?t('桌面/','Desktop/'):(month?'2026/12/':'')+ext+'/')+name,
         skip?$('small',row).textContent+t('，两种规则都会跳过。','. Skipped with either rule.'):
           preview==='true'?t('正在预览。切换规则，比较文件会放到哪里。','Switch the rule to compare the two destinations.'):
           t('点选文件，再试两种归档规则。预览只列出将要移动的文件。','Pick a file and compare two rules. Preview shows the planned moves.'))
     }
   }else{
     const desk=$('.little-desktop',sample);
     const side=select([t('停在左边','Dock left'),t('停在右边','Dock right')],i=>sample.side(i===0));
     const track=make('input','handle-height');
     track.type='range';track.min=0;track.max=100;track.oninput=()=>sample.height(+track.value/100);
     const line=make('label','handle-adjust',t('把手位置','Handle height')+' <span></span>');line.append(track);options.append(line);
     const pick=$('.little-dock',sample);
     sync=()=>{
       const left=desk.classList.contains('desk-left'),on=desk.classList.contains('is-open');
       side(left?0:1);track.value=sample.dataset.height;$('span',line).textContent=track.value+'%';
       const active=$('[aria-pressed=true]',pick);
       const names=active?.getAttribute('aria-label');
       note(t('桌面侧栏','Desktop panel'),on?(names||t('挑一个快捷入口','Pick a shortcut')):t('已收起','Panel hidden'),
         on&&names?t('已选中'+names+'，网页只预览入口，不会启动桌面软件。','Selected '+names+'. The preview never opens a desktop app.'):
         t('拖动把手，或用上下方向键调位置。点击把手开合侧栏。','Drag the handle or use ↑ and ↓ to move it. Click to toggle the dock.'))
     }
   }
   // The right column operates the same object as the inline demonstration.
   const actions=make('div','direct-actions'),head=make('div','action-title'),tools=make('div','action-row'),feedback=make('div','action-feedback');
   const panel=make('div','action-pack');
   panel.append(actions,options);actions.append(head,tools,feedback);log.append(panel);
   feedback.setAttribute('role','status');feedback.setAttribute('aria-atomic','true');
   const command=(label,key,fn,hint)=>{
     const b=button(label,'op-'+key,e=>{if(b.getAttribute('aria-disabled')!=='true')fn(e)});
     if(hint)Maxr.setLabel(b,hint);
     tools.append(b);return b
   };
   const write=(el,value)=>{if(el.textContent!==value)el.textContent=value};
   const enable=(button,v)=>button.setAttribute('aria-disabled',String(!v));
   const meta=(name,badge='')=>{
     head.replaceChildren();
     for(const text of [name,badge]){const span=make('span','');span.textContent=text;head.append(span)}
   };
   const brief=(txt)=>write($('p',readout),txt);
   const focusAfter=(from,to)=>{if(document.activeElement===from)to?.focus({preventScroll:true})};
   let updateActions;
   if(id==='rayorder'){
     const route=make('div','route-map');
     const paths=[t('相机卡','Card'),t('照片库','Library')];
     const slots=paths.map((s,i)=>{
       const row=make('div','path-node'),loc=make('b',''),name=make('span',''),state=make('em','');
       loc.textContent=i?'D:':'E:';name.textContent=s;row.append(loc,name,state);route.append(row);return [row,state]
     });
     actions.insertBefore(route,tools);
     const cardRef=command(paths[0],'old',()=>sample.locate(false));
     const found=command(paths[1],'locate',()=>{focusAfter(found,$('.advance',sample));sample.locate(true)});
     updateActions=()=>{
       const step=+sample.dataset.step;
       meta(step===1?t('手动定位','Find manually'):t('移动记录','Move log'),t('城市.CR3','City.CR3'));
       for(const [i,[row,status]] of slots.entries()){
         const orig=(step?1:0)===i,linked=(step===2?1:0)===i;
         row.dataset.link=orig&&linked?'same':orig?'here':linked?'lost':'none';
         write(status,orig&&linked?t('已关联','Linked'):orig?t('原片','Original'):linked?t('失效','Missing'):'—')
       }
       if(step!==1)focusAfter(cardRef,$('.advance',sample));
       tools.hidden=step!==1;
       brief([t('先移走原片，观察目录指向。','Move the file and watch the catalog path.'),t('选中原片所在的文件夹，或按移动记录找回。','Pick the current folder or use the move log.'),t('原片和目录现在指向同一位置。','The file and the catalog now agree.')][step]);
       write(feedback,sample.dataset.miss?t('旧位置已空。看看另一处。','Empty folder. Try the other one.'):'')
     }
   }else if(id==='raydisk'){
     const block=make('div','file-owner'),pulse=make('i',''),file=make('span','');
     block.append(pulse,file);actions.insertBefore(block,tools);
     const again=command(t('重新检查','Scan again'),'rescan',()=>sample.inspect());
     let showingPath=false;
     const reveal=command(t('文件位置','Show path'),'path',()=>{showingPath=!showingPath;updateActions()});
     reveal.setAttribute('aria-controls','sample-location');file.id='sample-location';
     updateActions=()=>{
       const step=+sample.dataset.step,backup=$('.drive:last-child',sample).matches('[aria-pressed=true]'),name=backup?'F:':'E:';
       meta(t('占用文件','Open files'),name+'　SSD');
       block.dataset.phase=String(step);
       if(step!==1)showingPath=false;
       mark(reveal,showingPath);
       write(reveal,showingPath?t('占用程序','Show app'):t('文件位置','Show path'));
       write(file,[t('等待检查','Not scanned'),(showingPath?'E:/DCIM/':'Lightroom · ')+t('城市.CR3','City.CR3'),t('没有占用','No open files'),t('磁盘已断开','Drive disconnected')][step]);
       if(step!==1){focusAfter(again,$('.advance',sample));focusAfter(reveal,$('.advance',sample))}
       tools.hidden=step!==1;
       brief([t('切换磁盘可以分别查看两次检查的结果。','Each drive keeps its own scan result.'),t('关闭示例照片后，再模拟弹出。','Close the sample photo before ejecting.'),t('可以弹出这块示例盘。','This sample drive is ready to eject.'),t('点击重来可接回这块盘。','Reset to reconnect this drive.')][step]);
       write(feedback,step===1&&sample.dataset.adjust?t('复查后仍有 1 项占用。','Checked again. One file is still open.'):'');
     }
   }else if(id==='raycore'){
     const {db,dates}=window.MAXR_EDITIONS;
     const pick=make('select','demo-product-filter');pick.setAttribute('aria-label',t('选择一款软件查看记录','Filter by product'));
     pick.append(new Option(t('整个家族','All products'),''));
     for(const a of db)pick.append(new Option(t(a.zh,a.name),a.id));
     actions.insertBefore(pick,tools);
     pick.onchange=()=>sample.filterBy(pick.value);
     let curve=[],currentDay=0;
     const nearest=sign=>{for(let i=currentDay+sign;i>=0&&i<curve.length;i+=sign)if(curve[i])return i;return -1};
     const seek=sign=>{const next=nearest(sign);if(next>=0)sample.showDate(next)};
     const back=command(t('上个记录日','Earlier'),'prior-day',()=>seek(-1),t('前一个有记录的日期','Previous day with entries'));
     const after=command(t('下个记录日','Later'),'next-day',()=>seek(1),t('后一个有记录的日期','Next day with entries'));
     const scale=$('.day-control',log);
     const browse=make('button','ray-link rb-demo');
     browse.type='button';browse.textContent=t('查看当日登记 ↗','Open entries ↗');log.append(browse);
     const bars=$$('.demo-days i',log);
     updateActions=()=>{
       currentDay=+sample.dataset.date;pick.value=sample.dataset.filter||'';
       const product=sample.series(),branch=pick.value&&product[0];
       curve=dates.map((_,i)=>product.reduce((n,row)=>n+row.days[i],0));
       const peak=Math.max(1,...curve);
       bars.forEach((b,i)=>{b.style.height=curve[i]?Math.max(5,100*curve[i]/peak)+'%':'2px';b.classList.toggle('no-day',!curve[i])});
       const sum=curve.reduce((n,k)=>n+k,0);
       const daily=curve[currentDay];
       const display=branch?t(branch.zh,branch.name):t('家族记录','Family log');
       const status=daily?daily+t(' 条登记',' entries'):t('当天暂无记录','No entries');
       const day=dates[currentDay];
       browse.dataset.ray='versions:'+(branch?.lane||'')+':'+day;
       note(display,day.slice(5).replace('-',' / ')+' · '+status,
         (branch?t('所选分支','This product'):t('所有分支','All products'))+t('在这段时间内共有 ',' · ')+curve.filter(Boolean).length+t(' 天有记录。',' days with entries.'));
       meta(t('按软件查看','By product'),sum+t(' 条',' entries'));
       scale.setAttribute('aria-valuetext',display+' · '+day+' · '+status);
       enable(back,nearest(-1)>=0);enable(after,nearest(1)>=0)
     }
   }else if(id==='rayguard'){
     const keep=command('','keep',()=>sample.changePick()),go=command('','file',()=>sample.runBatch());
     const ruleButtons=$$('.demo-pair button',log);
     updateActions=()=>{
       const {i,view,kept,name,total,applied}=sample.choice();
       const skip=!!view||kept;
       const where=(sample.dataset.byDate==='true'?'2026/12/':'')+name.split('.').pop().toUpperCase()+'/';
       const rule=sample.dataset.byDate==='true';
       if(skip)note(t('保留原位','Keep here'),t('桌面/','Desktop/')+name,view?$('small',$$('.docket button',sample)[i]).textContent+t('，自动跳过。','. Automatically skipped.'):t('你选择让这个文件留在桌面。','You chose to leave this file on the desktop.'));
       else note(applied?t('已归档到','Filed under'):t('归档后的位置','Proposed location'),where+name,applied?t('演示结束，可撤销本次归档。','Undo to revise this batch.'):t('切换规则即可对比路径。','Change the filing rule to compare paths.'));
       meta(applied?t('模拟完成','Simulation complete'):t('本次归档','This batch'),total+' / 5');
       write(keep,kept?t('加入归档','Include'):t('留在原处','Keep here'));mark(keep,kept&&!view);
       write(go,applied?t('撤销归档','Undo'):t('模拟归档','File batch'));
       enable(keep,!applied&&!view);enable(go,applied||total>0&&!view);
       ruleButtons.forEach(b=>b.disabled=applied);
       write(feedback,(applied?t('已归档 ','Filed '):t('将移动 ','To move '))+total+t(' 项，保留 ',' · staying ')+(5-total)+t(' 项。','.'));
     }
   }else{
     const bar=$('.little-dock',sample);
     const up=command(t('上移','Move up'),'up',()=>sample.shiftPin(-1));
     const down=command(t('下移','Move down'),'down',()=>sample.shiftPin(1));
     const centre=button(t('居中','Center'),'op-center',()=>sample.height(.5));
     $('.handle-adjust',log).after(centre);
     updateActions=()=>{
       const all=$$('button',bar),at=all.findIndex(item=>item.matches('[aria-pressed=true]'));
       const pos=at<0?0:at,open=$('.little-desktop',sample).classList.contains('is-open');
       const name=all[pos].getAttribute('aria-label');
       meta(t('入口排序','Shortcut order'),(pos+1)+' / '+all.length);
       if(open)note(t('当前入口','Selected shortcut'),name,t('选择图标，再上下移动它。','Select an icon and move it up or down.'));
       enable(up,open&&pos>0);enable(down,open&&pos<all.length-1);
       enable(centre,+sample.dataset.height!==50);
       centre.onclick=()=>{if(+sample.dataset.height!==50)sample.height(.5)};
       $('.handle-height',log).setAttribute('aria-valuetext',sample.dataset.height+'%')
     }
   }
   const basicSync=sync;
   sync=()=>{basicSync();updateActions();feedback.hidden=!feedback.textContent};

   const observe=new MutationObserver(sync);
   observe.observe(sample,{attributes:true,subtree:true,attributeFilter:['aria-pressed','aria-expanded','class','data-step','data-date','data-tab','data-preview','data-by-date','data-height','data-active','data-adjust','data-filter','data-applied','data-hold']});
   sync()
 }
 function configureSample(el,id){
   const sample=$('.sample',el),head=$('.demo-head',el);
   if(!sample||!head)return;
   const reset=make('button','try-again',resetImage+'<span>'+t('重置','Reset')+'</span>');
   reset.type='button';Maxr.setLabel(reset,t('重置这段网页演示','Reset demo'));
   const holder=make('div','sample-actions');holder.append($('span',head),reset);head.append(holder);
   reset.onclick=()=>{
     window.MAXR_DEMO(id,el);configureSample(el,id);
     $('.try-again',el).focus({preventScroll:true});
     if(!quiet.matches)$('.sample',el).animate([{opacity:.3,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:220,easing:'ease-out'})
   };
   // Arrow-key parity for the existing single-choice demo controls.
   for(const group of ['.demo-drives','.story-controls','.review-head>div','.docket']){
     const row=$(group,sample);if(!row)continue;
     row.addEventListener('keydown',e=>{
       if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
       const btns=$$('button',row),idx=btns.indexOf(e.target.closest('button'));
       if(idx<0||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
       e.preventDefault();e.stopPropagation();
       const i=e.key==='Home'?0:e.key==='End'?btns.length-1:(idx+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+btns.length)%btns.length;
       btns[i].focus({preventScroll:true});btns[i].click()
     })
   }
   rehearsal(el,sample,id,holder);
   if(id==='raycore'){
     const meter=$('.trace-bars',sample);
     if(meter){
       const reveal=()=>{for(const [i,stripe]of $$('span',meter).entries()){
         stripe.title=$('p',sample).textContent.split(' · ')[i]||'';
         if(!quiet.matches)stripe.animate([{opacity:.2,transform:'scaleY(.35)'},{opacity:1,transform:'scaleY(1)'}],{delay:i*28,duration:270,easing:'ease-out'})
       }};
       reveal();new MutationObserver(reveal).observe(meter,{childList:true})
     }
   }
 }
 function arrange(){
   const head=$(':scope > .product-head',content);
   if(!head)return;
   endRehearsal(false);
   const id=dialog.dataset.product,info=lineage[id],demo=$('#play-scene',content);
   dialog.classList.toggle('on-stage',!!demo&&!!info);
   studio.lastElementChild.textContent=demo?t('睿软件家族','Software family'):t('旧门户档案','Portal archive');
   if(!info||!demo)return;
   const app=window.MAXR_APPS.find(o=>o.id===id);if(!app)return;
   const left=make('div','detail-stage'),right=make('div','detail-read');
   const one=make('div','product-sheet'),two=make('div','product-sheet product-log');
   const task=$('.task-brief',content),legal=$('strong',task);
   legal.classList.add('detail-access');
   const summary=make('p','detail-summary');summary.textContent=t(...app.desc);
   left.append(head,summary,demo,legal);
   one.append(task,$('.functions',content));
   const credit=$('.credit',content);if(credit)one.append(credit);
   const oldHeading=$('h3',content);
   if(oldHeading)oldHeading.classList.add('log-title');
   const notes=$('.notes',content);
   const tabs=make('div','inside-tabs');
   tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',t('产品资料','Product information'));
   const buttons=[t('功能概览','Features'),t('开发记录','History')].map((label,i)=>{
     const panel=[one,two][i],b=make('button','');
     b.type='button';b.textContent=label;b.id='inside-tab-'+i;b.setAttribute('role','tab');
     panel.id='inside-panel-'+i;panel.setAttribute('role','tabpanel');
     panel.setAttribute('aria-labelledby',b.id);panel.tabIndex=0;
     b.setAttribute('aria-controls',panel.id);tabs.append(b);return b
   });
   const origin=make('div','detail-origins');
   const date=make('time','story-date');date.dateTime=info.date;date.textContent=info.date.replaceAll('-','.');
   const line=make('p','then-name');
   const caption=make('small','');caption.textContent=t('名称沿革','Name history');
   line.append(caption,document.createTextNode(info.names.replace(/\s*→\s*/g,'  →  ')));
   const story=make('a','story-backlink','<span></span>'+icon('ne'));
   const getLink=()=>{
      const url=new URL($('a[data-journal="highlights"]').href);
      url.searchParams.set('via',id);url.hash='journal/'+(window.RayHistory.original[info.entry-1]+1);
      return './journal.html'+url.search+url.hash
   };
   story.href=getLink();
   $('span',story).textContent=t(...info.story);
   story.title=t('翻到这篇开发手记','Read the journal entry');
   const label=make('div','story-source');label.append(document.createTextNode(t('开发手记','Journal')),date);
   origin.append(line,label,story);
   const records=make('button','ray-link');
   records.type='button';records.dataset.ray='versions:'+window.MAXR_EDITIONS.db.find(b=>b.id===id).lane+':';
   records.textContent=t('翻阅全部版本登记 ↗','All version entries ↗');
   origin.append(records);
   two.append(origin,...Array.from(content.children));
   if(notes)notes.setAttribute('aria-label',t('精选开发记录','Selected milestones'));
   const shortLink=make('button','open-records','<span>'+t('查看开发记录','View history')+'</span>'+icon('right'));
   shortLink.type='button';one.append(shortLink);
   right.append(tabs,one,two);
   content.append(left,right);
   configureSample(demo,id);layOut();
   function select(i,move=false){
     activePane=i;
     buttons.forEach((btn,n)=>{
       btn.tabIndex=i===n?0:-1;
       btn.setAttribute('aria-selected',String(i===n));
       [one,two][n].hidden=i!==n
     });
     if(move){
       buttons[i].focus({preventScroll:true});
       if(!quiet.matches)[one,two][i].animate([{opacity:.45,translate:(i?8:-8)+'px 0'},{opacity:1,translate:'0 0'}],{duration:235,easing:'ease-out'});
       const tRect=tabs.getBoundingClientRect(),bRect=dialog.getBoundingClientRect(),mast=$('.modal-tools',dialog).offsetHeight;
       if(tRect.y<bRect.top+mast||bRect.bottom-tRect.y<Math.min(265,bRect.height*.57)){
         dialog.scrollTop+=tRect.y-bRect.top-mast-9
       }
     }
   }
   buttons.forEach((b,i)=>b.onclick=()=>select(i,true));
   shortLink.onclick=()=>select(1,true);
   tabs.onkeydown=e=>{
     if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
     e.preventDefault();select(e.key==='Home'?0:e.key==='End'?1:1-activePane,true)
   };
   select(activePane);
 }
 dialog.addEventListener('keydown',e=>{
   if(dialog.classList.contains('demo-wide')||!dialog.classList.contains('on-stage')||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   if(!e.target.matches('[data-close],[data-copy],.product-sheet,.open-records,#app-dialog'))return;
   e.preventDefault();
   $(e.key==='ArrowLeft'?'[data-shift="-1"]':'[data-shift="1"]',dialog)?.click()
 });
 const changes=new MutationObserver(arrange);
 changes.observe(content,{childList:true});
 dialog.addEventListener('close',()=>{if(!dialog.open)activePane=0});
 arrange();
})();
