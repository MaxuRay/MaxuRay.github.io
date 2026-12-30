/* Five miniature stories. All data is illustrative and stays inside the dialog. */
(()=>{
  'use strict';
  const {$,$$,pick:t,icon,quiet,setLabel}=Maxr;
  const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
  const mark=(i,buttons)=>buttons.forEach((b,n)=>pressed(b,i===n));
  const photo='./assets/photos/skyline-sm.webp';
  const image=(id,alt='')=>'<img src="./assets/apps/'+id+'.webp" width="64" height="64" alt="'+alt+'" draggable="false">';
  const chip=(title,cls='advance')=>'<button class="'+cls+'" type="button">'+title+'</button>';
  const scenes={
   rayorder(root){
    const src=t('相机卡','Card'),dst=t('照片库','Library');
    root.innerHTML='<div class="move-set"><div class="place"><strong>'+src+'</strong></div><span>'+icon('right')+'</span><div class="place"><strong>'+dst+'</strong></div>'+
    '<button class="little-photo" type="button"><img alt="" src="'+photo+'" draggable="false"></button></div>'+
    '<div class="demo-foot"><p role="status"></p>'+chip('')+'</div>';
    const wrap=$('.move-set',root),tile=$('.little-photo',root),advance=$('.advance',root);
    let step=0,down=null,handled=false;
    function show(s){
      step=s;root.dataset.step=s;root.removeAttribute('data-miss');
      $('p',root).textContent=[
        t('把照片拖到右边，看看 Lightroom 会怎样。','Drag the photo to the library to see what happens.'),
        t('旧路径失效，Lightroom 找不到这张原片了。','Lightroom can no longer find the original at its old path.'),
        t('已按移动记录重新关联原片。','The move record has helped relink the original.')
      ][s];
      advance.textContent=[t('移动照片','Move photo'),t('找回原片','Relink'),t('再试一次','Replay')][s];
      setLabel(tile,advance.textContent);
    }
    tile.onpointerdown=e=>{
      handled=false;
      if(step||e.button||down)return;
      handled=true;
      down={id:e.pointerId,x:e.clientX,y:e.clientY};tile.setPointerCapture(e.pointerId);wrap.classList.add('carrying')
    };
    tile.onpointermove=e=>{
      if(!down||down.id!==e.pointerId)return;
      const delta=Math.min(wrap.clientWidth*.54,Math.max(0,e.clientX-down.x));
      tile.style.transform='translateX('+delta+'px) rotate(3deg)';
    };
    function release(e){
      if(!down||down.id!==e.pointerId)return;
      const dx=e.clientX-down.x,dy=Math.abs(e.clientY-down.y);
      down=null;tile.style.transform='';wrap.classList.remove('carrying');
      if(e.type==='pointerup'&&(dx>wrap.clientWidth*.26&&dy<wrap.clientHeight*.74||Math.abs(dx)<6&&dy<6))show(1)
    }
    tile.onpointerup=tile.onpointercancel=tile.onlostpointercapture=release;
    tile.onclick=e=>{if(!e.detail||!handled)show((step+1)%3);handled=false};
    advance.onclick=()=>show((step+1)%3);
    root.locate=found=>{
      if(step!==1)return;
      if(found)show(2);
      else{
        root.dataset.miss='true';root.dataset.adjust=String(1+Number(root.dataset.adjust||0));
        $('p',root).textContent=t('相机卡里已没有城市.CR3，请检查照片库。','City.CR3 is no longer on the card. Try the library.')
      }
    };
    root.undo=()=>show(Math.max(0,step-1));
    show(0)
   },
   raydisk(root){
    const label=t('工作盘','Work'),backup=t('备份盘','Backup');
    root.innerHTML='<div class="demo-drives">'+[label,backup].map((d,i)=>
      '<button class="drive" type="button"><i aria-hidden="true"></i><span><b>'+d+' ('+['E','F'][i]+')</b><small>SSD　1 TB</small></span></button>'
    ).join('')+'</div><div class="demo-foot"><p role="status"></p>'+chip('')+'</div>';
    const btns=$$('.drive',root),next=$('.advance',root);
    let index=0,step=0;
    const states=[0,0];
    root.inspect=()=>{
      if(!index&&step===1){
        $('p',root).textContent=t('仍有占用。请先关闭 Lightroom 里的示例照片。','Still busy. Close the sample photo in Lightroom first.');
        root.dataset.adjust=String(1+Number(root.dataset.adjust||0))
      }
    };
    function show(i,s){
      index=i;step=s;states[i]=s;mark(i,btns);root.removeAttribute('data-adjust');
      btns.forEach((b,k)=>{
        const tag=b.querySelector('.drive-state')||document.createElement('span');
        tag.className='drive-state';b.dataset.phase=states[k];
        tag.textContent=[t('已连接','Online'),t('占用中','In use'),t('空闲','Free'),t('已弹出','Ejected')][states[k]];
        if(!tag.parentNode)b.querySelector('span').append(tag)
      });
      root.dataset.step=step;
      const lines=[
        t('两块同款硬盘。选一块，检查谁在用它。','Two matching drives. Pick one to check for open files.'),
        t('工作盘里的照片正被 Lightroom 占用。','Lightroom still has a photo open on Work.'),
        t('示例中的'+[label,backup][i]+'没有文件占用。',[label,backup][i]+' has no open files in this example.'),
        t('模拟弹出完成。没有操作你的硬盘。','Simulation complete. Your drives are untouched.')
      ];
      $('p',root).textContent=lines[s];
      next.textContent=[t('查占用','Check use'),t('关闭照片','Close photo'),t('模拟弹出','Simulate eject'),t('重来','Reset')][s];
    }
    btns.forEach((b,i)=>b.onclick=()=>show(i,states[i]));
    next.onclick=()=>show(index,index&&step===0?2:(step+1)%4);
    root.undo=()=>show(index,index&&step===2?0:Math.max(0,step-1));
    show(0,0)
   },
   raycore(root){
    const d=window.MAXR_EDITIONS;
    const days=d.dates.map((name,i)=>({i,name,total:d.db.reduce((s,b)=>s+b.days[i],0)})).filter(b=>b.total).reverse();
    const newest=days[0],peak=days.slice().sort((a,b)=>b.total-a.total)[0],first=days.at(-1);
    const choices=[newest,peak,first];
    root.innerHTML='<div class="core-trace"><div class="meter-name"></div><div class="trace-bars"></div><p role="status"></p></div>'+
     '<div class="story-controls">'+[t('最近','Latest'),t('最密集','Busiest'),t('最早','First')].map(v=>chip(v,'time-step')).join('')+'</div>';
    const buttons=$$('.time-step',root);
    const all=d.db;
    root.series=()=>all.filter(row=>!root.dataset.filter||row.id===root.dataset.filter);
    root.filterBy=code=>{
     root.dataset.filter=code;
     const curve=d.dates.map((_,i)=>({i,total:root.series().reduce((v,row)=>v+row.days[i],0)})).filter(x=>x.total);
     choices.splice(0,3,curve.at(-1)||newest,[...curve].sort((a,b)=>b.total-a.total||b.i-a.i)[0]||peak,curve[0]||first);
     buttons.forEach(b=>b.disabled=!curve.length);
     const same=curve.find(d=>d.i===+root.dataset.date);
     root.showDate(same?.i??curve.at(-1)?.i??+root.dataset.date)
    };
    function show(i){
      const index=choices[i].i;root.showDate(index)
    }
    root.showDate=index=>{
      index=Math.max(0,Math.min(d.dates.length-1,index));
      const day={i:index,name:d.dates[index],total:root.series().reduce((n,p)=>n+p.days[index],0)};
      mark(choices.findIndex(a=>a.i===index),buttons);
      root.dataset.date=String(index);
      const entries=root.series().filter(a=>a.days[day.i]);
      $('.meter-name',root).innerHTML='<time>'+day.name+'</time><strong>'+day.total+t(' 次迭代',day.total===1?' iteration':' iterations')+'</strong>';
      $('.trace-bars',root).innerHTML=entries.map(m=>'<span style="background:'+m.c+';flex:'+m.days[day.i]+'"></span>').join('');
      $('p',root).textContent=entries.map(m=>t(m.zh,m.name)+' '+m.days[day.i]).join(' · ')||t('这一天暂无收录记录。','No entries recorded for this date.');
    };
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0)
   },
   rayguard(root){
    const files=[['DSC_2208.CR3','rain.psd','sea.jpg'],['import.tmp','cover.psd']];
    const notes=[t('临时文件','Temporary file'),t('文件正在使用','File in use')];
    root.innerHTML='<div class="review-head"><div>'+chip(t('待归档 3','Archive 3'),'review')+chip(t('已跳过 2','Skipped 2'),'review')+'</div>'+chip(t('预览归档','Preview'))+'</div>'+
      '<div class="docket"></div><p role="status"></p>';
    const buttons=$$('.review',root),rows=$('.docket',root),next=$('.advance',root);
    let view=0,preview=false,byDate=true,active=-1,applied=false;
    const stay=new Set();
    root.choice=()=>({i:Math.max(active,0),name:files[view][Math.max(active,0)],kept:stay.has(Math.max(active,0)),total:3-stay.size,applied,view});
    root.changePick=()=>{
      if(applied||view)return;
      active=Math.max(active,0);
      if(stay.has(active))stay.delete(active);else stay.add(active);
      show(view,true)
    };
    root.runBatch=()=>{
      if(!applied&&(view||stay.size===3))return;
      applied=!applied;preview=true;show(0,view===0);
    };
    const dest=f=>(byDate?'2026/12/':'')+f.split('.')[1].toUpperCase();
    root.rule=flag=>{if(applied)return;byDate=flag;show(view,true)};
    function show(i,keep=false){
      if(!keep)active=-1;
      view=i;mark(i,buttons);
      Object.assign(root.dataset,{tab:view,preview,byDate,active,applied,hold:[...stay].sort().join('-')});
      const idle=stay.size,matched=3-idle;
      buttons[0].textContent=idle||applied?t('文件 3','Files 3'):t('待归档 3','Archive 3');
      buttons[1].textContent=t('已跳过 2','Skipped 2');
      rows.innerHTML=files[i].map((f,k)=>'<button type="button"><span>'+f+'</span><small>'+(i?notes[k]:(stay.has(k)?t('留在原处','Keep here'):preview?dest(f):f.split('.')[1].toUpperCase()))+'</small></button>').join('');
      const list=$$('button',rows);
      list.forEach((b,i)=>{b.dataset.stay=String(!view&&stay.has(i));b.setAttribute('aria-pressed','false')});
      list.forEach((b,n)=>b.onclick=()=>{
         active=n;root.dataset.active=n;mark(n,list);$('p',root).textContent=(preview&&!view&&!stay.has(n)?dest(files[i][n])+'/':t('桌面/','Desktop/'))+files[i][n]
      });
      $('p',root).textContent=preview?t('预览中，归档 3 个文件，另外 2 个留在原地。','Previewing 3 files for archiving. The other 2 stay put.'):t('点一行查看路径，归档总数不会跟着变。','Click a file to see its path. The total stays the same.');
      next.disabled=applied;
      next.textContent=applied?t('已完成','Filed'):preview?t('返回','Back'):t('预览归档','Preview');
      if(keep&&list[active])list[active].click();
      if(active<0&&(idle||applied)){
        $('p',root).textContent=(applied?t('已模拟归档 ','Filed in the demo · '):t('准备归档 ','Ready to file · '))+matched+t(' 项，保留 ',' / remaining ')+(2+idle)+t(' 项。','.')
      }
    }
    buttons.forEach((b,n)=>b.onclick=()=>show(n));
    next.onclick=()=>{preview=!preview;show(preview?0:view,view===0)};
    show(0)
   },
   rayport(root){
    root.innerHTML='<div class="little-desktop"><div class="little-time">16<span>:</span>42</div><div class="little-dock">'+
      ['rayorder','raydisk','raycore'].map((name,i)=>'<button type="button" aria-label="'+['RayOrder','RayDisk','RayCore'][i]+'">'+image(name)+'</button>').join('')+
      '</div><button class="grip" type="button"><span></span></button></div>'+
      '<div class="demo-foot"><p role="status"></p>'+chip(t('悬停打开','Hover to open'),'dock-mode')+'</div>';
    const desk=$('.little-desktop',root),bar=$('.little-dock',root),handle=$('.grip',root),mode=$('.dock-mode',root),out=$('p',root);
    let hover=false,open=true,start=null,offset=.5,suppress=false;
    function display(){
      desk.classList.toggle('is-open',open);
      setLabel(handle,t('拖动把手或单击开合','Drag the handle or click to toggle'));
      handle.setAttribute('aria-expanded',String(open));
      bar.inert=!open;
      pressMode();
    }
    function pressMode(){
      pressed(mode,hover);
      mode.textContent=hover?t('改成单击','Use click'):t('改成悬停','Use hover');
      out.textContent=hover?t('鼠标移向把手展开，也可以直接点。','Hover over the handle or tap to open.'):t('点把手收起侧栏，上下拖动可以换位置。','Click the handle to toggle the panel or drag it up and down.');
    }
    function place(n){
      offset=Math.min(1,Math.max(0,n));
      desk.style.setProperty('--handle-y','calc('+offset*100+'% + '+(20.5-offset*41)+'px)');
      root.dataset.height=Math.round(offset*100)
    }
    root.height=place;
    root.side=left=>{desk.classList.toggle('desk-left',left);open=true;display()};
    mode.onclick=()=>{hover=!hover;open=false;display()};
    handle.onpointerdown=e=>{if(e.button||start)return;start={id:e.pointerId,y:e.clientY,p:offset};suppress=false;handle.setPointerCapture(e.pointerId)};
    handle.onpointermove=e=>{
      if(!start||start.id!==e.pointerId)return;
      if(Math.abs(e.clientY-start.y)>3)suppress=true;
      if(suppress)place(start.p+(e.clientY-start.y)/(desk.clientHeight-41))
    };
    handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=()=>{start=null};
    handle.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();place(offset+(e.key==='ArrowUp'?-.17:.17))}};
    handle.onclick=e=>{if(!suppress||!e.detail){open=!open;display()}suppress=false};
    handle.onpointerenter=e=>{if(!start&&hover&&e.pointerType==='mouse'){open=true;display()}};
    desk.onpointerleave=e=>{if(!start&&hover&&e.pointerType==='mouse'&&!bar.contains(document.activeElement)){open=false;display()}};
    $$('button',bar).forEach((b,i)=>b.onclick=()=>{
      mark($$('button',bar).indexOf(b),$$('button',bar));out.textContent=t('快捷入口 · ','Shortcut · ')+b.getAttribute('aria-label')+t('（仅演示）',' (preview)')
    });
    root.shiftPin=delta=>{
      const entries=$$('button',bar);
      const focus=entries.find(btn=>btn.getAttribute('aria-pressed')==='true')||entries[0];
      const pos=entries.indexOf(focus),neighbour=entries[pos+delta];
      if(!neighbour)return;
      if(delta<0)neighbour.before(focus);else neighbour.after(focus);
      open=true;display();focus.click();
      root.dataset.adjust=String(1+Number(root.dataset.adjust||0))
    };
    place(.5);display()
   }
  };
  const titles={
    rayorder:['挪一张照片','Move a photo'],raydisk:['哪块盘在忙？','Which drive is busy?'],
    raycore:['回看当天的迭代','Look back at a day'],rayguard:['归档前看清单','Review the files'],rayport:['试试侧边把手','Try the side panel']
  };
  window.MAXR_DEMO=(id,root)=>{
    if(!root||!scenes[id])return;
    root.dataset.demo=id;
    root.innerHTML='<div class="demo-head"><b>'+t(...titles[id])+'</b><span>'+t('网页演示','Web demo')+'</span></div><div class="sample"></div>';
    scenes[id]($('.sample',root))
  }
})();
