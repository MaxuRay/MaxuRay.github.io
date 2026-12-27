(() => {
  'use strict';
  const { $, $$, pick, icon, go, show, routes, quiet, setLabel, htmlEsc:esc }=Maxr;
  const apps=window.MAXR_APPS;
  const scene=$('.showcase'),visual=$('#visual'),details=$('#app-dialog'),list=$('#app-list');
  const image=app=>'<img alt="" width="256" height="256" draggable="false" src="./assets/apps/'+app.id+'.webp">';
  const name=app=>pick(app.cn+' '+app.name,app.name);
  let selected=0, group=0, dragged=false, origin=null;
  function inspect(i){go(apps[i].id)}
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
      el.dataset.slot=place;
      el.setAttribute('aria-pressed',String(!place));
      setLabel(el,(place?pick('切换到','Show '):pick('查看详情 ','View details for '))+name(apps[n]));
    });
    if(animate&&!quiet.matches)$('#hero-text').animate([{opacity:.28,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
  for(const [i,a] of apps.entries()){
    const el=document.createElement('button');el.className='piece';el.innerHTML=image(a);
    el.onclick=()=>{if(!dragged)(selected===i?inspect(i):choose(i))};
    visual.append(el);
  }
  $('#previous').onclick=()=>choose(selected-1);
  $('#following').onclick=()=>choose(selected+1);
  $('#details').onclick=()=>inspect(selected);
  scene.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(selected+(e.key==='ArrowRight'?1:-1))}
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
      b.innerHTML=image(a)+'<span class="entry-copy"><span class="entry-heading"><b>'+esc(name(a))+'</b><small>v'+esc(a.ver)+'</small></span><span class="entry-desc">'+esc(pick(...a.desc))+'</span></span>'+icon('ne');
      b.onclick=()=>inspect(i);list.append(b);
    });
    filter();
  }
  routes.push(hash=>{
    const app=apps.find(a=>a.id===hash.toLowerCase());
    if(!app)return false;
    const notes=app.changes.map(note=>'<li><time datetime="'+note.date+'">'+note.date+'</time><span>'+esc(pick(...note.summary))+'</span></li>').join('');
    const info=app.features.map(([title,body,en,detail])=>'<div><dt>'+esc(pick(title,en))+'</dt><dd>'+esc(pick(body,detail))+'</dd></div>').join('');
    const credit=app.id==='rayport'?$('.credit').outerHTML:'';
    $('#app-content').innerHTML='<div class="product-head">'+image(app)+'<div><h2 id="product-title">'+esc(name(app))+'</h2><p>'+esc(pick(...app.tag))+'　/　Windows　v'+esc(app.ver)+'</p></div></div>'+
      '<dl class="functions">'+info+'</dl>'+credit+'<h3>'+pick('最近开发记录','Recent development')+'</h3><ol class="notes">'+notes+'</ol>';
    show(details);document.title=name(app)+' | Maxr';
    return true;
  });
  details.addEventListener('close',()=>{if(details.open)return;document.title=pick('软件与程序设计 | Maxr','Software | Maxr')});
  const glass=$('#refraction');
  glass.oninput=()=>$('#material-track').style.setProperty('--cursor',glass.value+'%');
  glass.oninput();
  document.addEventListener('maxr:language',render);
  render();
})();
