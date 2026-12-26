// Positions belong to the sealed roster of one sitting, never to live membership.
// Large inline images are interned once, while PDFs remain in the document store.
portableCollections.push('media141');
function seal141(qs,round,media){
 const counts=new Map(),index=new Map(media.map(o=>[o.src,o.id]));
 function intern(src){
  if(!index.has(src)){const id=uid();media.push({id,src});index.set(src,id)}
  return index.get(src)
 }
 return qs.map(q=>{
  const n=(counts.get(q.id)||0)+1;counts.set(q.id,n);
  const item={id:q.id,slot141:JSON.stringify([round,q.id,n])};
  for(const k of ['status','type','originalType','proof','stem','answer','options','explanation','knowledge','subject','chapter','origin60','points60','number60','parts80','code','set52','answerMode','tolerance','approx','answerType','aliases','answerRules','tags','rubric','marked','favorite','alternatives','grading'])if(q[k]!=null)item[k]=structuredClone(q[k]);
  item.figures141=bankImages(q).map(intern);
  item.solutions141=(q.answerImages||[]).map(intern);
  return item
 })
}
function frozen141(s){
 const media=new Map(listD('media141').map(x=>[x.id,x.src]));
 return s.roster141.map(q=>({...q,images:q.figures141.map(k=>media.get(k)).filter(Boolean),answerImages:q.solutions141.map(k=>media.get(k)).filter(Boolean)}))
}
function legacy141(s){
 const T=trD,allRows=s.roundId?state.attempts.filter(a=>a.roundId===s.roundId&&a.original120):[];
 const count=Math.max(allRows.length,0,...['answers','marks','anchors'].flatMap(k=>Object.keys(s[k]||{}).map(i=>+i+1)));
 const candidates=allRows.map(a=>queryQ(a.questionId)||{id:a.questionId,stem:T('原题缺失','Missing question')});
 const choices=[...new Map([...candidates,...state.questions].map(q=>[q.id,q])).values()];
 const indices=Array.from({length:Math.min(Math.max(count,s.submitted?0:members52(s.group).length),1000)},(_,i)=>i);
 const matches=indices.map(i=>allRows.filter(a=>JSON.stringify(a.answer||[])===JSON.stringify(s.answers[i]||[])&&(a.originalResult||a.result)===s.marks[i]));
 const sure=!!indices.length&&matches.every(r=>r.length===1)&&new Set(matches.map(r=>r[0].id)).size===indices.length;
 panel(T('旧卷对应关系待核对','Verify legacy answers'),hint(T('旧版未保存题面版本。只提示有唯一作答证据的题号，当前题面仅供参考。不重算历史成绩。','No historic wording available. Only unambiguous answer matches are suggested. Scores are preserved.'))+
 indices.map(i=>boxD(titleD('#'+(i+1)+' · '+(s.answers[i]||[]).join(' ')+' · '+(s.marks[i]||'—')),pickD('bind141'+i,T('对应原题','Question'),[['','—'],...choices.map(q=>[q.id,q.id+' · '+(q.stem||'').slice(0,65)])],sure?matches[i][0].questionId:''))).join('')+
 row(primary('accept141',T('确认对应','Confirm mapping')),xn('library120',T('查找原件','Find original')),xn('new141',T('用新版重新开始','Start current edition'))),'legacy141');
 acts.new141=()=>sheet120(s.doc,s.group,true);
 acts.accept141=()=>{
  const ids=indices.map(i=>valD('bind141'+i)),qs=ids.map(id=>choices.find(q=>q.id===id));
  if(!ids.length||ids.some(id=>!id)||new Set(ids).size!==ids.length)return note(T('请逐一核对，不能留空或重复','Check empty or repeated entries'));
  if(count>1000)return note(T('请先备份并分批核对','Back up before reviewing large sets'));
  const mapped={...s,legacy141:true,roundId:s.roundId||uid()},media=[];
  mapped.roster141=seal141(qs,mapped.roundId,media);
  if(s.submitted)mapped.roster141.forEach((q,i)=>{
   const a=allRows.find(x=>x.questionId===q.id);q.points60=a?.points60;q.answer=[];q.explanation=T('旧版未保存标准答案','Original key unavailable');q.attempt141=a?.id
  });
  if(storeData(d=>{
   (d.media141??=[]).push(...media);

   const pos=d.sheets120.findIndex(x=>x.id===s.id);
   if(pos<0||d.sheets120[pos].roster141)throw Error('Conflict');
   d.sheets120[pos]={...mapped,previous141:s,updatedAt:now()}
  }))acts.resume120(s.id)
 }
}
function trace141(s,qs){
 const T=trD;
 acts.unbind141=()=>{
  if(!s.previous141)return;
  if(storeData(d=>{
   const j=d.sheets120.findIndex(x=>x.id===s.id);
   if(j<0)throw Error('Conflict');
   if(!s.submitted)d.sheets120.push({...d.sheets120[j],id:uid(),previous141:null});
   d.sheets120[j]=s.previous141
  }))acts.paper120()
 };
 acts.read141=i=>{
  const q=qs[i];
  panel('#'+(+i+1)+' · '+(s.title141||'PDF'),titleD(q.stem)+tex50((q.options||[]).map(o=>o.id+' · '+o.text).join('\n'))+
   [...q.images,...q.answerImages].map(src=>'<img style="max-width:100%" src="'+E(src)+'">').join('')+
   hint(T('作答','Response')+' · '+(s.answers[i]||[]).join(' '))+hint(T('答案','Key')+' · '+(q.answer||[]).join(' '))+tex50(q.explanation||'')+
   row(xn('resume120',T('返回原卷','Back'),s.id),q.origin60?xn('file120',T('讲义','Source'),q.origin60.id):''),'read141')
 };
 return (s.legacy141?hint(T('旧题面仅供参考，历史分数保留','Legacy text for reference only'))+(s.previous141?xn('unbind141',T('撤销对应','Undo mapping')):''):'')+
  (qs.some(q=>q.images.length<q.figures141.length||q.answerImages.length<q.solutions141.length)?hint(T('题图缺失，请从备份找回','Missing images. Restore backup.'))+xn('space60',T('备份','Backups')):'')
}
