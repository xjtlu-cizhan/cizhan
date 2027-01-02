// Shared form controls. Text from files, users and providers is always escaped.
const trD=t90,fieldD=(id,label,value='',type='text',attr='')=>'<label>'+E(label)+'<input id="'+id+'" type="'+type+'" value="'+E(value)+'" '+attr+'></label>',
 areaD=(id,label,value='',rows=3)=>'<label>'+E(label)+'<textarea id="'+id+'" rows="'+rows+'">'+E(value)+'</textarea></label>',
 pickD=(id,label,pairs,val)=>'<label>'+E(label)+'<select id="'+id+'">'+pairs.map(([k,v])=>'<option value="'+E(k)+'" '+(String(val)===String(k)?'selected':'')+'>'+E(v)+'</option>').join('')+'</select></label>',
 checkD=(id,label,on=false)=>'<label class="xcheck"><input id="'+id+'" type="checkbox" '+(on?'checked':'')+'>'+E(label)+'</label>',
 valD=k=>$('#'+k,dlg).value.trim(),gridD=(...h)=>'<div class="gridD">'+h.join('')+'</div>',
 boxD=(...h)=>'<article class="xbox">'+h.join('')+'</article>',titleD=t=>'<h3>'+E(t)+'</h3>',
 listD=k=>state[k]||[],tokensD=s=>set(String(s||'').split(/[，,、\n]/).map(x=>x.trim()).filter(Boolean)),
 useD=(k,item)=>storeData(d=>{const items=d[k]??=[],i=items.findIndex(x=>x.id===item.id);item.updatedAt=now();if(i<0)items.push(item);else items[i]=item}),
 qD=()=>state.questions.filter(q=>live50(q)&&!q.referenceOnly),
 questionButton=q=>xn('detail110',(q.stem||q.type).slice(0,65),q.id),
 emptyD=()=>hint(trD('暂无记录','No records yet')),
 workLinks=[['blue110','智能组卷','Build an exam'],['review110','更多复习','More reviews'],['map110','知识地图','Topic map'],['lex110','词汇精练','Vocabulary']];
portableCollections.push('plans110','nodes110');
learningFields.word.push('depth110');learningFields.question.push('diff50','chapter','origin60','variant110');
const sample110={name:'',sub:'',scope:'',n:22,mins:120,total:100,ratio:'30/50/20',include:true,recent:0,parts:[['选择',18,4],['解答',4,7]]};
function section110([type,n,p]){
 const types=set(['选择','解答',...qD().map(q=>q.type),type]);
 return '<div class="sectD"><select aria-label="Type">'+options(types,type)+'</select><input type="number" min="1" aria-label="Count" value="'+E(n)+'"><input type="number" min="0.01" step="any" aria-label="Points" value="'+E(p)+'">'+xn('cut110','−')+'</div>'
}
acts.cut110=(_,b)=>b.parentElement.remove();
acts.add110=()=>$('#sect110').insertAdjacentHTML('beforeend',section110(['单选',1,1]));
function blueprint110(t=sample110){
 const T=trD;
 panel(T('智能组卷','Exam builder'),
 row(...listD('plans110').map(a=>xn('blue110',a.name,a.id)),xn('blue110',T('新模板','New template')))+
 gridD(fieldD('name110',T('模板 / 试卷名','Name'),t.name),pickD('sub110',T('学科','Subject'),[['',T('全部','All')],...set(qD().map(q=>q.subject)).map(s=>[s,s])],t.sub),
 fieldD('scope110',T('章节或考点 · 逗号分隔','Chapters or topics'),t.scope),fieldD('recent110',T('排除最近几天 · 0 不排除','Exclude past days (0 = none)'),t.recent,'number'),
 fieldD('n110',T('题量','Questions'),t.n,'number'),fieldD('total110',T('总分','Total points'),t.total,'number'),fieldD('mins110',T('分钟','Minutes'),t.mins,'number'),fieldD('ratio110',T('基础 / 中等 / 较难 %','Easy / medium / hard %'),t.ratio))+
 checkD('include110',T('允许错题','Include past mistakes'),t.include)+titleD(T('题型　 /　 数量　 /　 每题分值','Type / count / points each'))+
 '<section id="sect110">'+t.parts.map(section110).join('')+'</section>'+row(xn('add110','＋'),xn('save110',T('保存模板','Save template')),primary('preview110',T('预览 / 重抽','Preview / redraw')))+
 '<div id="pool110"></div>','blue110');
 const read=()=>{
  const f={id:t.id||uid(),parts:all('#sect110>div').map(s=>[s.children[0].value,+s.children[1].value,+s.children[2].value]),include:$('#include110').checked};
  for(const k of ['name','scope','sub','ratio','n','total','mins','recent'])f[k]=['n','total','mins','recent'].includes(k)?+valD(k+'110'):valD(k+'110');
  const r=f.ratio.split(/[,，/／]/).map(Number);
  if(![f.n,f.mins,f.recent,...f.parts.map(a=>a[1])].every(Number.isInteger)||f.mins<1||f.mins>360||f.n<1||f.n>200||f.recent<0||f.parts.some(a=>a[1]<1||a[2]<=0)||f.parts.reduce((n,a)=>n+a[1],0)!==f.n||Math.abs(f.parts.reduce((n,a)=>n+a[1]*a[2],0)-f.total)>1e-6)throw Error(T('请核对题量、时长与总分','Check counts, minutes and total points'));
  if(r.length!==3||r.some(x=>!(x>=0))||r.reduce((a,b)=>a+b,0)!==100)throw Error(T('难度比例合计应为 100','Percentages must sum to 100'));
  const ideal=r.map(x=>x*f.n/100),targets=ideal.map(Math.floor);
  for(const i of [0,1,2].sort((a,b)=>ideal[b]%1-ideal[a]%1).slice(0,f.n-targets.reduce((a,b)=>a+b)))targets[i]++;
  return {...f,targets}
 };
 $('.xbody',dlg).oninput=()=>$('#pool110').replaceChildren();
 acts.save110=()=>{const a=read();if(!a.name)return note(T('请填写模板名称','Name required'));if(useD('plans110',a))blueprint110(a)};
 acts.preview110=()=>{
  const f=read(),diff=difficulty50(),past=new Set(state.attempts.filter(a=>(!f.include&&a.result==='wrong')||(f.recent&&day(a.at)>=shiftDay(today(),1-f.recent))).map(a=>a.questionId));
  const keys=tokensD(f.scope),seen=new Set(),counts=[0,0,0];let excluded=0,duplicates=0,unknown=0;
  const pool=wordShuffle(qD()).filter(q=>{
   if(f.sub&&q.subject!==f.sub||keys.length&&!keys.some(k=>[q.chapter,...topics(q)].some(s=>s?.includes(k))))return false;
   if(past.has(q.id)){excluded++;return false}
   const sig=JSON.stringify([q.stem?.trim(),q.options,bankImages(q)]);
   if(seen.has(sig)){duplicates++;return false}seen.add(sig);return true
  });
  // Augmenting paths let a flexible section yield scarce questions to a narrower one.
  const slots=f.parts.flatMap(([type,n,p],part)=>Array.from({length:n},()=>({type,p,part})));
  const bins=new Map(),matches=[];
  for(const q of pool){
   const d=['基础','中等','较难'].indexOf(q.diff50||diff(q));if(d<0){unknown++;continue}
   const key=q.type+'-'+d;if(!bins.has(key))bins.set(key,{type:q.type,d,qs:[]});bins.get(key).qs.push(q)
  }
  const edges=new Map(),source={},sink={};
  function edge(a,b,n){const x={to:b,n},y={to:a,n:0};x.rev=y;y.rev=x;for(const [k,e] of [[a,x],[b,y]]){if(!edges.has(k))edges.set(k,[]);edges.get(k).push(e)}return x}
  const limits=f.targets.map(n=>{const o={};edge(o,sink,n);return o});
  for(const b of bins.values())edge(b,limits[b.d],b.qs.length);
  for(const s of slots){edge(source,s,1);for(const b of bins.values())if(s.type===b.type||s.type==='选择'&&['单选','多选'].includes(b.type)||s.type==='解答'&&['简答','解答题','解答','计算','综合'].includes(b.type))edge(s,b,1)}
  function augment(a,visited){if(a===sink)return true;visited.add(a);for(const e of edges.get(a)||[])if(e.n&&!visited.has(e.to)&&augment(e.to,visited)){e.n--;e.rev.n++;return true}return false}
  while(augment(source,new Set())){}
  const deficits=f.parts.map(a=>a[1]);
  for(const s of slots){const b=edges.get(s).find(e=>e.to.qs&&e.rev.n)?.to;if(b){counts[b.d]++;deficits[s.part]--;matches.push({...s,q:b.qs.pop()})}}
  const ok=matches.length===f.n;
  $('#pool110').innerHTML=boxD(titleD(matches.length+' / '+f.n+' · '+matches.reduce((n,x)=>n+x.p,0)+' / '+f.total+' · '+f.mins+' min'),
    hint(T('难度实选','Actual mix')+' '+counts.join(' / ')+' · '+T('目标','Target')+' '+f.targets.join(' / ')),
    hint(T('已排除 / 去重 / 未评难度','Excluded / duplicates / unrated')+' '+[excluded,duplicates,unknown].join(' / ')),
    ok?row(primary('make110',T('生成试卷','Create paper')),xn('mock110',T('开始模考','Start exam'))):hint(T('缺口 · 调整题型、难度或范围','Shortfall · adjust sections, difficulty or scope')+' · '+deficits.map((n,i)=>f.parts[i][0]+' '+n).join(' / ')))+
   matches.map((x,i)=>hint((i+1)+'. '+x.type+' · '+x.p+' pts · '+x.q.stem)).join('');
  function make(start){
   if(!ok)return;
   const g={id:uid(),name:f.name||T('自测','Quiz')+' '+today(),mins110:f.mins};
   const map=new Map(matches.map((x,i)=>[x.q.id,{p:x.p,i}]));
   if(storeData(d=>{for(const q of d.questions){const x=map.get(q.id);if(x)linkPaper(q,{...g,score110:x.p},x.i)}})){
    render();return start?acts.timed60(g.id):acts.manage60(g.id)
   }
  }
  acts.make110=()=>make(false);acts.mock110=()=>make(true)
 }
}
acts.blue110=id=>blueprint110(listD('plans110').find(x=>x.id===id));
// Only evaluated attempts are evidence. Repeated recall of one item is capped.
const gradedD=a=>['correct','wrong'].includes(a.result), logsD=id=>state.attempts.filter(a=>a.questionId===id).sort((a,b)=>a.at-b.at);
const weak141=p=>Number.isFinite(p)&&p<55;
function evidence110(rows){
 const scored=rows.filter(a=>gradedD(a)&&a.errorClass150!=="word"),n=scored.length,wrong=scored.filter(a=>a.result==='wrong'),seconds=Math.round(scored.reduce((t,a)=>t+(Number.isFinite(a.elapsed)?Math.max(0,a.elapsed):0),0)/1000);
 const percent=n<3?null:Math.max(0,Math.round(100*(n-wrong.length)/n-Math.min(12,wrong.length*2)));
 return {n,wrong,percent,scored,seconds}
}
function interval110(q,n,t,base,rows){
 const e=evidence110(rows);
 if(e.n<3)return base;
 const days=(t-(q.notebookReviews?.at(-1)?.at||t))/86400000;
 return Math.max(1,Math.round(base*(.45+e.percent/125)*(days>base*2?.8:1)*(e.scored.at(-1).result==='wrong'?.5:1)))
}
function metricD(rows){
 const {n,wrong,percent,scored,seconds}=evidence110(rows);
 const status=!n?0:percent==null?1:weak141(percent)?2:percent<80||new Set(scored.filter(a=>a.result==='correct').map(a=>a.questionId)).size<2?3:4;
 const reason=!n&&rows.length?trD('未判分','Not graded'):n===1&&wrong.length?trD('首次错误','First error'):'';
 return E(reason)+' <b class="metricD m'+status+'">'+trD(['未学习','数据不足','薄弱','需巩固','已掌握'],['Unstudied','Insufficient data','Weak','Consolidate','Mastered'])[status]+'</b>'+
 hint(trD('已判 '+n+' 次，错 '+wrong.length+' 次',n+' graded · '+wrong.length+' incorrect')+(seconds?' · '+seconds+' s':''))+
 (percent==null?hint(trD('少于 3 次判分，继续积累样本。','At least 3 graded attempts needed.')):
 '<details><summary>'+trD('掌握度估算 ','Estimated mastery ')+percent+'%</summary>'+
 hint(trD('答对 ','Correct ')+(n-wrong.length)+'/'+n+' · '+trD('正确率 ','Accuracy ')+Number((100*(n-wrong.length)/n).toFixed(1))+'% · '+
 trD('错 '+wrong.length+' 次扣 '+Math.min(12,wrong.length*2)+' 个百分点（最多扣 12，最低为 0）',wrong.length+' errors deduct '+Math.min(12,wrong.length*2)+' points (cap 12, floor 0)'))+'</details>')
}
const reasons110=()=>trD(['今日到期','本周高频错题','考前重点','长期未复习','反复做错'],['Due today','Frequent this week','Exam priorities','Long overdue','Repeated mistakes']);
function pending171(q,logs){
 const list=q.notebookReviews||[];
 for(let i=list.length-1;i>=0;i--){
  const task=list[i];
  if(task.source==='retest150'){
   if(logs.some(a=>gradedD(a)&&a.roundId!==task.retest&&(a.assessedAt||a.at)>task.at))return null;
   const kind=task.reason171??logs.filter(a=>a.roundId===task.retest).map(category150)[0];
   return {day:list.at(-1).day,kind}
  }
  // Some previous ratings inherited the manual date source. They still complete a task.
  if(task.rule||!['manual','手动安排'].includes(task.source))break
 }
 return null
}
function reviewPool110(key){
 const index=new Map();
 for(const a of state.attempts){if(!index.has(a.questionId))index.set(a.questionId,[]);index.get(a.questionId).push(a)}
 if(+key===0){
  const due=new Map(mistakeEntries().filter(deskReviewDue).map(r=>[r.q.id,r]));
  return qD().flatMap(q=>{
   const task=pending171(q,index.get(q.id)||[]),row=due.get(q.id);
   if(task&&task.day<=today())return [{q,retest:true,reason:task.day+' · '+trD('回测','Retest ')+(stateNames150()[task.kind]||'')}];
   if(!row)return [];
   const last=q.notebookReviews?.at(-1);
   return [{q,reason:last&&last.at>=row.last.at?last.day+' · '+last.rating:day(row.last.at)+' · '+(row.errors.length===1?trD('首次错误','First error'):trD('再次答错','Incorrect again'))}]
  })
 }
 return qD().flatMap(q=>{
  const e=evidence110(index.get(q.id)||[]),last=q.notebookReviews?.at(-1),due=last?.day||day(e.wrong.at(-1)?.at),week=e.wrong.filter(a=>day(a.at)>=shiftDay(today(),-6)).length;
  const priority=[q.favorite&&trD('收藏','Favorite'),q.marked&&trD('主动标记','Flagged'),weak141(e.percent)&&trD('薄弱','Weak')].filter(Boolean).join(' · ');
  if(!e.wrong.length&&!(+key===2&&priority))return [];
  const reason=[due<=today()&&due+(e.n===1&&e.wrong.length?trD(' · 首次错误',' · First error'):''),week>=2&&week,priority,day(last?.at||e.scored.at(-1)?.at)<=shiftDay(today(),-14)&&'≥ 14 d',e.wrong.length>=2&&e.wrong.length][key];
  return reason?[{q,reason}]:[]
 })
}
acts.review110=(key='0')=>{
 const items=reviewPool110(+key),name=reasons110()[+key];
 panel(trD('复习队列','Review queue'),row(...reasons110().map((s,i)=>(i==key?primary:xn)('review110',s,i)))+
 titleD(name+' · '+items.length)+(items.length?primary('reviewStart110',trD('生成练习卷','Make practice paper')):emptyD()+xn('blue110',trD('调整筛选','Change filters')))+
 [false,true].map(flag=>{
  const rows=items.filter(r=>!!r.retest===flag);
  return (rows.length&&+key===0?titleD((flag?trD('回测任务','Retest'):trD('错题待复习','Mistakes due'))+' · '+rows.length):'')+
   rows.map(({q,reason})=>boxD(hint(name+' · '+reason),questionButton(q))).join('')
 }).join(''),'review110');
 acts.reviewStart110=()=>groupD(name,items.map(r=>r.q),true)
};
function groupD(name,qs,review181=false){
 if(!qs.length)return;
 const g={name,id:uid(),review181},order=new Map(qs.map((q,i)=>[q.id,i]));
 if(storeData(d=>{for(const q of d.questions)if(order.has(q.id))linkPaper(q,g,order.get(q.id))})){render();acts.openSet52(g.id)}
}
let returnD;
acts.detail110=(id,button,scope171)=>{
 const q=queryQ(id);if(!q||mode==='exam')return;
 if(mode==='set52'){
  if(!flush160())return;
  returnSet160={id:$('[data-x=submit52]',dlg).dataset.id,qid:id,y:dlg.scrollTop,notes:true}
 }
 const scope=returnSet160?.id,hidden=scope&&inPaper(q,scope);
 const keyBox=boxD(titleD(trD('标准答案','Answer key')),tex50((q.answer||[]).join(' / ')),tex50(q.explanation));
 const allLogs=logsD(id),e=evidence110(allLogs),next=q.notebookReviews?.at(-1)?.day,keys=new Set(topics(q));
 const node=scope171?.node,bank=qD().filter(x=>x.id!==id);
 const related=bank.filter(x=>x.subject===q.subject&&(node?scope171.ids.has(x.id)&&(!node.chapter170||x.chapter===node.chapter170)&&matchesTopic170({...node,questions:[]},x):topics(x).some(t=>keys.has(t))));
 const extras=bank.filter(x=>(!scope171?.view?.paper||inPaper(x,scope171.view.paper))&&!related.includes(x)&&(x.variant110===id||q.variant110===x.id||node?.questions?.includes(x.id)&&scope171.ids.has(x.id)));
 const wrong=new Set(state.attempts.filter(x=>x.result==='wrong').map(x=>x.questionId));
 const transfer=e.scored.length>=2&&e.scored.slice(-2).every(a=>a.result==='correct');
 const sample=set([allLogs[0],allLogs[1],allLogs.at(-1)]).filter(Boolean);
 panel(trD('原题与迁移','Question & transfer'),titleD(q.stem)+metricD(allLogs)+
 hint(trD('下次复习','Next review')+' · '+(next||'—'))+gridD(fieldD('due110',trD('改期','Reschedule'),next,'date'),pickD('dif110',trD('难度','Difficulty'),['未评','基础','中等','较难'].map(v=>[v,v]),q.diff50))+
 row(xn('date110',trD('保存','Save')),xn('open50',trD('重练','Retry'),id),xn('map110',trD('知识地图','Map')),acts.ask130?xn('ask130','AI',id):'')+
 titleD(trD('首次 / 第二次 / 最近','First / second / latest'))+
 gridD(...sample.map(a=>boxD(hint(day(a.at)+' · '+a.result),tex50((a.answer||[]).join(', ')),hint(a.scratch110||''),gradedD(a)?hint(earned80(a,a.points60||1)+' / '+(a.points60||1)):'',a.ink50?xn('pastInk',trD('笔迹','Ink'),a.id):'')))+
 hint(q.reflection100?.note||'')+(hidden?'<details class="peek171"><summary>'+trD('查看答案和解析 · 正确时需自评','Reveal solution · self-check required')+'</summary>'+keyBox+'</details>':keyBox)+
 titleD(transfer?trD('已连续答对，换一道题检验','Try another question to check transfer'):trD('同考点与变式','Related problems'))+
 row(related.length?primary('transfer110',trD('专项练习','Topic drill')):hint(trD('当前范围暂无同科换题','No other problems in scope')),...related.slice(0,30).map(x=>xn('nextDetail171',(wrong.has(x.id)?'⚑ ':'')+(x.stem||'').slice(0,45),x.id)))+
 (extras.length?row(...extras.slice(0,30).map(x=>xn('extra171',(node?.questions?.includes(x.id)?trD('手动关联','Linked'):trD('变式','Variant'))+' · '+x.subject+' · '+x.stem.slice(0,22),x.id))):'')+
 row(...listD('studyCards').filter(c=>c.questionId===id||[...keys].some(k=>(c.front+c.back).includes(k))).map(c=>xn('findCard50',c.front,c.id)),xn('linkCard110',trD('关联卡片','Link a card')),acts.links120?acts.links120(id):q.origin60?xn('origin60','PDF',id):''),'detail110');
 if(scope171?.view){
  const back=action160('restoreMap180',trD('返回','Back to ')+scope171.view.name);
  back.mapView=scope171.view;$('.xbody',dlg).prepend(back)
 }
 if(hidden)markPeek160($('.peek171',dlg),scope,id);
 acts.nextDetail171=k=>acts.detail110(k,null,scope171);
 acts.extra171=k=>{const item=extras.find(x=>x.id===k);if(item)groupD(item.subject,[item])};
 acts.linkCard110=()=>panel(trD('关联卡片','Link card'),row(...listD('studyCards').map(c=>xn('attach110',c.front,c.id)))+xn('cards',trD('复习卡片','Cards')),'link110');
 acts.attach110=k=>{if(storeData(d=>d.studyCards.find(c=>c.id===k).questionId=id))acts.detail110(id,null,scope171)};
 acts.transfer110=()=>{returnD=id;groupD(topics(q).join(' / '),related.slice(0,15))};
 acts.date110=()=>{const date=valD('due110'),diff=valD('dif110');if(storeData(d=>{const a=d.questions.find(o=>o.id===id);a.diff50=diff;if(date&&date!==next)(a.notebookReviews??=[]).push({day:date,at:now(),source:'manual',rating:'手动改期'})})){render();acts.detail110(id,null,scope171)}}
};
// Older maps match the topic/chapter name. Generated branches may scope matches
// to a subject or chapter. Explicit links are always kept separately.
const nodesD=()=>listD('nodes110');
function matchesTopic170(node,q){
 if(node.questions?.includes(q.id))return true;
 if(node.kind170&&(node.subject170||'')!==(q.subject||''))return false;
 if(node.kind170==='topic')return (node.chapter170||'')===(q.chapter||'')&&topics(q).includes(node.match170??node.name);
 if(node.subject170&&node.subject170!==q.subject)return false;
 if(node.chapter170&&node.chapter170!==q.chapter)return false;
 const key=node.match170??node.name;
 return node.kind170==='subject'?q.subject===key:node.kind170==='chapter'?q.chapter===key:topics(q).includes(key)||q.chapter===key||(!node.kind170&&(q.subject===key||q.originalSubject===key))
}
const nodeQsD=node=>qD().filter(q=>matchesTopic170(node,q));
acts.lex110=()=>{
 panel(trD('词汇精练','Vocabulary'),fieldD('lexFind',trD('查找词条','Search words'))+'<div id="lexRows"></div>','lex110');
 const draw=()=>$('#lexRows').innerHTML=row(...words().filter(w=>wordKey(w).includes(valD('lexFind').toLowerCase())).slice(0,35).map(w=>xn('depth110',w.word,wordKey(w))));
 $('#lexFind').oninput=draw;draw()
};
function diffD(a,k){
 const typed=Array.from(a.toLowerCase()),key=Array.from(k);
 return '<div class="diffD">'+Array.from({length:Math.max(typed.length,key.length)},(_,i)=>'<span class="'+(typed[i]===key[i]?'good':'bad')+'">'+E(typed[i]||'·')+'<br>'+E(key[i]||'·')+'</span>').join('')+'</div>'
}
acts.depth110=k=>{
 const w=wordV2(k),data=w.depth110||[],ex=data[6]||exampleOf(w)||'',labels=trD(['词根词缀','派生词','同义词','反义词','搭配','易混词对比','例句'],['Roots & affixes','Derived words','Synonyms','Antonyms','Collocations','Confusable words','Example']);
 const i=ex.toLowerCase().indexOf(k);
 panel(trD('挖空与听写','Cloze & dictation'),hint(i<0?w.meaning:ex.slice(0,i)+' ____ '+ex.slice(i+k.length))+
 row(xn('say',trD('播放','Play'),k),xn('info',trD('词条','Entry'),k))+fieldD('spellD',trD('拼写','Spell'))+primary('checkD',trD('检查拼写','Check'))+'<div id="feedbackD"></div>'+
 hint('FSRS · '+(w.nextReview||'—')+' · '+(w.history?.length||0))+
 gridD(...labels.map((l,i)=>fieldD('depthD'+i,l,data[i]||((i===6?ex:i===4?w.phrases:'')||''))))+primary('saveD',trD('保存词条','Save')),'depth110');
 acts.saveD=()=>{if(storeData(d=>wordV2(k,d).depth110=labels.map((_,i)=>valD('depthD'+i))))acts.depth110(k)};
 acts.checkD=()=>{$('#feedbackD').innerHTML=diffD(valD('spellD'),k)+row(...trD(['忘记','困难','记得','轻松'],['Again','Hard','Good','Easy']).map((v,i)=>xn('rateD',v,i+1)))};
 acts.rateD=n=>{if(rate(wordV2(k),+n))acts.depth110(k)}
};
function hub110(hero){
 const percent=progress().percent,group=hero.parentElement;
 $('strong',hero).style.setProperty('--arc',percent*3.6+'deg');
 hero.insertAdjacentHTML('afterend','<section class="hubD">'+workLinks.map(([a,zh,en])=>xn(a,trD(zh,en))).join('')+'</section>');
 const layout=get('layout110',{}),prefs=$('[data-x=prefs]',group);
 const layoutButton=xn('layout110',trD('布局','Layout'));
 // The layout entry must remain available even when its host task list is hidden.
 if(prefs&&!layout.hide?.includes('.tasks90'))prefs.insertAdjacentHTML('beforebegin',layoutButton);
 else hero.insertAdjacentHTML('afterend','<div class="section90" style="order:-6">'+layoutButton+'</div>');
 const parts=['.resume61','.due100','.hubD','.agenda100','.advice100','.tasks90'];
 const order=(layout.order||parts).filter(k=>parts.includes(k));
 // The agenda and advice can be rendered in the sibling sidebar. Keep the
 // default two-column dashboard, but honor an explicit custom reading order.
 const dashboard=group.closest('#content')||group;
 const modules=order.map(k=>$(k,dashboard));
 if(order.some((k,i)=>k!==parts[i])){
  hero.after(...modules.filter(Boolean))
 }
 for(const [i,el] of modules.entries()){
  if(!el)continue;
  el.style.setProperty('order',i-5,'important');
  if(layout.hide?.includes(order[i]))el.style.setProperty('display','none','important')
 }
 acts.layout110=()=>{
  let order=layout.order||parts,hide=new Set(layout.hide||[]);const names=trD(['继续学习','到期','学习工具','日程','建议','任务'],['Resume','Due','Tools','Schedule','Advice','Tasks']);
  function draw(){panel(trD('首页布局','Home layout'),order.map((k,i)=>row(checkD('vis'+i,names[parts.indexOf(k)],!hide.has(k)),i?xn('upD','↑',i):'')).join('')+primary('applyD',trD('保存','Save')),'layout110')}
  function read(){hide=new Set(order.filter((k,i)=>!$('#vis'+i).checked))}
  acts.upD=i=>{read();order.splice(i-1,0,order.splice(i,1)[0]);draw()};
  acts.applyD=()=>{read();put('layout110',{order,hide:[...hide]});leave()};draw()
 }
}
const openTabsD=[];
function tabD(kind,id,name){
 const items=openTabsD,idx=items.findIndex(x=>x.id===id&&x.kind===kind);
 if(idx<0)items.push({kind,id,name});
 if(items.length>10)items.shift();
 const target=$('.xtop',dlg);
 $('.tabsD',dlg)?.remove();
 target.insertAdjacentHTML('afterend','<div class="tabsD">'+items.map((x,i)=>'<span>'+xn('switchD',x.name.slice(0,20),i,x.id===id?'primary':'')+xn('closeD','×',i)+'</span>').join('')+'</div>');
 acts.switchD=i=>{const x=items[i];if(x&&x.id!==id)acts[x.kind](x.id)};
 acts.closeD=i=>{const x=items.splice(+i,1)[0];if(x.id===id)items.length?acts.switchD(items.length-1):leave();else tabD(kind,id,name)}
}
const origOpenD=acts.openSet52;
acts.openSet52=id=>{
 if(!members52(id).length)return note(trD('试卷不存在','Missing paper'));
 origOpenD(id);if(mode!=='set52')return;
 tabD('openSet52',id,members52(id)[0].set52.name);
 $('.modes70',dlg).insertAdjacentHTML('beforeend','<input id="splitD" type="range" aria-label="Split" min="25" max="72" value="'+get('splitD',52)+'">'+(returnD?xn('returnD',trD('返回原题','Return')):''));
 const update=()=>{const v=+valD('splitD');dlg.style.setProperty('--splitD',v+'%');put('splitD',v)};
 $('#splitD').oninput=update;update();set160(id)
};
acts.returnD=()=>{const id=returnD;returnD=null;acts.detail110(id)};
let undoD=[];
function shelfD(draw){
 const fields=all('#paperSearch60,#subject60,#folder60,#sort60,#stars70',dlg),stateD=get('filters110',{}),selected=new Set();
 for(const el of fields){const v=stateD[el.id];if(v!=null){if(el.type==='checkbox')el.checked=v;else if(!el.options||[...el.options].some(o=>o.value===v))el.value=v}}
 const shelf=$('#shelfRows');
 shelf.insertAdjacentHTML('beforebegin','<div id="toolsD"></div>');
 function tools(){
  $('#toolsD').innerHTML=row(xn('batchD',trD('移动','Move')+' · '+selected.size),xn('deleteD',trD('删除','Delete')),undoD.length?xn('undoD',trD('撤销删除','Undo delete')):'')
 }
 function paint(){
  put('filters110',Object.fromEntries(fields.map(el=>[el.id,el.type==='checkbox'?el.checked:el.value])));draw();tools();
  for(const el of all('article',shelf)){
   const id=$('[data-x=manage60]',el).dataset.id,q=members52(id)[0],img=bankImages(q)?.[0];
   el.insertAdjacentHTML('afterbegin','<label class="coverD"><input type="checkbox" aria-label="Select" '+(selected.has(id)?'checked':'')+'>'+(img?'<img alt="" loading="lazy" src="'+E(img)+'">':'<b>'+E(q.stem.slice(0,36))+'</b>')+'</label>');
   if(img)cover140($('img',el),q.id+':'+img.length);
   const check=$('input',el);
   check.onchange=()=>{if(check.checked)selected.add(id);else selected.delete(id);tools()};
   const menu=()=>{if(!check.checked)check.click();el.classList.toggle('swipeD');$('#toolsD').scrollIntoView({block:'nearest'})};
   el.oncontextmenu=e=>{e.preventDefault();menu()};
   let timer,start;
   el.onpointerdown=e=>{if(e.target.closest('button,input,label'))return;start=e.clientX;timer=setTimeout(()=>{menu();start=null},550)};
   el.onpointermove=e=>{if(Math.abs(e.clientX-start)>12)clearTimeout(timer)};
   el.onpointercancel=()=>{clearTimeout(timer);start=null};
   el.onpointerup=e=>{clearTimeout(timer);if(start!=null&&Math.abs(e.clientX-start)>55)menu();start=null}
  }
 }
 for(const el of fields)el.oninput=paint;
 acts.batchD=()=>{if(!selected.size)return;const gs=groups60();acts.folder80();all('[data-folder80]').forEach(e=>e.checked=selected.has(gs[e.dataset.folder80].id))};
 acts.deleteD=()=>{if(!selected.size||selected.has(get('run')?.set60)||!confirm(trD('移到回收站？','Move to trash?')))return;
 if(storeData(d=>{for(const q of d.questions)for(const id of selected)unlinkPaper(q,id,true)})){undoD=[...selected];render();acts.shelf60()}};
 paint()
}
acts.undoD=()=>{if(!undoD.length)return;if(storeData(d=>{for(const q of d.questions){for(const m of q.removedPapers||[])if(undoD.includes(m.group.id))linkPaper(q,m.group,m.order);q.removedPapers=q.removedPapers?.filter(m=>!undoD.includes(m.group.id))}})){undoD=[];render();acts.shelf60()}};
window.addEventListener('keydown',e=>{if(e.ctrlKey&&e.code==='KeyZ'&&!e.shiftKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&mode==='shelf60'){e.preventDefault();undoD.length?acts.undoD():acts.undo60()}});
