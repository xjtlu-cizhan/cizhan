// These controls use the same routed screens and durable records as the native shell.
window.studyAction=k=>{if(['scores','stats','plan'].includes(k))acts[k]()};
acts.collapse=()=>{
 put('collapsed',!get('collapsed'));paintRail()
};
function paintRail(){
 const hidden=!!get('collapsed');
 document.body.classList.toggle('compact100',hidden);
 const title=hidden?t90('展开导航','Expand sidebar'):t90('收起导航','Collapse sidebar');
 const b=$('#rail100');
 b.title=title;b.setAttribute('aria-label',title);b.setAttribute('aria-expanded',String(!hidden));
 b.innerHTML=ico61('right',18)+'<span>'+title+'</span>'
}
acts.rollback100=async()=>{
 const raw=deskDB.read(KEY+'-before-1.0');
 if(!raw)return;
 const recovered=normalizeState(JSON.parse(raw));
 if(!confirm('恢复升级前的 '+recovered.questions.length+' 道题及全部学习记录？将先备份当前学习库。'))return;
 await campusDeskSync.createBackup(true);
 persistDraft(recovered,KEY+'-previous');leave();toast('已恢复升级前的学习库')
};
acts.hideAdvice=()=>{put('hideAdvice',today());$('.advice100')?.remove()};
acts.skipIntro=()=>{put('seen100',true);$('.intro100')?.remove()};
acts.welcome100=()=>{acts.skipIntro();acts.whats80()};
function todayLayout(main){
 const hero=$('.hero90',main);
 if(!hero)return;
 const {v,goals}=progress(),exam=settings().sprint,weak=skills().find(r=>r.y<r.n);
 const hour=+new Date().toLocaleString('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',hourCycle:'h23'});
 const greeting=hour<12?t90('早上好','Good morning'):hour<18?t90('下午好','Good afternoon'):t90('晚上好','Good evening');
 const mistakes=mistakeEntries().filter(deskReviewDue).length;
 const due=words().filter(w=>Number.isFinite(wordFirstAt(w))&&!masteredWord(w)&&(w.nextReviewAt?w.nextReviewAt<=now():w.nextReview<=today())).length;
 const tasks=state.tasks.filter(t=>!t.done&&t.date<=today()).sort((a,b)=>deadline(a)-deadline(b));
 const sprint=exam&&daysRemaining(exam.date)>=0?exam:null;
 const suggested=Math.max(0,goals[0]-v[0]-Math.max(0,due-goals[1]));
 const minute=Math.floor(focusSlices().reduce((s,r)=>s+r.ms,0)/60000);
 $('small',hero).textContent=(innerWidth<=700?today().slice(5)+'　':'')+greeting+t90('，今日进度',' · Daily goal');
 $('p',hero).textContent=t90('今天 '+v[4]+' 分钟　·　累计 '+minute+' 分钟',v[4]+' min today · '+minute+' min total');
 if(!state.questions.some(live50)&&!state.attempts.length&&!get('last')){
  const b=$('button',hero);b.dataset.x='quick70';b.textContent=t90('录入第一题','Add a question')
 }
 const dueBtn=(key,i,label,n)=>'<button data-x="'+key+'" data-id="'+i+'">'+ico61(i===3?'notes':'words',20)+'<span>'+label+'</span><b>'+n+'</b>'+ico61('right',16)+'</button>';
 const pending=$('.resume61',main);if(pending)$('button',hero).remove();
 (pending||hero).insertAdjacentHTML('afterend','<div class="due100">'+dueBtn('review60',3,t90('到期错题','Mistakes due'),mistakes)+dueBtn(due?'goal':'wordsToday',1,t90('到期单词','Words due'),due)+'</div>');
 const aside=$('.side90',main)||$('.xplan',main);
 const brief=(action,icon,title,sub,id='')=>quickButton70(action,icon,title,sub,id);
 const text=[
  (mistakes+due)?t90('先复习到期内容','Review due items first'):'',
  weak?t90('巩固 ','Review ')+weak.k+' ('+avg(weak.y,weak.n)+')':'',
  sprint?t90('距考试 '+daysRemaining(sprint.date)+' 天',daysRemaining(sprint.date)+' days until exam'):'',
  t90('建议再学 '+suggested+' 个新词','Try '+suggested+' new words')
 ].filter(Boolean);
 const agenda='<section class="agenda100">'+brief(tasks.length?'task50':'plan','list',t90('待办','Tasks')+' · '+tasks.length,tasks[0]?.title||t90('安排学习任务','Plan a session'),tasks[0]?.id)+
 brief('sprint','schedule',t90('最近考试','Next exam'),sprint?sprint.name+' · '+sprint.date:t90('设置考试日期','Set a date'))+'</section>';
 const advice=get('hideAdvice')===today()?'':'<section class="advice100"><div class="section90"><strong>'+t90('今日建议','For today')+'</strong>'+xn('hideAdvice',t90('收起','Dismiss'))+'</div><p>'+E(text.join(' · '))+'</p></section>';
 const intro=get('seen100')||state.attempts.length?'':'<div class="intro100">'+xn('welcome100',t90('新手指南','Get started'))+xn('skipIntro',t90('跳过','Skip'))+'</div>';
 if(aside.classList.contains('side90'))aside.insertAdjacentHTML('afterbegin',agenda+advice+intro);
 else $('.due100',main).insertAdjacentHTML('afterend',agenda+advice+intro)
}
acts.wordsToday=()=>showIn('words');
function campusLayout(main,pb,nb,word,screen){
 if(!$('#rail100'))$('aside nav').insertAdjacentHTML('afterend','<button id="rail100" data-x="collapse"></button>');
 paintRail();
 const add=$('.add70');
 if(add){add.innerHTML='＋<span>'+t90('录入','Add')+'</span>';add.setAttribute('aria-label',t90('录入','Add'))}
 todayLayout(main);
 if(pb?.classList.contains('cd-list'))paperLayout(pb);
 if(nb)mistakeLayout(nb);
 const qid=$('#activeQuestion',main)?.dataset.qid;
 if(qid!==viewed100?.id)viewed100=qid?{id:qid,start:now()}:null;
 if(qid&&queryQ(qid)?.original100?.length)$('#activeQuestion',main).insertAdjacentHTML('beforeend','<details><summary>查看原图</summary>'+images52(queryQ(qid).original100)+'</details>');
 organizerLayout(main,screen,word)
}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.isComposing||e.altKey||$('dialog.fpad[open]'))return;
 const editing=e.target.closest('textarea,input:not([type=radio],[type=checkbox]),select,[contenteditable]');
 if(e.ctrlKey||e.metaKey){
  if(e.code==='KeyS'){
   const action=$('#sx[open] :is([data-x=saveItems],[data-x=savePlan],[data-x=savePrefs],[data-x=saveWord],[data-x=saveCause],[data-x=arrSave60])');
   if(action){e.preventDefault();action.click()}
   else if(mode==='exam'||mode==='set52'){e.preventDefault();if(run)checkpoint();note('作答已自动保存')}
   else if(!editing&&!$('dialog[open]')){e.preventDefault();if(saveCurrentDraft())toast('已保存')}
  }
  if(!editing&&!$('dialog[open]')&&e.code==='KeyN'){e.preventDefault();acts.quick70()}
  return
 }
 if(!editing&&mode==='set52'){
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();acts.move70(e.key==='ArrowLeft'?-1:1)}
  if(/^[1-4]$/.test(e.key)){
   const card=e.target.closest('[data-task52]')||$('[data-task52]:not([hidden])',dlg);
   all('.xchoice input',card)[+e.key-1]?.click()
  }
 }
},true);
let viewed100;
window.practiceTime100=id=>viewed100?.id===id?[{start:viewed100.start,end:now()}]:[];
// Tauri on Android goes back through WebView history before closing the activity.
if(window.__CAMPUS_DESK_MOBILE__){
 const remember=()=>history.pushState({desk:true},'',location.href);
 function needed(){return $('dialog[open]')||document.body.dataset.screen!=='home'}
 const observe=new MutationObserver(()=>{if(needed()&&!history.state?.desk)remember()});
 observe.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','data-screen']});
 window.addEventListener('popstate',()=>{
  const top=all('dialog[open]').at(-1);
  if(top){
   if(top===dlg)leave();
   else if(top.dispatchEvent(new Event('cancel',{cancelable:true})))top.close()
  }else if($('.nb-page.cd-reading'))$('[data-nb-back]')?.click();
  else if($('.pb-page.cd-reading'))$('[data-pb-back]')?.click();
  else if(needed())showIn('home');
  if(needed()&&!history.state?.desk)remember()
 })
}
