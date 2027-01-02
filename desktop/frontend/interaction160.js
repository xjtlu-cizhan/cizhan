// One set of interaction rules for the existing workspace, paper and exam renderers.
const L160=studyText;
const fold160=(name,cls='')=>{
 const el=document.createElement('details');el.className=cls;
 const s=document.createElement('summary');s.textContent=name;el.append(s);return el
};
function move160(parent,...nodes){for(const node of nodes)if(node)parent.append(node)}
function action160(a,t,id='',cls=''){
 const b=document.createElement('button');b.type='button';b.dataset.x=a;b.dataset.id=id;b.className=cls;b.textContent=t;return b
}
const saveError160=()=>L160('保存失败，输入仍在，请释放空间后重试。','Save failed. Free some space and retry. Your input is still here.');
const revealKey160=(scope,q)=>'peek160.'+JSON.stringify([scope,q]);
function revealGrade160(scope,q,a){
 const grade=gradeFinalAnswer(q,a);
 if(grade.result==='correct'&&get(revealKey160(scope,q.id)))return {result:'ungraded',method:'manual-required',basis:L160('已查看答案，请自评','Answer viewed. Self-check required.')};
 return grade
}
window.practiceGrade160=revealGrade160;
function markPeek160(el,scope,id){
 const record=()=>{try{put(revealKey160(scope,id),true);return true}catch{note(saveError160());return false}};
 // Mark before a second action can submit the answer. A toggle event is queued asynchronously.
 $('summary',el).addEventListener('click',e=>{if(!el.open&&!record())e.preventDefault()});
 el.ontoggle=()=>{if(el.isConnected&&el.open&&!record())el.open=false}
}
function flush160(){
 try{
  if(mode==='exam'&&run)checkpoint();
  if(mode==='set52'){
   const id=$('[data-x=submit52]',dlg).dataset.id;
   for(const c of all('[data-task52]',dlg)){
    const qid=c.dataset.task52,a=answer52(c),k=draftKey52(qid,id);
    if(a.length||get(k)!==null)put(k,a);
    const scratch=$('.scratch100 textarea',c);
    if(scratch?.value)put('scratch100.'+JSON.stringify([id,qid]),scratch.value)
   }
   if(activeWork?.record()===false)throw Error()
  }
  return true
 }catch{
  note(saveError160());$('.xalert',dlg)?.append(action160('exit',L160('重试退出','Retry exit')));return false
 }
}
let returnSet160=null,remedyFrom160='',restoreY160=null,origin160='',autoUndo160=null;
function exit160(){
 if(mode==='map110'&&acts.mapBack170?.())return;
 const open=$('details.more160[open],details.cards160[open]',dlg);
 if(open){open.open=false;return}
 if(back150)return back150();
 if(mode==='remedy150'&&remedyFrom160)return backResult150(remedyFrom160);
 if(returnSet160&&mode!=='set52'&&!run){
  const {id,qid,y,notes}=returnSet160;returnSet160=null;
  if(members52(id).some(q=>q.id===qid)){
   acts.openSet52(id);
   const card=all('[data-task52]',dlg).find(c=>c.dataset.task52===qid);
   const solution=$('.solution160',card);if(solution&&!notes)solution.open=true;
   if(notes){const tools=$('[data-x=detail110]',card)?.closest('details');if(tools)tools.open=true}
   dlg.scrollTop=y;return
  }
 }
 if(mode==='items'&&$('.pdfChecks180',dlg)){
  clearTimeout(timer80);
  const batch=$('#batch'),data=readDraft80();
  return work80('draft',data).then(()=>{
   if(batch.isConnected){onClose=null;leave();toast(L160('已暂存核对进度','Review saved'))}
  }).catch(()=>note(saveError160()))
 }
 if(['items','confirm160'].includes(mode)&&$('.xbody textarea',dlg)&&all('.xbody textarea',dlg).some(f=>f.value)&&!confirm(L160('退出编辑？未保存的输入将丢失。','Discard unsaved edits?')))return;
 if(!flush160())return;
 const saved=mode==='set52'||mode==='exam';
 leave();restore160();if(saved)toast(L160('已保存进度','Progress saved'))
}
function restore160(){
 if(restoreY160===null)return;
 const y=restoreY160;restoreY160=null;requestAnimationFrame(()=>window.scrollTo(0,y))
}
function backPage160(){
 if($('dialog[open]'))return false;
 const menu=$('.pb-page.cd-list header details[open],.nb-page.cd-list header details[open]');
 if(menu){menu.open=false;return true}
 const opened=$('.pb-page.cd-reading details[open],.nb-page.cd-reading details[open]');
 if(opened){opened.open=false;return true}
 const back=$('[data-nb-back],[data-pb-back]');
 if(back){back.click();return true}
 return false
}
function toggle160(a,label,k){
 const on=k==='noslide160'?ui().swipe===false:ui()[k];return xn(a,label+(on?' ✓':''),'',on?'enabled160':'')
}
acts.auto160=()=>switch160('auto160');
acts.slide160=()=>switch160('noslide160');
function switch160(k){
 const cfg=ui();cfg[k]=k==='noslide160'?cfg.swipe!==false:!cfg[k];if(k==='noslide160')cfg.swipe=!cfg[k];put('ui',cfg);
 for(const b of all('[data-x="'+(k==='auto160'?'auto160':'slide160')+'"]')){
  b.setAttribute('aria-pressed',String(cfg[k]));b.textContent=b.textContent.replace(/ ✓$/,'')+(cfg[k]?' ✓':'')
 }
}
const toggles160=()=>toggle160('auto160',L160('单选自动下一题','Auto-advance single choice'),'auto160')+toggle160('slide160',L160('停用滑动','Disable swipes'),'noslide160');
function options160(box){
 for(const el of all('.xchoice,.option',box)){
  const input=$('input',el);if(!input)continue;
  let tag=$('.chosen160',el);
  if(!tag){tag=document.createElement('span');tag.className='chosen160';el.append(tag)}
  tag.textContent=input.checked?L160('✓ 已选','✓ Selected'):''
 }
}
function auto160(input){
 if(!ui().auto160||input.type!=='radio'||!input.checked)return;
 const c=input.closest('[data-task52]'),r=activeRound(),q=c?queryQ(c.dataset.task52):run?byQuestion.get(run.ids[run.i]):currentQuestion();
 if(q?.type!=='单选')return;
 const i=c?+c.dataset.index:run?run.i:r.index;
 if(i+1>=(c?all('[data-task52]',dlg):run?run.ids:r.ids).length)return;
 setTimeout(()=>{
  if(!input.isConnected||!input.checked||c?.hidden||$('dialog[open]')&&!c&&!run||$('dialog.desk50[open]'))return;
  const setId=c&&$('[data-x=submit52]',dlg)?.dataset.id;
  if(c&&(!setId||!flush160()))return;
  if(c)acts.jump52(i+1);else if(run)acts.jump(i+1);else $('#activeQuestion [data-round-move="1"]')?.click();
  const host=c||run?$('.xtop',dlg):$('.pb-page header');
  if(!host)return;
  const undo=action160('undoAuto160',L160('撤销切题','Undo next'));
  host.append(undo);autoUndo160=()=>{
   undo.remove();if(setId)acts.jump52(i);else if(run)acts.jump(i);else $('#activeQuestion [data-round-move="-1"]')?.click()
  };
  setTimeout(()=>undo.remove(),6500)
 },320)
}
acts.undoAuto160=()=>autoUndo160?.();
document.addEventListener('change',e=>{
 const input=e.target;if(!input.matches('.xchoice input,#activeQuestion .option input'))return;
 options160(input.closest('.xchoice,.option').parentElement);auto160(input)
});
function turn160(cards,pos,turn,id,layout){
 const next=$('[data-x=move70][data-id="1"]',turn);
 const last=pos===cards.length-1;
 if(next)next.hidden=last;
 const submit=$('[data-x=submit52]',turn);if(submit)submit.hidden=!last;
 const fav=$('.fav160',dlg);if(fav){
  const q=queryQ(cards[pos].dataset.task52);fav.dataset.id=q.id;
  fav.textContent=q.favorite?L160('已收藏','Saved'):L160('收藏','Save')
 }
}
function set160(id){
 const top=$('.xtop',dlg),more=fold160(L160('更多','More'),'more160'),turn=$('.turn70',dlg);
 const body=$('.xbody',dlg),head=$('.setHead52',dlg),answerGrid=$('.xanswers',dlg);
 const fav=action160('toggleSaved','','','fav160');
 top.append(fav,more);move160(more,$('.tabsD',dlg),head);
 more.insertAdjacentHTML('beforeend',toggles160()+xn('finish160',L160('提前交卷','Submit early'),id));
 const deck=fold160(L160('答题卡','Questions'),'cards160');
 move160(deck,answerGrid,$('[data-x=blank52]',dlg));
 top.append($('#count52',dlg))
 $('[data-x=jumpCard]',turn).replaceWith(deck);
 turn.append($('[data-x=submit52]',dlg));$('.setBottom52',dlg).remove();
 $('[data-x=submit52]',turn).textContent=L160('交卷','Submit');
 body.after(turn);turn.classList.add('bar160');
 const cards=all('[data-task52]',dlg);
 for(const card of cards){
  const answer=$('.answer70',card),solution=$(':scope > details:not(.scratch100)',answer),q=queryQ(card.dataset.task52);
  solution.classList.add('solution160');markPeek160(solution,id,q.id);
  solution.append(action160('handout160',L160('查看讲义','Open materials'),q.id));
  const tools=fold160(L160('笔记与关联','Notes & links'));
  move160(tools,$('.confidence80',card),$('.scratch100',card),$('[data-x=detail110]',card));
  $('[data-x=toggleSaved]',card)?.remove();answer.append(tools);options160(card)
 }
 const index=Math.max(0,cards.findIndex(c=>c.dataset.task52===get('position100.'+id)?.qid));
 turn160(cards,index,turn,id);activeWork.record();put('recent160','paper');
 turn.addEventListener('click',e=>{if(e.target.closest('[data-x=jump52],[data-x=blank52]'))deck.open=false});
 top.querySelector('[data-x=exit]').textContent=L160('退出','Exit')
}
acts.finish160=id=>{const m=$('.more160',dlg);if(m)m.open=false;acts.submit52(id)};
acts.handout160=qid=>{
 const q=queryQ(qid),id=$('[data-x=submit52]',dlg)?.dataset.id;
 if(id){if(!flush160())return;returnSet160={id,qid,y:dlg.scrollTop}}
 const link=listD('sources120').find(m=>m.links?.includes(qid));
 if(link)return acts.file120(link.id);
 if(q.origin60?.id)return acts.origin60(qid);
 return acts.library120()
};
function exam160(q){
 const top=$('.xtop',dlg),more=fold160(L160('更多','More'),'more160');
 top.append($('[data-x=toggleSaved]',dlg),more);
 top.append($('#timeLeft',dlg));
 move160(more,$('.confidence80',dlg),$('.scratch100',dlg),$('[data-x=flag]',dlg));
 more.insertAdjacentHTML('beforeend',toggles160());
 const turn=$('[data-x=jumpCard]',dlg).parentElement;
 turn.classList.add('bar160');
 const deck=fold160(L160('答题卡','Questions'),'cards160');
 deck.append($('.xexam .xbox',dlg));$('[data-x=jumpCard]',turn).replaceWith(deck);
 $('.xbody',dlg).after(turn);
 if(!run.i)turn.prepend(Object.assign(action160('jump',L160('上一题','Previous'),'-1'),{disabled:true}));
 if(run.i<run.ids.length-1)more.append($('[data-x=submit]',turn));
 options160(dlg)
}
function practice160(pb){
 const card=$('#activeQuestion',pb),head=$('header',pb);
 if(!card)return;
 if(get("recent160")!=="round")put("recent160","round");
 const q=queryQ(card.dataset.qid),r=activeRound(),nav=$('.pb-navigation',card);
 const more=fold160(L160('更多','More'),'more160'),fav=$('[data-favorite-practice]',card);
 move160(head,fav,more);
 move160(more,$('.xtools',pb.parentElement),$('.title-favorite',card));
 more.insertAdjacentHTML('beforeend',toggles160());
 const details=fold160(L160('查看答案与解析','Show answer & explanation'),'solution160');
 details.insertAdjacentHTML('beforeend','<p>'+tex50(q.answer?.join('、')||L160('未录入','No key'))+'</p><p>'+tex50(questionGuidance(q).explanation)+'</p>'+images52(solutionPictures(q))+xn('handout160',L160('查看讲义','Open materials'),q.id));
 markPeek160(details,r.id,q.id);
 const anchor=$('.fextra',card)||nav;anchor.before(details);
 if(q.origin60?.id)details.before(action160('origin60',L160('查看原文','View source'),q.id));
 for(const b of all('.fextra button:not([data-x=answerInk],[data-x=scratchInk])',card))more.append(b);
 options160(card);nav.classList.add('bar160');
 const preview=$('[data-open-preview]',card);
 if(preview){preview.textContent=L160('答题卡','Questions');nav.insertBefore(preview,$('[data-round-move="1"]',nav))}
 const submit=$('[data-submit-practice]',nav);
 if(submit){submit.textContent=L160('核对答案','Check answer');nav.append(submit)}
 const next=$('[data-round-move="1"]',nav);
 if(next&&r.index===r.ids.length-1){next.hidden=true;if(submit)submit.textContent=L160('查看结果','Results')}
}
function experience160(main,pb,nb,word,screen){
 document.body.classList.toggle('reading160',!!pb?.classList.contains('cd-reading'));
 if(pb?.classList.contains('cd-reading'))practice160(pb);
 if(pb){
  const r=practiceState().round,actions=document.createElement('div');
  actions.className='xrow return180';
  if(r?.map180)actions.append(action160('restoreMap180',L160('返回','Back to ')+r.map180.name));
  if(state.parked180?.length)actions.append(action160('resumePark180',(state.parked180.length===1?L160('恢复暂存练习','Resume saved round'):L160('暂存练习','Saved rounds'))+' · '+state.parked180.length));
  if(actions.childElementCount)$('header',pb).after(actions)
 }
 if(pb?.classList.contains('cd-list'))papers160(main,pb);
 if(screen==='home')dashboard160(main);
 if(nb)notes160(main,nb);
 if(word&&$('.cd-book-start',word)){
  const start=$('[data-word-start]',word);
  if(start&&wordModuleUI().module==='recite'){
   start.classList.remove('primary');start.textContent=L160('选择题训练','Multiple choice');
   start.before(action160('words160',L160('开始今日词组','Study today'),'','primary'))
  }
 }
 const list=$('.cd-list',main),footer=list&&$(':scope>footer',list);
 if(footer){
  const menu=$('header details:not([data-study-filters])',list);
  if(menu){move160(menu,...footer.children);footer.remove()}
 }
 if($('.plus160',main))$('.workbench-header-actions .add70')?.remove();

}

function short160(s){return String(s||'').replace(/\.(pdf|docx?|pptx?|xlsx?)$/i,'').replace(/[_]+/g,' ').trim()||s}
function resumeRound160(){
 const p=practiceState(),r=p.round;
 return r&&(r.index>0||get('activeRound61')===r.id||r.completed)?r:p.paused160||r
}
function pending160(){
 const run=get('run');
 if(run)return ['examOpen',run.title,L160('继续模考','Resume exam'),nFilled(run)+' / '+run.ids.length+' · '+L160('暂离继续计时，剩余 ','Timer keeps running · ')+clock(Math.max(0,Math.ceil((run.end-now())/1000))),''];
 const id=get('lastSet61'),pos=id&&get('position100.'+id),qs=id?members52(id):[];
 const r=resumeRound160(),q=r&&queryQ(r.ids[r.index]);
 const count=qs.length?progress61(qs):0;
 if(qs.length&&(pos||count)&&!(q&&!r.completed&&get('recent160')==='round')){
  const i=Math.max(0,qs.findIndex(x=>x.id===pos?.qid));
  return ['continue61',short160(qs[0].set52.name),L160('继续练习','Resume'),L160('第 '+(i+1)+' 题　已答 ','Q'+(i+1)+' · Done ')+count+' / '+qs.length,id]
 }
 if(r&&!r.completed&&q&&live50(q)&&(r.index>0||get('activeRound61')===r.id)){
  const answered=new Set(state.attempts.filter(a=>a.roundId===r.id).map(a=>a.questionId));
  for(const k of r.ids){const d=state.questionDrafts?.[k];if(d?.answer?.length||d?.text)answered.add(k)}
  return ['round61',short160(q.set52?.name)||q.subject,L160('继续练习','Resume'),L160('第 '+(r.index+1)+' 题　已答 ','Q'+(r.index+1)+' · Done ')+answered.size+' / '+r.ids.length,'']
 }
}
function resume160(where,main){
 const prev=$('.resume61',main);if(prev)prev.remove();
 const p=pending160();if(!p)return;
 const [a,name,title,sub,id]=p;
 where.insertAdjacentHTML('afterend','<button class="resume61 resume160" title="'+E(name+' · '+sub)+'" data-x="'+a+'" data-id="'+E(id)+'">'+ico61(a==='examOpen'?'clock':'practice',25)+'<span><strong>'+E(name)+'</strong><small>'+E(sub)+'</small></span><b>'+E(title)+' ›</b></button>')
}
function plus160(target){
 const b=action160('quick70','＋','','plus160');b.title=L160('录入','Add');b.setAttribute('aria-label',b.title);
 target.append(b)
}
function dashboard160(main){
 const plan=$('.xplan',main);
 if(!plan)return;
 const hero=$('.hero90',main);if(!hero)return;
 const t=L160,{v,goals}=progress(),due=reviewPool110(0).length;
 const custom=get('layout110',{}).order;
 const title=$('small',hero).textContent.split(/[，·]/).shift();
 hero.innerHTML='<div class="section90"><h2>'+E(title)+'</h2>'+xn('layout110',t('布局','Layout'))+'</div>';
 plus160($('.section90',hero));resume160(hero,main);
 const trigger=$('.resume160',main)||hero;
 const tick=(act,id,icon,label,value,sub)=>'<button data-x="'+act+'" data-id="'+id+'">'+ico61(icon,20)+'<b>'+label+'</b><span>'+value+'</span><small>'+sub+'</small></button>';
 const dueBox=$('.due100',main);
 dueBox.innerHTML=tick('practice160','','practice',t('刷题','Practice'),v[2]+' / '+goals[2],t('今日练习','Today'))+tick('words160','','words',t('单词','Words'),(v[0]+v[1])+' / '+(goals[0]+goals[1]),t('今日词组','Study now'))+tick('due160','','notes',t('复习','Review'),due,t('到期复习','Due today'));
 const side=$('.side90',main),shortcuts=$('.fast61',main);
 trigger.after(dueBox);if(shortcuts)dueBox.after(shortcuts);
 const more=fold160(t('全部学习工具与目标','Tools & goals'),'all160');
 move160(more,$('.hubD',main),$('.tasks90',main),$('.links90',main),$('.cd-tiles',main),$('.center90',main));
 plan.append(more);more.append(action160('nextTask',t('下一项任务','Next task')));
 const agenda=$('.agenda100',main);
 if(agenda){
  const tasks=state.tasks.filter(a=>!a.done&&a.date<=today()&&(!a.study100||occupied150(a))).sort((a,b)=>deadline(a)-deadline(b));
  agenda.innerHTML='<div class="section90"><strong>'+t('今日计划','On the agenda')+'</strong>'+xn('plan',t('查看全部','View all'))+'</div>'+tasks.slice(0,3).map(a=>quickButton70('task50','list',a.title,a.date,a.id)).join('');
  if(!tasks.length)agenda.append(action160('plan',t('＋ 安排学习任务','＋ Plan a task')));
  if(!side)more.before(agenda)
 }
 if(custom){
  plan.style.display='flex';plan.style.flexDirection='column';
  for(const [i,sel] of custom.entries()){
   const el=$(sel,main);if(!el)continue;
   el.style.setProperty('order',i-5,'important');plan.append(el)
  }
 }
 const layout=get('layout110',{});const resume=$('.resume160',main);
 if(resume&&layout.hide?.includes('.resume61'))resume.hidden=true;
 if(!state.questions.some(live50)){
  const intro=$('.intro100',main);
  hero.insertAdjacentHTML('beforeend',row(primary('quick70',t('导入学习内容','Import material')),xn('sample160',t('体验样例','Try a sample'))));
  if(intro)hero.append(intro)
 }
}
acts.practice160=()=>showIn('practice');
acts.sample160=()=>{
 panel(L160('体验样例','Sample'),hint(L160('本题不写入学习记录。','No study records are created.'))+titleD(L160('函数 f(x) = x² 在 x = 3 处的导数是？','Find the derivative of x² at 3.'))+row(...[3,6,9].map(n=>xn('try160',n,n)))+'<p role="status" id="sample160"></p>','sample160');
 acts.try160=n=>{$('#sample160').textContent=(n==='6'?L160('回答正确','Correct'):L160('再试试','Try again'))+' · f′(x) = 2x'}
};
function search160(input,fn){
 let timer;
 input.addEventListener('input',e=>{
  clearTimeout(timer);if(e.isComposing)return;
  timer=setTimeout(()=>{if(!input.isConnected)return;const pos=input.selectionStart,editing=document.activeElement===input;
   fn();const el=$(input.id?'#'+input.id:'[data-nb-search]');
   if(el&&editing){el.focus({preventScroll:true});el.setSelectionRange(pos,pos)}
  },320)
 })
}
function papers160(main,pb){
 const t=L160,header=$('header',pb),menu=$('details',header),bar=$('.actions61',pb),tabs=$('.tabs90',pb),dock=$(':scope>.dock61',main);
 plus160(header);
 const form=$('.study-search',pb);tabs.before(form);
 const input=$('#practiceSearch',form);search160(input,()=>changeFilters({query:input.value.trim()}));
 const view=$('[data-view90][aria-pressed=true]',pb).dataset.view90;
 const filter=$('details',bar);if(filter)header.insertBefore(filter,menu);
 move160(menu,$('.pair90',bar),$('[data-x=merge52]',bar),dock);
 const start=$('[data-pb-start]',pb);
 if(start&&pending160()?.[0]==='round61')move160(menu,start);
 if(view==='1'){
  bar.insertAdjacentHTML('afterbegin',row(xn('paper',t('随机练习','Shuffle'),'随机练习'),xn('by160',t('按章节','Topic'),'chapter'),xn('by160',t('按难度','Level'),'level'),xn('blue110',t('智能组卷','Build a test'))))
 }
 if(!bar.childElementCount)bar.remove();
 if(!state.questions.some(live50)){
  tabs.insertAdjacentHTML('afterend',row(primary('quick70',t('导入试卷','Import paper')),xn('sample160',t('体验样例','Try a sample'))))
 }else resume160(tabs,main);
 const pin=paperPrefs70().pin;
 for(const b of all('.setCard',pb)){
  const id=b.dataset.id,g=members52(id),name=g[0]?.set52.name||$('strong',b).textContent;
  const wrap=document.createElement('div');wrap.className='paper160';b.before(wrap);
  const prefs=get('position100.'+id),done=progress61(g);
  $('strong',b).textContent=(pin.includes(id)?t('置顶 · ','Pinned · '):'')+short160(name);
  b.title=name;
  const small=$('small',b);
  if(done||prefs){small.textContent=t('继续练习　已答 ','Resume · Done ')+done+' / '+g.length;$('progress',b).value=done}
  else {
   // Keep the full history available while giving the title and progress a line each.
   small.title=small.textContent;
   const meter=$('progress',b),hits=small.title.match(/筛选命中 (\d+) 题/);
   const accuracy=small.title.match(/(?:正确率|Accuracy) ([^ ]+)/);
   const count=meter.value+'/'+meter.max;
   const status=hits?t('筛选命中 '+hits[1]+' 题',hits[1]+' matches'):
    accuracy?t('正确率 ','Accuracy ')+accuracy[1]:t('未练习','New');
   small.textContent=t('已练 ','Done ')+count+' · '+status;
  }
  wrap.append(b,action160('modes160',t('练习方式','Mode'),id));
  const more=action160('manage60','⋯',id);more.setAttribute('aria-label',t('管理试卷 ','Manage ')+name);wrap.append(more);
  wrap.oncontextmenu=e=>{e.preventDefault();more.click()}
 }
}
acts.by160=kind=>{
 const levels=kind==='level',t=L160,groups=new Map();
 for(const q of practiceQueue(practiceState())){
  const labels=levels?[q.diff50||t('未设置','Unspecified')]:q.chapter?[q.chapter]:topics(q);
  for(const name of labels){if(!groups.has(name))groups.set(name,[]);groups.get(name).push(q)}
 }
 const entries=[...groups];panel(levels?t('按难度','Difficulty'):t('按章节与考点','Chapter & topic'),row(...entries.map(([k,items],i)=>xn('drill160',k+' · '+items.length,i)))||hint(t('请先导入题目','Import questions first')),'by160');
 acts.drill160=i=>run60(entries[i][1])
};
acts.modes160=id=>{
 const t=L160,g=members52(id)[0]?.set52;if(!g)return;
 const last=get('pref160.'+id,'daily');
 const label=(s,k)=>s+(last===k?t(' · 推荐',' · Suggested'):'');
 panel(g.name,hint(t('仅在确认开始模拟考试后计时。','Timing starts only after confirmation.'))+
 row(primary('openSet52',label(t('日常练习','Practice'),'daily'),id),xn('timed60',label(t('模拟考试','Mock exam'),'timed'),id),xn('paper120',label(t('原卷书写','Write on PDF'),'pdf'),id))+
 row(xn('memorize60',t('背题模式','Memorise'),id),xn('results160',t('成绩与复盘','Results'),id)),'modes160')
};
acts.results160=id=>panel(L160('成绩与复盘','Results'),row(xn('history60',L160('历次成绩','History'),id),xn('compare80',L160('两次对比','Compare'),id),xn('aiPaper60',L160('AI 分析','AI analysis'),id),xn('words70',L160('本卷生词','Vocabulary'),id)),'results160');
window.pinned160=()=>paperPrefs70().pin;
window.rememberPractice160=()=>{restoreY160=scrollY;origin160=''};
window.returnPractice160=()=>{
 if(origin160){const dest=origin160;origin160='';showIn(dest);restore160();return true}
 restore160();return false
};

// Store only the changed scheduling fields. A subsequent edit invalidates undo.
const noteFields160=['level50','levelAt50','mastered','slain','mastery','notebookReviews'];
const copyFields160=(o,keys)=>structuredClone(Object.fromEntries(keys.filter(k=>k in o).map(k=>[k,o[k]])));
function restoreFields160(o,keys,saved){for(const k of keys)if(k in saved)o[k]=saved[k];else delete o[k]}
let undoNote160;
window.rateNote160=(id,n)=>{
 const before=copyFields160(queryQ(id),noteFields160),review=state.questionReview?.[id];
 if(!window.levelDesk50(id,n))return false;
 undoNote160={id,before,review,after:JSON.stringify(copyFields160(queryQ(id),noteFields160))};return true
};
acts.undoNote160=id=>{
 const u=undoNote160;
 if(!u||u.id!==id||u.after!==JSON.stringify(copyFields160(queryQ(id),noteFields160)))return note(L160('记录已变更','Record changed'));
 if(storeData(d=>{
  restoreFields160(d.questions.find(q=>q.id===id),noteFields160,u.before);
  if(u.review==null)delete d.questionReview[id];else d.questionReview[id]=u.review
 })){undoNote160=null;render();toast(L160('已撤销评价','Rating undone'))}
};
acts.due160=()=>{
 if(reviewPool110(0).some(r=>r.retest))return acts.review110('0');
 const id=errors60().find(deskReviewDue)?.q.id;
 if(!id)return acts.review60();
 restoreY160=scrollY;origin160=document.body.dataset.screen==='home'?'home':'';
 if(origin160)showIn('notes');window.openNote160(id)
};
function notes160(main,nb){
 const t=L160,header=$('header',nb),tools=$('header details:last-child',nb);
 if(!nb.classList.contains('cd-list')){
  const rate=$('.nb-rates',nb);if(!rate)return;
  const id=$('[data-nb-project]',nb).dataset.nbProject;
  const extra=fold160(t('更多评价','More ratings'));
  move160(extra,$('[data-nb-rate="5"]',rate),$('#date100',nb)?.closest('label'),$('[data-x=setDate]',nb));
  rate.closest('article').append(extra);
  if(undoNote160?.id===id)rate.after(action160('undoNote160',t('撤销评价','Undo rating'),id));
  const question=$('.nb-stem',nb)?.closest('article');
  if(question){header.after(question);const a=$('details.nb-card',nb)?.nextElementSibling;
   if(a?.matches('details'))a.after(rate.closest('article'))}
  move160(tools,$('.xtools',main),$('.fextra',nb));
  if(queryQ(id)?.origin60?.id)question.append(action160('origin60',t('查看原文','View source'),id));
  return
 }
 const dock=$(':scope>.dock61',main),review=$('.review90',main),search=$('[data-nb-search]',nb);
 const menu=search.closest('details');menu.open=true;menu.classList.add('search160');$('summary',menu).textContent=t('搜索与项目','Search & project');
 header.after(menu);menu.prepend($('[data-nb-sub]',nb).closest('label'));
 search160(search,()=>$('[data-nb-find]',menu).click());
 plus160(header);
 if(review){
  review.dataset.x='due160';review.classList.add('due160');
  const line=document.createElement('div');line.className='noteStart160';header.after(line);
  line.append(review,action160(canTakeStudyPhoto()?'camera70':'photos70',canTakeStudyPhoto()?t('拍照录入','Camera'):t('图片录入','Add photo')));
 }
 move160(tools,dock,action160('review60',t('更多复习','More reviews')),action160('bin50',t('回收站','Trash')));
 const batch=$('[data-nb-batch]',tools);if(batch)header.insertBefore(batch,tools);
 let last='';
 const dates=new Map(mistakeEntries().map(r=>[r.q.id,day(r.last.at)]));
 for(const b of all('[data-nb-open],[data-nb-pick]',nb)){
  const id=b.dataset.nbOpen||b.dataset.nbPick,date=dates.get(id);
  if(date!==last){b.insertAdjacentHTML('beforebegin','<h3 class="date160">'+E(date)+'</h3>');last=date}
  if(!b.dataset.nbOpen)continue;
  b.style.touchAction='pan-y'
 }
}

let recall160=null;
const memoryFields160=['firstLearnedAt','lastReviewedAt','nextReviewAt','nextReview','reviewIntervalDays','memoryCard','history'];
function words180(){
 const book=bookWords(),valid=book.filter(wordGloss),pool=valid.filter(w=>!masteredWord(w)&&!w.slain);
 const due=pool.filter(w=>Number.isFinite(wordFirstAt(w))&&(w.nextReviewAt?w.nextReviewAt<=now():w.nextReview<=today()));
 const {goals,v}=progress(),limit=Math.max(0,goals[0]-v[0]);
 const fresh=pool.filter(w=>!Number.isFinite(wordFirstAt(w))).slice(0,limit);
 const tomorrow=pool.filter(w=>Number.isFinite(wordFirstAt(w))&&(w.nextReviewAt?day(w.nextReviewAt):w.nextReview)===shiftDay(today(),1)).length;
 return {book,valid,pool,ids:set([...due,...fresh].map(wordKey)).slice(0,10),tomorrow}
}
acts.words160=()=>{
 const {book,valid,ids}=words180(),t=L160;
 recall160=null;
 if(!valid.length)return panel(t('今日词组','Today’s words'),hint(!book.length?t('词本为空，请先导入单词。','Empty list. Add words first.'):t('本词本暂无有效释义，请先补充。','Add definitions to this list.'))+xn('viewBook180',t('打开词本','Open word list')),'recall160');
 recall160={ids,i:0,known:0};drawRecall160()
};
acts.viewBook180=()=>showIn('words');
function extra181(ids){
 if(!ids.length)return acts.words160();
 recall160={ids,i:0,known:0,missed:[],extra:true};drawRecall160()
}
acts.extra180=()=>{
 const key='extra181.'+(wordModuleUI().bookId||'all');
 const valid=new Set(words180().valid.map(wordKey).filter(Boolean));
 const saved=get(key,[]),seen=new Set(Array.isArray(saved)?saved.filter(k=>valid.has(k)):[]);
 if(!valid.size)return acts.words160();
 if(valid.size===seen.size)seen.clear();
 const pool=[...valid].filter(k=>!seen.has(k));
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 const ids=pool.slice(0,10);
 try{put(key,[...seen,...ids])}catch{return note(saveError160())}
 extra181(ids)
};
acts.missed181=()=>{
 const valid=new Set(words180().valid.map(wordKey));
 extra181(recall160.missed.filter(k=>valid.has(k)))
};
function drawRecall160(){
 const t=L160,s=recall160,{ids,i,known}=s;
 const undo=s.undo?xn('undoWord160',t('撤销评价','Undo rating')):'';
 s.shown=false;
 if(i===ids.length){
  const next=words180(),done=!next.ids.length;
  return panel(s.extra?t('加练完成','Extra practice complete'):done?t('今天已完成','Done for today'):t('本组已完成','Set complete'),
   (ids.length?titleD(t('认识 ','Known ')+known+' / '+ids.length):'')+
   hint(t('明天预计复习 ','Due tomorrow ')+next.tomorrow+t(' 词',' words'))+
   row(done?primary('exit',t('结束学习','Finish')):primary('words160',t('继续今日任务','Next set')),undo)+
   (s.extra?row(primary('extra180',t('下一组','Next set')),s.missed.length?xn('missed181',t('只练本组不认识的词','Retry missed words')):''):done?hint(t('额外加练仅用于自测，不改变复习时间。','Extra practice does not reschedule words.'))+xn('extra180',t('额外加练','Extra practice')):'')+xn('day70',t('今日成果','Today')),'recall160')
 }
 const w=wordV2(ids[i]);
 panel(s.extra?t('额外加练','Extra practice'):t('今日词组','Today’s words'),'<progress max="'+ids.length+'" value="'+(i+1)+'"></progress><section class="recall160"><small>'+(i+1)+' / '+ids.length+'</small><h2>'+E(w.word)+'</h2>'+xn('say','▷ '+(w.phonetic||t('发音','Listen')),ids[i])+'<div id="meaning160">'+primary('showWord160',t('显示释义','Reveal meaning'))+'</div></section>'+row(undo,toggle160('slide160',t('停用滑动','Disable swipes'),'noslide160'))+hint(t('空格显示释义 · 1–3 评价 · 左滑不会，右滑认识','Space to reveal · 1–3 to rate · Swipe left for again or right for known')),'recall160');
 $('.recall160').onclick=e=>{if(!e.target.closest('button,details,a')&&!getSelection().toString()&&!s.shown)acts.showWord160()}
}
acts.showWord160=()=>{
 const t=L160,s=recall160,w=wordV2(s.ids[s.i]);if(s.shown)return;s.shown=true;
 $('#meaning160').innerHTML=titleD(wordGloss(w))+'<details><summary>'+t('例句、词根与搭配','Examples, roots & usage')+'</summary>'+wordInfo(w)+'</details>'+
 row(xn('grade160',t('不认识','Again'),1),xn('grade160',t('模糊','Unsure'),2),primary('grade160',t('认识','Good'),3))+'<details><summary>'+t('更多评价','More ratings')+'</summary>'+xn('grade160',t('熟练掌握','Easy'),4)+'</details>'
};
acts.grade160=g=>{
 const s=recall160;if(!s?.shown||mode!=='recall160')return;
 const k=s.ids[s.i],w=wordV2(k),prev=copyFields160(w,memoryFields160);
 if(s.extra){s.undo={known:s.known,missed:s.missed.length};if(+g>=3)s.known++;else s.missed.push(k);s.i++;return drawRecall160()}
 kind='flash';if(!rate(w,+g))return;
 s.undo={k,prev,event:state.wordPracticeEvents.at(-1).id,known:s.known};
 if(+g>=3)s.known++;s.i++;drawRecall160()
};
acts.undoWord160=()=>{
 const s=recall160,u=s.undo;if(s.extra&&u){s.missed.length=u.missed;s.known=u.known;s.i--;s.undo=null;drawRecall160();return acts.showWord160()}
 if(!u||wordV2(u.k).history?.at(-1)?.wordPracticeEventId!==u.event)return;
 if(storeData(d=>{
  restoreFields160(wordV2(u.k,d),memoryFields160,u.prev);
  d.wordPracticeEvents=d.wordPracticeEvents.filter(a=>a.id!==u.event)
 })){s.known=u.known;s.i--;s.undo=null;drawRecall160();acts.showWord160()}
};
function swipeWord160(delta){
 if(!$('.recall160',dlg))return;
 if(!recall160.shown)acts.showWord160();else acts.grade160(delta===1?1:3)
}

let dest160='practice',intakeFile160=null;
function add160(_,where){
 const t=L160;
 dest160=mode==='library120'?'files':document.body.dataset.screen;
 const words=dest160==='words',library=dest160==='files',questions=!words&&!library;
 const item=(k,icon,title,sub='',id='')=>quickButton70(k,icon,title,sub,id);
 panel(t('录入','Add'),'<div class="choices70">'+
 (canTakeStudyPhoto()?item(questions?'camera70':'choose160','camera',t('拍照','Camera'),'','camera'):'')+
 item(questions?'photos70':'choose160','upload',t('相册或图片','Photos or images'),'','image')+
 item(questions?'pdf61':'choose160','pdf',t('导入 PDF','Import PDF'),questions?t('从 PDF 提取题目','Extract questions'):'','pdf')+
 item('paste160','stack',t('粘贴截图','Paste screenshot'),t('也可用 Ctrl + V','Ctrl + V'))+
 item(questions?'editQ':'typed160','practice',t('手动输入','Type in'))+
 (questions?item('pair80','stack',t('试卷与答案配对','Pair papers & keys'),t('批量导入、双栏切题','Batch & two columns'))+item('formats160','upload',t('其他格式','Other formats'),'JSON · CSV · XLSX'):words?item('importBook','words',t('批量导入词本','Import word list')):item('import120','upload',t('导入原件','Other documents'),'DOCX · PPTX · XLSX'))+
 item('materials','words',t('课件与文字','Course materials'))+item('near70','stack',t('局域网互传','Local transfer'))+'</div>','add70');
 const box=where?.getBoundingClientRect();
 if(box&&innerWidth>740){
  dlg.style.setProperty('--left160',Math.max(8,Math.min(innerWidth-442,box.left-180))+'px');
  dlg.style.setProperty('--top160',Math.max(8,Math.min(innerHeight-590,box.bottom+5))+'px')
 }
}
acts.formats160=()=>{close();$('[data-shot="'+(dest160==='notes'?'mistake':'question')+'"]')?.click()};
acts.choose160=kind=>{
 const el=document.createElement('input');el.type='file';el.accept=kind==='pdf'?'.pdf':'image/*';if(kind==='camera')el.capture='environment';
 el.onchange=()=>{if(el.files[0])confirm160(el.files[0])};el.click()
};
acts.typed160=()=>confirm160(null);
function pasteFile160(f){
 if(mode==='add70'&&['words','files'].includes(dest160))return confirm160(f);
 return dispatchFile70([f])
}
acts.paste160=async()=>{
 const seq=pageSeq;
 try{
  for(const item of await navigator.clipboard.read()){
   const type=item.types.find(k=>k.startsWith('image/'));
   if(type){const blob=await item.getType(type);if(seq===pageSeq)return pasteFile160(new File([blob],'Screenshot.png',{type}));return}
  }
 }catch{}
 if(seq===pageSeq)note(L160('请按 Ctrl + V 粘贴截图，或从相册选图。','Press Ctrl + V or choose a picture.'))
};
function confirm160(file){
 const t=L160,book=state.wordBooks?.find(b=>b.id===wordModuleUI().bookId);
 intakeFile160=file;
 panel(t('核对录入','Confirm import'),hint(file?.name||t('手动输入','Type in'))+
 pickD('target160',t('保存到','Destination'),[['words',t('词书','Word list')],['files',t('资料中心','Materials')]],dest160)+
 subjectSelect()+fieldD('title160',t('词书或资料名称','List or document name'),dest160==='words'?book?.name||t('我的生词','My words'):file?.name||t('课堂笔记','Notes'))+
 '<label>'+t('内容 · 单词与释义每行一组','Text · one word and definition per line')+'<textarea id="text160" rows="6"></textarea></label><p id="count160" role="status"></p>'+
 row(file?xn('extract160',t('提取文字','Extract text')):'',primary('store160',t('确认保存','Save'))),'confirm160');
 const area=$('#text160'),count=()=>{$('#count160').textContent=valD('target160')==='words'?t('单词 ','Words ')+terms160().length:t('资料 1 份','1 document')};
 area.oninput=count;$('#target160').onchange=count;count();
 if(file&&dest160==='words')acts.extract160()
}
function terms160(){
 return $('#text160').value.split(/\n/).flatMap(line=>{
  const m=line.trim().match(/^([a-zA-Z][a-zA-Z'-]*)(?:[\s,，:：]+(.*))?$/);
  return m?[[m[1].toLowerCase(),m[2]||'']]:english(line).map(k=>[k,''])
 })
}
acts.extract160=async()=>{
 const seq=pageSeq,el=$('#count160'),b=$('[data-x=extract160]',dlg),field=$('#text160');
 if(b.disabled)return;b.disabled=true;el.textContent=L160('正在读取…','Reading…');
 const initial=field.value;
 try{
  const text=await readFile(intakeFile160,s=>{el.textContent=s},()=>seq!==pageSeq);
  if(seq===pageSeq&&field.value===initial){field.value=text;field.oninput()}
 }catch{el.textContent=L160('识别失败。可重试、手动输入或将原件存到资料中心。','Retry, type manually or save the original to Materials.')}
 finally{b.disabled=false}
};
acts.store160=async(_,b)=>{
 if(b.disabled)return;b.disabled=true;
 try{
  const name=valD('title160').trim(),text=$('#text160').value;
  if(!name)return note(L160('请填写名称','Name required'));
  if(valD('target160')==='words')return addWords(terms160(),name);
  if(!intakeFile160&&!text.trim())return note(L160('请输入内容','Text required'));
  const f=intakeFile160||new File([text],name+'.txt',{type:'text/plain'}),sub=valD('xsubject'),seq=pageSeq;
  const id=await savePDF60(f);if(seq!==pageSeq)return;
  const m=metaD(id);
  if(useD('sources120',{...m,name:m.name||f.name,text:text||m.text,folder:m.folder||sub,links:m.links||[]}))await acts.file120(id)
 }finally{b.disabled=false}
};
