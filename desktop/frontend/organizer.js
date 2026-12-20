// Plans live in the existing task collection, including recurring occurrences.
let planDate,planSpan=7;
const planTasks=()=>state.tasks.filter(t=>t.study100||t.category==='学习计划');
const planTarget=t=>t.study100?.target;
function planLinks(){
 return [...groups60().map(g=>['set',g.id,'试卷 · '+g.name]),
  ...(state.wordBooks||[]).map(b=>['book',b.id,'词书 · '+b.name]),
  ...mistakeEntries().map(({q})=>['note',q.id,'错题 · '+q.stem.slice(0,45)]),
  ...(state.timetable?.classes||[]).map(c=>['course',c.id,'课程 · '+c.name])]
}
function task100(title,date,fields){
 return {id:uid(),title,date,category:'学习计划',kind:'none',scheduleType:'allDay',time:'',notes:'',done:false,study100:fields,createdAt:now()}
}
acts.plan=()=>{
 planDate??=today();
 const end=shiftDay(planDate,planSpan);
 const list=planTasks().filter(t=>t.date>=planDate&&t.date<end||!t.done&&t.date<planDate)
  .sort((a,b)=>a.date.localeCompare(b.date)||(b.study100?.priority||0)-(a.study100?.priority||0));
 panel(t90('学习计划','Study plan'),row(primary('editPlan',t90('添加计划','New task')),xn('sprint','考前冲刺'),xn('day70','学习日历'),xn('calendar61','课程表'))+
 '<label>起始日<input type="date" id="planDate" value="'+planDate+'"></label>'+
 row(...[1,7,30].map((n,i)=>xn('spanPlan',['一天','一周','30 天'][i],n,n===planSpan?'primary':'')),xn('rollPlan','未完成顺延'))+
 (list.map(t=>'<article class="xbox"><small>'+E(t.date)+' · '+(t.done?'已完成':daysRemaining(t.date)<0?'已逾期':daysRemaining(t.date)===0?'今天':'还有 '+daysRemaining(t.date)+' 天')+' · '+['普通','重要','紧急'][t.study100?.priority||0]+'</small><h3>'+E(t.title)+'</h3>'+
 (t.study100?.steps||[]).map((s,i)=>'<label class="xcheck"><input data-step="'+i+'" data-task="'+E(t.id)+'" type="checkbox" '+(s.done?'checked':'')+'>'+E(s.title)+'</label>').join('')+
 row(planTarget(t)?primary('openLinked','开始学习',t.id):'',xn('finishPlan',t.done?'恢复':'完成',t.id),xn('editPlan','编辑',t.id),xn('pinTask',t.star100?'取消收藏':'收藏',t.id))+'</article>').join('')||hint('还没有安排。可以添加学习计划，或根据考试时间生成每日任务。')),'plan');
 $('#planDate').onchange=e=>{if(e.target.value){planDate=e.target.value;acts.plan()}};
 for(const box of all('[data-step]',dlg))box.onchange=()=>storeData(d=>d.tasks.find(t=>t.id===box.dataset.task).study100.steps[box.dataset.step].done=box.checked)
};
acts.spanPlan=n=>{planSpan=+n;acts.plan()};
acts.rollPlan=()=>{
 const ids=new Set(planTasks().filter(t=>!pinnedD(t)&&t.date<today()).map(t=>t.id));
 if(!ids.size)return note('没有过期的学习任务');
 if(confirm('将 '+ids.size+' 项未完成计划移至今天？')&&storeData(d=>{for(const t of d.tasks)if(ids.has(t.id))t.date=today()})){planDate=today();acts.plan()}
};
acts.pinTask=id=>{if(storeData(d=>{const t=d.tasks.find(t=>t.id===id);t.star100=!t.star100}))acts.plan()};
acts.finishPlan=id=>{
 if(storeData(d=>{const t=d.tasks.find(t=>t.id===id);t.done=!t.done;
  if(t.done){t.completedAt=new Date().toISOString();(t.completionHistory??=[]).push(t.completedAt)}
  else delete t.completedAt
 })){render();acts.plan()}
};
acts.openLinked=id=>{
 const link=planTarget(state.tasks.find(t=>t.id===id));if(!link)return note('请先关联学习内容');
 const [type,k]=link;recent70('task',id);
 if(type==='set'&&members52(k).length)return acts.openSet52(k);
 if(type==='book'&&state.wordBooks?.some(b=>b.id===k))return acts.book(k);
 if(type==='note'&&queryQ(k)&&!queryQ(k).binAt)return acts.open50(k);
 if(type==='course')return acts.calendar61();
 if(type==='scope')return paper('专项练习',k);
 note('原内容已移除，请重新关联')
};
acts.editPlan=id=>{
 const old=state.tasks.find(t=>t.id===id),s=old?.study100||{},links=planLinks();
 if(s.target?.[0]==='scope')links.push([...s.target,'专项 · '+s.target[1]]);
 panel(old?'编辑学习计划':'添加学习计划','<label>任务名称<input id="pt100" maxlength="120" value="'+E(old?.title)+'"></label>'+
 '<label>日期<input type="date" id="pd100" value="'+E(old?.date||planDate||today())+'"></label>'+
 '<div class="xgrid"><label>优先级<select id="priority">'+options(['普通','重要','紧急'])+'</select></label>'+
 '<label>重复<select id="repeat100">'+options(['不重复','每天','每周','每月'])+'</select></label>'+
 '<label>总次数<input type="number" id="occ100" min="1" max="365" value="2"></label></div>'+
 '<label>关联内容<select id="link100"><option value="">无</option>'+links.map(([type,k,title],i)=>'<option value="'+i+'" '+(s.target?.[0]===type&&s.target[1]===k?'selected':'')+'>'+E(title)+'</option>').join('')+'</select></label>'+
 '<label>子任务（每行一项）<textarea id="steps100">'+E((s.steps||[]).map(v=>v.title).join('\n'))+'</textarea></label>'+primary('savePlan','保存计划'),'editPlan');
 $('#priority').selectedIndex=s.priority||0;
 acts.savePlan=()=>{
  const date=$('#pd100').value,title=$('#pt100').value.trim(),repeat=$('#repeat100').selectedIndex,
    n=repeat?+$('#occ100').value:1,priority=$('#priority').selectedIndex,target=links[$('#link100').value]?.slice(0,2);
  if(!date||!title||!Number.isInteger(n)||n<1||n>365)return note('请核对名称、日期和重复次数');
  const steps=$('#steps100').value.split('\n').map(v=>v.trim()).filter(Boolean);
  if(storeData(d=>{
   for(let i=0;i<n;i++){
    let when=shiftDay(date,(repeat===2?7:1)*i);
    if(repeat===3){
     const dt=new Date(date+'T12:00:00Z'),day=dt.getUTCDate();dt.setUTCDate(1);dt.setUTCMonth(dt.getUTCMonth()+i+1);dt.setUTCDate(0);dt.setUTCDate(Math.min(day,dt.getUTCDate()));when=dt.toISOString().slice(0,10)
    }
    const fields={priority,target,steps:steps.map(label=>({title:label,done:!i&&!!s.steps?.find(v=>v.title===label)?.done}))};
    if(!i&&old)Object.assign(d.tasks.find(t=>t.id===id),{date,title,study100:fields});
    else d.tasks.push(task100(title,when,fields))
   }
  })){planDate=date;render();acts.plan();note('学习计划已保存')}
 }
};
function sprintTasks(s){
 const n=daysRemaining(s.date),filter=s.scope.split(/[,、，]/).map(t=>t.trim()).filter(Boolean);
 const weak=skills().filter(r=>!filter.length||filter.some(k=>r.k.includes(k))).map(r=>r.t);
 const focus=set([...weak,...filter]);
 return Array.from({length:n},(_,i)=>{
  const topic=focus[i%focus.length]||'综合练习';
  return task100(s.name+' · '+stages(n-i)+' · '+topic+' · '+s.minutes+' 分钟',shiftDay(today(),i),
   {sprint:s.id,priority:n-i<=3?2:1,target:['scope',topic==='综合练习'?'':topic],steps:[
    {title:'复习错因 '+Math.floor(s.minutes/3)+' 分钟',done:false},{title:topic+' '+Math.ceil(s.minutes*2/3)+' 分钟',done:false}]})
 })
}
acts.saveSprint=()=>{
 const s={id:uid(),name:$('#xn').value.trim(),date:$('#xd').value,scope:$('#xs').value.trim(),minutes:+$('#minutes100').value};
 if(!s.name||!s.date||daysRemaining(s.date)<0||daysRemaining(s.date)>730||!Number.isInteger(s.minutes)||s.minutes<5||s.minutes>1440)return note('请填写考试名、两年内的考试日期和每日可用时间（5–1440 分钟）');
 const rows=sprintTasks(s),old=settings().sprint?.id;
 if(old&&state.tasks.some(t=>t.study100?.sprint===old&&!t.done)&&!confirm('更新未完成的冲刺安排？已完成记录保留。'))return;
 if(storeData(d=>{
  (d.settings.suite??={}).sprint=s;
  if(old)d.tasks=d.tasks.filter(t=>t.done||t.study100?.sprint!==old);
  d.tasks.push(...rows)
 })){render();sprint();note('已生成 '+rows.length+' 天的安排，可在学习计划中编辑')}
};
acts.clearSprint=()=>{
 const id=settings().sprint?.id;
 if(confirm('移除考试及未完成的冲刺任务？')&&storeData(d=>{
  (d.settings.suite??={}).sprint=null;
  if(id)d.tasks=d.tasks.filter(t=>pinnedD(t)||t.study100?.sprint!==id)
 }))leave()
};
function organizerLayout(main,screen,word){
 if(screen==='clock'){
  const start=$('[data-session=start]',main);
  if(start)start.insertAdjacentHTML('beforebegin','<label>关联任务<select id="taskFocus"><option value="">无</option>'+state.tasks.filter(t=>!t.done).map(t=>'<option value="'+E(t.id)+'">'+E(t.title)+'</option>').join('')+'</select></label>');
  if(state.activeSession&&window.__TAURI_INTERNALS__&&!window.__CAMPUS_DESK_MOBILE__)$('.focusbox',main)?.insertAdjacentHTML('beforeend',xn('miniClock','迷你悬浮窗'))
 }
 if(screen==='settings')tools($('.cd-settings-search',main),xn('help100',t90('帮助中心','Help'))+xn('historyAI','AI 历史'));
 if(screen==='home'&&$('.xplan'))$('.links90')?.insertAdjacentHTML('beforeend',xn('plan',t90('学习计划','Plan')));
 if(word&&$('.sub70',main))$('.sub70',main).insertAdjacentHTML('beforeend',xn('savedWords100','熟词与错词'));
 syncClock()
}
const startSession100=changeSession;
changeSession=function(action){
 const id=action==='start'&&$('#taskFocus')?.value;
 if(action==='start'&&window.__CAMPUS_DESK_MOBILE__&&window.Notification?.permission==='default')Notification.requestPermission();
 const result=startSession100.apply(this,arguments);
 if(id&&state.activeSession&&storeData(d=>{d.activeSession.taskId=id;d.activeSession.title=d.tasks.find(t=>t.id===id)?.title||d.activeSession.title}))render();
 syncClock();return result
};
function syncClock(){
 const s=state.activeSession,key='desk40.clock100';
 if(!s){if(localStorage.getItem(key))localStorage.removeItem(key);return}
 const start=s.segments.at(-1)?.start,elapsed=sessionTotals(s,start).study;
 const pomo=s.mode==='pomodoro'&&s.pomo,active=s.status==='study';
 const target=pomo?(active?s.target:((s.pomoDone||0)%pomo.every===0?pomo.long:pomo.rest)*60000):s.mode==='down'?s.target:0;
 const prior=pomo?0:elapsed;
 const end=target&&(active||pomo)?start+target-prior:0;
 const data=JSON.stringify({title:s.subject,elapsed:prior,start,active:active||!!pomo,target,end});
 if(data!==localStorage.getItem(key))localStorage.setItem(key,data)
}
acts.miniClock=()=>window.__TAURI_INTERNALS__.invoke('desk_widget',{open:true});
acts.scoreInfo=id=>{
 const e=state.examScores?.find(e=>e.id===id);
 if(e)panel(e.name,hint(e.date)+(e.scores||[]).map(s=>hint(s.subject+' · '+s.score+' / '+s.full)).join('')+primary('scores','考试成绩'),'detail')
};
acts.weekImage=()=>{
 const m=daily(),days=Array.from({length:7},(_,i)=>shiftDay(today(),i-6));
 const sum=i=>days.reduce((n,d)=>n+(m.get(d)?.[i]||0),0);
 const a=state.attempts.filter(r=>graded60(r)&&days.includes(day(r.at)));
 const tally=new Map(),index=new Map(state.questions.map(q=>[q.id,q]));
 for(const r of a){
  const q=index.get(r.questionId);if(!q)continue;
  for(const k of topics(q)){if(!tally.has(k))tally.set(k,[]);tally.get(k).push(r)}
 }
 const weak=[...tally].filter(([,v])=>v.some(x=>x.result==='wrong')).sort(([,a],[,b])=>a.filter(x=>x.result==='correct').length/a.length-b.filter(x=>x.result==='correct').length/b.length).slice(0,3);
 const c=canvas(1200,1370),ctx=c.getContext('2d');
 ctx.fillStyle='#f6f8fa';ctx.fillRect(0,0,c.width,c.height);
 const draw=(t,y,size=34,col='#1d2939',x=80)=>{ctx.fillStyle=col;ctx.font='600 '+size+'px sans-serif';ctx.fillText(t,x,y,1040)};
 draw('Campus Desk    /    学习周报',110,50,'#087f70');draw(days[0]+' — '+today(),180);
 draw('学习 '+sum(4)+' 分钟     新词 '+sum(0)+'     练习 '+sum(2)+'     已判正确率 '+accuracy60(a),270);
 draw('日期                 学习分钟          新词             复习词             练习题',370,32,'#667085');
 days.forEach((d,i)=>{
  const y=445+i*70,v=m.get(d)||[0,0,0,0,0];
  draw(d.slice(5),y);[4,0,1,2].forEach((k,j)=>draw(String(v[k]),y,34,'#087f70',340+j*210))
 });
 draw('本周薄弱项',980,40,'#087f70');
 draw(weak.map(([k,v])=>k+' '+accuracy60(v)).join(' · ')||'暂无答错的已判题目',1060);
 draw('下周建议',1170,40,'#087f70');
 draw(weak.length?'先复习「'+weak[0][0]+'」，再做一组同考点练习。':'从每日目标开始，优先完成到期复习。',1250);
 c.toBlob(blob=>download('学习周报-'+today()+'.png',blob,'image/png'))
};
acts.savedWords100=()=>{
 const wrong=new Set((state.wordPracticeEvents||[]).filter(e=>e.outcome==='wrong').map(e=>e.wordKey));
 const list=words().filter(w=>masteredWord(w)||wrong.has(wordKey(w)));
 panel('熟词与错词',row(primary('retryWords100','复习错词'),xn('saved','收藏夹'))+'<input id="known100" type="search" placeholder="查找熟词或错词"><div id="knownList"></div>','known');
 const draw=()=>{
  const query=$('#known100').value.toLowerCase();
  $('#knownList').innerHTML=list.filter(w=>wordKey(w).includes(query)).slice(0,50).map(w=>row(xn('info',w.word,wordKey(w)),masteredWord(w)?xn('master100','恢复学习',wordKey(w)):hint('错词'))).join('')||hint('没有匹配的记录')
 };
 $('#known100').oninput=draw;draw();
 acts.retryWords100=()=>{
  queue=[...wrong].filter(k=>wordV2(k)&&!masteredWord(wordV2(k))).slice(-20);
  if(!queue.length)return note('暂无待练错词');
  kind='review';pos=0;wordCard()
 }
};
acts.master100=k=>{
 const restore=masteredWord(wordV2(k));
 if(storeData(d=>{
  const w=wordV2(k,d);w.mastered=w.slain=!restore;w.mastery=restore?'learning':'mastered';
  if(restore){w.nextReview=today();w.nextReviewAt=now()}
 })){render();acts.info(k);note(restore?'已恢复学习':'已标为熟词，可在熟词列表恢复')}
};
acts.help100=()=>panel(t90('帮助中心','Help center'),'<h3>Campus Desk @@appVersion@@</h3>'+
 hint(t90('此版新增多卷合并、四档错题复习、学习计划关联、成绩百分位与周报图片。','New in this release: shared papers, four review intervals, linked tasks, percentiles and weekly images.'))+
 '<details><summary>'+t90('如何继续学习？','How can I resume?')+'</summary>'+hint(t90('在今日点击继续。整卷暂离会暂停，限时考试继续计时。','Resume from Today. Practice pauses, timed exams keep running.'))+'</details>'+
 '<details><summary>'+t90('如何换设备？','Moving to a new device?')+'</summary>'+hint(t90('打开完整备份与恢复，勾选 PDF。请先在新设备核对内容，再清理旧设备。','Select PDFs when exporting your full backup. Verify your new library first.'))+'</details>'+
 hint(t90('Ctrl + K 搜索，Ctrl + N 录入，Ctrl + S 保存。左右切题，1–4 作答。','Ctrl + K search, Ctrl + N add, Ctrl + S save. Arrows navigate, 1–4 answer.'))+
 row(xn('whats80','使用指南'),xn('move80','完整备份与恢复'),xn('updates','检查更新'),xn('privacy','隐私与反馈'),xn('license','开源许可')),'help');
function aiMarkup(text){
 return String(text).split('\n').map(line=>{
  const heading=/^#{1,4} /.test(line),str=line.replace(/^#{1,4} /,'').replace(/^[-*] /,'• ');
  const html=str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map(s=>s.startsWith('**')?'<strong>'+tex50(s.slice(2,-2))+'</strong>':s.startsWith('`')?'<code>'+E(s.slice(1,-1))+'</code>':tex50(s)).join('');
  return heading?'<h3>'+html+'</h3>':'<p>'+html+'</p>'
 }).join('')
}
function showAnswer(item,retry){
 panel('AI 参考 · 请核对',aiMarkup(item.answer)+row(retry?xn('againAI','重新生成'):'',item.qid&&queryQ(item.qid)?primary('attachAI','追加到解析'):'',xn('historyAI','历史记录')),'aiResult');
 acts.againAI=retry;
 acts.attachAI=()=>{
  if(storeData(d=>{
   const q=d.questions.find(q=>q.id===item.qid);
   q.explanation=[q.explanation,'AI 参考 · '+day(item.at),item.answer].filter(Boolean).join('\n')
  }))note('已追加到原解析')
 }
}
acts.historyAI=()=>{
 const list=get('answers100',[]);
 panel('学习工具 · AI 历史',hint('仅保存在本机，最多保留最近 20 条回复。')+list.map((v,i)=>row(xn('showAI',day(v.at)+' · '+v.answer.slice(0,45),i),xn('dropAI','删除',i))).join(''),'historyAI');
 acts.showAI=i=>showAnswer(list[i]);
 acts.dropAI=i=>{if(confirm('删除这条回复？')){list.splice(+i,1);put('answers100',list);acts.historyAI()}}
};
async function aiRead(task,text,qid){
 const ctrl=new AbortController(),retry=()=>aiRead(task,text,qid);
 if(!window.campusDeskAI?.configured?.())return note('请先在 AI 助手中配置模型');
 const seq=pageSeq;
 const operation=ai(task,text,false,ctrl.signal);
 $('.xalert',dlg)?.insertAdjacentHTML('beforeend',xn('cancelAI','取消'));
 acts.cancelAI=()=>{ctrl.abort();note('已取消')};
 try{
  const response=await operation;
  if(!response||ctrl.signal.aborted||seq!==pageSeq)return;
  const item={qid,answer:response,at:now()};
  put('answers100',[item,...get('answers100',[])].slice(0,20));showAnswer(item,retry)
 }catch(e){
  if(ctrl.signal.aborted||seq!==pageSeq)return;
  panel('请求失败',hint(e.message)+primary('againAI','重试'),'aiError');acts.againAI=retry
 }
}
acts.jumpCard=()=>$('.xanswers',dlg)?.scrollIntoView({block:'center'});
acts.showMemo100=id=>{
 const m=personal80().find(m=>m.id===id);if(m)panel(m.title,tex50(m.body)+row(xn('know80','知识库')),'memoDetail')
};
acts.definition100=async k=>{
 if(!confirm('将单词「'+k+'」发送给 dictionaryapi.dev 查询英英释义？'))return;
 const ctrl=new AbortController(),seq=pageSeq,timer=setTimeout(()=>ctrl.abort(),10000);
 try{
  const res=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(k),{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error();
  const item=(await res.json())?.[0];if(!item?.meanings?.length)throw Error();
  if(seq!==pageSeq)return;
  const pronunciation=(item.phonetics||[]).filter(v=>v.text).map(v=>(/-uk\./.test(v.audio)?'英 ':/-us\./.test(v.audio)?'美 ':'')+v.text);
  panel(k,hint(set(pronunciation).join(' · '))+item.meanings.map(m=>'<h3>'+E(m.partOfSpeech)+'</h3>'+m.definitions.slice(0,3).map(v=>hint(v.definition)+(v.example?hint(v.example):'')).join('')).join('')+xn('info','返回本地词条',k),'definition')
 }catch{if(pageSeq===seq)note('联网查词失败或未收录此词。本地释义与复习不受影响。')}
 finally{clearTimeout(timer)}
};
