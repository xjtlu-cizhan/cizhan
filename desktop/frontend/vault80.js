acts.read80=async()=>{
 const seq=pageSeq,docs=(await catalog60()).filter(isPdfD);if(seq!==pageSeq)return;
 const select=docs.map(d=>'<option value="'+d.id+'">'+E(d.name)+'</option>').join('');
 panel('资料中心','<div class="hero80"><strong>我的资料 · '+docs.length+' 份 PDF</strong>'+
 row(primary('docs60','书架与批注'),xn('materials','导入课件'),xn('clips50','文字笔记'))+
 hint('支持 PDF、PPTX、DOCX、XLSX 首张表、Markdown、文本和图片。办公文档提取正文，原排版请用 PDF。')+'</div>'+
 '<h3>对照阅读</h3>'+(docs.length?'<div class="xgrid"><label>资料 A<select id="a80">'+select+'</select></label><label>资料 B<select id="b80">'+select+'</select></label></div>'+row(primary('dual80','并排打开')):hint('先把试卷和解析加入书架，也可以同时查看一本书的两页。'))+row(xn('move80','备份与迁移'),xn('know80','知识库')),'read80');
 if(docs.length>1)$('#b80').selectedIndex=1
};
acts.dual80=async()=>{
 const ids=[$('#a80').value,$('#b80').value];
 panel('对照阅读','<div class="dual80">'+ids.map(()=>'<section><strong></strong><div class="xrow"><button aria-label="上一页">‹</button><input aria-label="页码" type="number" min="1"><button aria-label="下一页">›</button><span></span></div><canvas></canvas></section>').join('')+'</div>'+row(xn('read80','重新选择')),'dual80');
 const seq=pageSeq,live=()=>seq===pageSeq,open=[];
 onClose=()=>open.forEach(p=>p.destroy());
 const lib=await loadStudyPdf();
 await Promise.all(all('.dual80 section').map(async(box,i)=>{
  try{
   const f=await fetch60('files',ids[i]),pdf=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
   if(!live()){pdf.destroy();return}open.push(pdf);
   $('strong',box).textContent=f.name;
   const field=$('input',box),btn=all('button',box),c=$('canvas',box);
   field.max=pdf.numPages;
   let n=1,busy=false;
   async function go(j){
    if(busy)return;
    busy=true;n=Math.max(1,Math.min(pdf.numPages,Math.floor(j)||1));field.value=n;
    $('span',box).textContent='/ '+pdf.numPages;
    try{
     const p=await pdf.getPage(n),v=p.getViewport({scale:1}),vp=p.getViewport({scale:1800/Math.max(v.width,v.height)});
     c.width=vp.width;c.height=vp.height;
     await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;p.cleanup()
    }catch(e){if(live())note('无法查看这一页')}finally{busy=false}
   }
   btn[0].onclick=()=>go(n-1);btn[1].onclick=()=>go(n+1);field.onchange=()=>go(+field.value);await go(1)
  }catch(e){if(live())note('打开失败 · '+e.message)}
 }))
};
function navigation80(id,pdf,live,show,current,readMemo){
 const side=$('.side60'),box=document.createElement('details');box.className='xbox';
 box.innerHTML='<summary>全文搜索、书签与关联题</summary><div class="xrow"><input type="search" placeholder="搜索 PDF 文字"><button>查找</button></div><div class="chips80"></div><button>添加 / 移除书签</button><div class="chips80"></div><button>本页笔记转复习卡</button><div class="links80"></div>';
 side.append(box);
 const [find,bm,card]=all('button',box),[out,marks]=all('.chips80',box),key='bm80.'+id;
 function links(el,list){
  el.innerHTML=list.map(n=>'<button data-jump="'+n+'">第 '+n+' 页</button>').join('')||hint(el===out?'未找到匹配的文字。扫描页请先识别。':'尚无书签');
  el.onclick=e=>{if(e.target.dataset.jump)show(+e.target.dataset.jump)}
 }
 links(marks,get(key,[]));
 bm.onclick=()=>{const n=current(),list=get(key,[]),next=list.includes(n)?list.filter(i=>i!==n):[...list,n].sort((a,b)=>a-b);put(key,next);links(marks,next)};
 card.onclick=()=>card80($('.xtop h2',dlg).textContent+' · 第 '+current()+' 页',readMemo(),'PDF 笔记');
 find.onclick=async()=>{
  const q=$('input',box).value.trim().toLowerCase().replace(/\s/g,'');if(!q)return;
  const hits=[];find.disabled=true;
  try{
   for(let i=1;i<=pdf.numPages&&live();i++){
    out.textContent='正在检索 '+i+' / '+pdf.numPages;
    const page=await pdf.getPage(i),txt=await page.getTextContent();
    if(txt.items.map(t=>t.str).join('').toLowerCase().replace(/\s/g,'').includes(q))hits.push(i)
   }
   if(live())links(out,hits)
  }catch(e){if(live())note('搜索未完成 · '+e.message)}finally{find.disabled=false}
 };
 const related=state.questions.filter(q=>!q.binAt&&q.origin60?.id===id);
 $('.links80',box).innerHTML=related.length?'<h3>关联题目</h3>'+row(...related.map(q=>xn('open50','P'+q.origin60.page+' · '+q.stem.slice(0,20),q.id))):'';
}
const crypto80=window.crypto80=(()=>{
 const enc=new TextEncoder();
 async function derive(password,salt){
  if(password.length<10)throw Error('加密口令至少 10 个字符');
  const k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 return {
  async seal(text,password){
   const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(password,salt),enc.encode(text));
   return {format:'campusdesk.aes.8',salt:base70(salt),iv:base70(iv),data:base70(new Uint8Array(data))}
  },
  async unseal(obj,password){
   if(obj?.format!=='campusdesk.aes.8')throw Error('文件未加密或格式不匹配');
   try{
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes70(obj.iv)},await derive(password,bytes70(obj.salt)),bytes70(obj.data));
    return new TextDecoder().decode(raw)
   }catch{throw Error('加密口令不正确或文件已损坏')}
  }
 }
})();
const extraKey80=k=>/^(?:paperAnswer100\.|run$|lastSet61$|layout70$|position100\.|scratch100\.|groupAnswer52\.|conf80\.|page60[\da-f]{64}$|bm80\.[\da-f]{64}$|notes80$|courses80$)/.test(k);
acts.move80=async()=>{
 const p=pageSeq,docs=await catalog60();if(p!==pageSeq)return;
 panel('资料备份与迁移','<div class="hero80"><strong>学习记录 ＋ 阅读资料</strong>'+hint('包含题库、错题、词本、个人知识笔记、课程目标、书架 PDF、批注、书签和录入草稿。独立媒体库、计时中的模考和密码不包含在内。')+'</div>'+
 (docs.length?'<details class="xbox"><summary>选择 PDF 与批注（原件合计上限 64 MB）</summary>'+docs.map(d=>'<label class="xcheck"><input type="checkbox" data-packdoc80="'+d.id+'" checked>'+E(d.name)+' · '+(d.size/1048576).toFixed(1)+' MB</label>').join('')+'</details>':'')+
 '<label>加密口令（选填）<input id="pass80" type="password" autocomplete="off" placeholder="至少 10 个字符"></label>'+
 hint('留空导出明文。加密文件在导入前需填写相同口令，遗失后无法恢复。请妥善保存。')+
 row(primary('pack80','导出迁移包'),xn('unpack80','导入迁移包'))+
 hint('合并前自动备份本机学习记录，保留本机同名草稿和已有批注。大文件可单独导出。')+
 '<p role="status" id="moveStatus80"></p>'+row(xn('backup','仅备份学习记录'),xn('account','WebDAV 同步')),'move80')
};
async function migration80(file){
 const out=$('#moveStatus80'),pass=$('#pass80').value,buttons=all('[data-x=pack80],[data-x=unpack80]',dlg),seq=pageSeq;
 buttons.forEach(b=>b.disabled=true);out.textContent='处理中，请保持页面打开…';
 const max=64*1024*1024;
 try{
  if(!file){
   if(pass&&pass.length<10)throw Error('加密口令至少 10 个字符');
   const selected=new Set(all('[data-packdoc80]:checked',dlg).map(el=>el.dataset.packdoc80));
   const catalog=(await catalog60()).filter(d=>selected.has(d.id)),pages=[],files=[],extras=[];
   if(catalog.reduce((s,f)=>s+f.size,0)>max)throw Error('PDF 原件合计超过 64 MB，请分开备份');
   for(const item of catalog){
    const pdf=await fetch60('files',item.id);
    files.push([item.id,item.name,base70(new Uint8Array(await pdf.arrayBuffer()))])
   }
   for(const k of await dbOp60(['pages'],s=>s('pages').getAllKeys()))if(selected.has(k.split(':')[0]))pages.push([k,await fetch60('pages',k)]);
   for(const full of Object.keys(localStorage)){
    const k=full.slice(key.length);if(full.startsWith(key)&&extraKey80(k)&&(!/^(bm80\.|page60)/.test(k)||selected.has(k.slice(-64))))extras.push([k,get(k)])
   }
   const content=JSON.stringify({study:stripExportSecrets(exportState()),files,pages,extras,pending:await work80('pending'),draft:await work80('draft')});
   const raw=JSON.stringify({format:'campusdesk.move.8',sha256:await checksum(content),content});
   const json=pass?JSON.stringify(await crypto80.seal(raw,pass)):raw;
   if(new Blob([json]).size>max*3)throw Error('迁移包超过 192 MB，请分开备份');
   if(seq!==pageSeq)return;
   download('CampusDesk-'+today()+(pass?'-protected':'-move')+'.json',json,'application/json');
   out.textContent='已生成'+(pass?'加密':'明文')+'迁移包，含 '+catalog.length+' 份 PDF。请确认文件已保存。';return
  }
  if(file.size>max*3)throw Error('文件超过 192 MB');
  let obj=JSON.parse(await file.text());
  if(obj.format==='campusdesk.aes.8')obj=JSON.parse(await crypto80.unseal(obj,pass));
  if(obj.format!=='campusdesk.move.8'||await checksum(obj.content)!==obj.sha256)throw Error('格式不符或内容损坏');
  const data=JSON.parse(obj.content);
  if(!Array.isArray(data?.study?.questions)||!Array.isArray(data.study.words)||
    !['files','pages','extras'].every(k=>Array.isArray(data[k])&&data[k].every(pair=>Array.isArray(pair)&&typeof pair[0]==='string'&&pair.length>=2)))throw Error('迁移包结构错误');
  for(const [k,v] of data.extras){
   if(!extraKey80(k)||(/^(notes80|courses80|bm80[.])/.test(k)&&!Array.isArray(v)) ||
      (k==='run'&&(!Array.isArray(v?.ids)||!Array.isArray(v.a)||v.a.length!==v.ids.length)))throw Error('无效记录 '+k)
  }
  const d=normalizeState(data.study),pdfs=[];
  for(const [id,name,str] of data.files){
   const bytes=bytes70(str),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==id)throw Error('PDF 校验失败');
   pdfs.push([id,new File([bytes],name,{type:/[.]pdf$/i.test(name)?'application/pdf':'application/octet-stream'})])
  }
  if(seq!==pageSeq||!confirm('合并 '+d.questions.length+' 题、'+d.words.length+' 词、'+pdfs.length+' 份 PDF 和相关批注？请只导入可信的迁移包。'))return;
  await campusDeskSync.createBackup(true);
  const next=mergeBackup(state,d);
  if(!storeData(local=>Object.assign(local,next)))return;
  for(const [,pdf] of pdfs)await savePDF60(pdf);
  for(const [k,v] of data.pages)if(/^[a-f0-9]{64}:\d+$/.test(k)&&!await fetch60('pages',k))await dbOp60(['pages'],s=>s('pages').put(v,k));
  for(const k of ['pending','draft'])if(data[k]&&!await work80(k))await work80(k,data[k]);
  for(const [k,v] of data.extras)if(typeof k==='string'&&extraKey80(k)){
   if(['notes80','courses80'].includes(k)){
    const prev=get(k,[]),ids=new Set(prev.map(e=>e.id));put(k,[...prev,...v.filter(e=>!ids.has(e.id))])
   }else if(k.startsWith('bm80.'))put(k,[...new Set([...get(k,[]),...v].filter(Number.isInteger))].sort((a,b)=>a-b));
   else if(get(k)===null)put(k,v)
  }
  render();out.textContent='已校验并合并，原有批注和草稿已保留。'
 }catch(e){out.textContent='操作未完成 · '+e.message}finally{buttons.forEach(b=>b.disabled=false)}
}
acts.pack80=()=>migration80();
acts.unpack80=()=>chooseStudyFile('.json',migration80);
