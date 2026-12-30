(()=>{
 'use strict';
 const {$,$$,pick,icon,setLabel,quiet}=Maxr;
 const lanes=[
  {id:'rayorder',c:'#895bdf',name:'RayOrder',cn:'睿序',at:'11.10',events:[
    [0,'镜像备份','Mirroring','起初我只想让电脑里的一个文件夹和夸克网盘保持一致。那晚有了第一份镜像脚本。','At first I just wanted one folder on my computer to match Quark Drive. That evening I had a first mirroring script.'],
    [21,'睿镜','MaSynX','备份脚本有了自己的名字，睿镜。那时它还只管同步。','The tool got a name of its own, MaSynX. It was still dedicated to folder sync.'],
    [39,'照片移了位置','Moved photos','一次移动照片后，Lightroom Classic 找不到原片了。追踪路径，成了另一个小工具的起点。','I moved a set of photos and Lightroom Classic lost track of the originals. That was the start of a separate path tracker.'],
    [40,'睿联接入睿镜','Tracking joins RayOrder','照片助手曾是一个叫睿联的插件。文件追踪并入后，睿镜改名睿序，从同步工具变成了我的素材管理工具。','The photo helper was once a plug-in called MaLinkX. With tracking built in, RaySync became RayOrder, a home for managing my photo files.']
  ]},
  {id:'raydisk',c:'#217da9',name:'RayDisk',cn:'睿存',events:[
    [1,'体检与弹出','Health and eject','那天有两件事要解决，先看看移动硬盘是否健康，再弄清楚它为什么弹不出来。它们起初是两件工具。','I wanted to check a portable drive and find out why it wouldn’t eject. At first I had separate tools for the two jobs.'],
    [21,'合在一起','One utility','体检和安全弹出合成了一款磁盘工具，最初叫 MaXtore。','Drive checks and safe ejection came together as MaXtore.'],
    [22,'定名睿存','A name for storage','早期磁盘工具用过「睿管」这个名字。后来改叫睿存，现在的睿管则来自睿核。','An early disk utility once carried the Chinese name now used by RayGuard. The disk tool became RayDisk. Today’s RayGuard came from RayCore.'],
    [40,'RayDisk','RayDisk','换上家族统一的 Ray 前缀，海蓝色字标留下了磁盘的 D。','RayDisk took on the family’s Ray prefix and the D for disk in its blue monogram.']
  ]},
  {id:'raycore',c:'#b34e43',name:'RayCore',cn:'睿核',events:[
    [21,'两份日志','Two logs','同步和硬盘工具各有一份运行记录。要对照同一时刻发生的事，得在两个地方来回找。','Sync and disk tools kept their own logs. Comparing events meant switching between two places.'],
    [22,'合成睿核','RayCore begins','两套日志工具合成睿核，各款软件仍保留自己的日志。','The two log viewers became RayCore. Each app still kept its own records.'],
    [47,'名字与图标','Names and icons','旧名字、图标和家族分工有了各自的页面，终于能拿旧截图逐一对照。','The archive gained views for names, logos, design and roles. I could finally place the icons in old screenshots.'],
    [49,'把来源放在一起','Looking up the sources','把过去的讨论和版本记录放在一起，就能区分一个念头最早出现的日子，和它真正做出来的日子。','Putting earlier conversations next to release entries made it possible to distinguish an idea from its implementation.']
  ]},
  {id:'rayguard',c:'#198a67',name:'RayGuard',cn:'睿管',events:[
    [22,'从睿核拆出','Out of RayCore','查看硬件和接口信息，跟查日志是两种不同的需要。这部分从睿核中拆出来，成为今天的睿管。','Checking hardware and ports was a different task from reading logs. That work moved out of RayCore and became RayGuard.'],
    [30,'空间整理','Space cleanup','睿管把空间整理写进日志，可以先预览再清理缓存和临时文件。','RayGuard added a preview before clearing caches and temporary files.'],
    [36,'侧栏入口','Panel shortcut','睿管在 12 月 10 日已能控制侧栏。16 日，两边同时登记了挂靠关系。两款程序始终分别维护，睿桌改名睿港后，这个入口也保留了下来。','A shortcut existed by Dec 10. Their relationship was recorded on Dec 16. They kept separate histories. The shortcut stayed when the panel became RayPort.'],
    [48,'确认清单','Review before cleanup','确认前把处理项和跳过项分开，方便最后再看一眼。','The review now separates files to process from those that will be skipped.']
  ]},
  {id:'rayport',c:'#64768c',name:'RayPort',cn:'睿港',events:[
    [24,'从 DeskPanel 改起','Adapting DeskPanel','12 月 4 日，我把 C.e1031 的 DeskPanel 接上家族工具，当晚已有本地编译记录。12 月 12 日，壁纸取色有了单独的版本记录。','On December 4, I linked C.e1031’s DeskPanel to the family tools. A local build was recorded that evening. Wallpaper colours got a release entry on December 12.'],
    [36,'睿桌','MaDesK','那时它叫睿桌，可以从睿管打开，也有自己独立的版本。','Under the name MaDesK, the panel had its own version and a shortcut in RayGuard.'],
    [37,'侧栏的手感','A little give','侧栏的把手可以拖动，按下时微微收紧，松手弹回。玻璃质感也慢慢影响了其他工具。','I made the handle compress when pressed and spring back on release. Its glass finish began to influence the other tools.'],
    [40,'独立成员','A standalone tool','睿桌改名睿港，作为第六个正式成员加入家族。当时还有桌面门户。','MaDesK became RayPort, the sixth registered member at a time when the desktop portal was still active.']
  ]},
  {id:'oneray',c:'#67718c',name:'OneRay',cn:'旧门户',events:[
    [23,'介绍软件的独立入口','A home for the tools','介绍家族的工作从睿核挪到了独立的桌面门户。睿核继续管开发和日志。','The desktop portal took over the job of presenting the family. RayCore kept the logs and development tools.'],
    [40,'OneRay 睿','OneRay','从 RayOne 到 OneRay，品牌最后定为一束光。门户和家族共用同一个名字。','RayOne became OneRay, a single ray of light. The family and its portal shared a name.'],
    [44,'介绍搬上网站','A home on the web','软件介绍和精选开发手记开始往个人网站迁移。完整开发档案继续留在睿核。','The website began to take over introductions and selected stories. The full development archive stayed in RayCore.'],
    [47,'门户停更','Portal archived','门户停在 v2.5.2.17，保留程序和历史。OneRay 这个名字仍属于五款在继续更新的工具。','I kept the portal and its history at v2.5.2.17. The OneRay name lives on in the five tools I still work on.']
  ]}
 ];
 const ledger=window.RayHistory;
 lanes.forEach((row,i)=>row.events.forEach((event,j)=>{
  const id=ledger.flow[i][j],item=ledger.events[id]||ledger.versions[id];
  event[0]=ledger.days.indexOf(item.time.slice(0,10))
 }));
 const graph=$('#thread-graph'),story=$('#branch-story'),reset=$('.whole-map');
 const db=window.MAXR_EDITIONS.db;
 const dashes='10 7';
 let lane=0,index=0,focused=false;
 const date=d=>new Date(Date.UTC(2026,10,10+d)).toISOString().slice(5,10).replace('-','.');
 const nm=i=>pick(lanes[i].cn,i===5?'Portal':lanes[i].name);
 const W=1060,H=568,px=x=>100*x/W+'%',py=y=>100*y/H+'%';
 // Flow represents the transfer of features. Only the dashed lines denote entry points / responsibilities.
 const rowY=[58,166,271,433,523,352];
 const nodes=[
  ['o0',0,0,0,31,'网盘镜像','Folder mirror'],['o1',0,1,295,31,'睿镜','RaySync'],
  ['o2',0,2,0,85,'照片换了位置','Moved photos'],['o3',0,3,295,85,'睿联 · 追踪原片','MaLinkX · Tracking'],
  ['o4',0,3,602,58,'同步与照片追踪','Sync and tracking'],
  ['d0',1,0,0,139,'硬盘体检','Drive health'],['d1',1,0,0,193,'安全弹出','Safe eject'],
  ['d2',1,1,295,166,'MaXtore','MaXtore'],['d3',1,2,602,166,'MaDisX','MaDisX'],
  ['c0',2,0,0,244,'睿镜的同步日志','Sync logs'],['c1',2,0,0,298,'睿存的硬盘日志','Disk logs'],
  ['c2',2,1,295,271,'MaCorX · 睿核','MaCorX'],['c3',2,2,602,271,'日志与开发史','Logs and history'],
  ['f0',5,0,602,352,'家族介绍','Present the family'],
  ['g0',3,0,602,433,'电脑信息与接口','System and ports'],
  ['p0',4,0,0,523,'DeskPanel','DeskPanel'],['p1',4,1,295,523,'睿桌 · MaDesK','MaDesK'],
  ['p2',4,1,602,523,'睿管里的侧栏入口','Shortcut in RayGuard']
 ];
 const links=[
  [0,'M180 31H292'],[0,'M180 85H292'],[0,'M475 31H488Q503 31 503 45Q503 58 518 58H598'],
  [0,'M475 85H488Q503 85 503 71Q503 58 518 58',0,true],[0,'M782 58H871'],
  [1,'M180 139H190Q201 139 201 152Q201 166 216 166H292'],
  [1,'M180 193H190Q201 193 201 180Q201 166 216 166',0,true],[1,'M475 166H598'],[1,'M782 166H871'],
  [2,'M180 244H190Q201 244 201 257Q201 271 216 271H292'],
  [2,'M180 298H190Q201 298 201 285Q201 271 216 271',0,true],[2,'M475 271H598'],[2,'M782 271H871'],
  [5,'M390 294V336Q390 352 406 352H598',1],[5,'M782 352H871',1],
  [3,'M347 294V417Q347 433 363 433H598'],[3,'M782 433H871'],
  [4,'M180 523H292'],[4,'M475 523H598',1],[4,'M694 456V497',1],[4,'M782 523H871']
 ];
 const captions=[
  [0,237,16,'更名','Rename'],[0,237,70,'做成插件','Plug-in'],[0,556,43,'并入','Join'],[0,826,43,'12.20','12.20'],
  [1,250,151,'合并','Merge'],[1,536,151,'更名','Rename'],[1,826,151,'12.20','12.20'],
  [2,250,256,'合并','Merge'],[2,536,256,'12.02','12.02'],[2,826,256,'延续','Keep'],
  [5,492,337,'12.03 分工','12.03 · Role'],[5,826,337,'停更','Frozen'],
  [3,477,418,'12.02 拆出','12.02 · Split'],[3,826,418,'独立','Separate'],
  [4,237,508,'改进','Adapt'],[4,536,508,'12.16 挂接','12.16 · Link'],[4,826,508,'独立','Spin off']
 ];
 const mobileText=[
   ['睿镜做同步，睿联追踪原片。两项功能合到一起，成为睿序。','RaySync handled sync. The MaLinkX plug-in tracked originals. Both jobs now belong to RayOrder.'],
   ['硬盘体检和安全弹出合成 MaXtore，经过 MaDisX，定名为睿存。','Drive checks and safe eject merged into MaXtore. MaDisX followed, then RayDisk.'],
   ['同步和磁盘各有一套日志管家。它们合并成了睿核。','The two log viewers for sync and drives merged to become RayCore.'],
   ['睿核里负责电脑信息和接口的部分拆出来，成为睿管。','Device information and port management split from RayCore to form RayGuard.'],
   ['DeskPanel 改成了睿桌，曾挂在睿管里。后来它以睿港的名字独立。','Built from DeskPanel, MaDesK had an entry in RayGuard before becoming RayPort.'],
   ['软件介绍从睿核移到独立的桌面门户。门户停更后，网站接手了这部分。','The portal took over product introductions from RayCore. The site inherited that role after the portal was frozen.']
 ];
 const mobilePath=[
   [['睿镜 + 睿联','RaySync + MaLinkX'],['合并','Merge']], [['体检 + 弹出','Health + Eject'],['合并','Merge']],
   [['同步日志 + 磁盘日志','Sync + Disk logs'],['合并','Merge']], [['睿核 · 设备与接口','RayCore · Devices'],['拆出','Split']],
   [['DeskPanel · 睿桌','DeskPanel · MaDesK'],['独立','Spin off']], [['睿核 · 家族介绍','RayCore · Guides'],['分工','Role']]
 ];
 function build(){
   const marker=db.map((v,i)=>'<marker id="arrow-'+i+'" markerWidth="7" markerHeight="7" refX="5.3" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3.5L0 7" fill="none" stroke="'+v.c+'" stroke-width="1.45"/></marker>').join('');
   const arrows=links.map(([r,d,dotted,no],i)=>'<path data-flow="'+r+'" style="--stroke:'+db[r].c+'" class="flow-edge'+(dotted?' joint':'')+'" d="'+d+'" '+(no?'':'marker-end="url(#arrow-'+r+')"')+'/>').join('');
   const stage='<div class="route-ink"><svg aria-hidden="true" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><defs>'+marker+'</defs>'+arrows+'</svg>'+
     captions.map(([r,x,y,a,b])=>'<span data-flow="'+r+'" class="flow-label" style="left:'+px(x)+';top:'+py(y)+'">'+pick(a,b)+'</span>').join('')+
     nodes.map(([key,i,j,x,y,a,b])=>'<button type="button" class="origin" data-flow="'+i+'" data-point="'+j+'" data-node="'+key+'" style="left:'+px(x)+';top:'+py(y)+';--stroke:'+db[i].c+'">'+pick(a,b)+'</button>').join('')+
     '<div class="map-inset"><b>2026</b><span>11.10 — 12.29</span><p>'+pick('从脚本到软件家族','From script to family')+'</p></div></div>';
   const ends=db.map((m,i)=>'<button class="branch-tab" data-flow="'+i+'" type="button" aria-controls="branch-story" style="top:'+py(rowY[i])+';--stroke:'+m.c+'"><img src="./assets/apps/'+m.id+'.webp" width="44" height="44" alt=""><span><b>'+nm(i)+'</b><small>'+pick(m.name,i===5?'Archived':'')+'</small></span></button>').join('');
   graph.innerHTML=stage+'<div class="route-ends">'+ends+'</div><div class="mobile-flow"></div>';
   $$('.branch-tab',graph).forEach((el,i)=>el.onclick=()=>select(i,0,true,true));
   $$('.origin',graph).forEach(el=>el.onclick=()=>select(+el.dataset.flow,+el.dataset.point,true,true));
 }
 function select(i,j,solo=true,action=false){
   lane=i;index=j;focused=solo;
   const l=lanes[i],e=l.events[j];
   const shade=db[i].c;
   graph.classList.toggle('solo',solo);reset.hidden=!solo;
   $$('[data-flow]',graph).forEach(el=>{
     const own=+el.dataset.flow;
     const primary=i===own;
     const related=(i===3||i===5)&&el.dataset.node==='c2'||i===4&&el.dataset.node==='g0';
     el.classList.toggle('chosen',primary||related);
     if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(solo&&primary&&(!el.dataset.point||+el.dataset.point===j)));
     if(solo&&primary&&action&&el.classList.contains('flow-edge')&&!quiet.matches){
        const length=el.getTotalLength();
        if(!el.classList.contains('joint'))el.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:480,easing:'ease-out'})
     }
   });
   graph.style.setProperty('--ink-own',shade);
   $('.mobile-flow',graph).innerHTML='<b>'+pick(...mobilePath[i][0])+'</b><span>'+pick(...mobilePath[i][1])+' →</span><b>'+nm(i)+'</b>';
   const wasDay=document.activeElement?.closest('.event-day');
   story.style.setProperty('--stroke',shade);
   story.innerHTML='<div class="story-key"><h3>'+nm(i)+'</h3><p>'+pick(...mobileText[i])+'</p></div><div class="story-text">'+
   '<div class="event-jump">'+l.events.map((item,k)=>'<button type="button" class="event-day" aria-pressed="'+(k===j)+'">'+date(item[0])+'</button>').join('')+'</div>'+
   '<h4>'+pick(e[1],e[2])+'</h4><p>'+pick(e[3],e[4])+'</p></div><a class="round-detail" href="#'+l.id+'" '+(i===5?'data-archive':'data-detail')+' aria-label="'+pick('查看'+l.cn,'Open '+l.name)+'">'+icon('ne')+'</a>';
   const ref=ledger.flow[i][j];
   document.getElementById('ray-branch').dataset.ray=(ledger.events[ref]?'n:':'v:')+ref;
   document.getElementById('ray-branch').textContent=pick('查看 '+date(e[0])+' 的记录','View '+date(e[0])+' records');
   $$('.event-day',story).forEach((b,k)=>b.onclick=()=>select(i,k,true,true));
   if(wasDay)$$('.event-day',story)[j].focus({preventScroll:true});
   if(!quiet.matches&&action)$('.story-text',story).animate([{opacity:.65,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})
 }
 function keyboard(parent,query){
   parent.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowRight','ArrowLeft','ArrowDown'].includes(e.key))return;
    const items=$$(query,parent),at=items.indexOf(e.target);if(at===-1)return;
    e.preventDefault();
    const next=items[(at+items.length+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))%items.length];
    next.focus({preventScroll:true});next.click()
   })
 }
 keyboard(graph,'.branch-tab');keyboard(story,'.event-day');
 reset.onclick=()=>{select(0,0,false);$('.branch-tab',graph).focus({preventScroll:true})};
 const switcher=$('.ui-swatches'),material=$('#material-track'),design=$('.ray-design');
 let who=0;
 const words=[
  ['秩序。把照片和空间整理到该去的地方。','Order. Keep photos and files in place.'],
  ['磁盘。检查硬盘，也帮它安全离开。','Disk. Check a drive and let it go safely.'],
  ['核心。把各款工具的日志和版本汇到一处。','Core. Keep logs and entries together.'],
  ['守护。留意设备连接，打理电脑里的文件。','Guard. Check devices and keep files in order.'],
  ['港口。把常用工具停靠在桌边。','Port. A dock for tools at the edge of the desktop.']
 ];
 function hue(i,motion){
   who=i;const b=db[i];design.style.setProperty('--tone',b.c);
   $$('.swatch',switcher).forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)));
   $('.letters',material).textContent=b.name;$('.ray-count',material).textContent='0'+(i+1)+' / 05';
   $('.ui-name').textContent=pick(...words[i]);$('#hue-title').textContent=b.name+'  /  '+b.c.toUpperCase();
   if(motion&&!quiet.matches)$('.letters',material).animate([{opacity:.3,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:340,easing:'ease-out'})
 }
 function rebuild(){
   build();select(lane,index,focused);
   switcher.innerHTML=db.slice(0,5).map((b,i)=>'<button class="swatch" aria-label="'+nm(i)+'" type="button"><img src="./assets/apps/'+b.id+'.webp" width="50" height="50" alt=""></button>').join('');
   $$('.swatch',switcher).forEach((el,i)=>el.onclick=()=>hue(i,true));hue(who,false)
 }
 keyboard(switcher,'.swatch');
 document.addEventListener('maxr:language',rebuild);rebuild();
})();

/* The visible wordmark has exactly one dot per registered iteration, including archived work. */
(()=>{
 'use strict';
 const {$,$$,pick:t,icon,quiet,setLabel}=Maxr;
 const {dates,db,total,active}=window.MAXR_EDITIONS,section=$('#iterations'),paper=$('.edition-paper');
 const logo=$('#word-dots'),ctx=logo.getContext('2d'),calendar=$('#day-plot'),chart=$$('.chart-toggle button'),picks=$('.series-picks');
 const key=$('#plot-caption'),sub=$('#range-sub'),count=$('#iteration-count'),subject=$('#count-subject'),back=$('.total-back');
 const portrait=['#965ad5','#3287cb','#df8646','#2c9d80','#8395b0','#7079d7'];
 let mode=0,selected=-1,day=dates.length-1,objects=[],w=0,h=0,ratio=0,grid=10,ready=false,play=0,shown=total;
 const short=d=>d.slice(5).replace('-','.'),sum=(i,k)=>db.reduce((n,row,j)=>n+(k<0||k===j?row.days[i]:0),0);
 const name=i=>i===5?t('旧门户','Portal'):t(db[i].zh,db[i].name);
 const full=d=>t(Number(d.slice(5,7))+' 月 '+Number(d.slice(8))+' 日',new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}));
 function points(){
   const mask=document.createElement('canvas');mask.width=1500;mask.height=470;
   const g=mask.getContext('2d',{willReadFrequently:true});
   g.font='800 363px Manrope, sans-serif';g.letterSpacing='-20px';
   g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';
   g.fillText('OneRay',745,214,1440);
   const ink=g.getImageData(0,0,mask.width,mask.height).data,alpha=(x,y)=>ink[(Math.round(y)*1500+Math.round(x))*4+3]||0;
   let pixels=0;for(let i=3;i<ink.length;i+=4)if(ink[i]>118)pixels++;
   const base=Math.sqrt(pixels/total);
   let best=[],space=Infinity;
   for(let k=-16;k<=12&&space!==0;k++){
     const step=base*(1+k*.0024);
     for(let oy=0;oy<3;oy++){
       const list=[];
       for(let y=step*(.25+oy*.22);y<470;y+=step)for(let x=step*.5;x<1500;x+=step)if(alpha(x,y)>108)list.push({x,y});
       if(list.length>=total&&list.length-total<space){best=list;grid=step;space=list.length-total}
     }
   }
   if(!best.length){
     grid=base*.85;
     for(let y=0;y<470;y+=grid)for(let x=0;x<1500;x+=grid)if(alpha(x,y)>80)best.push({x,y})
   }
   const edge=({x,y})=>alpha(x+grid*.2,y)+alpha(x-grid*.2,y)+alpha(x,y-grid*.2)+alpha(x,y+grid*.2)+alpha(x,y);
   if(best.length>total)best.sort((a,b)=>edge(b)-edge(a));
   best.length=Math.min(total,best.length);
   best.sort((a,b)=>a.x-b.x||a.y-b.y);
   const a=Math.min(...best.map(p=>p.x)),b=Math.max(...best.map(p=>p.x)),c=Math.min(...best.map(p=>p.y)),d=Math.max(...best.map(p=>p.y));
   const vw=b-a+grid*1.2,vh=d-c+grid*1.2;
   const ranks=db.flatMap((row,owner)=>row.days.flatMap((n,day)=>Array(n).fill({owner,day})));
   objects=best.map(({x,y},n)=>({x:(x-a+grid*.6)/vw,y:(y-c+grid*.6)/vh,...ranks[n]}));
   grid/=vw;logo.style.aspectRatio=vw+' / '+vh;logo.dataset.dots=String(objects.length);
   logo.rayDots={points:objects,aspect:vw/vh,pitch:grid,colors:portrait};
   logo.dispatchEvent(new Event('maxr:wordmark'));
   fit();
 }
 function fit(){
   if(logo.hidden||!logo.offsetWidth)return;
   w=logo.clientWidth;h=logo.clientHeight;
   ratio=Math.max(1.25,Math.min(2.3,devicePixelRatio||1.5));
   logo.width=Math.round(w*ratio);logo.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw(1)
 }
 function draw(progress){
    if(!objects.length||mode||!w)return;
    ctx.clearRect(0,0,w,h);const radius=Math.max(.72,w*grid*.377);
    for(let i=0;i<db.length;i++){
       const focus=selected<0||selected===i;
       ctx.globalAlpha=focus?1:.13;ctx.fillStyle=portrait[i];
       ctx.beginPath();
       for(let p of objects){
          if(i!==p.owner)continue;
          const bend=1-Math.pow(1-Math.max(0,Math.min(1,progress*1.9-p.x*.9)),3);
          const x=p.x*w,y=p.y*h,r=radius*(focus?.98:.79)*(.08+.92*bend);
          ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2)
       }
       ctx.fill()
    }
    ctx.globalAlpha=1;
    if(hot){
      ctx.strokeStyle=portrait[hot.owner];ctx.lineWidth=1.45;ctx.beginPath();
      ctx.arc(hot.x*w,hot.y*h,Math.max(4.7,radius*2.28),0,Math.PI*2);ctx.stroke()
    }
 }

 // A point represents a single entry in a daily bucket. The same coordinates are
 // used for picking, flyover and the release-calendar transition.
 let hot=null,run=0,fly=null;
 const tooltip=document.createElement('span');
 tooltip.className='dot-loupe';tooltip.hidden=true;tooltip.setAttribute('aria-hidden','true');
 logo.parentElement.append(tooltip);
 function pointAt(e){
   const r=logo.getBoundingClientRect();
   const u=e.clientX-r.left,v=e.clientY-r.top;
   const near=Math.max(e.pointerType==='touch'?13:7,w*grid*.92);
   let dist=near*near,best=null;
   for(const p of objects){
     const d=(p.x*r.width-u)**2+(p.y*r.height-v)**2;
     if(d<dist){dist=d;best=p}
   }
   return best
 }
 function showPoint(p){
   if(p===hot)return;
   hot=p;logo.style.cursor=p?'pointer':'';
   tooltip.hidden=!p;
   $$('.series-choice',picks).forEach((el,i)=>el.classList.toggle('preview',p?.owner===i));
   if(p){
     const n=db[p.owner].days[p.day];
     tooltip.textContent=name(p.owner)+'　'+short(dates[p.day])+' · '+n+t(' 条',n===1?' entry':' entries');
     tooltip.style.left=Math.max(tooltip.offsetWidth/2,Math.min(w-tooltip.offsetWidth/2,p.x*w))+'px';
     tooltip.style.top=p.y*h-12+'px'
   }
   draw(1)
 }
 logo.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&!fly)showPoint(pointAt(e))});
 logo.addEventListener('pointerleave',()=>showPoint(null));
 logo.addEventListener('pointercancel',()=>showPoint(null));
 logo.addEventListener('click',e=>{
   const p=pointAt(e);
   if(!p)return;
   day=p.day;selected=p.owner;
   changeLayout(1)
 });
 function stopFlight(){
   if(!fly)return;
   cancelAnimationFrame(run);fly.remove();fly=null;paper.classList.remove('in-flight')
 }
 function locations(){
   const host=paper.getBoundingClientRect();
   if(!mode){
     const r=logo.getBoundingClientRect();
     return objects.map(p=>[r.left-host.left+p.x*r.width,r.top-host.top+p.y*r.height,Math.max(.82,r.width*grid*.37)])
   }
   const series=$$('.date-lane>div',calendar).map(el=>el.getBoundingClientRect());
   return objects.map(p=>{
     const r=series[p.owner];
     return [r.left-host.left+(p.day+.5)*r.width/dates.length,r.top-host.top+r.height*.5,Math.min(3.5,.36*r.width/dates.length)]
   })
 }
 function changeLayout(next){
   if(next===mode)return;
   stopFlight();showPoint(null);
   const move=objects.length>0&&paper.offsetWidth&&!quiet.matches;
   const before=move?locations():null;
   mode=next;apply(false);
   if(!move)return;
   const after=locations();
   const width=paper.clientWidth,height=paper.clientHeight,pixel=Math.min(2,devicePixelRatio||1);
   fly=document.createElement('canvas');fly.className='dot-flight';fly.setAttribute('aria-hidden','true');
   fly.width=Math.ceil(width*pixel);fly.height=Math.ceil(height*pixel);
   const pen=fly.getContext('2d');pen.scale(pixel,pixel);
   paper.append(fly);paper.classList.add('in-flight');
   const start=performance.now();
   function rise(now){
     if(!fly)return;
     const f=Math.min(1,Math.max(0,(now-start)/690));
     pen.clearRect(0,0,width,height);
     for(let owner=0;owner<db.length;owner++){
       pen.fillStyle=portrait[owner];pen.globalAlpha=selected<0||selected===owner?.92:.16;pen.beginPath();
       for(let i=0;i<objects.length;i++){
         const p=objects[i];if(p.owner!==owner)continue;
         const a=before[i],b=after[i];
         const step=Math.min(1,Math.max(0,f*1.32-(next?p.x:1-p.x)*.32));
         const q=step*step*(3-2*step);
         const x=a[0]+(b[0]-a[0])*q;
         const y=a[1]+(b[1]-a[1])*q-Math.sin(Math.PI*q)*(7+12*(1-p.y));
         const r=a[2]+(b[2]-a[2])*q;
         pen.moveTo(x+r,y);pen.arc(x,y,r,0,Math.PI*2)
       }
       pen.fill()
     }
     if(f<1)run=requestAnimationFrame(rise);else stopFlight()
   }
   rise(start)
 }
 window.addEventListener('resize',stopFlight);
 document.addEventListener('maxr:view',stopFlight);
 quiet.addEventListener('change',()=>{stopFlight();showPoint(null)});
 function countTo(n,motion=true){
   cancelAnimationFrame(play);const from=shown;
   if(quiet.matches||!motion||mode||!section.offsetWidth){count.textContent=n;shown=n;draw(1);return}
   const start=performance.now();
   function tick(now){
     const p=Math.max(0,Math.min(1,(now-start)/570));
     shown=Math.round(from+(n-from)*(1-(1-p)**4));count.textContent=shown;
     draw(p);if(p<1)play=requestAnimationFrame(tick)
   }
   play=requestAnimationFrame(tick);
 }
 function setDay(i){
    day=Math.max(0,Math.min(dates.length-1,i));
    calendar.style.setProperty('--column',day);
    const control=$('.scrub-day',calendar);control.value=day;
    control.setAttribute('aria-valuetext',full(dates[day])+' · '+(selected<0?t('合计','Total'):name(selected))+' '+sum(day,selected)+t(' 条',' entries'));
    $$('.date-count',calendar).forEach((el,k)=>el.textContent=db[k].days[day]);
    $$('.day-msg',calendar).forEach(el=>el.textContent=full(dates[day]));
    const items=db.map((b,k)=>b.days[day]&&((selected<0||selected===k)?name(k)+' '+b.days[day]:'')).filter(Boolean);
    key.textContent=items.length?items.join('　'):t('这一天没有版本登记。','No entries on this date.');
    document.getElementById('ray-releases').dataset.ray='versions:'+(db[selected]?.lane||'')+':'+dates[day];
    countTo(sum(day,selected),false);
    sub.textContent=selected<0?t('所有成员','All members'):name(selected);
    subject.textContent=full(dates[day]);
    $$('.day-nav button').forEach((b,i)=>b.disabled=i?day===dates.length-1:!day);
 }
 function prepareDays(){
   const ticks=[0,Math.floor(dates.length*.25),Math.floor(dates.length*.5),Math.floor(dates.length*.75),dates.length-1];
   const peak=Math.max(...db.flatMap(b=>b.days));
   calendar.style.setProperty('--days',dates.length);
   calendar.innerHTML='<div class="day-axis">'+ticks.map(i=>'<span style="left:'+((i+.5)*100/dates.length)+'%">'+short(dates[i])+'</span>').join('')+'</div>'+
      '<div class="date-lines">'+db.map((b,n)=>'<div class="date-lane" style="--own:'+portrait[n]+'"><b>'+t(b.zh,n===5?'R':b.name)+'</b><div>'+b.days.map((v,i)=>'<i style="--hit:'+(v?.38+.62*Math.sqrt(v/peak):.18)+';--ink:'+(v?'var(--own)':'var(--muted)')+'"></i>').join('')+'</div><span class="date-count"></span></div>').join('')+
      '<div class="day-stem"></div><input class="scrub-day" type="range" min="0" step="1" max="'+(dates.length-1)+'" value="'+day+'" aria-label="'+t('按日期浏览版本登记','Browse entries by date')+'"></div>'+
      '<div class="day-nav"><button type="button" aria-label="'+t('前一天','Previous day')+'">'+icon('left')+'</button><span class="day-msg"></span><button type="button" aria-label="'+t('后一天','Next day')+'">'+icon('right')+'</button></div>';
   const scrub=$('.scrub-day',calendar);
   scrub.oninput=()=>setDay(+scrub.value);
   $('.day-nav button',calendar).onclick=()=>setDay(day-1);
   $('.day-nav button:last-child',calendar).onclick=()=>setDay(day+1)
 }
 function apply(motion=true){
   stopFlight();showPoint(null);
   chart.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===mode)));
   logo.hidden=!!mode;calendar.hidden=!mode;back.hidden=selected<0;
   $$('.series-choice',picks).forEach((el,i)=>el.setAttribute('aria-pressed',String(selected===i)));
   $$('.date-lane',calendar).forEach((el,i)=>el.classList.toggle('muted',selected>=0&&selected!==i));
   paper.dataset.active=selected;paper.dataset.mode=mode;
   document.getElementById('ray-releases').dataset.ray='versions:'+(db[selected]?.lane||'')+':';
   if(mode){setDay(day);return}
   fit();
   const n=selected<0?total:db[selected].count;
   subject.textContent=selected<0?t('OneRay 全家族','All of OneRay'):name(selected);
   const relevant=dates.filter((d,i)=>sum(i,selected)>0);
   sub.textContent=short(relevant[0])+' – '+short(relevant.at(-1))+'   /   '+relevant.length+t(' 个登记日',' active days');
   key.textContent=selected<0?t('一个点，一条版本登记。点一下，查看当天的记录。','One dot per entry. Pick a dot to see its date.'):t(name(selected)+'占版本记录的 ','Share of all entries · ')+(100*n/total).toFixed(1)+'%';
   countTo(n,motion)
 }
 function bind(){
   $('#count-note').textContent=t('截至 '+dates.at(-1).replaceAll('-','.')+'，五款在研软件共 '+active+' 条，旧门户 '+(total-active)+' 条。含追记，不代表实际安装次数。','As of '+dates.at(-1).replaceAll('-','.')+', the five active tools account for '+active+' entries and the archived portal for '+(total-active)+'. Each app is counted separately.');
   picks.innerHTML=db.map((row,i)=>'<button class="series-choice" type="button" style="--own:'+portrait[i]+'"><i></i><span>'+name(i)+'</span><b>'+row.count+'</b></button>').join('');
   $$('.series-choice',picks).forEach((b,k)=>b.onclick=()=>{selected=k===selected?-1:k;apply()});
   prepareDays();apply(false)
 }
 chart.forEach((b,i)=>b.onclick=()=>changeLayout(i));
 back.onclick=()=>{selected=-1;apply();chart[mode].focus({preventScroll:true})};
 new ResizeObserver(fit).observe(logo);
 new IntersectionObserver(([e],io)=>{if(e.isIntersecting&&!ready){ready=true;io.disconnect();if(!mode&&!quiet.matches){shown=0;apply(true)}}},{threshold:.24}).observe(paper);
 document.addEventListener('maxr:language',bind);
 document.addEventListener('maxr:view',()=>{if(section.offsetWidth)fit()});
 bind();document.fonts.ready.then(points)
})();
