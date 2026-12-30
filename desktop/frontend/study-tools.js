// One bank record, one stable question ID. Extra memberships only carry paper metadata.
const memberships=q=>[...(q.set52?[{group:q.set52,order:q.order60}]:[]),...(q.papers100||[])];
const inPaper=(q,id)=>memberships(q).find(m=>m.group.id===id);
function linkPaper(q,group,order){
 if(inPaper(q,group.id))return;
 if(!q.set52){q.set52=group;q.order60=order}
 else (q.papers100??=[]).push({group,order})
}
function unlinkPaper(q,id,recoverable=false){
 const m=inPaper(q,id);if(!m)return;
 if(recoverable)(q.removedPapers??=[]).push(m);
 q.papers100=(q.papers100||[]).filter(r=>r.group.id!==id);
 if(q.set52?.id===id){
  q.legacyPaper100??=id;
  const next=q.papers100.shift();
  if(next){q.set52=next.group;q.order60=next.order}
  else{delete q.set52;delete q.order60}
 }
}
function paperTrash(){
 const deleted=new Map();
 for(const q of state.questions)for(const m of q.removedPapers||[])deleted.set(m.group.id,m.group.name);
 return [...deleted].map(([id,name])=>row(hint('试卷 · '+name),xn('restorePaper','恢复试卷',id))).join('')
}
acts.removePaper=id=>{
 if(get('run')?.set60===id)return note('请先完成或放弃本卷模考');
 if(confirm('移入回收站？原题、其他试卷和练习记录都会保留。')&&
 storeData(d=>d.questions.forEach(q=>unlinkPaper(q,id,true)))){undoD=[id];render();bin50()}
};
acts.restorePaper=id=>{
 if(storeData(d=>{for(const q of d.questions){
  const m=q.removedPapers?.find(r=>r.group.id===id);if(!m)continue;
  linkPaper(q,m.group,m.order);q.removedPapers=q.removedPapers.filter(r=>r!==m)
 }})){render();bin50();note('已恢复试卷')}
};
acts.combine=()=>{
 const groups=groups60();
 panel('合并试卷',hint('选择两份以上试卷。合并按选卷顺序引用原题，自动跳过重复题。')+
 '<label>新试卷名称<input id="combinedName" maxlength="80"></label>'+groups.map((g,i)=>'<label class="xcheck"><input type="checkbox" data-merge="'+i+'">'+E(g.name)+'</label>').join('')+primary('saveCombined','合并试卷'),'combine');
 const selected=new Set();
 $('.xbody',dlg).onchange=e=>{
  const k=e.target.dataset.merge;if(k!=null)e.target.checked?selected.add(k):selected.delete(k)
 };
 acts.saveCombined=()=>{
  const group={id:uid(),name:$('#combinedName').value.trim()};
  if(selected.size<2||!group.name)return note('请填写卷名并选中至少两份试卷');
  const ids=set([...selected].flatMap(i=>members52(groups[i].id).map(q=>q.id)));
  if(storeData(d=>{
   const index=new Map(d.questions.map(q=>[q.id,q]));
   ids.forEach((id,i)=>linkPaper(index.get(id),group,i))
  })){render();acts.manage60(group.id)}
 }
};
function paperLayout(pb){
 const menu=$('header details',pb);
 if(menu)menu.insertAdjacentHTML('beforeend',xn('combine',t90('合并试卷','Merge papers')));
 const map=new Map();
 for(const a of state.attempts)map.set(a.questionId,Math.max(a.at||0,map.get(a.questionId)||0));
 const groups=new Map();
 for(const q of state.questions)if(live50(q))for(const m of memberships(q)){
  const k=m.group.id;
  groups.set(k,Math.max(groups.get(k)||0,map.get(q.id)||0))
 }
 for(const b of all('.setCard',pb)){
  const last=groups.get(b.dataset.id);
  $('small',b).textContent+=' · '+(last?t90('最近 ','Last ')+day(last):t90('未练习','New'));
  if(get('position100.'+b.dataset.id))$('strong',b).textContent+=' · '+t90('继续','Resume')
 }
}
acts.quickSize=n=>{$('#xcount').value=n;selectSheet()};
function byAccuracy(qs){
 const tally=new Map();
 for(const a of state.attempts)if(graded60(a)){
  const t=tally.get(a.questionId)||[0,0];
  t[0]+=Number(a.result==='correct');t[1]++;tally.set(a.questionId,t)
 }
 const rate=q=>{const r=tally.get(q.id);return r?r[0]/r[1]:2};
 qs.sort((a,b)=>rate(a)-rate(b))
}
function resultSummary(rows){
 const graded=rows.filter(graded60),map=new Map(),first=rows.find(r=>r.roundId);
 const prior=first&&state.attempts.filter(a=>a.roundId&&a.roundId!==first.roundId&&
   (first.set60?a.set60===first.set60:a.source==='mock'&&!a.set60)&&a.at<=first.at&&graded60(a));
 const previous=prior?.filter(a=>a.roundId===prior.at(-1)?.roundId)||[];
 const questions=new Map(state.questions.map(q=>[q.id,q]));
 for(const a of graded){
  const q=questions.get(a.questionId);if(!q)continue;
  for(const t of topics(q)){if(!map.has(t))map.set(t,[]);map.get(t).push(a)}
 }
 return hint('正确率 = 答对 ÷ 已判分（'+graded.length+' 题）。未答与未自评不计入分母。'+(previous.length?'上次 '+accuracy60(previous)+'，本次 '+accuracy60(graded)+'。':''))+
 (map.size?hint([...map].map(([t,a])=>t+' '+accuracy60(a)).join(' · ')):'')+
 (rows.some(a=>a.result==='wrong')?hint('答错的题目已自动收录到错题本。'):'')
}
function answerTools(box,q,scope){
 const scratch='scratch100.'+JSON.stringify([scope,q.id]);
 const details=document.createElement('details');details.className='scratch100';
 details.innerHTML='<summary>文字草稿</summary><textarea aria-label="文字草稿" maxlength="12000">'+E(get(scratch,''))+'</textarea>';
 $('textarea',details).oninput=e=>{e.stopPropagation();try{put(scratch,e.target.value)}catch{note(saveError160())}};
 box.append(details);if(mode!=='exam')details.insertAdjacentHTML('beforebegin',xn('detail110',t90('关联与复盘','Related & compare'),q.id))
 details.insertAdjacentHTML('afterend',xn('toggleSaved',q.favorite?'取消收藏':'收藏本题',q.id))
}
acts.toggleSaved=(id,b)=>{
 if(storeData(d=>{const q=d.questions.find(q=>q.id===id);q.favorite=!q.favorite}))b.textContent=queryQ(id).favorite?'取消收藏':'收藏本题'
};
function mistakeLayout(nb){
 if(nb.classList.contains('cd-list')){
  $('header details:last-child',nb)?.insertAdjacentHTML('beforeend',xn('mistakePaper','按错因与章节组卷'));
  const questions=new Map(state.questions.map(q=>[q.id,q]));
  for(const b of all('[data-nb-open]',nb)){
   const q=questions.get(b.dataset.nbOpen),src=q&&bankImages(q)[0];
   if(src)$('span',b).insertAdjacentHTML('afterbegin','<img loading="lazy" alt="题图" src="'+E(src)+'">')
  }
  return
 }
 const id=$('[data-nb-project]',nb)?.dataset.nbProject,q=id&&queryQ(id);
 if(!q)return;
 if(q.original100?.length)$('article',nb)?.insertAdjacentHTML('beforeend','<details><summary>原始图片</summary>'+images52(q.original100)+'</details>');
 const last=q.notebookReviews?.at(-1);
 const logs=state.attempts.filter(a=>a.questionId===id);
 const info=q.reflection100||{};
 const target=$('.nb-rates',nb).closest('article');
 target.insertAdjacentHTML('beforebegin',metricD(logs)+primary('detail110',t90('同类题与作答对比','Related & compare'),id));
 target.insertAdjacentHTML('beforebegin','<details class="nb-card"><summary>解题思路与个人笔记</summary><label>思路<textarea id="thinking100">'+E(info.thinking)+'</textarea></label><label>笔记<textarea id="note100">'+E(info.note)+'</textarea></label>'+xn('saveNote','保存笔记',id)+'</details>');
 target.insertAdjacentHTML('beforeend','<label>下次复习<input type="date" id="date100" value="'+E(last?.day)+'"></label>'+xn('setDate','调整复习日',id));
 nb.insertAdjacentHTML('beforeend','<details class="nb-card"><summary>作答历史 · '+logs.length+'</summary>'+logs.reverse().map(a=>hint(day(a.at)+' · '+({wrong:'错误',correct:'正确',ungraded:'待评',blank:'未答'}[a.result]||'未评')+' · '+(a.answer||[]).join('、'))).join('')+'</details>')
}
acts.saveNote=id=>{
 const thinking=$('#thinking100').value,note=$('#note100').value;
 if(storeData(d=>d.questions.find(q=>q.id===id).reflection100={thinking,note}))toast('已保存笔记')
};
acts.setDate=id=>{
 const date=$('#date100').value;
 if(!date)return note('请选择复习日期');
 if(storeData(d=>(d.questions.find(q=>q.id===id).notebookReviews??=[]).push({rating:'调整日期',at:now(),day:date,source:'手动安排'}))){render();toast('已安排 '+date)}
};
acts.mistakePaper=()=>{
 const list=mistakeEntries(),logs=new Map((state.errorLogs||[]).map(l=>[l.id,l.reasons]));
 const chapter=q=>q.set52?.chapter||q.chapter||q.notebookProject;
 const choices=(id,name,values)=>'<label>'+name+'<select id="'+id+'">'+options(['全部',...set(values.filter(Boolean))])+'</select></label>';
 panel('错题组卷',choices('subject100','学科',list.map(r=>r.q.subject))+choices('chapter100','章节或项目',list.map(r=>chapter(r.q)))+
 choices('cause100','错因',[...logs.values()].flat())+choices('state100','状态',['待复习','已掌握','已安排'])+
 '<label>至少答错几次<input id="errors100" type="number" min="1" value="1"></label>'+row(primary('practiceMistakes','开始练习'),xn('printMistakes','导出 PDF')),'mistakePaper');
 const match=(k,...args)=>$('#'+k+'100').value==='全部'||args.includes($('#'+k+'100').value);
 const select=()=>list.filter(r=>r.errors.length>=+$('#errors100').value&&match('subject',r.q.subject)&&match('chapter',chapter(r.q))&&match('cause',...r.errors.flatMap(a=>logs.get(a.id)||[]))&&match('state',deskReviewDue(r)?'待复习':masteredQuestion(r.q)?'已掌握':'已安排')).map(r=>r.q);
 acts.practiceMistakes=()=>{const qs=select();if(!qs.length)return note('当前条件没有匹配题目');spec={};drill(qs)};
 acts.printMistakes=()=>print50(select(),'错题练习')
};
function originalPhoto(){
 const file=photoQueue[atPhoto];
 if(!$('#keepOriginal')?.checked||file?.pdf70||!(file instanceof Blob))return [];
 return new Promise((ok,fail)=>{
  const reader=new FileReader();
  reader.onerror=()=>fail(reader.error);
  reader.onload=()=>ok([reader.result]);
  reader.readAsDataURL(file)
 })
}
acts.rotate100=()=>{
 if(!src)return;
 const c=canvas(src.height,src.width),ctx=c.getContext('2d');
 ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(src,0,0);
 src=c;points4=defaults(c);
 const view=$('#corners');view.width=c.width;view.height=c.height;drawCorners()
};
function sortableBatch(){
 const batch=$('#batch'),boxes=all('[data-item]',batch);
 if(boxes.length<2)return;
 function move(i,j){
  if(i===j||j<0||j>=boxes.length)return;
  const data=readDraft80();data.rows.splice(j,0,...data.rows.splice(i,1));
  restoreEdit80(data);checkpoint80();
  all('#batch [data-item]')[j].scrollIntoView({block:'center'})
 }
 let start;
 boxes.forEach((b,i)=>{
  const handle=document.createElement('div');handle.className='xrow';handle.draggable=true;
  handle.innerHTML='<span>拖动排序</span><button type="button">上移</button><button type="button">下移</button>';
  handle.ondragstart=e=>{start=i;e.dataTransfer.setData('text/plain',String(i))};
  handle.ondragend=()=>{start=undefined};
  b.ondragover=e=>{if(start!=null)e.preventDefault()};
  b.ondrop=e=>{if(start!=null){e.preventDefault();move(start,i)}};
  all('button',handle).forEach((btn,j)=>btn.onclick=()=>move(i,i+(j?1:-1)));b.prepend(handle)
 })
}
