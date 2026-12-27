if(typeof workbenchLocale==='object')Object.assign(workbenchLocale.words,{
 '学科':'Subject','最近使用':'Recent','查看原图':'Original image','安排学习任务':'Schedule a task','试卷':'Paper','错题':'Mistake','词书':'Word book','课程':'Class',
 '添加计划':'Add task','学习日历':'Study calendar','课程表':'Timetable','起始日':'Start date','一天':'Day','一周':'Week','30 天':'30 days',
 '未完成顺延':'Reschedule overdue tasks','已逾期':'Overdue','普通':'Normal','重要':'Important','紧急':'Urgent','恢复':'Restore','完成':'Done','编辑':'Edit',
 '还没有安排。可以添加学习计划，或根据考试时间生成每日任务。':'Add a study task or create a daily exam plan.',
 '没有过期的学习任务':'No overdue tasks','请先关联学习内容':'Link study material first','原内容已移除，请重新关联':'Material removed. Choose another link.',
 '编辑学习计划':'Edit study task','添加学习计划':'New study task','任务名称':'Task','日期':'Date','优先级':'Priority','重复':'Repeat','不重复':'Once',
 '每天':'Daily','每周':'Weekly','每月':'Monthly','总次数':'Occurrences','关联内容':'Study material','子任务（每行一项）':'Subtasks, one per line',
 '保存计划':'Save plan','请核对名称、日期和重复次数':'Check the task name, date and repeat count','学习计划已保存':'Task saved','关联任务':'Linked task',
 '迷你悬浮窗':'Mini timer','熟词与错词':'Known and missed words','复习错词':'Review missed words','查找熟词或错词':'Search known or missed words',
 '恢复学习':'Resume learning','暂无待练错词':'No missed words to review','已恢复学习':'Learning resumed','已标为熟词，可在熟词列表恢复':'Marked as known. Restore it under known words.',
 '使用指南':'Getting started','完整备份与恢复':'Full backup and restore','隐私与反馈':'Privacy and feedback','开源许可':'Open source licenses',
 'AI 历史':'AI history','AI 参考':'AI response','请核对':'Verify before use','重新生成':'Regenerate','追加到解析':'Append to explanation',
 '已追加到原解析':'Appended to explanation','仅保存在本机，最多保留最近 20 条回复。':'The last 20 responses are kept on this device.',
 '删除这条回复？':'Delete this response?','请先在 AI 助手中配置模型':'Configure a model in AI Assistant first','已取消':'Canceled','请求失败':'Request failed',
 '联网查词失败或未收录此词。本地释义与复习不受影响。':'Lookup failed or no entry found. Local definitions and review are still available.',
 '合并试卷':'Merge papers','恢复试卷':'Restore paper','已恢复试卷':'Paper restored','新试卷名称':'New paper name','合并':'Merge','合并并保留原卷':'Merge and keep originals',
 '选择两份以上试卷。合并按选卷顺序引用原题，自动跳过重复题。':'Select two or more papers. Shared questions appear once, in selection order.',
 '请填写卷名并选中至少两份试卷':'Name the paper and select at least two papers','文字草稿':'Draft','收藏本题':'Favorite question',
 '按错因与章节组卷':'Practice by cause and chapter','原始图片':'Original images','解题思路与个人笔记':'Approach and notes','思路':'Approach',
 '保存笔记':'Save notes','已保存笔记':'Notes saved','下次复习':'Next review','调整复习日':'Reschedule','请选择复习日期':'Choose a review date',
 '错题组卷':'Practice mistakes','章节或项目':'Chapter or project','至少答错几次':'Minimum incorrect attempts','当前条件没有匹配题目':'No matching questions',
 '拖动排序':'Drag to reorder','上移':'Move up','下移':'Move down','保留原图':'Keep original','低正确率优先':'Lowest accuracy first','待复习':'Due',
 '完全不会':'New','比较模糊':'Uncertain','基本掌握':'Familiar','熟练掌握':'Mastered','手动安排':'Manual','试卷管理':'Papers','回收站':'Trash',
 '导出周报图片':'Save weekly report','班级人数':'Class size','年级人数':'Grade size','得分率趋势':'Percentage trend','得分率':'Percentage','目标成绩':'Target',
 '搜索历史':'Search history','清空历史':'Clear history','全部结果':'All results','复习日期':'Review date','移除试卷':'Remove paper','笔记':'Notes',
 '联网释义':'Online definition','英式音标':'UK pronunciation','美式音标':'US pronunciation','答错的题目已自动收录到错题本。':'Missed questions were added to Mistakes.'
});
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
acts.rollback100=async key=>{
 const raw=deskDB.read(KEY+(key==='upgrade'?'-upgrade':'-before-1.0'));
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
 const tasks=state.tasks.filter(t=>!t.done&&t.date<=today()&&(!t.study100||occupied150(t))).sort((a,b)=>deadline(a)-deadline(b));
 const sprint=exam&&active150(exam)&&daysRemaining(exam.date)>=0?exam:null;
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
 const agenda=agenda150()+'<section class="agenda100">'+brief(tasks.length?'task50':'plan','list',t90('待办','Tasks')+' · '+tasks.length,tasks[0]?.title||t90('安排学习任务','Plan a session'),tasks[0]?.id)+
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
 todayLayout(main);if($('.hero90',main))hub110($('.hero90',main));
 if(pb?.classList.contains('cd-list'))paperLayout(pb);
 if(nb)mistakeLayout(nb);
 const qid=$('#activeQuestion',main)?.dataset.qid;
 if(qid!==viewed100?.id)viewed100=qid?{id:qid,start:now()}:null;
 if(qid)$('#activeQuestion',main).insertAdjacentHTML('beforeend',xn('detail110',t90('关联与复盘','Review & links'),qid));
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
