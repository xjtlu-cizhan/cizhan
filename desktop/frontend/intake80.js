// PDF batches use explicit pairing and local checkpoints. Retain the source pages.
const studioDB80=()=>new Promise((ok,no)=>{
 const r=indexedDB.open('cd-studio-80',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('work');
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
});
async function work80(k,v){
 const db=await studioDB80();
 return new Promise((ok,no)=>{
  const tx=db.transaction('work',v===undefined?'readonly':'readwrite'),s=tx.objectStore('work');
  const r=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k);
  tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=()=>{db.close();no(tx.error)}
 })
}
const splitName80=s=>s.toLowerCase().replace(/\.pdf$|solutions?|answers?|keys?|解析|参考答案|答案|试卷|试题|[\s_.()-]/g,'');
const isKey80=f=>/solutions?|answers?|(?:^|[\s_-])key\b|解析|答案/i.test(f.name);
acts.pair80=async()=>{
 subjectIndex=$('#practiceSubject')?.value||$('[data-nb-sub]')?.value||'';
 attachToNotes=!!$('.nb-page');
 panel('试卷与答案配对',`<div class="hero80"><strong>一次选择试卷和答案</strong><p>支持多份文字版 PDF。自动按文件名配对，可手动调整。扫描件请使用图片切题。</p><input type="file" id="pairFiles80" accept=".pdf,application/pdf" multiple></div>
 <div id="resume80"></div><div id="matches80"></div><div class="xgrid">${subjectSelect()}<label>试卷排版<select id="cols80">${options(['自动识别','单栏','双栏'])}</select></label></div>
 <label class="xcheck"><input type="checkbox" id="trim80" checked>忽略重复页眉页脚</label>
 <div role="status" id="pairStatus80"></div><div class="xsticky">${row(xn('scan','图片切题'),primary('parse80','开始提取'))}</div>`,'pair80');
 const seq=pageSeq,files=$('#pairFiles80'),out=$('#matches80'),status=$('#pairStatus80');
 const draw=()=>{
  out.innerHTML=[...files.files].map((f,i)=>{
   const guess=[...files.files].map((v,j)=>i!==j&&isKey80(v)&&splitName80(v.name)===splitName80(f.name)?j:-1).filter(n=>n>=0);
   const match=guess.length===1?guess[0]:files.files.length===2&&!isKey80(f)&&isKey80(files.files[1-i])?1-i:-1;
   return '<label class="xbox">'+E(f.name)+'<select data-pair80="'+i+'"><option value="skip" '+(isKey80(f)?'selected':'')+'>答案文件 / 不单独入库</option><option value="" '+(!isKey80(f)&&match<0?'selected':'')+'>仅提取试卷</option>'+[...files.files].map((v,j)=>j===i?'':'<option value="'+j+'" '+(!isKey80(f)&&j===match?'selected':'')+'>配对 '+E(v.name)+'</option>').join('')+'</select></label>'
  }).join('')
 };
 files.onchange=draw;
 let stopped=false;
 acts.parse80=async(_,b)=>{
  const list=[...files.files],pairs=all('[data-pair80]').filter(el=>el.value!=='skip').map(el=>[list[+el.dataset.pair80],el.value?list[+el.value]:null]);
  if(!pairs.length)return note('请选择至少一份试卷');
  if((await work80('pending'))?.length&&!confirm('继续会替换上次未完成的配对批次，确定开始？'))return;
  if(pageSeq!==seq)return;
  const sub=$('#xsubject').value,layout=$('#cols80').selectedIndex,trim=$('#trim80').checked;
  const results=[],errors=[];
  stopped=false;b.disabled=true;files.disabled=true;
  const alive=()=>pageSeq===seq&&!stopped;
  status.innerHTML='<p></p>'+xn('stop80','停止提取');acts.stop80=()=>{stopped=true};
  const msg=t=>{if(alive())$('p',status).textContent=t};
  try{
   for(const [file,key] of pairs){
    if(!alive())break;
    try{
     const parsed=await extract80(file,layout,trim,msg,alive,false);
     if(!parsed.items.length){
      if(!parsed.text.trim()){
       errors.push(file.name+' · 无文字层。原件已保存在 PDF 书架，可框选题图。');
       if(pairs.length===1){
        status.innerHTML=hint(errors[0])+row(primary('read60','打开原件框选',parsed.id),xn('scan','图片切题'));
        return
       }
       continue
      }
      throw Error('未识别题号，请改用图片切题')
     }
     const group={id:uid(),name:file.name.replace(/\.pdf$/i,''),subject:sub,items:parsed.items};
     if(key)try{match80(group,await extract80(key,0,trim,msg,alive,true))}
     catch(e){errors.push(key.name+' · '+e.message)}
     if(alive()){results.push(group);await work80('pending',results)}
    }catch(e){errors.push(file.name+' · '+e.message)}
   }
   if(seq!==pageSeq)return;
   if(results.length){reviewBatch80(results);if(errors.length)note(errors.join('；'))}
   else status.textContent=stopped?'已停止':errors.join('；')
  }finally{b.disabled=false;files.disabled=false;if(seq===pageSeq&&$('button',status))$('button',status).remove()}
 };
 const [pending,edit]=await Promise.all([work80('pending'),work80('draft')]);
 if(seq!==pageSeq)return;
 $('#resume80').innerHTML=row(pending?.length?xn('continue80','继续核对 '+pending.length+' 份试卷'):'',edit?xn('draft80','恢复录入草稿'):'');
 acts.continue80=()=>reviewBatch80(pending)
};
// A previous question can continue in a new column or on a new page.
// Check pixels too, so diagram-only continuations survive while white strips do not.
function trimClip80(clip,hasText){
 const w=clip.width,h=clip.height,ctx=clip.getContext('2d',{willReadFrequently:true});
 if(!w||!h)return null;
 const data=ctx.getImageData(0,0,w,h).data;
 function ink(y){
  for(let i=y*w*4,end=i+w*4;i<end;i+=4)
   if(data[i+3]>16&&(data[i]<247||data[i+1]<247||data[i+2]<247))return true;
  return false
 }
 let first=0,last=h-1;
 while(first<h&&!ink(first))first++;
 if(first===h)return hasText?clip:null;
 while(last>first&&!ink(last))last--;
 first=Math.max(0,first-18);last=Math.min(h-1,last+24);
 if(!first&&last===h-1)return clip;
 const out=canvas(w,last-first+1);
 out.getContext('2d').drawImage(clip,0,first,w,out.height,0,0,w,out.height);
 return out
}
async function extract80(file,layout,trim,msg,alive,answer){
 const lib=await loadStudyPdf(),pdf=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
 try{
  if(pdf.numPages>100)throw Error('超过 100 页，请分批导入');
  const id=await savePDF60(file),pages=[],freq=new Map(),items=[],raw=[];
  const edgeKey=l=>l.text.replace(/\d+/g,'#').replace(/\s+/g,'').toLowerCase();
  const numbered=l=>!(/^\d+\.\d/.test(l.text))&&num60({stem:l.text});
  for(let i=1;i<=pdf.numPages;i++){
   if(!alive())throw Error('已停止');
   msg(file.name+' · 分析页面 '+i+' / '+pdf.numPages);
   const pg=await pdf.getPage(i),t=await pg.getTextContent(),view=pg.getViewport({scale:1}),W=view.width,H=view.height;
   const lines=[];
   for(const x of t.items){
    if(!x.str?.trim())continue;
    const [left,y]=view.convertToViewportPoint(x.transform[4],x.transform[5]),h=Math.max(6,x.height),last=lines.at(-1);
    if(last&&Math.abs(y-last.y)<h*.32&&left>=last.left-2&&left-last.end<35){last.text+=' '+x.str.trim();last.end=left+x.width}
    else lines.push({left,y,h,end:left+x.width,text:x.str.trim()})
   }
   const edge=l=>l.y<H*.08||l.y>H*.92;
   for(const k of new Set(lines.filter(l=>edge(l)&&!numbered(l)).map(edgeKey)))freq.set(k,1+(freq.get(k)||0));
   pages.push({lines,W,H,pg,edge})
  }
  let cur=null,scale;
  for(const [i,{lines,W,H,pg,edge}] of pages.entries()){
   if(!alive())throw Error('已停止');
   msg(file.name+' · 提取 '+(i+1)+' / '+pages.length);
   const clean=lines.filter(l=>!trim||!edge(l)||numbered(l)||!((freq.get(edgeKey(l))||0)>=Math.max(2,pages.length*.6)||/^(?:page\s*)?\d+\s*(?:\/|of)\s*\d+$/i.test(l.text)));
   const double=layout===2||!layout&&clean.some(l=>l.left<W*.24&&numbered(l))&&clean.some(l=>l.left>=W*.47&&l.left<W*.7&&numbered(l));
   const cols=double?2:1;
   scale=Math.min(3,1900/Math.max(W,H));
   const c=canvas(W*scale,H*scale);await pg.render({canvasContext:c.getContext('2d'),viewport:pg.getViewport({scale})}).promise;
   for(let col=0;col<cols;col++){
    const a=col*W/cols,b=(col+1)*W/cols;
    const rows=clean.filter(l=>l.left>=a-(double&&col?W*.02:0)&&l.left<b-(double&&!col?W*.02:0)).sort((x,y)=>x.y-y.y||x.left-y.left);
    raw.push(...rows.map(l=>l.text));
    const removed=lines.filter(l=>!clean.includes(l));
    let top=Math.max(0,...removed.filter(l=>l.y<H/2).map(l=>l.y+Math.max(4,l.h*.4)));
    const end=Math.min(H,...removed.filter(l=>l.y>H/2).map(l=>l.y-l.h));
    const cut=bottom=>{
     if(!cur||bottom-top<5)return;
     const text=rows.filter(l=>l.y>=top&&l.y<bottom).map(l=>l.text);
     const clip=canvas(Math.ceil((b-a)*scale),Math.ceil((bottom-top)*scale));
     clip.getContext('2d',{willReadFrequently:true}).drawImage(c,-a*scale,-top*scale);
     const content=trimClip80(clip,text.length>0);
     if(content){if(i+1!==cur.origin60.page)cur.origin60.endPage=i+1;cur.images.push(content.toDataURL('image/jpeg',.9));content.width=0;cur.lines.push(...text)}
     clip.width=0
    };
    for(const l of rows){
     if(l.left-a>(b-a)*.38||!numbered(l))continue;
     const y=Math.max(0,l.y-l.h-3);cut(y);top=y;
     cur={lines:[],images:[],number60:Number(numbered(l)),origin60:{id,name:file.name,page:i+1}};items.push(cur)
    }
    cut(end)
   }
   c.width=0;pg.cleanup()
  }
  return {id,text:raw.join('\n'),items:items.filter(x=>x.lines.length).map(x=>{
   const text=x.lines.join('\n'),q=parsed70(text);
   return {...q,crops180:x.images.length,raw:text,number60:x.number60,origin60:x.origin60,image:x.images[0],extra70:x.images.slice(1),type80:guess80(text,q)}
  })}
 }finally{await pdf.destroy()}
}
function guess80(text,q){
 return q.options?.length>=2?'选择题':/证明|\bprove\b|show that/i.test(text)?'证明题':/填空|_{3,}/.test(text)?'填空题':/计算|evaluate|calculate/i.test(text)?'计算题':'简答题'
}
function match80(group,ans){
 const {keys,duplicates}=keyMap60(ans.text),count=new Map();
 for(const q of group.items)count.set(q.number60,(count.get(q.number60)||0)+1);
 const allKeys=set([...keys.keys(),...ans.items.map(v=>v.number60).filter(Boolean)]);
 const duplicatesInPaper=[...count].filter(([,n])=>n>1).map(([k])=>k);
 const conflicts=set([...duplicates,...duplicatesInPaper,...allKeys.filter(k=>ans.items.filter(v=>v.number60===k).length>1)]);
 const missing=[...count.keys()].filter(k=>!allKeys.includes(k));
 const extras=allKeys.filter(k=>!count.has(k));
 group.check='缺答案 '+(missing.join('、')||'无')+' · 重号 '+(conflicts.join('、')||'无')+' · 未匹配答案 '+(extras.join('、')||'无');
 for(const q of group.items){
  const n=q.number60,rows=ans.items.filter(v=>v.number60===n);
  q.pair180={count:allKeys.length,total:group.items.length,missing:missing.includes(n),extras};
  if(count.get(n)>1||duplicates.has(n)||rows.length>1){q.warn80='题号重复';continue}
  const row=rows[0],raw=(keys.get(n)||row?.stem||'').trim();
  const m=raw.match(/^(?:答案|Answer)?\s*[:：]?\s*([A-H]{1,6})(?=$|[\s.。、:：])/i);
  if(m)q.answer=m[1].toUpperCase();
  else if(!q.options?.length&&raw.length<90)q.answer=raw;
  if(row&&!/\s\d+[.)、]\s*[A-H]\b/i.test(row.raw)){
   q.explanation=row.raw.replace(/^\s*(?:Q(?:uestion)?\s*|第)?\d+\s*[.)题:：、]\s*/i,'').trim();
   q.answerImages=[row.image,...row.extra70].filter(Boolean)
  }
 }
}
// Only report observed evidence. Plain text is valid without a crop.
function pdfIssues180(items){
 const count=new Map();
 for(const q of items)if(q.number60)count.set(+q.number60,(count.get(+q.number60)||0)+1);
 const issues=[];
 items.forEach((q,i)=>{
  const o=q.origin60;if(!o?.id)return;
  const reasons=[],pair=q.pair180;
  if(count.get(+q.number60)>1||q.warn80==='题号重复')reasons.push('题号重复');
  if(q.crops180>[q.image,...(q.extra70||[])].filter(Boolean).length||(!q.image&&!q.stem?.trim()))reasons.push('题图缺失');
  if(pair?.missing)reasons.push('未匹配答案');
  if(o.endPage>o.page)reasons.push('跨页，请核对题尾');
  if(reasons.length)issues.push({i,reasons})
 });
 return issues
}
function checks180(items){
 if(!items.some(q=>q.origin60?.id))return;
 const panel=document.createElement('section');panel.className='xbox pdfChecks180';
 $('#batch').before(panel);
 const pair=items.find(q=>q.pair180)?.pair180;
 function draw(){
  const issues=pdfIssues180(items.map((q,i)=>({...q,number60:+$('[data-num70]',boxes[i]).value,stem:$('[data-stem]',boxes[i]).value})));
  panel.innerHTML=titleD('PDF 入库检查 · '+issues.length+' 题待核对')+
   (pair&&pair.count!==pair.total?hint('题数不一致 · 试卷 '+pair.total+' 题，识别到 '+pair.count+' 个答案编号'):'')+
   (pair?.extras.length?hint('答案中多出的题号 · '+pair.extras.join('、')):'')+
   (issues.length?hint('点问题对照原页。取消勾选可跳过该题，其他题照常保存。'):'')+
   issues.map(({i,reasons})=>{
    const o=items[i].origin60;
    return row(xn('issue180','P'+o.page+' · #'+$('[data-num70]',boxes[i]).value+' · '+reasons.join(' / '),i))
   }).join('')
 }
 const boxes=all('#batch [data-item]');
 draw();
 $('#batch').addEventListener('change',e=>{if(e.target.matches('[data-num70],[data-stem]'))draw()});
 const reveal=async(i,page)=>{
  const box=boxes[i],q=items[i],o=q.origin60;
  $('.original180',dlg)?.remove();
  const preview=document.createElement('section');preview.className='original180';
  $('[data-use]',box).closest('label').after(preview);
  preview.innerHTML=titleD(o.name+' · P'+page+' · #'+$('[data-num70]',box).value)+
   row(xn('hide180','收起原页'),o.endPage>o.page?xn('otherPage180',page===o.page?'查看题尾':'查看题首',i):'')+hint('正在打开原页…');
  acts.otherPage180=()=>reveal(i,page===o.page?o.endPage:o.page);
  acts.hide180=()=>preview.remove();
  box.scrollIntoView({block:'start'});$('[data-use]',box).focus({preventScroll:true});
  let pdf;
  try{
   const file=await fetch60('files',o.id),lib=await loadStudyPdf();
   pdf=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
   const pg=await pdf.getPage(+page),v=pg.getViewport({scale:1}),view=pg.getViewport({scale:Math.min(2,1700/Math.max(v.width,v.height))});
   if(!preview.isConnected)return;
   const c=canvas(view.width,view.height);
   await pg.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
   c.style.cssText='width:100%;height:auto';preview.lastElementChild.replaceWith(c)
  }catch{preview.lastElementChild.textContent='原件暂不可读，可从 PDF 书架补回。'}
  finally{await pdf?.destroy()}
 };
 acts.issue180=k=>reveal(+k,items[k].origin60.page)
}
function reviewBatch80(groups){
 clearTimeout(timer80);const g=groups[0],list=g.items;
 drafts=list;scanFile52=g.name;subjectIndex=g.subject;
 editor('核对图片与题干');
 $('[data-set-mode]',dlg).value='+';$('[data-set-mode]',dlg).dispatchEvent(new Event('change',{bubbles:true}));
 $('#batch').before(Object.assign(document.createElement('p'),{className:'hero80',textContent:'待核对 '+groups.length+' 份 · '+list.length+' 题 · 参考答案 '+list.filter(q=>q.answer).length+' · 解析 '+list.filter(q=>q.explanation).length+' · 缺答案或题号冲突 '+list.filter(q=>!q.answer||q.warn80).length}));
 $('#batch').dataset.pending=g.id;if(g.check)$('#batch').insertAdjacentHTML('beforebegin',hint(g.check+'。请逐题核对答案后勾选确认。'));
 if(groups.length>1)$('#batch').insertAdjacentHTML('beforebegin',xn('skip80','跳过此卷，核对下一份'));
 acts.skip80=async()=>{if(confirm('跳过本卷？原始 PDF 仍在书架。')){clearTimeout(timer80);await work80('draft',null);await advance80(g.id)}}
}
async function advance80(id){
 const groups=await work80('pending');
 if(!id||id!==groups?.[0]?.id)return;
 const next=groups.slice(1);await work80('pending',next.length?next:null);
 if(next.length)reviewBatch80(next)
}
function readDraft80(){
 const rows=all('#batch [data-item]').map((el,i)=>{
  const val=k=>$('[data-'+k+']',el).value;
  return {...drafts[i],stem:val('stem'),answer:val('ans'),options:val('opts').split('\n'),number60:val('num70'),points60:val('pts70'),topic:val('topic'),explanation:val('exp'),diff80:val('difficulty'),verified:$('[data-verified]',el).checked,use:$('[data-use]',el).checked}
 });
 return {rows,sub:$('#xsubject').value,project:$('#xproject').value,wrong:$('#toNotes').checked,name:$('[data-set-name]').value,group:$('[data-set-mode]').value,pending:$('#batch').dataset.pending||''}
}
function restoreEdit80(data){
 drafts=data.rows;subjectIndex=data.sub;attachToNotes=data.wrong;editor('继续核对');
 $('#batch').dataset.pending=data.pending;$('#xproject').value=data.project;
 $('[data-set-mode]',dlg).value=data.group;$('[data-set-name]',dlg).value=data.name;
 all('#batch [data-item]').forEach((box,i)=>{
  const q=drafts[i];$('[data-difficulty]',box).value=q.diff80||'未评';$('[data-verified]',box).checked=!!q.verified;$('[data-use]',box).checked=q.use!==false
 });
 $('[data-set-mode]',dlg).dispatchEvent(new Event('change',{bubbles:true}))
}
acts.draft80=async()=>{const data=await work80('draft');if(data?.rows?.length)restoreEdit80(data);else note('没有未保存的录入草稿')};
let timer80;
function checkpoint80(){
 if(!$('#batch [data-item]'))return;
 const data=readDraft80();
 work80('draft',data).catch(()=>note('草稿暂存失败，请检查本机空间'))
}
function draftEvents80(){
 const form=$('.xbody',dlg);
 form.addEventListener('input',()=>{clearTimeout(timer80);timer80=setTimeout(checkpoint80,450)});
 onClose=()=>{clearTimeout(timer80);if(drafts.length&&$('#batch')&&form.contains($('#batch')))checkpoint80()}
}
acts.join80=i=>{
 const d=readDraft80(),q=d.rows[+i],v=d.rows[+i+1];if(!v)return note('没有下一题');
 if(!confirm('将下一题的文字和图片接入本题？请重新检查答案。'))return;
 q.stem+='\n'+v.stem;q.options.push(...v.options.filter(Boolean));q.original100=[...q.original100||[],...v.original100||[]];q.extra70=[...q.extra70||[],v.image,...v.extra70||[]].filter(Boolean);
 if(!q.image)q.image=q.extra70.shift();q.answer=[q.answer,v.answer].filter(Boolean).join(' ');q.explanation+='\n'+v.explanation;q.answerImages=[...q.answerImages||[],...v.answerImages||[]];q.verified=false;
 d.rows.splice(+i+1,1);restoreEdit80(d);checkpoint80()
};
acts.divide80=async i=>{
 const d=readDraft80(),q=d.rows[+i],v={stem:'',origin60:q.origin60,number60:+q.number60+1,points60:1};
 const pos=$('[data-item="'+i+'"] [data-stem]').selectionStart;
 if(q.image){
  const percent=Number(prompt('题图从上到下在哪个百分比处切开？（1–99）','50'));
  if(!(percent>0&&percent<100))return;
  const editSeq=pageSeq,img=new Image();img.src=q.image;await img.decode();if(editSeq!==pageSeq)return;
  const y=Math.max(1,Math.min(img.height-1,Math.round(img.height*percent/100))),piece=(top,h)=>{const c=canvas(img.width,h);c.getContext('2d').drawImage(img,0,-top);return c.toDataURL('image/jpeg',.95)};
  v.image=piece(y,img.height-y);q.image=piece(0,y);v.extra70=q.extra70;q.extra70=[]
 }else if(!pos||pos>=q.stem.length)return note('请将光标放在题干要拆分的位置');
 if(pos){v.stem=q.stem.slice(pos);q.stem=q.stem.slice(0,pos)}
 q.verified=false;d.rows.splice(+i+1,0,v);restoreEdit80(d);checkpoint80();note('请核对题干、选项和原题号')
};
