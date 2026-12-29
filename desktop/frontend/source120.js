// Catalog entries are content-addressed. Metadata and study records travel separately.
workLinks.push(['library120','资料中心','Library'],['paper120','原卷作答','PDF exam']);
portableCollections.push('sources120','sheets120');
learningFields.word.push('contexts120');
const isPdfD=d=>/\.pdf$/i.test(d.name),metaD=id=>listD('sources120').find(a=>a.id===id)||{id},
 pdfD=async f=>(await loadStudyPdf()).getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
async function pagesD(id,first=1,last=Infinity,stop=()=>false,progress=()=>{}){
 const f=await fetch60('files',id);if(!f)throw Error(trD('原件不在本机','Original missing'));
 if(!isPdfD(f))return [{page:1,text:metaD(id).text||''}];
 const pdf=await pdfD(f),pages=[];
 try{
  if(first>pdf.numPages||first<1||last<first)throw Error(trD('页码超出范围','Page outside document'));
  for(let i=first;i<=Math.min(pdf.numPages,last)&&!stop();i++){
   progress(i,pdf.numPages);
   const p=await pdf.getPage(i),txt=await p.getTextContent();
   const ann=await fetch60('pages',id+':'+i);
   pages.push({page:i,text:txt.items.map(a=>a.str+(a.hasEOL?'\n':' ')).join(''),memo:ann?.memo||''});p.cleanup()
  }
  return pages
 }finally{pdf.destroy()}
}
acts.import120=()=>chooseStudyFile('.pdf,.ppt,.pptx,.doc,.docx,.txt,.md,.jpg,.png,.webp,.xlsx',async f=>{
 try{
  const id=await savePDF60(f);
  if(!isPdfD(f)&&!metaD(id).name){
   let text='';
   if(!/\.(ppt|doc)$/i.test(f.name))try{text=await readFile(f,note,()=>false)}catch{}
   useD('sources120',{id,name:f.name,text,folder:'',links:[]})
  }
  await acts.file120(id)
 }catch(e){note(e.message)}
});
acts.library120=async()=>{
 const seq=pageSeq,docs=(await catalog60()).sort((a,b)=>b.at-a.at);if(seq!==pageSeq)return;
 const T=trD,paths=set(docs.flatMap(d=>{const names=(metaD(d.id).folder||'').split('/');return names.map((_,i)=>names.slice(0,i+1).join('/')).filter(Boolean)}));
 panel(T('资料中心','Materials'),row(primary('quick70',T('＋ 录入','＋ Add')),xn('import120',T('快速导入原件','Quick file import')),xn('read80',T('双文档对照','Compare PDFs')),xn('clips50',T('笔记','Notes')),xn('cards',T('公式卡','Cards')))+
 hint(T('PDF 可按页批注和框选。DOCX、PPTX、XLSX、文本可提取正文。图片支持 OCR。旧版 DOC、PPT 可导出原件后转 PDF。','Annotate or crop PDFs. Extract text from Office XML or images. Export legacy DOC/PPT to convert to PDF.'))+
 gridD(pickD('pathD',T('文件夹','Folder'),[['',T('全部','All')],...paths.map(k=>[k,k])],get('path120','')),fieldD('findD',T('名称 / 正文 / 批注','Name / contents / notes')))+row(xn('seek120',T('跨文档检索','Find in files')),xn('marks120',T('全部书签','Bookmarks')))+
 '<section id="filesD"></section>','library120');
 const out=$('#filesD'),visible=()=>docs.filter(d=>!valD('pathD')||((metaD(d.id).folder||'')+'/').startsWith(valD('pathD')+'/'));
 const show=()=>{put('path120',valD('pathD'));out.innerHTML=visible().filter(d=>norm(d.name).includes(norm(valD('findD')))).map(d=>boxD(hint((metaD(d.id).folder||'/')+' · '+(d.size/1048576).toFixed(2)+' MB'),titleD(d.name),row(primary('file120',T('打开','Open'),d.id),xn('meta120',T('分类与关联','Organize'),d.id),xn('export120',T('导出原件','Export'),d.id),isPdfD(d)?xn('paper120',T('作答','Exam'),d.id):''))).join('')||emptyD()};
 $('#pathD').onchange=$('#findD').oninput=show;show();
 const jump=(d,n)=>xn('jump120',d.name+' · P'+n,d.id+':'+n);
 acts.marks120=()=>out.innerHTML=docs.map(d=>get('bm80.'+d.id,[]).map(n=>jump(d,n)).join('')).join('')||emptyD();
 acts.seek120=async(_,b)=>{
  const s=norm(valD('findD'));if(!s)return;b.disabled=true;out.replaceChildren();
  try{
   for(const d of visible()){
    if(!out.isConnected)return;
    try{
     const pages=await pagesD(d.id,1,Infinity,()=>!out.isConnected,(i,n)=>b.textContent=i+' / '+n);
     for(const p of pages)if(norm([d.name,metaD(d.id).note,p.text,p.memo].join(' ')).includes(s))out.insertAdjacentHTML('beforeend',jump(d,p.page))
    }catch{out.insertAdjacentHTML('beforeend',hint(d.name+' · '+T('需转换或手工录入','Convert or enter manually')))}
   }
   if(!out.innerHTML)out.innerHTML=emptyD()
  }finally{b.disabled=false;b.textContent=T('跨文档检索','Find in files')}
 }
};
acts.jump120=s=>{const [id,n]=s.split(':');return acts.file120(id,+n)};
acts.export120=async id=>{const f=await fetch60('files',id);download(f.name,f,f.type||'application/octet-stream')};
acts.file120=async(id,n)=>{
 const f=await fetch60('files',id);if(!f)return note(trD('请重新导入原件','Reimport the original'));
 if(isPdfD(f)){if(mode==='reader60')finish();return openPDF60(id,typeof n==='number'?n:undefined)}
 const m=metaD(id),image=/\.(png|jpg|jpeg|webp)$/i.test(f.name),url=image?URL.createObjectURL(f):null;
 if(mode==='file120')finish();
 panel(f.name,(url?'<img style="max-width:100%" src="'+url+'">':'')+areaD('body120',trD('提取正文 · 可核对补录','Extracted text · verify or edit'),m.text,12)+row(primary('keep120',trD('保存','Save')),xn('meta120',trD('整理','Organize'),id),xn('export120',trD('导出原件','Export original'),id),xn('library120',trD('返回','Back'))),'file120');
 tabD('file120',id,f.name);
 const save=()=>useD('sources120',{...m,name:f.name,text:valD('body120')});
 acts.keep120=()=>{if(save())note(trD('已保存','Saved'))};
 const input=$('#body120');input.onchange=save;
 onClose=()=>{if(url)URL.revokeObjectURL(url)}
};
acts.meta120=async id=>{
 const f=await fetch60('files',id),m=metaD(id),gs=groups60(),T=trD;
 panel(f.name,fieldD('folderD',T('路径 · 用 / 分级','Folder / subfolder'),m.folder)+
 fieldD('chapD',T('章节页码 · 每段写 1=1-8,2=9-20','Chapters e.g. 1=1-8,2=9-20'),m.chapters)+
 pickD('groupD',T('关联试卷','Linked paper'),[['','—'],...gs.map(g=>[g.id,g.name])],m.paper)+
 areaD('srcNote',T('总结与公式','Summary & formulas'),m.note)+
 titleD(T('已关联题目','Questions'))+row(...(m.links||[]).map(queryQ).filter(Boolean).map(questionButton))+
 row(primary('metaSave',T('保存','Save')),xn('file120',T('阅读','Read'),id),m.paper?xn('manage60',T('试卷','Paper'),m.paper):'',acts.ai130?xn('aiSource130','AI',id):''),'meta120');
 acts.metaSave=()=>{if(useD('sources120',{...m,name:f.name,folder:valD('folderD').split('/').map(x=>x.trim()).filter(Boolean).join('/'),chapters:valD('chapD'),paper:valD('groupD'),note:valD('srcNote')}))return acts.library120()}
};
acts.links120=id=>row(xn('link120',trD('关联讲义','Link file'),id),queryQ(id).origin60?xn('origin60',trD('原页','Source'),id):'',...listD('sources120').filter(d=>d.links?.includes(id)).map(d=>xn('file120',d.name,d.id)));
acts.link120=async qid=>{
 const docs=await catalog60();
 panel(trD('关联资料','Link file'),row(...docs.map(d=>xn('bind120',d.name,d.id)),xn('library120',trD('资料中心','Library'))),'link120');
 acts.bind120=id=>{const m=metaD(id);if(useD('sources120',{...m,name:docs.find(d=>d.id===id).name,links:set([...(m.links||[]),qid])}))acts.detail110(qid)}
};
function context120(k,id,name,page,text){
 const sentences=text.split(/(?<=[.!?。])\s+/),sentence=sentences.find(s=>s.toLowerCase().includes(k))||'';
 lookup50(k,null,{id,name,page,sentence:sentence.slice(0,480)})
}
acts.back120=id=>{const o=listD('studyCards').find(c=>c.id===id)?.origin60;if(o)return openPDF60(o.id,o.page,null,o.region)};
acts.keywords120=(text)=>{
 const lines=text.split(/[。；\n]|\.\s+/).map(s=>s.trim()).filter(s=>s.length>5);
 return set(lines.sort((a,b)=>Number(/[=∑∫]|theorem|定义|定理|公式/i.test(b))-Number(/[=∑∫]|theorem|定义|定理|公式/i.test(a)))).slice(0,6).join('\n')
};
const blankSheetD=(id,group)=>({id,group,at:now(),page:1,angle:0,lines:{},answers:{},anchors:{},marks:{}});
acts.paper120=async id=>{
 const docs=(await catalog60()).filter(isPdfD),gs=groups60();
 const doc=docs.find(d=>d.id===id)||docs[0],g=gs.find(g=>g.id===id)||gs.find(g=>g.id===metaD(doc?.id).paper);
 panel(trD('原卷作答','Write on PDF'),pickD('docD','PDF',docs.map(d=>[d.id,d.name]),doc?.id)+pickD('paperD',trD('选择题库试卷','Linked question set'),gs.map(g=>[g.id,g.name]),g?.id)+
 hint(trD('先从 PDF 框选录题或导入试卷。题号位置可逐题校正。','Import a paper or crop questions first. Place markers manually as needed.'))+
 row(xn('import120',trD('关联 PDF','Add PDF')),docs.length&&gs.length?primary('start120',trD('打开原卷','Open paper')):'',xn('library120',trD('资料中心','Library')),xn('shelf60',trD('试卷','Papers')))+titleD(trD('原卷历史','Paper history'))+row(...listD('sheets120').filter(x=>!x.submitted||x.archive||!listD('sheets120').some(y=>y.archive&&y.roundId===x.roundId)).slice().reverse().map(x=>xn('resume120',(x.title141||gs.find(g=>g.id===x.group)?.name||'PDF')+' · '+(x.submitted?'':trD('草稿 ','Draft '))+day(x.submitted||x.at)+' '+stamp(x.submitted||x.at),x.id))),'paper120');
 acts.start120=()=>{put('pref160.'+valD('paperD'),'pdf');return sheet120(valD('docD'),valD('paperD'))}
};
async function sheet120(doc,group,fresh=false,archive=null){
 const seq=pageSeq,prev=archive||(fresh?null:listD('sheets120').filter(x=>x.doc===doc&&x.group===group).sort((a,b)=>(b.updatedAt||b.at)-(a.updatedAt||a.at))[0]);
 if(prev&&!prev.roster141)return legacy141(prev);
 const key=prev?.id||uid(),s=structuredClone(prev)||blankSheetD(key,group);
 const current=members52(group);
 if(!prev&&!current.length)return note(trD('试卷没有可用题目','Paper has no questions'));
 const f=await fetch60('files',doc).catch(()=>null);
 let pdf;
 try{if(f)pdf=await pdfD(f)}catch{}
 if(seq!==pageSeq){pdf?.destroy();return}
 if(!pdf&&!prev)return note(trD('请重新导入 PDF','Reimport the PDF'));
 if(mode==='sheet120')finish();
 if(!prev){
  s.doc=doc;s.title141=current[0].set52.name;s.roundId=key;
  if(!storeData(d=>{
   s.roster141=seal141(current,key,d.media141??=[]);
   (d.sheets120??=[]).push(structuredClone(s))
  })){pdf?.destroy();return}
 }
 const qs=frozen141(s),intro=trace141(s,qs);
 const T=trD,marks=s.submitted?{...s.marks}:s.marks;
 if(s.submitted)for(const {i,a} of result150(s.roundId))marks[i]=a.result;
 let busy=false,live=true,zoom=1,drag=null,pinch=null,selection=null,undo=[],page=s.page,locked=!!s.submitted;
 const opts=T(['浏览','书写','荧光笔','橡皮','框选套索','移动','定位题号'],['Browse','Pen','Highlighter','Eraser','Lasso','Move','Locate']);
 for(const [i,q] of qs.entries())if(!locked&&!s.anchors[i]&&q.origin60?.id===doc&&q.origin60.region)s.anchors[i]=[q.origin60.page,...q.origin60.region.slice(0,2)];
 panel(s.title141||'PDF',intro+(!pdf?hint(trD('原件缺失或损坏，重新导入相同 PDF 即可找回','Missing PDF. Reimport the original.'))+xn('library120',trD('找回原件','Locate file')):'')+'<div class="bar120">'+xn('prev120','‹')+fieldD('pg120',' / '+(pdf?.numPages||'—'),page,'number')+xn('next120','›')+
 pickD('tool120','',opts.map((v,i)=>[i,v]),1)+xn('undo120','↶')+xn('rotate120','⟳')+xn('less120','−')+xn('more120','＋')+'</div>'+
 '<div class="paperGrid"><div class="surface120"><canvas id="ink120"></canvas></div><section id="responses120"></section></div>','sheet120');
 tabD('resume120',s.id,s.title141||'PDF');
 const c=$('#ink120'),ctx=c.getContext('2d'),base=canvas(1,1),pointers=new Map(),tool=$('#tool120'),side=$('#responses120');
 const lines=()=>s.lines[page]??=[],save=()=>{if(locked||!live)return;s.page=page;s.updatedAt=now();return storeData(d=>{const i=d.sheets120.findIndex(x=>x.id===s.id);if(i<0||d.sheets120[i].submitted)throw Error('Closed');d.sheets120[i]=structuredClone(s)})};
 function size(){c.style.width=zoom*100+'%'}
 function paint(){
  const w=base.width,h=base.height;
  c.width=s.angle%2?h:w;c.height=s.angle%2?w:h;
  ctx.translate(c.width/2,c.height/2);ctx.rotate(s.angle*Math.PI/2);ctx.translate(-w/2,-h/2);ctx.drawImage(base,0,0);
  for(const l of lines()){
   ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=w*(l.high?.022:.0026);ctx.strokeStyle=l.high?'rgba(251,185,0,.39)':'#174c9c';
   ctx.beginPath();for(const [x,y] of l.points)ctx.lineTo(x*w,y*h);ctx.stroke()
  }
  if(selection){const [x,y,r,b]=selection;ctx.strokeStyle='#0a8874';ctx.lineWidth=4;ctx.strokeRect(x*w,y*h,(r-x)*w,(b-y)*h)}
  for(const [i,[n,x,y]] of Object.entries(s.anchors)){
   if(n!==page)continue;
   const result=marks[i];ctx.fillStyle=result==='wrong'?'#c53429':result==='correct'?'#087253':'#685432';
   ctx.font='bold '+Math.round(w*.027)+'px sans-serif';ctx.fillText((result==='wrong'?'× ':result==='correct'?'✓ ':locked?'? ':'')+(+i+1),Math.min(.9,x)*w,Math.max(.04,y)*h)
  }
 }
 function answers(){
  const graded=Object.values(marks).filter(a=>a==='correct'||a==='wrong'),correct=graded.filter(a=>a==='correct').length;
  side.innerHTML=(locked?summary150(s.roundId):"")+pickD('anchor120',T('手动定位后点原卷','Pick a number then tap the page'),qs.map((q,i)=>[i,(i+1)+(s.anchors[i]?' · P'+s.anchors[i][0]:' ?')]),$('#anchor120')?.value||0)+
  (locked?titleD(correct+' / '+graded.length+' · '+T('未评或未答','Pending / blank')+' '+(qs.length-graded.length)):'')+
  row(locked?primary('again120',T('隐藏答案重练','Retry blind')):primary('submit120',T('交卷','Submit')),locked?'':xn('again120',T('用新版重新开始','Start current edition')),xn('library120',T('资料','Files')))+
  qs.map((q,i)=>boxD(row(xn('locate120','#'+(i+1)+(s.anchors[i]?' · P'+s.anchors[i][0]:' ?'),i),xn('read141',T('题面','Question'),i)),titleD(q.stem||'#'+(i+1)),hint((q.points60||1)+' pt · '+(q.options||[]).map(o=>o.id+'. '+o.text).join(' / ')),
   q.options?.length?row(...q.options.map(o=>'<button data-answer="'+i+'" value="'+E(o.id)+'" aria-pressed="'+(s.answers[i]||[]).includes(o.id)+'" '+(locked?'disabled':'')+'>'+E(o.id)+'</button>')):
   '<textarea rows="2" aria-label="Answer '+(i+1)+'" data-written="'+i+'" '+(locked?'readonly':'')+'>'+E(s.answers[i]?.[0])+'</textarea>',
   locked?hint(({wrong:T('错误','Wrong'),correct:T('正确','Correct'),blank:T('未答','Blank'),ungraded:T('未评分','Ungraded')})[marks[i]]+' · '+(q.answer||[]).join(' '))+tex50(q.explanation):'')).join('');
  $('#anchor120').onchange=()=>tool.value='6'
 }
 side.onclick=e=>{
  const b=e.target.closest('[data-answer]');if(!b||locked)return;
  const i=b.dataset.answer,v=b.value,arr=s.answers[i]||[];
  s.position141=+i;s.answers[i]=arr.includes(v)?arr.filter(a=>a!==v):qs[i].type==='多选'?[...arr,v]:[v];
  for(const el of all('[data-answer="'+i+'"]',side))el.setAttribute('aria-pressed',String(s.answers[i].includes(el.value)));
  save()
 };
 side.oninput=e=>{if(!locked&&e.target.hasAttribute('data-written')){s.position141=+e.target.dataset.written;s.answers[e.target.dataset.written]=e.target.value.trim()?[e.target.value.trim()]:[];save()}};
 async function turn(n){
  if(!pdf||busy||n<1||n>pdf.numPages||!Number.isInteger(n))return;
  busy=true;
  try{
   const p=await pdf.getPage(n),v=p.getViewport({scale:1}),vp=p.getViewport({scale:1900/Math.max(v.width,v.height)});
   base.width=vp.width;base.height=vp.height;await p.render({canvasContext:base.getContext('2d'),viewport:vp}).promise;
   if(!live)return;
   page=n;$('#pg120').value=n;undo=[];selection=drag=null;
   const txt=await p.getTextContent();
   if(!locked)for(const item of txt.items){
    const m=item.str.match(/^\s*(?:Q(?:uestion)?\s*|第)?(\d{1,3})\s*[.、)题：]/i);if(!m)continue;
    const i=qs.findIndex((q,j)=>+(q.number60||j+1)===+m[1]);if(i<0||s.anchors[i])continue;
    const [x,y]=vp.convertToViewportPoint(...item.transform.slice(4));
    s.anchors[i]=[page,Math.max(0,x/base.width-.05),y/base.height]
   }
   p.cleanup();paint();answers();save();c.parentElement.scrollTo(0,0)
  }finally{busy=false}
 }
 const clamp=v=>Math.min(1,Math.max(0,v)),point=e=>{
  const r=c.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
  return [[x,y],[y,1-x],[1-x,1-y],[1-y,x]][s.angle]
 };
 function distance(){const [a,b]=[...pointers.values()];return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 function scale(v){zoom=Math.max(.55,Math.min(5,v));size()}
 const remember=()=>{undo.push(structuredClone(lines()));if(undo.length>30)undo.shift()};
 const erase=([x,y])=>s.lines[page]=lines().filter(l=>!l.points.some(([a,b])=>Math.hypot(a-x,b-y)<.026));
 c.onpointerdown=e=>{
  if(busy)return;
  c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
  if(pointers.size>1){
   if(drag?.edit)s.lines[page]=undo.pop();
   drag=null;pinch=zoom/distance();paint();return
  }
  const v=+tool.value,pos=point(e);
  if(!locked&&v===6){s.anchors[valD('anchor120')]=[page,...pos];paint();answers();save();return}
  if(locked&&v)return;
  drag={pos,v,edit:[1,2,3,5].includes(v),x:e.clientX,y:e.clientY};
  if(drag.edit)remember();
  if(v===1||v===2)lines().push({high:v===2,points:[pos]});
  if(v===3)erase(pos);
  if(v===5&&selection){const [a,b,x,y]=selection;drag.chosen=lines().filter(l=>l.points.some(([u,v])=>u>=a&&u<=x&&v>=b&&v<=y))}
 };
 c.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,e);
  if(pinch&&pointers.size>1)return scale(pinch*distance());
  if(!drag)return;
  const p=point(e),[x,y]=p,{pos:[a,b],v}=drag;
  if(v===0){c.parentElement.scrollBy(drag.x-e.clientX,drag.y-e.clientY);drag.x=e.clientX;drag.y=e.clientY;return}
  if(v===1||v===2)lines().at(-1).points.push(p);
  if(v===3)erase(p);
  if(v===4)selection=[Math.min(a,x),Math.min(y,b),Math.max(a,x),Math.max(b,y)];
  if(v===5&&drag.chosen){
   for(const line of drag.chosen)line.points=line.points.map(([u,v])=>[clamp(u+x-a),clamp(v+y-b)]);
   drag.pos=p
  }
  paint()
 };
 c.onpointerup=c.onpointercancel=e=>{
  pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
  if(drag){if(drag.v===4)tool.value='5';if(drag.v===5)selection=null;drag=null;paint();save()}
 };
 acts.undo120=()=>{if(!locked&&undo.length){s.lines[page]=undo.pop();selection=null;paint();save()}};
 acts.rotate120=()=>{s.angle=(s.angle+1)%4;paint();save()};
 acts.more120=()=>scale(zoom*1.25);acts.less120=()=>scale(zoom/1.25);
 acts.prev120=()=>turn(page-1);acts.next120=()=>turn(page+1);$('#pg120').onchange=()=>turn(+valD('pg120'));
 acts.locate120=i=>{if(s.anchors[i])return turn(s.anchors[i][0]);$('#anchor120').value=i;tool.value='6';note(T('点原卷标记题号','Tap page to locate'))};
 acts.again120=()=>sheet120(doc,group,true);
 acts.submit120=()=>{
  if(busy||locked||!confirm(T('提交原卷？手写未评题不计正确率。','Submit? Ungraded answers are excluded.')))return;
  const roundId=s.roundId,at=now();
  if(!storeData(d=>{
   if(d.sheets120.find(x=>x.id===key)?.submitted||d.attempts.some(a=>a.roundId===roundId))throw Error('Already submitted');
   qs.forEach((q,i)=>{
    const answer=s.answers[i]||[],grading=answer.length?gradeFinalAnswer(q,answer):{result:q.options?.length?'blank':'ungraded'};
    marks[i]=grading.result;
    const a={id:uid(),roundId,slot141:q.slot141,questionId:q.id,rubric80:q.parts80,answer,result:grading.result,originalResult:grading.result,grading,at,source:'practice',set60:group,points60:q.points60||1,original120:key};
    s.roster141[i].attempt141=a.id;window.levelResult50(d,a);d.attempts.push(a)
   });
   s.submitted=s.updatedAt=at;s.archive=true;
   d.sheets120=d.sheets120.filter(x=>x.id!==key);
   d.sheets120.push(structuredClone(s))
  })){delete s.submitted;delete s.archive;for(const i in marks)delete marks[i];return}
  locked=true;paint();answers();render()
 };
 onClose=()=>{live=false;pdf?.destroy()};
 if(!pdf){c.parentElement.hidden=true;answers()}else await turn(page);
 if(s.position141)side.querySelectorAll('article')[s.position141]?.scrollIntoView({block:'nearest'})
}
acts.resume120=key=>{const s=listD('sheets120').find(x=>x.id===key);if(s)return sheet120(s.doc,s.group,false,s)};
