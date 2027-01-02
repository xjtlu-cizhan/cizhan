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
 subjectIndex=get('intake181',{}).sub||$('#practiceSubject')?.value||$('[data-nb-sub]')?.value||'';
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
  }finally{b.disabled=false;files.disabled=false;if(seq===pageSeq)$('[data-x=stop80]',status)?.remove()}
 };
 const [pending,edit]=await Promise.all([work80('pending'),work80('draft')]);
 if(seq!==pageSeq)return;
 $('#resume80').innerHTML=row(pending?.length?xn('continue80','继续核对 '+pending.length+' 份试卷'):'',edit?xn('draft80','恢复录入草稿'):'');
 acts.continue80=()=>edit?.pending===pending[0].id?restoreEdit80(edit):reviewBatch80(pending)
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
// Keep the answer key separate from display order. IndexedDB preserves this shared object.
function match80(group,ans){
 const {keys,duplicates,values181}=keyMap60(ans.text),key={},count=new Map();
 for(const q of group.items)count.set(q.number60,(count.get(q.number60)||0)+1);
 for(const n of set([...keys.keys(),...ans.items.map(v=>v.number60).filter(Boolean)])){
  const rows=ans.items.filter(v=>v.number60===n),row=rows[0];
  const entry=key[n]={duplicate:duplicates.has(n)||rows.length>1,
   choices:set([...(values181.get(n)||[]),...rows.map(r=>r.stem)].filter(Boolean))};
  if(row&&!/\s\d+[.)、]\s*[A-H]\b/i.test(row.raw||'')){
   entry.explanation=(row.raw||'').replace(/^\s*(?:Q(?:uestion)?\s*|第)?\d+\s*[.)题:：、]\s*/i,'').trim();
   entry.images=[row.image,...row.extra70||[]].filter(Boolean)
  }
 }
 for(const q of group.items){
  const n=q.number60,entry=key[n];
  q.pair180={key,original:n};q.keyNumber181=n;
  if(!entry||count.get(n)>1||entry.duplicate)continue;
  const candidate=candidate181(entry,q.options?.length);
  if(candidate)q.answer=candidate;
  if(entry.images){q.explanation=entry.explanation;q.answerImages=entry.images}
  q.pair180.answer=q.answer||''
 }
}
function candidate181(entry,choice){
 const raw=entry?.choices[0]?.trim()||'';
 const m=raw.match(/^(?:答案|Answer)?\s*[:：]?\s*([A-H]{1,6})(?=$|[\s.。、:：])/i);
 return m?m[1].toUpperCase():!choice&&raw.length<90?raw:''
}
function pdfIssues180(items){
 const count=new Map();
 for(const q of items)if(q.use!==false&&q.number60)count.set(+q.number60,(count.get(+q.number60)||0)+1);
 const issues=[];
 items.forEach((q,i)=>{
  const o=q.origin60;if(!o?.id||q.use===false)return;
  const reasons=[],pair=q.pair180,key=pair?.key,n=+q.number60;
  if(count.get(n)>1)reasons.push('题号重复');
  if(key?.[n]?.duplicate)reasons.push('答案侧重号');
  if(q.crops180>[q.image,...(q.extra70||[])].filter(Boolean).length||(!q.image&&!q.stem?.trim()))reasons.push('题图缺失');
  if(key?!key[n]:pair?.missing)reasons.push('未匹配答案');
  if(o.endPage>o.page)reasons.push('跨页，请核对题尾');
  if(pair&&!key)reasons.push('旧配对，请重新核对');
  if(q.changed181&&!q.checked181)reasons.push('配对已变更');
  if(reasons.length)issues.push({i,reasons})
 });
 return issues
}
function binding181(box){
 return JSON.stringify(['num70','opts','ans'].map(k=>$('[data-'+k+']',box).value))
}
function verified181(q,box){
 return $('[data-verified]',box).checked&&(!q.origin60?.id||q.checked181===binding181(box))
}
function checks180(items){
 if(!items.some(q=>q.origin60?.id))return;
 const batch=$('#batch'),body=$('.xbody',dlg),panel=document.createElement('section');
 panel.className='xbox pdfChecks180';
 const settings=document.createElement('details');
 settings.innerHTML='<summary>保存设置</summary>';
 while(body.firstElementChild!==batch)settings.append(body.firstElementChild);
 batch.before(panel,settings);
 const key=items.find(q=>q.pair180?.key)?.pair180.key;
 const boxes=()=>all('[data-item]',batch);
 let todo=[],current=items.findIndex(q=>q.current181);
 function jump(i){
  if(!items[i]?.origin60?.id)return;
  current=i;
  items.forEach((q,j)=>q.current181=j===i);
  reveal(i,items[i].origin60.page);
  checkpoint80()
 }
 function navigate(dir){
  if(!todo.length)return note('已完成所选题目的核对');
  const pos=todo.indexOf(current);
  if(pos!==-1)return jump(todo[(pos+dir+todo.length)%todo.length]);
  const order=dir>0?todo:todo.slice().reverse();
  jump(order.find(i=>(i-current)*dir>0)??order[0])
 }
 acts.next181=()=>navigate(1);
 acts.prev181=()=>navigate(-1);
 acts.later181=()=>{if(current<0)current=todo[0];if(current>=0)items[current].later181=true;draw();jump(todo.find(i=>i!==current)??todo[0])};
 function draw(){
  const list=boxes(),rows=list.map((b,i)=>({...items[i],use:$('[data-use]',b).checked,
   number60:+$('[data-num70]',b).value,stem:$('[data-stem]',b).value}));
  const selected=rows.filter(q=>q.use),numbers=new Set(selected.map(q=>q.number60));
  const issues=pdfIssues180(rows),byIndex=new Map(issues.map(t=>[t.i,t.reasons]));
  todo=[];
  list.forEach((box,i)=>{
   const q=items[i],row=rows[i];if(!q.origin60?.id)return;
   const check=$('[data-verified]',box),binding=binding181(box);
   const pair=q.pair180,n=row.number60,entry=key?.[n],reasons=byIndex.get(i)||[];
   const conflict=reasons.includes('题号重复');
   if((q.conflict181!==undefined&&conflict!==q.conflict181)||q.checked181!==binding)check.checked=false;
   q.conflict181=conflict;
   if(!check.checked)delete q.checked181;
   const verified=check.checked&&$('[data-ans]',box).value.trim();
   if(row.use&&!verified)todo.push(i);
   const suggested=candidate181(entry,$('[data-opts]',box).value.trim());
   const original=pair?.answer||q.old181||'无';
   const status=$('[data-compare181]',box);
   status.innerHTML=hint('P'+row.origin60.page+' · 识别号 '+q.original181+' → 配对号 '+(n||'—')+' · '+(q.manual181?'手填':pair?'自动匹配':'原文')+
    (verified?' · 已核对':row.use?' · 待核对':' · 已跳过'))+
    (pair||q.changed181?hint('原答案 '+original+' · 候选 '+(entry?.duplicate?entry.choices.join(' / '):suggested||'无')):'')+
    (reasons.length?hint(reasons.join(' / ')):'')+
    (suggested&&!entry.duplicate&&!conflict&&!q.manual181&&!verified&&!$('[data-ans]',box).value?xn('useKey181','填入候选 '+suggested,i):'')
  });
  todo.sort((a,b)=>Number(!!items[a].later181)-Number(!!items[b].later181));
  const extras=Object.keys(key||{}).filter(n=>!numbers.has(+n));
  const summary=['已选 '+selected.length+' 题，其中 '+todo.length+' 题待核对','跳过 '+(rows.length-selected.length)+' 题'];
  for(const kind of ['题号重复','答案侧重号','未匹配答案','跨页，请核对题尾','题图缺失']){
   const n=issues.filter(t=>t.reasons.includes(kind)).length;if(n)summary.push(kind+' '+n)
  }
  if(key&&Object.keys(key).length!==selected.length)summary.push('题数不一致');
  const open=$('details',panel)?.open;
  panel.innerHTML='<strong role="status">'+E(summary.join(' · '))+'</strong>'+
   (todo.length?row(primary('next181','核对下一处'),xn('prev181','上一处'),xn('later181','稍后处理')):'')+
   '<details '+(open?'open':'')+'><summary>查看疑点与原页</summary>'+
   (extras.length?hint('答案中多出的题号 · '+extras.join('、')):'')+
   rows.map((q,i)=>q.origin60?.id&&q.use?xn(byIndex.has(i)?'issue180':'original181','P'+q.origin60.page+' · #'+q.number60+' · '+(byIndex.get(i)?.join(' / ')||'查看原页'),i):'').join('')+'</details>'
 }
 function edit(e){
  const b=e.target.closest('[data-item]');if(!b)return;
  const q=items[+b.dataset.item];
  if(!q.origin60?.id){if(e.target.matches('[data-use]'))draw();return}
  if(!e.target.matches('[data-use],[data-ans],[data-opts],[data-num70],[data-verified],[data-stem]'))return;
  const num=$('[data-num70]',b).value,opts=$('[data-opts]',b).value,ans=$('[data-ans]',b);
  if(e.type==='input'&&e.target===ans)q.manual181=true;
  if(q.num181!==num||q.opts181!==opts){
   q.changed181=true;q.num181=num;q.opts181=opts;
   if(!q.manual181){q.old181 ||= ans.value;ans.value=''}
   const exp=$('[data-exp]',b);
   if(q.pair180&&exp.value===q.pair180.key?.[q.keyNumber181]?.explanation)exp.value='';
   delete q.keyNumber181;
   q.answerImages=[];$('[data-key-images]',b)?.remove()
  }
  if(e.target.matches('[data-verified]')&&e.target.checked&&ans.value.trim()){
   q.checked181=binding181(b);q.later181=false
  }
  draw()
 }
 acts.useKey181=i=>{
  const b=boxes()[i],q=items[i],entry=key?.[+$('[data-num70]',b).value];
  if(!entry||entry.duplicate||q.manual181||q.conflict181)return;
  $('[data-ans]',b).value=candidate181(entry,$('[data-opts]',b).value.trim());
  $('[data-exp]',b).value ||= entry.explanation||'';
  q.keyNumber181=+$('[data-num70]',b).value;
  q.answerImages=entry.images||[];delete q.checked181;
  $('[data-key-images]',b)?.remove();
  if(q.answerImages.length)$('[data-verified]',b).closest('label').insertAdjacentHTML('afterend',
   '<details data-key-images><summary>查看配对解析图</summary>'+images52(q.answerImages)+'</details>');
  draw();checkpoint80()
 };
 boxes().forEach((b,i)=>{
  const q=items[i];if(!q.origin60?.id)return;
  // Old drafts do not record answer provenance. Preserve the text and require fresh confirmation.
  if(q.original181==null&&!q.pair180?.key&&q.answer&&q.use!=null)q.manual181=true;
  q.original181??=q.pair180?.original||q.number60||i+1;
  q.num181=$('[data-num70]',b).value;q.opts181=$('[data-opts]',b).value;
  const field=$('[data-num70]',b).closest('label');
  field.firstChild.textContent='配对题号';
  $('[data-use]',b).closest('label').after(field);
  field.insertAdjacentHTML('afterend','<div data-compare181></div>');
  $('[data-use]',b).checked=q.use!==false;
  $('[data-verified]',b).checked=!!q.verified
 });
 batch.addEventListener('input',edit);
 batch.addEventListener('change',e=>{if(e.target.type==='checkbox')edit(e)});
 draw();
 const reveal=async(i,page)=>{
  const box=boxes()[i],q=items[i],o=q.origin60;
  $('.original180',dlg)?.remove();
  $('.step181',dlg)?.remove();
  $('[data-verified]',box).closest('label').insertAdjacentHTML('afterend',
   '<div class="step181">'+row(xn('prev181','上一处'),primary('next181','核对下一处'),xn('later181','稍后处理'))+'</div>');
  const preview=document.createElement('section');preview.className='original180';
  $('[data-compare181]',box).after(preview);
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
 acts.original181=acts.issue180=k=>jump(+k);
 if(current>=0&&todo.length)queueMicrotask(()=>{if(batch.isConnected)jump(todo.includes(current)?current:todo[0])})
}
function reviewBatch80(groups){
 clearTimeout(timer80);const g=groups[0],list=g.items;
 const pref=get('intake181',{});
 drafts=list;scanFile52=g.name;subjectIndex=g.subject||pref.sub;
 attachToNotes=pref.wrong??attachToNotes;
 editor('核对图片与题干');
 $('[data-set-mode]',dlg).value='+';$('[data-set-mode]',dlg).dispatchEvent(new Event('change',{bubbles:true}));
 $('#batch').dataset.pending=g.id;
 $('.pdfChecks180',dlg)?.insertAdjacentHTML('afterend',groups.length>1?row(xn('skip80','跳过此卷，核对下一份 · 剩 '+groups.length+' 份')):'');
 checkpoint80();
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
  return {...drafts[i],stem:val('stem'),answer:val('ans'),options:val('opts').split('\n'),number60:val('num70'),points60:val('pts70'),topic:val('topic'),explanation:val('exp'),diff80:val('difficulty'),verified:verified181(drafts[i],el),use:$('[data-use]',el).checked}
 });
 return {rows,sub:$('#xsubject').value,project:$('#xproject').value,wrong:$('#toNotes').checked,name:$('[data-set-name]').value,group:$('[data-set-mode]').value,pending:$('#batch').dataset.pending||''}
}
function restoreEdit80(data){
 drafts=data.rows;subjectIndex=data.sub;attachToNotes=data.wrong;editor('继续核对');
 $('#batch').dataset.pending=data.pending;$('#xproject').value=data.project;
 $('[data-set-mode]',dlg).value=data.group;$('[data-set-name]',dlg).value=data.name;
 all('#batch [data-item]').forEach((box,i)=>{
  const q=drafts[i];$('[data-difficulty]',box).value=q.diff80||'未评';if(!q.origin60?.id)$('[data-verified]',box).checked=!!q.verified;$('[data-use]',box).checked=q.use!==false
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
 form.addEventListener('change',()=>{clearTimeout(timer80);timer80=setTimeout(checkpoint80,450)});
 form.addEventListener('input',()=>{clearTimeout(timer80);timer80=setTimeout(checkpoint80,450)});
 onClose=()=>{clearTimeout(timer80);if(drafts.length&&$('#batch')&&form.contains($('#batch')))checkpoint80()}
}
acts.join80=i=>{
 const d=readDraft80(),q=d.rows[+i],v=d.rows[+i+1];if(!v)return note('没有下一题');
 if(!confirm('将下一题的文字和图片接入本题？请重新检查答案。'))return;
 q.stem+='\n'+v.stem;q.options.push(...v.options.filter(Boolean));q.original100=[...q.original100||[],...v.original100||[]];q.extra70=[...q.extra70||[],v.image,...v.extra70||[]].filter(Boolean);
 if(!q.image)q.image=q.extra70.shift();
 if(!q.origin60?.id)q.answer=[q.answer,v.answer].filter(Boolean).join(' ');
 else if(!q.manual181&&v.manual181){q.answer=v.answer;q.manual181=true}
 else if(q.manual181&&v.manual181)q.answer=[q.answer,v.answer].join(' ');
 else if(!q.manual181){q.old181=q.answer;q.answer=''}
 q.changed181=true;delete q.checked181;q.explanation+='\n'+v.explanation;q.answerImages=[...q.answerImages||[],...v.answerImages||[]];q.verified=false;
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
 q.changed181=true;delete q.checked181;
 if(q.origin60?.id&&!q.manual181){q.old181=q.answer;q.answer=''}
 Object.assign(v,{pair180:q.pair180,original181:q.original181,changed181:true});
 if(q.image){q.crops180=1;v.crops180=1+(v.extra70?.length||0)}
 q.verified=false;d.rows.splice(+i+1,0,v);restoreEdit80(d);checkpoint80();note('请核对题干、选项和原题号')
};
