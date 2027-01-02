// Included inside the study tools closure. A group references original questions in bank order.
const file52=q=>q.stem.match(/^(.+?\.pdf)\s*[·•]\s*第\s*\d+\s*题/i)?.[1]||'';
function sourcePicker52(qs){
 const files=new Map();
 for(const q of qs){const f=file52(q);if(f)files.set(f,(files.get(f)||0)+1)}
 return '<label>按 PDF 选题<select id="source52"><option value="">全部来源 · 手动选择</option>'+
  [...files].map(([f,n])=>'<option value="'+E(f)+'">'+E(f)+' · '+n+' 题</option>').join('')+'</select></label>'
}
function merge52(ids,group,move=false){
 if(!group)return;
 const prev=members52(group.id),by=new Map(qD().map(q=>[q.id,q]));
 const add=[...ids].map(k=>by.get(k)).filter(q=>q&&!inPaper(q,group.id));
 if(!prev.length&&add.length<2)return note('新建题组请至少选择两题');
 if(!add.length)return note('新增 0 题 · 已跳过 '+ids.size+' 题');
 if(move&&!confirm('将移出原主卷，保留其他关联和原卷草稿。确认移动？'))return;
 const {score110,number171,...meta}=prev[0]?.set52||group;
 const order=new Map([...prev,...add].map((q,i)=>[q.id,i]));
 const undo=undo60;remember60(order);
 if(!storeData(d=>{
  for(const q of d.questions){
   if(!order.has(q.id))continue;
   const i=order.get(q.id),m=inPaper(q,group.id);
   if(m){if(q.set52?.id===group.id)q.order60=i;else m.order=i;continue}
   if(move&&q.set52)unlinkPaper(q,q.set52.id);
   linkPaper(q,{...meta},i)
  }
 })){undo60=undo;return}
 document.dispatchEvent(new Event('desk-practice-home'));leave();
 toast('新增 '+add.length+' 题 · 已跳过 '+(ids.size-add.length)+' 题 · 可在我的试卷撤销')
}
window.paperLinks=q=>memberships(q).map(m=>m.group);
const members52=id=>state.questions.flatMap(q=>{
 if(!live50(q))return [];
 const m=inPaper(q,id);
 return !m?[]:m.group.score110?[{...q,set52:m.group,order60:m.order,number60:m.group.number171??q.number60,points60:m.group.score110,extraMembership:q.set52?.id!==id}]:q.set52?.id===id?[q]:[{...q,set52:m.group,order60:m.order,extraMembership:true}]
}).sort((a,b)=>(a.order60??Infinity)-(b.order60??Infinity));
// Scope new answers to a paper. Resolve unscoped 0.9 drafts on the original membership only.
const draftKey52=(id,g)=>'paperAnswer100.'+JSON.stringify([g,id]);
function paperAnswer(q){
 const saved=get(draftKey52(q.id,q.set52.id));
 if(saved!==null)return saved;
 return legacyScope(q,q.set52.id)?get('groupAnswer52.'+q.id,[]):[]
}
// Old drafts belong to the original paper even after that paper is removed and restored.
function legacyScope(q,paper){
 return (q.legacyPaper100??(q.extraMembership?null:q.set52?.id))===paper
}
function paperInkScope(q,paper,kind='答题'){
 if(legacyScope(q,paper)&&inkFind(inkKey(q.id,kind,'group52')))return 'group52';
 return 'paper100.'+paper
}
const written52=(q,paper)=>hasLines(inkAnswer(q.id,paperInkScope(q,paper)));
function answer52(box){
 const field=$('.answer70 > textarea[aria-label]',box);
 return field?(field.value.trim()?[field.value]:[]):all('.xchoice input:checked',box).map(c=>c.value)
}
function progress52(){
 if(mode!=='set52')return;
 let count=0;
 const setID=$('[data-x=submit52]',dlg)?.dataset.id;
 const bank=new Map(state.questions.map(q=>[q.id,q]));
 for(const box of all('[data-task52]',dlg)){
  const q=bank.get(box.dataset.task52),written=q&&written52(q,setID);
  const filled=!!answer52(box).length||written;
  const i=box.dataset.index;
  $('#jump52-'+i,dlg).classList.toggle('done',!!filled);
  const pen=$('[data-x=answerInk]',box);
  pen.textContent=written?'已手写 ✓':'手写答题';
  if(filled)count++
 }
 if(count&&setID&&get('lastSet61')!==setID)put('lastSet61',setID);
 $('#count52').textContent='已答 '+count+' / '+all('[data-task52]',dlg).length
}
dlg.addEventListener('input',e=>{
 const box=e.target.closest('[data-task52]');if(!box||mode!=='set52')return;
 try{put(draftKey52(box.dataset.task52,$('[data-x=submit52]',dlg).dataset.id),answer52(box))}catch{note('暂存失败，请在退出前交卷')}
 progress52()
});
const images52=srcs=>srcs.map(src=>'<img loading="lazy" class="question-image" src="'+E(src)+'" alt="题图">').join('');
function task52(q,i){
 const a=paperAnswer(q),choice=['单选','多选','判断'].includes(q.type);
 const opts=q.options?.length?q.options:[{id:'对',text:'正确'},{id:'错',text:'错误'}];
 return `<article class="xbox" data-task52="${E(q.id)}" data-index="${i}">
 <small>第 ${i+1} 题　·　${E(q.subject)}　·　${E(q.type)}</small>
 <h3>${tex50(q.stem)}</h3>${q.code?'<pre>'+E(q.code)+'</pre>':''}${images52(bankImages(q))}
 ${choice?opts.map(o=>`<label class="xchoice"><input name="choice52-${i}" type="${q.type==='多选'?'checkbox':'radio'}" value="${E(o.id)}" ${a.includes(String(o.id))?'checked':''}>${E(o.id)}　${tex50(o.text)}</label>`).join(''):
 `<textarea aria-label="第 ${i+1} 题答案" rows="2" placeholder="输入答案或手写作答">${E(a[0])}</textarea>`}
 ${q.origin60?.id?xn('origin60','原文 · 第 '+q.origin60.page+' 页',q.id):''}${inkButtons(q.id,paperInkScope(q,q.set52.id))}</article>`
}
acts.openSet52=id=>{
 returnSet160=null;
 const exam=get('run');
 if(exam?.set60===id)return acts.examOpen();
 const qs=members52(id);if(!qs.length)return;
 panel(qs[0].set52.name,
  '<div class="setHead52">'+hint('整组 '+qs.length+' 题 · 包含组内已掌握题目，答案自动暂存于本机。')+
  row(xn('manage60','管理试卷',id),xn('drill52','逐题练习',id),xn('rename52','重命名',id))+'</div>'+
  '<div class="xanswers">'+qs.map((q,i)=>'<button id="jump52-'+i+'" data-x="jump52" data-id="'+i+'">'+(i+1)+'</button>').join('')+'</div>'+
  qs.map(task52).join('')+
  '<div class="xsticky setBottom52"><b id="count52"></b>'+xn('blank52','找未答')+primary('submit52','整组交卷',id)+'</div>','set52','暂离');
 recent70('set',id);workMode70(id);
 all('[data-task52]',dlg).forEach((c,i)=>{wireAnswer80($('.answer70',c),qs[i],i,false);answerTools(c,qs[i],id)});
 progress52()
};
acts.blank52=()=>{
 const b=$('.xanswers button:not(.done)',dlg);
 if(b)acts.jump52(b.dataset.id);else note('全部题目已作答')
};
acts.drill52=id=>{spec={};drill(members52(id))};
acts.rename52=id=>{
 const value=prompt('题组名称',members52(id)[0].set52.name)?.trim().slice(0,64);
 if(value&&storeData(d=>{for(const q of d.questions)if(inPaper(q,id))inPaper(q,id).group.name=value})){render();acts.openSet52(id)}
};
acts.split52=id=>{
 if(confirm('恢复为独立题目？所有题目和练习记录都会保留。')&&
 storeData(d=>{for(const q of d.questions)unlinkPaper(q,id)}))leave()
};
acts.submit52=id=>{
 if(mode!=='set52')return;
 const bank=new Map(members52(id).map(q=>[q.id,q]));
 const boxes=all('[data-task52]',dlg),rows=boxes.map((box,i)=>({i,q:bank.get(box.dataset.task52),answer:answer52(box)}));
 if(rows.some(r=>!r.q||r.q.binAt||!inPaper(r.q,id)))return note('题组已变化，请重新打开。');
 if(!flush160())return;
 const done=rows.filter(r=>r.answer.length||written52(r.q,id));
 if(!done.length)return note('请先作答，或用手写答题记录答案');
 if(!confirm('提交 '+done.length+' 题？剩余 '+(rows.length-done.length)+' 题不计入记录。'))return;
 const roundId=uid(),t=now(),worked=activeWork?.stop()||[];
 if(!storeData(d=>{
  const keys=new Set(),roster141=seal141(rows.map(r=>r.q),roundId,d.media141??=[]);
  (d.examPapers150??=[]).push({id:roundId,group150:id,roster141,at:t});
  for(const r of done){
   const {q,answer}=r,grading=revealGrade160(id,q,answer);
   const a={id:uid(),scratch110:get('scratch100.'+JSON.stringify([id,q.id]),''),studyRanges:r===done[0]?worked:undefined,questionId:q.id,answer,result:grading.result,originalResult:grading.result,grading,roundId,at:t,source:q.set52?.review181?'mistakes':'practice',set60:id,points60:q.points60||1,confidence80:get('conf80.'+q.id),rubric80:q.parts80};
   const inkScope=paperInkScope(q,id);
   window.stampAttempt50(d,a,inkScope);d.attempts.push(a);r.attempt=a.id;roster141[r.i].attempt141=a.id;
   if(a.result==='wrong')(d.questionReview??={})[q.id]='待复习';
   keys.add(inkKey(q.id,'答题',inkScope))
  }
  d.inkPages=(d.inkPages||[]).filter(p=>!keys.has(p.id))
 }))return;
 for(const {q} of done){put(revealKey160(id,q.id),null);put(draftKey52(q.id,id),null);if(legacyScope(q,id))put('groupAnswer52.'+q.id,null);put('conf80.'+q.id,null)}
 put('position100.'+id,null);render();results52(id,rows)
};
function results52(id,rows){
 const attempts=new Map(state.attempts.map(a=>[a.id,a]));
 const tally=k=>rows.filter(r=>attempts.get(r.attempt)?.result===k).length;
 const wrong=rows.filter(r=>attempts.get(r.attempt)?.result==='wrong');
 const y=mode==='result52'?dlg.scrollTop:0;
 acts.recalc80=()=>results52(id,rows);
 const time=rows.flatMap(r=>attempts.get(r.attempt)?.studyRanges||[]).reduce((s,x)=>s+x.end-x.start,0);
 panel('题组复盘',summary150(attempts.get(rows.find(r=>r.attempt)?.attempt)?.roundId)+hint('用时 '+clock(Math.round(time/1000))+' · '+'已得 '+rows.reduce((n,r)=>n+earned80(attempts.get(r.attempt),r.q.points60||1),0)+' / 全卷 '+rows.reduce((n,r)=>n+(r.q.points60||1),0)+' 分 · 待自评暂计零分')+row(xn('history60','历次成绩',id))+hint('答对 '+tally('correct')+' · 答错 '+wrong.length+' · 待自评 '+tally('ungraded')+' · 未答 '+rows.filter(r=>!r.attempt).length)+
 analysis70(rows.map(r=>attempts.get(r.attempt)||{result:'blank',questionId:r.q.id}))+
 row(primary('openSet52','再练整组',id),wrong.length?xn('retry52','只练错题'):'')+
 rows.map(({q,i,attempt})=>{
  const a=attempts.get(attempt);
  if(!a)return '<div data-review70>'+hint('第 '+(i+1)+' 题 · 未作答')+'</div>';
  const result=({correct:'答对',wrong:'答错',ungraded:'待自评'})[a.result];
  return `<article class="xbox" data-review70><small>第 ${i+1} 题 · ${result}</small><h3>${tex50(q.stem)}</h3>${images52(bankImages(q))}
   ${window.compareOptions160(q,a)}
   <p>我的答案　${tex50(a.answer.join('、'))}</p>${a.ink50?xn('pastInk','查看手写答案',a.id):''}
   <p>参考答案　${tex50(q.answer?.join('、')||'未录入')}</p>${images52(solutionPictures(q))}
   <p>${tex50(questionGuidance(q).explanation)}</p>
   ${markBox80(a,a.points60||1)}${row(xn('correct80','校订题目',q.id),xn('know80','关联知识',q.id),xn('tutor80','AI 引导',q.id),a.result==='wrong'?xn('causes','记录错因',a.id):'')}${a.result==='ungraded'?row(xn('right52','我答对了',i),xn('wrong52','答错了，加入错题本',i)):''}</article>`
 }).join(''),'result52');
 dlg.scrollTop=y;
 const rate=(i,k)=>{assessAttempt(rows[i].attempt,k);results52(id,rows)};
 acts.right52=i=>rate(i,'correct');acts.wrong52=i=>rate(i,'wrong');
 acts.retry52=()=>{spec={type:'错题重练'};drill(wrong.map(r=>r.q))};
 onClose=()=>{delete acts.right52;delete acts.wrong52;delete acts.retry52}
}
