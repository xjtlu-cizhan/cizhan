(() => {
 // All import paths use the same stable group identity, independent of the title.
 window.deskSets={
  fields(defaultName=''){
   const groups=new Map(state.questions.filter(q=>q.set52&&!q.binAt).flatMap(q=>(window.paperLinks?.(q)||[q.set52]).map(g=>[g.id,g.name])));
   return `<div class="setFields"><label>保存方式<select data-set-mode>
    <option value="">单题保存</option><option value="+">合并为新题组</option>
    ${[...groups].map(([id,name])=>'<option value="'+esc(id)+'">加入 · '+esc(name)+'</option>').join('')}
    </select></label><label>题组名称<input data-set-name maxlength="64" value="${esc(defaultName.replace(/\.[^.]+$/,'').slice(0,64))}" placeholder="如 微积分 · 第 2 套"></label></div>`
  },
  read(root){
   const select=root.querySelector('[data-set-mode]');
   if(!select?.value)return null;
   if(select.value!=='+')return state.questions.flatMap(q=>window.paperLinks?.(q)||[q.set52]).find(g=>g?.id===select.value);
   const name=root.querySelector('[data-set-name]').value.trim()||'练习 · '+today()+' · '+new Date().toTimeString().slice(0,8);
   return {id:uid(),name}
  }
 };
 const originalMatch=questionMatches;
 questionMatches=(q,p)=>originalMatch(q,q.set52&&p.query&&(window.paperLinks?.(q)||[q.set52]).some(g=>g.name.toLowerCase().includes(p.query.trim().toLowerCase()))?{...p,query:''}:p);
 let separate=localStorage.getItem('desk.view160')==='1', favorites=localStorage.getItem('desk.view160')==='2';
 let screen='list', feedback='', offset70=0, length70=0, filterKey='';
 const t=studyText;document.addEventListener('desk-practice-home',()=>{screen='list';feedback='';offset70=0;favorites=false;separate=false});
 document.addEventListener('desk-practice-list',()=>{screen='list';feedback=''});
 const oldOpen=openPractice;
 openPractice=function(){screen='question';feedback='';return oldOpen()};
 const oldSubmit=submitPractice;
 submitPractice=function(id){
   const ok=oldSubmit(id);
   if(ok && page==='study' && studyTab==='题库'){feedback=id;screen='feedback';render()}
   return ok;
 };
 function listPanel(){
   const p=practiceState(), items=practiceQueue(p), signature=JSON.stringify([p.subject,p.source,p.type,p.mode,p.mastery,p.query]);
   if(filterKey!==signature){filterKey=signature;offset70=0}
   const history=new Map();for(const a of state.attempts)history.set(a.questionId,a);
   const grouped=new Map(),entries=[], starred=new Set(window.starredPapers90?.()||[]);
   const links=q=>window.paperLinks?.(q)||(q.set52?[q.set52]:[]);
   for(const q of items){
     const papers=links(q).filter(g=>!favorites||starred.has(g.id));
     if(favorites&&!q.favorite&&!papers.length)continue;
     if(separate||!papers.length||q.referenceOnly){entries.push({q});continue}
     for(const group of papers){
       if(!grouped.has(group.id)){const entry={set:group,count:0};grouped.set(group.id,entry);entries.push(entry)}
       grouped.get(group.id).count++
     }
   }
   const totals=new Map();
   for(const q of state.questions)if(!q.binAt&&!q.referenceOnly)for(const {id} of links(q)){
     const info=totals.get(id)||{n:0,done:0};
     info.n++;if(history.has(q.id))info.done++;totals.set(id,info)
   }
   const pins=new Set(window.pinned160?.()||[]);
   entries.sort((a,b)=>Number(pins.has(b.set?.id))-Number(pins.has(a.set?.id))||Number(!!b.set)-Number(!!a.set));
   length70=entries.length;
   offset70=Math.min(offset70,30*Math.max(0,Math.ceil(length70/30)-1));
   const choices=entries.slice(offset70,offset70+30).map(({q,set,count})=>{
     if(set){
       const {n,done}=totals.get(set.id);
       return `<button class="pb-row setCard" data-x="openSet52" data-id="${esc(set.id)}"><strong>${esc(set.name)}</strong><small>题组 · 共 ${n} 题 · 已练 ${done} 题${n!==count?' · 筛选命中 '+count+' 题':''}</small><progress max="${n}" value="${done}"></progress></button>`
     }
     const a=history.get(q.id),status=masteredQuestion(q)?t('已掌握','Mastered'):!a?t('未练','New'):a.result==='wrong'?t('上次答错','Missed'):a.result==='correct'?t('已答对','Correct'):t('待自评','Self-check');
     return `<button class="pb-row" data-pb-id="${esc(q.id)}"><strong>${esc(q.stem.slice(0,100)||q.id)}</strong><small>${esc(practiceSubjectName(canonicalSubject(q.subject)))} · ${esc(q.type)} · ${status}</small></button>`;
   }).join('');
   return `<section class="panel pb-page" data-offset="${offset70}"><header><h2>${t('刷题','Practice')}</h2><details><summary>${t('更多','More')}</summary><button data-open-notebook>错题本</button><button data-edit-practice-subjects>编辑科目名称</button><button data-template="questions">下载题库模板</button></details></header>
    <div class="tabs90">${[t('我的试卷','My papers'),t('专项练习','Drills'),t('收藏','Saved')].map((label,i)=>'<button data-view90="'+i+'" aria-pressed="'+(i===(favorites?2:separate?1:0))+'">'+label+'</button>').join('')}</div>
    ${filterControls(p)}<div class="pb-tools"><span>${items.length} ${t('题','questions')}</span>
    ${(favorites?entries.length>0:items.length||p.round?.ids.length)?`<button class="primary" data-pb-start>${p.round&&!p.round.completed?t('继续练习','Resume'):t('开始练习','Start practice')}</button>`:''}</div>
    ${choices||(favorites?'<p>暂无匹配的收藏。可在「我的试卷」收藏整卷，或在答题时收藏单题。</p>':'<p>当前筛选下没有题目，可调整筛选或导入题库。</p>')}${window.pages70?.('pb',offset70,length70)||''}
    <footer>${studyCameraButton('question')}<button data-shot="question">导入题库</button></footer></section>`;
 }
 function feedbackOptions(q,attempt){
   const options=q.type==='判断'&&!q.options?.length ? [{id:'对'},{id:'错'}] : q.options;
   if(!options?.length)return '';
   const chosen=new Set((attempt?.answer||[]).map(String));
   const reference=new Set((q.answer||[]).map(String));
   return `<ul class="pb-options">${options.map(o=>{
     const id=String(o.id), selected=chosen.has(id), expected=reference.has(id);
     return `<li><span data-user-text><b>${esc(id)}</b> ${esc(String(o.text??''))}</span>
       ${expected?`<small class="pb-key">${!selected&&q.type==='多选'?t('参考答案 · 漏选','Reference · Missed'):t('参考答案','Reference answer')}</small>`:''}
       ${selected?`<small class="pb-chosen">${t('我的作答','My answer')}</small>`:''}</li>`;
   }).join('')}</ul>`;
 }
 window.compareOptions160=(q,a)=>q?feedbackOptions(q,a):"";
 function feedbackCard(q){
   const a=latestAttempt(q.id);
   return `<article class="pb-feedback" data-question50="${esc(q.id)}"><h3>${a?.result==='correct'?t('回答正确','Correct'):a?.result==='wrong'?t('回答有误','Incorrect'):t('作答已保存，请自评','Saved · self-check')}</h3><p>${esc(q.stem)}</p>
    ${bankImages(q).map(src=>`<img class="question-image" src="${esc(src)}" alt="题图">`).join('')}
    ${feedbackOptions(q,a)}
    <p>我的作答 · ${esc((a?.answer||[]).join('、')||a?.responseText||'见作答记录')}</p>
    <p>参考答案 · ${esc((q.answer||[]).join('、')||'见解析或自行核对')}</p>
    ${a?.result==='ungraded'?`<div class="cd-mark"><button data-assess="${esc(a.id)}" data-result="wrong">${t('答错了，加入错题本','Missed · Add to notebook')}</button><button data-assess="${esc(a.id)}" data-result="correct">${t('我答对了','I got it right')}</button></div>`:''}
    ${supportHTML(q)}${attemptHistoryHTML(q)}
    <button class="primary" data-pb-next>${activeRound().completed?t('查看本轮结果','Round summary'):t('继续下一题','Next question')}</button></article>`;
 }
 function cleanCard(q){
   const host=document.createElement('template');host.innerHTML=practiceCard(q);
   const card=host.content.querySelector('#activeQuestion');if(!card)return host.innerHTML;
   const menu=document.createElement('details');menu.innerHTML='<summary>'+t('更多操作','More actions')+'</summary>';
   card.querySelectorAll('.desktop-operation-row button:not([data-submit-practice]):not([data-round-move]),.title-favorite').forEach(el=>menu.append(el));
   const row=card.querySelector('.desktop-operation-row');if(row){row.classList.add('pb-navigation');row.after(menu)}
   const meta=card.querySelector('.meta');if(meta)meta.textContent=practiceSubjectName(canonicalSubject(q.subject))+' · '+q.type;
   return host.innerHTML;
 }
 questionPanel=function(){
   if(screen==='list')return listPanel();
   const r=activeRound(),q=currentQuestion(),prev=feedback&&state.questions.find(x=>x.id===feedback);
   const undo=[...(state.masteryEvents||[])].reverse().find(e=>e.roundId===r.id&&!e.undoneAt);
   return `<section class="panel pb-page"><header><button data-pb-back>‹ ${t('题目列表','Questions')}</button><strong>${screen==='feedback'?t('核对答案','Check answers'):t('本轮练习','Practice round')}</strong><small>${Math.min(r.index+(screen==='feedback'?0:1),r.ids.length)} / ${r.ids.length}</small></header>
     ${screen==='feedback'&&prev?feedbackCard(prev):r.completed?roundCompletedHTML(r):cleanCard(q)}
     ${undo?`<button data-undo-slay="${esc(undo.id)}">撤销上次斩</button>`:''}</section>`;
 };
 document.addEventListener('click',e=>{
   const b=e.target.closest('.pb-page button');if(!b)return;
   const d=b.dataset;
   if('pbBack'in d){
    if(!saveCurrentDraft()){toast(t('保存失败，请重试退出','Save failed. Retry exit'));return}
    screen='list';feedback='';if(window.returnPractice160?.())return
   }
   else if('view90'in d){localStorage.setItem('desk.view160',d.view90);favorites=d.view90==='2';separate=d.view90==='1';offset70=0}
   else if('pbPage'in d)offset70=window.pageOffset70(d.pbPage,length70)??offset70;
   else if('pbNext'in d){screen='question';feedback=''}
   else if('pbId'in d || 'pbStart'in d){
      window.rememberPractice160?.();const p=practiceState();let items=practiceQueue(p);
      if(favorites){const star=new Set(window.starredPapers90?.()||[]);items=items.filter(q=>q.favorite||window.paperLinks(q).some(g=>star.has(g.id)))}
      const resume=!favorites&&'pbStart'in d&&p.round?.ids.length&&!p.round.completed;
      if(!resume){
        const ids=items.map(q=>q.id),index='pbId'in d?ids.indexOf(d.pbId):0;
        if(index<0||!ids.length)return;
        if(!commitStudy(s=>{s.practice={...p,round:{id:uid(),ids,index,startedAt:Date.now(),completed:false}}}))return;
      }
      screen='question';feedback='';
   }else return;
   render();
 });
 const style=document.createElement('style');
 style.textContent='.pb-page{padding:16px}.pb-page header,.pb-tools,.pb-page footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.pb-page header h2{margin:0}.pb-page .pb-row{display:grid;gap:6px;width:100%;text-align:left;margin:8px 0;padding:12px 16px;border-radius:12px}.pb-row strong{font-size:16px;line-height:1.45}.pb-row small,.pb-tools span{color:var(--muted,#586663)}.pb-page footer{position:sticky;bottom:0;background:var(--panel,#fafaf7);padding:8px;justify-content:center}.pb-page .pb-navigation{display:flex!important;flex-wrap:wrap;gap:8px}.pb-feedback{display:grid;gap:12px}.pb-feedback p{white-space:pre-wrap}.pb-page header small{white-space:nowrap}';
 document.head.append(style);render();
})();
