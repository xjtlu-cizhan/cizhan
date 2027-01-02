// A result is a view over attempts, not a second set of scores.
portableCollections.push('examPapers150');
const signature150=q=>signature({...q,images:bankImages(q)});
const source150=id=>listD('sheets120').find(s=>s.roundId===id&&s.archive)||listD('examPapers150').find(s=>s.id===id);
const stateNames150=()=>trD(['错误','未答','待评','答对但存疑','部分得分','正确'],['Wrong','Blank','Pending','Unsure','Partial','Correct']);
function category150(a){
 if(a.result==='blank')return 1;
 if(!gradedD(a))return 2;
 if(a.result==='wrong')return a.earned80>0?4:0;
 return a.flagged||uncertain80(a)?3:5
}
function result150(id){
 const src=source150(id),qs=src?.roster141?frozen141(src):[],m=listD('mockReports').find(r=>r.id===id);
 const rows=state.attempts.filter(a=>a.roundId===id),idx=new Map(rows.map(a=>[a.id,a]));
 return (m?m.ids.map(k=>idx.get(k)):src?.roster141?src.roster141.map(q=>idx.get(q.attempt141)):rows).flatMap((a,i)=>{
  if(!a&&src?.group150)a={questionId:qs[i].id,result:'blank',points60:qs[i].points60};
  if(!a)return [];
  const q=qs[i]?.id===a.questionId?qs[i]:queryQ(a.questionId);
  const max=+(m?.points?.[i]||a.points60||1);
  return [{a,q,i,max,got:earned80(a,max),kind:category150(a),anchor:src?.anchors?.[i]?.[0]||q?.origin60?.page}]
 })
}
function followDetail181(follow,rows){
 const original=result150(follow.source);
 const items=original.filter(r=>[0,1,3,4].includes(r.kind)||follow.links181?.some(l=>l.index===r.i));
 const links=follow.links181||[];
 const labels=stateNames150();
 const status=list=>list.length?list.map(r=>'#'+(r.i+1)+' '+labels[r.kind]).join('、'):trD('尚未验证','Not tested');
 return '<details class="follow181"><summary>'+trD('原题与换题对应','Original and transfer results')+'</summary>'+
  (items.map(r=>{
   const matched=rows.filter(v=>links.some(l=>l.index===r.i&&l.source===r.a.questionId&&l.id===v.a.questionId));
   const retry=rows.filter(v=>v.a.questionId===r.a.questionId&&follow.original.includes(v.a.questionId));
   const transfer=matched.filter(v=>v.a.questionId!==r.a.questionId);
   return boxD(titleD(trD('原卷第 ','Original #')+(r.i+1)+trD(' 题 · ',' · ')+labels[r.kind]),
    hint((r.a.reasons150||[]).filter(Boolean).join(' / ')||labels[r.kind]),
    hint(trD('原题重练 ','Retry ')+status(retry)),hint(trD('换题 ','Transfer ')+status(transfer)),
    xn('origin181',trD('查看原题','View original'),JSON.stringify([follow.source,r.i])))
  }).join('')||hint(trD('未找到原报告','Original report unavailable')))+'</details>'
}
acts.origin181=key=>{
 const [id,i]=JSON.parse(key);
 if(!result150(id).some(r=>r.i===i))return note(trD('未找到原题','Original unavailable'));
 acts.inspect150(JSON.stringify([id,-1,null,i]));
 const open=$('article details[open]',dlg);
 open?.closest('article').scrollIntoView({block:'start'})
};
function summary150(id){
 const T=trD,rows=result150(id),m=listD('mockReports').find(m=>m.id===id);
 if(!rows.length)return '';
 const count=k=>rows.filter(r=>r.kind===k).length,loss=new Map();
 for(const {q,a,kind,max,got} of rows)if([0,4].includes(kind)&&q&&a.errorClass150!=='word'){
  const name=topics(q)[0];loss.set(name,(loss.get(name)||0)+max-got)
 }
 const full=rows.every(r=>r.kind===5&&r.got===r.max),follow=m?.follow150;
 const top=[...loss].sort((a,b)=>b[1]-a[1]).slice(0,3);
 const stat=original=>{
  const group=rows.filter(r=>follow.original.includes(r.a.questionId)===original&&gradedD(r.a));
  return group.length?group.filter(r=>r.a.result==='correct').length+'/'+group.length:T('尚未验证','Not tested')
 };
 const detail=row(...stateNames150().map((name,i)=>count(i)?xn('inspect150',name+' '+count(i),JSON.stringify([id,i])):''));
 const back=follow?(full?primary:xn)('backReport150',T('返回原报告','Original report'),follow.source):'';
 const score=titleD(sum80(rows.map(r=>r.got))+' / '+sum80(rows.map(r=>r.max))+(count(2)?' · '+T('待评 ','Pending ')+count(2):''));
 const intro='<section class="summary150">'+score+
  (follow?hint(T('原题改对 ','Corrected ')+stat(true)+T('　换题也做对 ','　Transfer ')+stat(false)):'');
 const compare=follow?followDetail181(follow,rows):'';
 const inspect=xn('inspect150',T('逐题查看','Review items'),JSON.stringify([id,-1]));
 const vocab=xn('vocab150',T('复习生词','Review vocabulary'),id);
 if(full)return intro+row(back||primary('exit',T('完成','Done')),inspect,vocab)+compare+'</section>';
 const plan=candidates150(id,10,new Set(),2);
 return intro+(count(2)?primary('inspect150',T('去自评','Self-check'),JSON.stringify([id,2])):'')+
  (follow?row(back,rows.some(r=>[0,1,3,4].includes(r.kind))?xn('retest150',T('将未通过项加入复习','Schedule retest'),id):'')+compare:'')+
  (plan.chosen.length?hint(T('推荐 ','Recommended ')+plan.chosen.length+T(' 题 · 约 ',' items · about ')+(10-plan.remaining)+' min'):'')+
  detail+(top.length?row(...top.map(([topic,n])=>xn('inspect150',topic+' −'+n,JSON.stringify([id,-1,topic])))):'')+
  row(plan.chosen.length?(count(2)?xn:primary)('remedy150',T('按失分补练','Practice losses'),id):xn('remedy150',T('调整补练时间','Change duration'),id),inspect,vocab)+'</section>'
}
acts.retest150=id=>{
 const ids=new Map(result150(id).filter(r=>[0,1,3,4].includes(r.kind)).map(r=>[r.a.questionId,r.kind]));
 let added=0;
 if(storeData(d=>{for(const q of d.questions)if(ids.has(q.id)){
  const list=q.notebookReviews??=[];
  if(list.some(r=>r.retest===id)||pending171(q,d.attempts.filter(a=>a.questionId===q.id)))continue;
  list.push({source:'retest150',retest:id,reason171:ids.get(q.id),day:today(),at:now(),rating:'回测'});added++
 }}))note(trD('新安排 ','Scheduled ')+added)
};
function backResult150(id){
 const src=source150(id);
 if(src?.group150)return results52(src.group150,frozen141(src).map((q,i)=>({i,q,attempt:q.attempt141})));
 if(listD('mockReports').some(r=>r.id===id))return report(id);
 return acts.resume120(src?.id)
}
let back150=null;
function leaveReview150(fn){
 const sc=$('.xbody',dlg),y=sc.scrollTop,z=dlg.scrollTop,pos=dlg.dataset.review;
 back150=()=>{back150=null;acts.inspect150(pos);requestAnimationFrame(()=>{$('.xbody',dlg).scrollTop=y;dlg.scrollTop=z})};
 fn()
}
acts.inspect150=key=>{
 const [id,kind,topic,selected]=JSON.parse(key),T=trD,rows=result150(id),src=source150(id);
 const filtered=rows.filter(r=>(kind<0||kind===r.kind)&&(!topic||r.q&&topics(r.q).includes(topic)));
 panel(topic||stateNames150()[kind]||T('逐题查看','Review items'),row(xn('backReport150',T('返回报告','Return to report'),id),...stateNames150().map((v,k)=>xn('inspect150',v,JSON.stringify([id,k]))))+
 (filtered.map(({a,q,i,anchor,max,got,kind:k})=>{
  const parts=validParts80(a.rubric80,max)||[max];
  return boxD(titleD('#'+(i+1)+' · '+stateNames150()[k]+' · '+got+'/'+max+(anchor?' · P'+anchor:'')),
   tex50(q?.stem||T('原题已删除','Missing question')),window.compareOptions160?.(q,a)||'',
   hint(T('作答 ','Answer ')+(a.answer||[]).join(' ')),hint(T('草稿 ','Scratch ')+(a.scratch110||'—')),
   row(src?.doc?xn('viewPaper150',T('原卷与笔迹','Original & ink'),i):'',a.ink50?xn('pastInk',T('笔迹','Ink'),a.id):'',q?.origin60?xn('handout150',T('对应讲义','Handout'),i):''),
   '<details '+(selected===i?'open':'')+'><summary>'+T('解析与评分','Solution & grading')+'</summary>'+hint((q?.answer||[]).join(' '))+tex50(q?.explanation||'')+
   (k===1?'':parts.map((n,j)=>gridD(fieldD('points150_'+i+'_'+j,partName80(j)+' / '+n,a.marks80?.[j]??(k===5||k===3?n:parts.length===1?got:0),'number','step="0.5"'),fieldD('why150_'+i+'_'+j,T('失分原因','Reason'),a.reasons150?.[j]))).join('')+
   pickD('class150_'+i,T('归类','Category'),[['subject',T('学科','Subject')],['word',T('词义','Vocabulary')]],a.errorClass150)+primary('assess150',T('保存自评','Save grade'),i))+'</details>')
 }).join('')||emptyD()),'inspect150');
 dlg.dataset.review=key;
 const at=i=>rows.find(r=>r.i===+i);
 acts.viewPaper150=i=>leaveReview150(()=>sheet120(src.doc,src.group,false,{...src,page:at(i).anchor||src.page,position141:+i}));
 acts.handout150=i=>{const o=at(i).q.origin60;leaveReview150(()=>acts.jump120(o.id+':'+o.page))};
 acts.assess150=i=>{
  const {a,max}=at(i),parts=validParts80(a.rubric80,max)||[max];
  const values=parts.map((_,j)=>$('#points150_'+i+'_'+j).valueAsNumber),causes=parts.map((_,j)=>valD('why150_'+i+'_'+j));
  if(values.some((v,j)=>!Number.isFinite(v)||v<0||v>parts[j]||!Number.isInteger(v*2)))return note(T('核对分值','Check marks'));
  const earned=sum80(values),group=valD('class150_'+i);
  const scroll=$('.xbody',dlg).scrollTop;
  if(storeData(d=>{
   const x=d.attempts.find(t=>t.id===a.id);
   if(x.assessedAt!==a.assessedAt)throw Error('Stale');
   (x.assessmentHistory??=[]).push({result:x.result,grading:x.grading,earned80:x.earned80,at:now()});
   Object.assign(x,{marks80:values,reasons150:causes,errorClass150:group,earned80:earned,assessedAt:now(),selfAssessed:true,result:earned===max?'correct':'wrong',grading:{method:'manual',basis:earned+'/'+max}});
   if(group!=='word')window.levelResult50(d,x)
  })){render();acts.inspect150(JSON.stringify([id,-1,topic,+i]));$('.xbody',dlg).scrollTop=scroll}
 }
};
acts.backReport150=backResult150;
function candidates150(id,minutes,omit,estimate,broad=false,originalOnly=false){
 const rows=result150(id),miss=rows.filter(r=>[0,1,3,4].includes(r.kind)&&r.q&&r.a.errorClass150!=='word');
 const paper=source150(id)?.group150||source150(id)?.group;
 const sourceGroups=q=>paper?[paper]:memberships(queryQ(q.id)||q).map(m=>m.group.id);
 const samePaper=(r,q)=>{const ids=sourceGroups(r.q);return !ids.length||ids.some(id=>inPaper(q,id))};
 const seen=new Set(),prior=new Set(state.attempts.map(a=>a.questionId)),used=new Set(rows.map(r=>r.a.questionId));
 const old=new Set(rows.filter(r=>r.q).map(r=>signature150(r.q))),pool=[],costs=new Map();
 for(const a of state.attempts)if(a.elapsed>0&&gradedD(a)){
  if(!costs.has(a.questionId))costs.set(a.questionId,[]);costs.get(a.questionId).push(a.elapsed)
 }
 for(const q of qD()){
  if(q.status!=='已确认'||omit.has(q.id))continue;
  const same=miss.find(r=>r.q.id===q.id&&signature150(q)===signature150(r.q));
  const related=miss.filter(r=>r.q.subject===q.subject&&q.knowledge?.some(k=>r.q.knowledge?.includes(k)));
  const source=same||(!originalOnly&&(related.find(r=>samePaper(r,q))||(broad&&related[0])));
  if(!source||!same&&(used.has(q.id)||old.has(signature150(q))))continue;
  const times=costs.get(q.id),duration=times?Math.max(1,Math.ceil(sum80(times)/times.length/60000)):estimate;
  pool.push({q,source,duration,sampled:!!times,outside:!same&&!samePaper(source,q),rank:same?1:prior.has(q.id)?2:0})
 }
 let remaining=minutes;
 const chosen=pool.sort((a,b)=>Number(a.outside)-Number(b.outside)||a.rank-b.rank||a.duration-b.duration).filter(({q,duration})=>{
  const sig=signature150(q);
  if(seen.has(sig)||seen.has(q.id)||duration>remaining)return false;
  remaining-=duration;seen.add(sig);seen.add(q.id);return true
 });
 const scoped=miss.some(r=>sourceGroups(r.q).length);
 const label=trD(originalOnly?'只重做原题':broad?'已放宽至同科全库':scoped?'仅同卷同科':'同科题库',originalOnly?'Original only':broad?'Expanded to subject':scoped?'Same paper and subject':'Same subject');
 return {chosen,remaining,label,scoped,miss}
}
acts.remedy150=id=>{
 const T=trD,omit=new Set();let broad=false,originalOnly=false;remedyFrom160=id;
 panel(T('考后补练','Follow-up'),'<div id="picks150"></div><details id="adjust181"><summary>'+T('调整时间与选题','Adjust time and questions')+'</summary>'+
  gridD(fieldD('duration150',T('可用分钟','Minutes'),10,'number'),fieldD('cost150',T('默认每题用时（分钟）','Default minutes per item'),2,'number'))+
  xn('draw150',T('重新选题','Refresh'))+'</details>'+xn('backReport150',T('取消','Cancel'),id),'remedy150');
 const draw=()=>{
  const mins=+valD('duration150'),estimate=+valD('cost150'),el=$('#picks150');
  if(![mins,estimate].every(v=>Number.isInteger(v)&&v>=1&&v<=360)){el.textContent=T('请输入 1–360','Enter 1–360');return}
  const {chosen,remaining,label,scoped,miss}=candidates150(id,mins,omit,estimate,broad,originalOnly);
  const gaps=miss.filter(r=>!chosen.some(c=>c.rank!==1&&c.source.i===r.i));
  acts.widen180=()=>{broad=true;originalOnly=false;omit.clear();draw()};
  acts.retry180=()=>{broad=false;originalOnly=true;omit.clear();draw()};
  acts.narrow180=()=>{broad=false;originalOnly=false;omit.clear();draw()};
  const sourceNumbers=set(chosen.map(r=>r.source.i+1)).join('、');
  acts.adjust181=()=>{const settings=$('#adjust181');settings.open=true;settings.scrollIntoView({block:'start'});$('#duration150').focus()};
  el.innerHTML=(chosen.length?titleD(chosen.length+T(' 题，约 ',' items, about ')+(mins-remaining)+T(' 分钟，来自原卷第 ',' min, from #')+sourceNumbers+T(' 题',''))+
   row(primary('begin150',T('开始补练','Start')),xn('adjust181',T('调整','Adjust'))):'')+hint(label)+
   (gaps.length&&!originalOnly?hint(T('本组未能安排同科换题 · 原题 ','No suitable alternative in this set · ')+gaps.map(r=>'#'+(r.i+1)).join('、')):'')+
   row(!originalOnly?xn('retry180',T('重做原题','Retry originals')):'',scoped&&!broad?xn('widen180',T('放宽至同科全库','Expand within subject')):'',broad||originalOnly?xn('narrow180',T('恢复默认','Reset')):'')+
   (!chosen.length?hint(T('没有能在剩余时间内完成的已确认题目。可延长时间或先完成自评。','No confirmed items fit. Increase time or grade pending items.')):'')+
   chosen.map(({q,rank,source,duration,sampled})=>boxD(titleD(q.stem),hint(T('源题 ','From ')+'#'+(source.i+1)+' · '+stateNames150()[source.kind]+' · '+T(['未练同考点','原题重练','同类复习'],['New transfer','Retry','Review'])[rank]+' · '+topics(q).join('/')+' · '+(source.a.reasons150||[]).join(' ')+' · '+duration+' min · '+(sampled?T('历史均值','Past mean'):T('手动估算','Estimate'))),xn('swap150',T('换题','Swap'),q.id))).join('');
  acts.begin150=()=>{
   if(get('run'))return note(T('请先完成当前模考','Finish the active exam first'));
   const start=now(),qs=chosen.map(x=>x.q);
   startRun150({id:uid(),title:T('考后补练','Follow-up'),exam150:listD('mockReports').find(m=>m.id===id)?.exam150,follow150:{source:id,label,links181:chosen.map(r=>({id:r.q.id,source:r.source.a.questionId,index:r.source.i})),original:chosen.filter(r=>r.rank===1).map(r=>r.q.id)},ids:qs.map(q=>q.id),points:qs.map(q=>q.points60||1),start,end:start+mins*60000,i:0,spent:qs.map(()=>0),a:qs.map(()=>[]),flags:[]},qs)
  }
 };
 $('#duration150').oninput=$('#cost150').oninput=draw;acts.draw150=()=>{omit.clear();draw()};acts.swap150=k=>{omit.add(k);draw()};draw()
};
function startRun150(r,qs){
 if(!storeData(d=>{(d.examPapers150??=[]).push({id:r.id,roster141:seal141(qs,r.id,d.media141??=[]),at:r.start})}))return;
 put('run',r);examOpen()
}

acts.vocab150=id=>{
 const T=trD,doc=id.startsWith('doc:'),rows=doc?[]:result150(id);
 const docs=new Set(doc?[id.slice(4)]:[source150(id)?.doc,...rows.map(x=>x.q?.origin60?.id)].filter(Boolean));
 const entries=words().flatMap(w=>(w.contexts120||[]).filter(c=>docs.has(c.id)).map(c=>({w,c})));
 const count=type=>rows.filter(x=>x.a.result==='wrong'&&(x.a.errorClass150||'subject')===type).length;
 panel(T('复习生词','Review vocabulary'),hint(set(entries.map(x=>x.w.id)).length+T(' 词 · 语境 ',' words · contexts ')+entries.length)+
 (doc?'':row(xn('backReport150',T('返回报告','Back to report'),id),xn('inspect150',T('纠正分类','Reclassify'),JSON.stringify([id,-1])))+
 hint(T('词义失分题 ','Vocabulary errors ')+count('word')+T(' · 学科失分题 ',' · Subject errors ')+count('subject')))+
 (entries.map(({w,c},i)=>{
  const masked=String(c.sentence||'').replace(/[a-zA-Z'-]+/g,x=>x.toLowerCase()===w.word.toLowerCase()?'______':x);
  return boxD(titleD(masked),row(xn('jump120',c.name+' · P'+c.page,c.id+':'+c.page)),fieldD('guess150_'+i,T('填入单词','Missing word'),'','text','autocomplete="off" autocapitalize="off"'),
   row(primary('check150',T('核对','Check'),i),xn('speak150',T('发音','Listen'),i)),'<div id="grade150_'+i+'"></div>')
 }).join('')||hint(T('请在资料的本页查词中收藏单词。','Save words from the page dictionary first.'))),'vocab150');
 const rated=new Set();
 acts.speak150=i=>{
  if(!window.speechSynthesis?.getVoices().some(v=>v.lang.startsWith('en')&&v.localService))return note(T('未安装离线英语语音包','No offline English voice'));
  const a=new SpeechSynthesisUtterance(entries[i].w.word);a.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('en')&&v.localService);speechSynthesis.speak(a)
 };
 acts.check150=i=>{
  const {w}=entries[i],ok=valD('guess150_'+i).toLowerCase()===w.word.toLowerCase();
  $('#grade150_'+i).innerHTML=titleD((ok?'✓ ':'× ')+w.word)+hint(w.preferredMeaning||w.meaning)+
  (rated.has(w.id)?hint(T('本轮已复习','Reviewed')):row(...T(['重来','困难','良好','简单'],['Again','Hard','Good','Easy']).map((label,k)=>xn('rate150',label,i+':'+(k+1)))))
 };
 acts.rate150=key=>{
  const [i,rating]=key.split(':'),{w,c}=entries[i];
  if(rated.has(w.id))return note(T('本轮已复习','Reviewed'));
  if(storeData(d=>{
   const item=d.words.find(x=>x.id===w.id),at=now();
   item.lastReviewedAt=at;scheduleMemory(item,+rating,at);
   (item.history??=[]).push({at,rating:+rating===1?2:0,queueKind:'review',source:'context150'});
   (item.contextReviews150??=[]).push({at,rating:+rating,id:c.id,page:c.page})
  })){rated.add(w.id);acts.check150(i)}
 }
};
learningFields.word.push('contextReviews150');
