function enhance60(pb,nb,word,screen){
 if(pb?.classList.contains('cd-list')){
  const toggle=$('[data-pb-view]',pb);
  if(toggle&&toggle.textContent==='单题视图')toggle.textContent='全部单题'
 }
 if(screen==='settings')tools($('.cd-settings-search'),xn('space60','空间与备份'));
 const id=$('[data-nb-project]')?.dataset.nbProject||$('#activeQuestion')?.dataset.qid||$('.pb-feedback')?.dataset.question50;
 if(id){
  const q=queryQ(id);
  tools(nb||pb,(q?.origin60?.id?xn('origin60','原文 · 第 '+q.origin60.page+' 页',id):'')+xn('compare60','作答对比',id))
 }
}
const graded60=a=>['correct','wrong'].includes(a.result)&&!a.manual;
const accuracy60=arr=>avg(arr.filter(a=>a.result==='correct').length,arr.length);
const liveQs60=()=>state.questions.filter(live50);
function run60(qs,mistake=false){
 if(!qs.length)return note('当前没有可练习的题目');
 spec={type:mistake?'错题重练':'专项练习'};drill(qs)
}
function errors60(){
 const data=new Map();
 for(const a of state.attempts)if(graded60(a))data.set(a.questionId,a.result==='correct'?0:(data.get(a.questionId)||0)+1);
 return mistakeEntries().map(r=>({...r,streak:data.get(r.q.id)||0})).sort((a,b)=>b.streak-a.streak||a.last.at-b.last.at)
}
acts.review60=()=>{
 const rows=errors60(),due=rows.filter(deskReviewDue),hard=rows.filter(r=>r.streak>=3);
 const reasons=new Map((state.errorLogs||[]).map(x=>[x.id,x.reasons]));
 panel('今日复习',hint('到期 '+due.length+' 题 · 连错三次及以上 '+hard.length+' 题。优先练习连续答错的到期题。')+
 row(due.length?primary('due60','开始复习 · '+Math.min(10,due.length)+' 题'):hint('今天没有到期的错题'),hard.length?xn('hard60','连续答错'):'',xn('map60','按考点复习'))+
 '<div class="xgrid"><select id="bucket60" aria-label="错题范围">'+options(['全部错题','今日到期','连续答错'])+'</select><select id="cause60" aria-label="错因">'+options(['全部错因',...set([...reasons.values()].flat())])+'</select></div><div id="mistakes60"></div>','review60');
 const draw=()=>{
  const b=$('#bucket60'),c=$('#cause60'),list=[rows,due,hard][b.selectedIndex].filter(r=>!c.selectedIndex||reasons.get(r.last.id)?.includes(c.value));
  $('#mistakes60').innerHTML=(list.length?row(xn('filtered60','练习筛选出的 '+list.length+' 题'))+(list.length>40?hint('仅预览前 40 题'):''):hint(rows.length?'这个范围没有错题，可更换筛选条件。':'答错的题会自动出现在这里。'))+list.slice(0,40).map(r=>'<article class="xbox"><small>'+E([...topics(r.q),...(reasons.get(r.last.id)||[])].join(' · '))+' · 连错 '+r.streak+'</small><h3>'+E(r.q.stem.slice(0,90))+'</h3>'+row(xn('compare60','前后对比',r.q.id),xn('causes','标注错因',r.last.id),xn('variants','AI 变式',r.q.id))+'</article>').join('');
  acts.filtered60=()=>run60(list.map(r=>r.q),true)
 };
 $('#bucket60').onchange=$('#cause60').onchange=draw;draw();onClose=()=>delete acts.filtered60
};
acts.due60=()=>run60(errors60().filter(deskReviewDue).slice(0,10).map(r=>r.q),true);
acts.hard60=()=>{$('#bucket60').selectedIndex=2;$('#bucket60').onchange()};
acts.compare60=id=>{
 const q=queryQ(id),allRows=state.attempts.filter(a=>a.questionId===id&&!a.manual&&a.result!=='blank'),first=allRows.find(wasWrongAttempt)||allRows[0],last=allRows.at(-1);
 const card=(title,a)=>'<article class="xbox"><h3>'+title+'</h3>'+(a?hint(day(a.at)+(a.elapsed?' · '+Math.round(a.elapsed/1000)+' 秒':'')+' · '+({correct:'答对',wrong:'答错',ungraded:'待自评'})[a.result])+'<p>'+E(a.answer?.join('、')||a.responseText||'')+'</p>'+row(a.ink50?xn('pastInk','查看手写',a.id)+xn('checkInk60','AI 检查步骤',a.id):''):hint('暂无记录'))+'</article>';
 panel('作答对比','<p>'+tex50(q.stem)+'</p>'+images52(bankImages(q))+'<div class="xgrid">'+card(first&&wasWrongAttempt(first)?'首次答错':'首次作答',first)+card('最近作答',last)+'</div><details><summary>揭晓答案</summary>'+tex50(q.answer?.join('、')||'未录入')+'<p>'+tex50(questionGuidance(q).explanation)+'</p>'+images52(solutionPictures(q))+'</details>'+'<h3>历次作答</h3>'+allRows.slice().reverse().map(a=>card('作答 · '+stamp(a.at),a)+hint((state.errorLogs||[]).find(x=>x.id===a.id)?.reasons?.join('、')||'')).join('')+row(primary('open50','重练',id),xn('like50','同类题',id),xn('variants','AI 变式',id)))
};
acts.checkInk60=async id=>{
 const a=state.attempts.find(a=>a.id===id),q=queryQ(a.questionId);
 const pages=a.ink50.filter(p=>p.length).slice(0,3);
 if(!pages.length)return note('没有手写内容');
 const out=canvas(1000,1200*pages.length),ctx=out.getContext('2d');
 pages.forEach((p,i)=>{const c=canvas(1000,1200);paintInk(c,p);ctx.drawImage(c,0,i*1200)});
 if(!confirm('将发送题干文字和前 '+pages.length+' 页笔迹，需支持视觉的模型。继续？'))return;
 const text=await ai('识别手写步骤，指出首处可能的错误并给出提示。看不清时说明，不猜测。题干文字：'+qtext(q).slice(0,1400),out.toDataURL('image/jpeg',.82),true);
 if(text)panel('AI 检查 · 请核对','<p>'+E(text)+'</p>')
};
acts.aiPaper60=id=>{
 const text=members52(id).map((q,i)=>(i+1)+'. '+qtext(q)+' '+topics(q).join(' / ')).join('\n');
 return aiRead('根据试卷文字分题评估难度、列出考点和时间分配。没有题干时标注资料不足。',text)
};
function mapRows60(){
 const m=new Map(),byId=new Map();
 for(const q of liveQs60()){
  const labels=q.knowledge?.length?q.knowledge:tags60.filter(([,r])=>r.test(q.stem)).map(([t])=>t);
  const keys=set((labels.length?labels:['待分类']).map(t=>practiceSubjectName(q.subject)+' · '+t));byId.set(q.id,keys);
  for(const k of keys){if(!m.has(k))m.set(k,{k,qs:[],a:[]});m.get(k).qs.push(q)}
 }
 for(const a of state.attempts)if(graded60(a))for(const k of byId.get(a.questionId)||[])m.get(k).a.push(a);
 const score=r=>r.a.length?r.a.filter(x=>x.result==='correct').length/r.a.length:2;
 return [...m.values()].sort((a,b)=>score(a)-score(b))
}
acts.map60=()=>{
 const rows=mapRows60(),diff=difficulty50();
 panel('专项训练 · 考点趋势',row(primary('map110',studyText('打开知识地图','Mind map')))+hint('按已判作答正确率排序。没有标签时根据题干关键词归类。前后对比以最近 7 天和此前 7 天计算。')+
 '<div class="xgrid"><select id="diff60" aria-label="难度">'+options(['全部难度','基础','中等','较难','未评'])+'</select><input type="search" id="findTopic60" placeholder="输入学科或考点"></div><div id="skills60"></div>','map60');
 const draw=()=>{
  const d=$('#diff60'),needle=$('#findTopic60').value.trim().toLowerCase(),start=shiftDay(today(),-6),prior=shiftDay(today(),-13);
  const visible=rows.map(r=>({...r,qs:r.qs.filter(q=>!d.selectedIndex||diff(q)===d.value)})).filter(r=>r.qs.length&&r.k.toLowerCase().includes(needle));
  $('#skills60').innerHTML=visible.map(({k,qs,a},i)=>{
   const ids=new Set(qs.map(q=>q.id)),s=a.filter(x=>ids.has(x.questionId));
   return '<article class="xbox"><h3>'+E(k)+'</h3>'+hint(qs.length+' 题 · 已判 '+s.length+' 次 · 正确率 '+accuracy60(s))+'<progress max="'+(s.length||1)+'" value="'+s.filter(x=>x.result==='correct').length+'"></progress>'+hint('上周同期 '+accuracy60(s.filter(x=>day(x.at)>=prior&&day(x.at)<start))+' → 近七天 '+accuracy60(s.filter(x=>day(x.at)>=start)))+row(primary('focus60','专项训练',i))+'</article>'
  }).join('')||hint('暂无匹配考点');
  acts.focus60=i=>run60(visible[i].qs)
 };
 $('#diff60').onchange=$('#findTopic60').oninput=draw;draw();onClose=()=>delete acts.focus60
};
acts.report60=(span='30')=>{
 const n=+span||30,days=Array.from({length:n},(_,i)=>shiftDay(today(),i-n+1)),m=daily(),fits=a=>days.includes(day(a.at)),qs=new Map(state.questions.map(q=>[q.id,q]));
 const a=state.attempts.filter(fits).filter(graded60),timed=a.filter(x=>x.elapsed>0),by=new Map(),times=timed.reduce((s,x)=>s+x.elapsed,0);
 for(const x of timed){const key=qs.get(x.questionId)?.subject||'其他';by.set(key,(by.get(key)||0)+x.elapsed)}
 const rates=days.map(d=>(m.get(d)||[]).reduce((a,b)=>a+b,0)),peak=Math.max(...rates,1),goal=get('target60',85);
 const events=(state.wordPracticeEvents||[]).filter(fits),last=(state.mockReports||[]).at(-1),score=last&&score50(last);
 panel(n===7?'学习周报':'学习月报',row(xn('report60','近七天','7'),xn('report60','近三十天','30'),xn('target60','调整目标'))+
 '<div class="heat60">'+days.map((d,i)=>'<button data-x="day60" data-id="'+d+'" style="background:rgba(15,155,113,'+(.05+.53*Math.sqrt(rates[i]/peak))+')" title="'+d+'">'+d.slice(8)+'</button>').join('')+'</div>'+
 hint('深色表示当天的单词、练习、复习和专注活动更多。点击日期查看明细。')+
 '<h3>已判 '+a.length+' 次 · 正确率 '+accuracy60(a)+'</h3>'+hint('最近模考目标 '+goal+'% · '+(!score?'暂无考试':score.toDo?'请先自评':'实得 '+score.pct+'%，距目标 '+Math.max(0,goal-score.pct)+' 个百分点'))+
 '<h3>分科学习时间</h3>'+hint('仅统计有计时记录的已判题。'+(timed.length?'平均每题 '+Math.round(times/timed.length/1000)+' 秒':'暂无计时记录'))+
 [...by].map(([k,v])=>'<p>'+E(practiceSubjectName(k))+' · '+Math.round(v/60000)+' 分钟 · '+avg(v,times)+'</p>').join('')+
 row(xn('slow60','练习耗时超过 2 分钟的题',n))+
 '<h3>单词回忆</h3>'+hint('共 '+events.length+' 次 · 遗忘或答错 '+events.filter(x=>x.outcome==='wrong').length+' 次')+
 days.filter((_,i)=>i%7===0).map((d,i)=>{const part=events.filter(e=>days.slice(i*7,i*7+7).includes(day(e.at)));return hint(d+' 起 · '+part.length+' 次，答对 '+avg(part.filter(e=>e.outcome==='correct').length,part.length))}).join('')+
 row(primary('map60','薄弱专项'),xn('review60','复习错题'),xn('aiPlan','AI 制定计划'),xn('stats','详细统计')))
};
acts.day60=d=>{const v=daily().get(d)||[0,0,0,0,0];note(d+' · 新词 '+v[0]+' · 复习词 '+v[1]+' · 练习 '+v[2]+' · 错题复习 '+v[3]+' · 专注 '+v[4]+' 分钟')};
acts.slow60=n=>{const ids=new Set(state.attempts.filter(a=>day(a.at)>=shiftDay(today(),1-n)&&a.elapsed>120000).map(a=>a.questionId));run60(liveQs60().filter(q=>ids.has(q.id)))};
acts.target60=()=>{const n=Number(prompt('目标得分率 (%)',get('target60',85)));if(n>0&&n<=100){put('target60',n);acts.report60()}};
acts.space60=async()=>{
 const seq=pageSeq,docs=await catalog60(),size=await navigator.storage?.estimate?.().catch(()=>null);if(seq!==pageSeq)return;
 const mb=n=>(n/1048576).toFixed(1)+' MB',history=await campusDeskSync.idbGet('backup-index')||[];
 if(seq!==pageSeq)return;
 panel('本机空间与备份',hint('浏览器估算占用 '+(size?mb(size.usage):'未知')+' · PDF 原件 '+mb(docs.reduce((s,f)=>s+f.size,0)))+
 row(primary('diagnose101',t90('数据诊断','Diagnostics')),xn('docs60','管理 PDF'),xn('bin50','回收站'),xn('duplicate60','查找重复题'),xn('clean60','清理失效答题草稿'))+
 '<h3>自动备份 · 最近 7 个备份日</h3>'+hint('本机每日生成一份，手动备份单独保留。未提交的草稿、PDF 原件和批注需另行保存。')+
 (deskDB.read(KEY+'-before-1.0')?row(xn('rollback100','恢复升级前学习库')):'')+row(xn('move80','完整备份与恢复（含 PDF）'),primary('backup','导出校验备份'),xn('restore','导入备份'),xn('snapshot60','立即备份'))+
 history.map(h=>'<div class="xline">'+E(h.date)+' · '+mb(h.size)+row(xn('check101',t90('校验与预览','Verify & preview'),h.date),xn('getBackup60','下载',h.date),xn('restore70','恢复',h.date))+'</div>').join('')+
 row(xn('updates','检查更新'),xn('prefs','外观偏好')),'space60')
};
acts.restore70=date=>{close();return campusDeskSync.restoreBackup(date)};
acts.snapshot60=async()=>{await campusDeskSync.createBackup(true);return acts.space60()};
acts.getBackup60=date=>campusDeskSync.downloadBackup(date);
acts.clean60=()=>{
 const ids=new Set(state.questions.map(q=>q.id)),prefix=key+'groupAnswer52.';
 const stale=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&!ids.has(k.slice(prefix.length)));
 if(stale.length&&confirm('删除 '+stale.length+' 份原题已彻底移除的暂存答案？'))for(const k of stale)localStorage.removeItem(k);
 note(stale.length?'已检查失效草稿':'没有失效草稿')
};
acts.duplicate60=async()=>{
 panel('重复题检查',hint('按题干与选项、题图缩略特征查找疑似重复。仅供核对，不会自动删除。')+'<div id="duplicates60"></div>','duplicates60');
 const out=$('#duplicates60'),seen=new Map(),pairs=[],qs=liveQs60();
 for(const [i,q] of qs.entries()){
  if(!out.isConnected)return;
  let sig=signature(q);
  const src=bankImages(q)[0];
  if(src?.startsWith('data:image/')){
   const im=new Image();im.src=src;
   try{await im.decode();const c=canvas(17,16),ct=c.getContext('2d');ct.drawImage(im,0,0,17,16);
    const data=ct.getImageData(0,0,17,16).data;
    let bits='';for(let j=0;j<272;j++)if(j%17!==16)bits+=data[j*4]>data[j*4+4]?'1':'0';
    if(bits.includes('1'))sig='p'+bits
   }catch{}
  }
  if(seen.has(sig))pairs.push([seen.get(sig),q]);else seen.set(sig,q);
  if(i%25===0){out.textContent='已检查 '+(i+1)+' / '+qs.length;await new Promise(r=>setTimeout(r,0))}
 }
 out.innerHTML=hint('疑似重复 '+pairs.length+' 对，显示前 30 对')+pairs.slice(0,30).map(pair=>'<article class="xbox">'+pair.map(q=>'<p>'+E(q.stem.slice(0,100))+'</p>'+images52(bankImages(q).slice(0,1))+row(xn('toBin50','移入回收站',q.id))).join('')+'</article>').join('')
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.shiftKey&&!e.metaKey&&!$('dialog[open]')&&!e.target.closest('input,textarea,[contenteditable]')){
  const act={KeyP:'shelf60',KeyM:'map60',KeyL:'docs60'}[e.code];if(act){e.preventDefault();acts[act]()}
 }
});
