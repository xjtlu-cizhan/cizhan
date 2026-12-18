// Home and primary navigation. Keep recents local and reference records by ID.
function recent70(type,id){
 if(!id)return;
 const key=type+'70recent';
 put(key,[id,...get(key,[]).filter(k=>k!==id)].slice(0,20));
 put('order70',[{type,id},...get('order70',[]).filter(r=>r.type!==type||r.id!==id)].slice(0,15))
}
function quickButton70(action,icon,title,subtitle,id=''){
 return '<button class="launch70" data-x="'+action+'" data-id="'+E(id)+'">'+ico61(icon,21)+'<span><strong>'+E(title)+'</strong><small>'+E(subtitle)+'</small></span>'+ico61('right',16)+'</button>'
}
acts.quick70=()=>{
 panel('快捷录入','<div class="choices70">'+
 quickButton70('pair80','stack','试卷与答案配对','多份 PDF、双栏切题、按题号匹配解析')+
 quickButton70('pdf61','pdf','导入试卷','PDF 自动切题或按题号提取')+
 (canTakeStudyPhoto()?quickButton70('camera70','camera','拍照录入','用后置相机拍题'):'')+
 quickButton70('photos70','upload','导入图片','相册、截图或扫描件，可多选')+
 quickButton70('editQ','practice','手动录题','单题或多题一起保存')+
 quickButton70('materials','words','课件与文字','提取要点、拆题或加入词本')+
 quickButton70('near70','stack','局域网互传','与另一台设备分享试卷或词本')+
 '</div>'+hint($('.nb-page')?'从错题本录入时，默认勾选「同时加入错题本」。':canTakeStudyPhoto()?'拍照或选图后，先核对切题范围再保存。':'电脑支持拖入 PDF 或图片，也可以直接粘贴截图。'),'add70')
};
acts.camera70=()=>{scan();pick(true)};
acts.photos70=()=>{scan();pick(false)};
function recentBar70(){
 const paperMap=new Map(groups60().map(p=>[p.id,p.name]));
 const books=new Map((state.wordBooks||[]).map(b=>[b.id,b.name]));
 const history=get('order70',[]).map(({type,id})=>{
  if(type==='task'||type==='note'){
   const task=type==='task',title=task?state.tasks.find(t=>t.id===id)?.title:queryQ(id)?.stem;
   return title?xn(task?'task50':'open50',title.slice(0,35),id):''
  }
  const paper=type==='set',name=paper?paperMap.get(id):books.get(id);
  return !name?'':'<button data-x="'+(paper?'openSet52':'book')+'" data-id="'+E(id)+'">'+ico61(paper?'notes':'words',18)+'<span>'+E(name)+'</span></button>'
 }).filter(Boolean).slice(0,4);
 return history.length?'<div class="history70"><strong>最近使用</strong><div>'+history.join('')+'</div></div>':''
}
function today70(){
 const {v,percent}=progress(),due=mistakeEntries().filter(deskReviewDue).length;
 const summary={pct:percent,date:today(),text:'已完成 '+percent+'%　刷题 '+v[2]+' 道\n学词 '+(v[0]+v[1])+' 个　专注 '+v[4]+' 分钟\n到期错题 '+due+' 道'};
 if(JSON.stringify(summary)!==JSON.stringify(get('widget70')))put('widget70',summary);
 const dock=$('.fast61');if(!dock)return;
 dock.insertAdjacentHTML('afterend',recentBar70());
 const tasks=$('#content>.columns:not(.xhidden)');
 if(tasks){
  const fold=document.createElement('div');fold.className='fold70';
  fold.innerHTML=xn('tasks70','','');tasks.before(fold);
  const show=()=>{
   const hide=get('fold70',false);
   tasks.classList.toggle('folded70',hide);
   const b=$('button',fold);b.textContent=hide?'展开待办与日程 ＋':'收起待办与日程 －';b.setAttribute('aria-expanded',String(!hide))
  };
  acts.tasks70=()=>{put('fold70',!get('fold70',false));show()};show()
 }
}
acts.day70=month=>{
 const first=/^\d{4}-\d\d$/.test(month)?month:today().slice(0,7);
 const start=new Date(first+'-01T12:00:00Z'),offset=(start.getUTCDay()+6)%7;
 const move=n=>new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+n,1)).toISOString().slice(0,7);
 const count=+shiftDay(move(1)+'-01',-1).slice(8),{streak,m,percent,v,goals,active}=progress();
 const days=Array.from({length:count},(_,i)=>first+'-'+String(i+1).padStart(2,'0'));
 const total=d=>(m.get(d)||[]).reduce((s,n)=>s+n,0);
 const sessions=days.filter(d=>total(d)>0).length;
 const medals=[[streak>=3,'连续 3 天'],[streak>=7,'七日坚持'],[state.attempts.filter(graded60).length>=100,'百题达成'],[percent===100,'今日全勤']];
 panel('学习日历','<div class="xline">'+xn('day70','‹ 上月',move(-1))+'<strong>'+first+'</strong>'+xn('day70','下月 ›',move(1))+'</div>'+
 '<div class="calendar70">'+[...'一二三四五六日'].map(n=>'<b>'+n+'</b>').join('')+'<i></i>'.repeat(offset)+days.map(d=>'<button data-x="day60" data-id="'+d+'" class="c'+(total(d)?total(d)>=25?3:total(d)>=10?2:1:0)+'" '+(d===today()?'aria-current="date"':'')+'>'+Number(d.slice(8))+'</button>').join('')+'</div>'+
 hint('本月学习 '+sessions+' 天 · 最近连续 '+streak+' 天 · 点日期查看明细')+
 '<div class="xbox"><h3>今日小结 · '+percent+'%</h3>'+active.map(i=>'<div class="track70"><span>'+goalNames[i]+'</span><progress value="'+v[i]+'" max="'+goals[i]+'"></progress><small>'+v[i]+' / '+goals[i]+'</small></div>').join('')+
 '<div class="badges70">'+medals.map(([ok,t])=>'<span class="'+(ok?'won':'')+'">'+(ok?'✓ ':'')+t+'</span>').join('')+'</div></div>'+
 row(xn('report60','学习月报'),xn('widget70','桌面组件'),primary('nextTask','继续学习')),'calendar70')
};
let undoBin70;
function undoMessage70(ids,stamp,round){
 undoBin70={ids,stamp,round,after:JSON.stringify(state.practice?.round)};$('#undo70')?.remove();
 const box=document.createElement('div');box.id='undo70';box.role='status';
 box.innerHTML='已移入回收站 · '+ids.size+' 题 '+xn('undoBin70','撤销');
 document.body.append(box);setTimeout(()=>box.remove(),7000)
}
acts.undoBin70=()=>{
 if(!undoBin70)return;
 const {ids,stamp,round,after}=undoBin70;
 if(storeData(d=>{for(const q of d.questions)if(ids.has(q.id)&&q.binAt===stamp)delete q.binAt;
  if(round&&d.practice&&JSON.stringify(d.practice.round)===after)d.practice.round=round
 })){
  undoBin70=null;$('#undo70')?.remove();render();toast('已还原题目')
 }
};
function listTouch70(list,notes){
 const sel=notes?'[data-nb-open]':'.pb-row[data-pb-id]';
 let start=null,timer=0,suppress=false;
 const cancel=()=>{clearTimeout(timer);start=null};
 list.addEventListener('pointerdown',e=>{
  const el=e.target.closest(sel);if(!el||!e.isPrimary||e.button!==0)return;
  suppress=false;start=[e.clientX,e.clientY,el];const id=el.dataset.nbOpen||el.dataset.pbId;
  timer=setTimeout(()=>{
   if(!start)return;
   suppress=true;cancel();
   if(notes){$('[data-nb-batch]',list)?.click();all('[data-nb-pick]').find(b=>b.dataset.nbPick===id)?.click()}
   else manageQuestions(false,id)
  },560)
 });
 list.addEventListener('contextmenu',e=>{if(e.target.closest(sel))e.preventDefault()});
 list.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>9)clearTimeout(timer)});
 list.addEventListener('pointercancel',cancel);
 list.addEventListener('pointerup',e=>{
  if(start&&!notes&&e.pointerType!=='mouse'&&Math.abs(e.clientY-start[1])<42){
   const distance=e.clientX-start[0];
   if(Math.abs(distance)>44){
    suppress=true;const target=start[2].parentElement;
    all('.revealed70',list).forEach(el=>el.classList.remove('revealed70'));
    target.classList.toggle('revealed70',distance<0)
   }
  }
  cancel()
 });
 list.addEventListener('click',e=>{
  if(suppress){suppress=false;if(e.target.closest(sel)){e.stopImmediatePropagation();e.preventDefault()}}
 },true)
}
function enhance70(pb,nb,word){
 const head=$('.workbench-header-actions');
 if(head){$('.add70',head)?.remove();head.insertAdjacentHTML('afterbegin','<button class="add70 primary" data-x="quick70" title="快捷录入" aria-label="快捷录入">＋</button>')}
 if($('.cd-tiles')||window.__TAURI_INTERNALS__)today70();
 if(pb?.classList.contains('cd-list')){
  listTouch70(pb,false);
  const input=$('#practiceSearch');
  if(input)input.placeholder=studyText('题目、题号或试卷名','Search questions');
  if($('.pb-row',pb)){
   $('#content').insertAdjacentHTML('beforeend','<div class="tips70">长按题目可多选 · 手机左滑可删除 · '+xn('top70','回到顶部 ↑')+'</div>')
  }
 }
 if(nb?.classList.contains('cd-list')){
  listTouch70(nb,true);
  if($('[data-nb-open]',nb))$('footer',nb).insertAdjacentHTML('beforebegin','<div class="tips70">长按题目可批量管理</div>')
 }
 if(word&&!$('.word-prompt',word)){
  const dock=word.previousElementSibling;
  if(dock?.classList.contains('dock61'))dock.insertAdjacentHTML('afterend','<div class="sub70">'+xn('audio70','连续听词')+xn('flash','先学词卡')+xn('mix','易混词')+'</div>')
 }
 const stage=nb?.classList.contains('cd-reading')?nb:pb?.classList.contains('cd-reading')?pb:null;
 if(stage){
  const id=$('[data-nb-project]',stage)?.dataset.nbProject||$('#activeQuestion',stage)?.dataset.qid||$('.pb-feedback',stage)?.dataset.question50;
  const q=id&&queryQ(id);
  if(q&&bankImages(q).length){
   $('.fextra',stage)?.insertAdjacentHTML('beforeend',xn('mask70','遮挡答案',id));
   maskImages70(stage,q)
  }
  if(q&&$('.pb-feedback',stage)&&latestAttempt(id)?.result==='wrong'&&similar50(id).length){
    $('.pb-feedback h3',stage).insertAdjacentHTML('afterend',row(xn('like50','推荐同类题 · '+similar50(id).length,id),xn('causes','记下错因',latestAttempt(id).id)))
  }
 }
}
window.pages70=(kind,offset,length)=>{
 if(length<=30)return '';
 const n=offset/30+1,count=Math.ceil(length/30);
 const btn=(index,name,off)=>'<button data-'+kind+'-page="'+index+'" '+(off?'disabled':'')+'>'+name+'</button>';
 return '<div class="pages70">'+btn(n-1,'上一页',n===1)+btn(0,n+' / '+count+' 页 ›',false)+btn(n+1,'下一页',n===count)+'</div>'
};
window.pageOffset70=(v,len)=>{
 const count=Math.ceil(len/30);
 const n=Number(v)||Number(prompt('跳转到第几页？（1 – '+count+'）'));
 if(!Number.isInteger(n)||n<1||n>count)return null;
 window.scrollTo(0,0);return (n-1)*30
};
acts.top70=()=>window.scrollTo(0,0);
