// Original PDFs live outside study snapshots. Only a content hash and page are linked to each crop.
let db60;
function libraryDB60(){
 return db60??=new Promise((ok,fail)=>{
  const req=indexedDB.open('desk-reading-60',1);
  req.onupgradeneeded=()=>{for(const n of ['files','catalog','pages'])req.result.createObjectStore(n)};
  req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)
 })
}
async function dbOp60(stores,fn){
 const db=await libraryDB60();
 return new Promise((ok,fail)=>{
  const tx=db.transaction(stores,'readwrite'),r=fn(n=>tx.objectStore(n));
  tx.oncomplete=()=>ok(r?.result);tx.onabort=()=>fail(tx.error)
 })
}
const fetch60=(n,k)=>dbOp60([n],s=>s(n).get(k)),catalog60=()=>dbOp60(['catalog'],s=>s('catalog').getAll());
async function savePDF60(f){
 const id=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const old=await fetch60('catalog',id);
 if(!old)await dbOp60(['catalog','files'],s=>{s('files').put(f,id);s('catalog').put({id,name:f.name,size:f.size,at:now()},id)});
 return id
}
window.storePaper60=savePDF60;
acts.docs60=async()=>{
 const seq=pageSeq,docs=(await catalog60()).filter(isPdfD);if(seq!==pageSeq)return;
 panel('PDF 书架',row(primary('pick60','打开 PDF'),xn('read80','对照阅读'),xn('move80','迁移'),xn('space60','本机空间'))+hint('原件与批注只保存在本机，不随题库备份导出。可另存带批注的 PDF。')+
 docs.sort((a,b)=>b.at-a.at).map(f=>'<article class="xbox"><h3>'+E(f.name)+'</h3><small>'+(f.size/1048576).toFixed(1)+' MB · '+day(f.at)+'</small>'+row(primary('read60','继续阅读',f.id),xn('erase60','移除原件',f.id))+'</article>').join(''),'docs60')
};
acts.pick60=()=>chooseStudyFile('.pdf',async f=>{
 try{const id=await savePDF60(f);await openPDF60(id)}catch(e){note('无法保存或打开 PDF · '+e.message)}
});
acts.erase60=async id=>{
 const refs=await refs101(id);
 if(refs.length)return note(t90('保留原件 · 仍有引用','In use')+' · '+refs.slice(0,8).join(' / '));
 if(!confirm(t90('未发现引用，移除此原件？','No references found. Remove original?')))return;
 await dbOp60(['files','catalog','pages'],s=>{for(const name of ['files','catalog'])s(name).delete(id);s('pages').delete(IDBKeyRange.bound(id+':',id+':\uffff'))});
 return acts.docs60()
};
acts.read60=id=>openPDF60(id);
acts.origin60=id=>{const o=queryQ(id)?.origin60;if(o)return openPDF60(o.id,o.page,id)};
async function openPDF60(id,start,qid,region=queryQ(qid)?.origin60?.region){
 if(mode==='reader60')finish();
 const seq=pageSeq,f=await fetch60('files',id);if(!f)return note('本机没有这份原件，可将相同 PDF 重新导入书架');
 const lib=await loadStudyPdf(),pdf=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
 if(seq!==pageSeq){pdf.destroy();return}
 let page=Math.max(1,Math.min(pdf.numPages,start||get('page60'+id,1))),rendering=false,ann,lines,drag=null,rect=null,alive=true,plain='',zoom=1;
 const back=qid&&queryQ(qid)?.set52?.id;
 panel(f.name,`<div class="reader60"><div><div class="xrow">
 <button id="prev60">上一页</button><input id="pg60" aria-label="页码" type="number" min="1" max="${pdf.numPages}"> / ${pdf.numPages}<button id="next60">下一页</button>
 <select aria-label="翻阅与批注" id="tool60">${options(['浏览','荧光笔','手写','截题','荧光笔 · 薄荷','荧光笔 · 粉红'])}</select><button id="undoInk60">撤销</button><button id="zoom60">放大</button></div>
 <div class="viewport60"><canvas id="page60"></canvas></div><small id="status60"></small></div>
 <section class="side60"><h3>本页笔记</h3><textarea id="memo60" rows="5" placeholder="写下推导、问题或复习要点"></textarea>
 <div id="crop60" hidden>${subjectSelect()}${window.deskSets.fields(f.name)}<label class="xcheck"><input id="wrong60" type="checkbox">同时加入错题本</label>
 <button id="take60" class="primary">保存框选题目</button><button id="card120">框选制卡</button></div>
 <div class="xrow"><button id="extract120">核对本页要点</button><button data-x="paper120" data-id="${E(id)}">原卷作答</button><button data-x="library120">资料中心</button></div>
 <h3>本页查词</h3><div class="xrow"><input id="lookup60" placeholder="输入英文单词"><button id="look60">查词</button></div>
 <div id="tokens60"></div>${row(xn('vocab150',trD('本卷生词回顾','Paper vocabulary'),'doc:'+id),xn('exportDoc60','另存批注 PDF'),back?xn('openSet52','返回试卷',back):xn('docs60','书架'))}</section></div>`,'reader60');
 tabD('file120',id,f.name);
 const c=$('#page60'),ctx=c.getContext('2d'),base=canvas(1,1),tool=$('#tool60'),status=$('#status60'),jump=$('#pg60');
 let memo=$('#memo60');
 const msg=s=>status.textContent=s;
 navigation80(id,pdf,()=>alive,show,()=>page,()=>memo.value);
 function stroke(ct,line,w,h){
  const pts=line.points;if(!pts?.length)return;
  ct.save();ct.strokeStyle=line.high?(['rgba(255,195,0,.36)','rgba(16,198,152,.36)','rgba(241,82,132,.32)'][line.color80]||'rgba(255,195,0,.36)'):'#1854b4';ct.lineWidth=w*(line.high?.024:.003);ct.lineCap=ct.lineJoin='round';
  ct.beginPath();ct.moveTo(pts[0][0]*w,pts[0][1]*h);for(const [x,y] of pts)ct.lineTo(x*w,y*h);ct.stroke();ct.restore()
 }
 function paint(){
  ctx.drawImage(base,0,0);for(const line of lines)stroke(ctx,line,c.width,c.height);
  if(rect){ctx.strokeStyle='#08755c';ctx.lineWidth=4;ctx.strokeRect(...rect)}
 }
 function save(){
  if(!ann)return;
  return dbOp60(['pages'],s=>s('pages').put({lines,memo:memo.value},id+':'+page)).then(()=>msg('已保存到本机')).catch(()=>msg('批注未保存，请检查空间'))
 }
 async function show(n){
  if(rendering||n<1||n>pdf.numPages||!Number.isInteger(n))return;
  rendering=true;memo.disabled=true;drag=rect=null;ann=null;page=n;jump.value=n;msg('加载中…');
  try{
   const p=await pdf.getPage(n),v=p.getViewport({scale:1}),vp=p.getViewport({scale:1900/Math.max(v.width,v.height)});
   base.width=vp.width;base.height=vp.height;
   await p.render({canvasContext:base.getContext('2d'),viewport:vp}).promise;
   const txt=await p.getTextContent();plain=txt.items.map(t=>t.str).join(' ');
   const saved=await fetch60('pages',id+':'+page);if(!alive)return;
   ann=saved||{};lines=ann.lines||[];
   // Create the editable control only once the corresponding page is ready.
   const editor=memo.cloneNode(false);
   editor.disabled=false;editor.value=ann.memo||'';editor.oninput=save;
   memo.replaceWith(editor);memo=editor;
   c.width=base.width;c.height=base.height;if(region&&page===start)rect=region.map((v,i)=>v*(i%2?c.height:c.width));paint();c.parentElement.scrollTo(0,0);
   $('#tokens60').innerHTML=english(plain).slice(0,35).map(k=>xn('lookup60',k,k)).join(' ')||hint('扫描页可手动输入查词');
   put('page60'+id,page);msg('选择荧光笔、手写或截题后拖动画布。');p.cleanup()
  }catch(err){if(alive)msg('读取失败 · '+err.message)}finally{rendering=false}
 }

 $('#prev60').onclick=()=>show(page-1);$('#next60').onclick=()=>show(page+1);jump.onchange=()=>show(+jump.value);
 $('#zoom60').onclick=e=>{zoom=zoom===1?1.75:1;c.style.width=(zoom*100)+'%';e.target.textContent=zoom===1?'放大':'适宽'};
 $('#look60').onclick=()=>{const w=$('#lookup60').value.trim().toLowerCase();if(w)context120(w,id,f.name,page,plain)};
 tool.onchange=()=>{c.style.touchAction=tool.selectedIndex?'none':'auto';$('#crop60').hidden=tool.value!=='截题';rect=null;if(ann)paint()};
 $('#undoInk60').onclick=()=>{if(!ann)return;if(rect)rect=null;else lines.pop();paint();save()};
 const pos=e=>{const r=c.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]};
 c.onpointerdown=e=>{
  if(!ann||!tool.selectedIndex||drag)return;
  c.setPointerCapture(e.pointerId);drag=pos(e);
  if(tool.value!=='截题')lines.push({points:[drag],high:tool.value.startsWith('荧光笔'),color80:Math.max(0,tool.selectedIndex-3)})
 };
 c.onpointermove=e=>{
  if(!drag)return;const [x,y]=pos(e);
  if(tool.value==='截题')rect=[Math.min(x,drag[0])*c.width,Math.min(y,drag[1])*c.height,Math.abs(x-drag[0])*c.width,Math.abs(y-drag[1])*c.height];
  else lines.at(-1).points.push([x,y]);
  paint()
 };
 c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>{if(!drag)return;drag=null;save()};
 acts.lookup60=k=>context120(k,id,f.name,page,plain);
 $('#extract120').onclick=()=>{
  if(!ann)return;
  const summary=acts.keywords120(plain);
  if(!summary)return msg('扫描页可手动补录或框选原图');
  if(confirm('将以下内容加入本页笔记，保存后可编辑。\n'+summary)){memo.value=[memo.value,summary].filter(Boolean).join('\n');save()}
 };
 const location120=()=>({id,name:f.name,page,region:rect.map((v,i)=>v/(i%2?c.height:c.width))});
 $('#card120').onclick=()=>{
  if(!ann||!rect||rect[2]<10||rect[3]<10)return msg('请先拖动框选公式');
  const out=canvas(rect[2],rect[3]);out.getContext('2d').drawImage(base,...rect,0,0,out.width,out.height);
  const front=prompt(trD('卡片正面','Card front'),f.name+' · P'+page);if(!front)return;
  if(storeData(d=>(d.studyCards??=[]).push({front,back:memo.value||front,id:uid(),at:now(),origin60:location120(),image120:out.toDataURL('image/jpeg',.92),source:f.name+' · P'+page})))msg('已保存卡片与来源')
 };
 $('#take60').onclick=()=>{
  if(!ann||!rect||rect[2]<10||rect[3]<10)return msg('请先拖动框选题目');
  const out=canvas(rect[2],rect[3]);out.getContext('2d').drawImage(base,...rect,0,0,out.width,out.height);
  const img=out.toDataURL('image/jpeg',.87),set52=window.deskSets.read(dlg),wrong=$('#wrong60').checked;
  if(state.questions.some(q=>!q.binAt&&q.images?.[0]===img))return msg('相同截图已经入库');
  const q={id:uid(),subject:$('#xsubject').value,set52,type:'简答',images:[img],origin60:location120(),stem:f.name+' · 第 '+(state.questions.filter(q=>q.origin60?.id===id).length+1)+' 题',status:'待核对',knowledge:[],options:[],answer:[]};
  if(storeData(d=>{d.questions.push(q);if(wrong)d.attempts.push({id:uid(),questionId:q.id,answer:[],result:'wrong',manual:true,at:now()})})){
   const select=$('[data-set-mode]',dlg);if(select.value==='+')select.add(new Option('加入 · '+set52.name,set52.id,true,true));
   rect=null;paint();msg('已保存题图和原文页码，可继续框选');render()
  }
 };
 acts.exportDoc60=async()=>{
  const out=await PDFLib.PDFDocument.load(await f.arrayBuffer()),notes=[];
  for(const [i,p] of out.getPages().entries()){
   if(!alive)return;const a=await fetch60('pages',id+':'+(i+1));if(a?.memo?.trim())notes.push([i+1,a.memo]);if(!a?.lines?.length)continue;
   const source=await pdf.getPage(i+1),v=source.getViewport({scale:1});
   const overlay=canvas(1500,1500*v.height/v.width),ct=overlay.getContext('2d');
   for(const l of a.lines)stroke(ct,l,overlay.width,overlay.height);
   const image=await out.embedPng(overlay.toDataURL());
   const r=(p.getRotation().angle+360)%360,{x,y,width:w,height:h}=p.getCropBox();
   p.drawImage(image,{x:x+([90,180].includes(r)?w:0),y:y+([180,270].includes(r)?h:0),width:r%180?h:w,height:r%180?w:h,rotate:PDFLib.degrees(r)})
  }
  for(const [num,memo] of notes){
   let c,ct,y;
   function begin(){c=canvas(1200,1670);ct=c.getContext('2d');ct.fillStyle='#fff';ct.fillRect(0,0,c.width,c.height);ct.fillStyle='#153531';ct.font='bold 40px sans-serif';ct.fillText('第 '+num+' 页 · 读书笔记',70,90);ct.font='29px sans-serif';y=165}
   async function finishNote(){const im=await out.embedPng(c.toDataURL());out.addPage([600,835]).drawImage(im,{x:0,y:0,width:600,height:835})}
   begin();let line='';
   for(const ch of memo+'\n'){
    if(ch==='\n'||ct.measureText(line+ch).width>1050){
     if(y>1600){await finishNote();begin()}
     ct.fillText(line,70,y);line='';y+=47
    }
    if(ch!=='\n')line+=ch
   }
   await finishNote()
  }
  download('批注-'+f.name,await out.save(),'application/pdf');msg('已导出笔迹，文字笔记附在文末')
 };
 onClose=()=>{alive=false;acts.lookup60=k=>lookup50(k);delete acts.exportDoc60;pdf.destroy()};
 await show(page)
}
acts.lookup60=k=>lookup50(k);
