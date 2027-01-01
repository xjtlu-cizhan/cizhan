// Pairing uses a 12-byte IV and a 16-byte GCM tag. Both limits must hold.
const packetSize150=n=>16+4*Math.ceil((n+16)/3);
const fits150=n=>n<=18*1024*1024-40&&packetSize150(n)<=24*1024*1024;
const scratchKey150=(id,q)=>'scratch100.'+JSON.stringify([id,q]);
const mediaKeys150=p=>new Set(p.roster141.flatMap(q=>[...q.figures141,...q.solutions141]));
function bundle150(r){
 const mock=!!r.ids,p=mock?source150(r.id):r;
 if(!p?.roster141)throw Error(trD('请先核对旧卷题序','Confirm the legacy roster first'));
 const keys=mediaKeys150(p);
 return structuredClone({mock,paper:p,timer:mock?r:null,
  ink:mock?listD('inkPages').filter(a=>a.exam===r.id):[],
  scratch:mock?r.ids.map(q=>get(scratchKey150(r.id,q),'')):[],
  media:listD('media141').filter(x=>keys.has(x.id))})
}
function brief150(data){
 const T=trD,{paper:p,timer:r}=data;
 return titleD((r?.title||p.title141||'PDF')+' · '+p.id.slice(-8))+
 hint('#'+((r?.i??p.position141??0)+1)+' / '+p.roster141.length+' · '+(r?clock(Math.ceil(Math.max(0,r.end-now())/1000)):'P'+p.page)+' · '+T('已答 ','Answered ')+Object.values(r?.a||p.answers).filter(x=>x.length).length+' · '+T('笔迹 ','Ink ')+(data.ink.length+Object.values(p.lines||{}).filter(a=>a.length).length))
}
acts.send150=()=>{
 const T=trD,rows=[get('run'),...listD('sheets120').filter(p=>!p.submitted&&p.roster141)].filter(Boolean);
 panel(T('发送当前进度','Send progress'),rows.length?pickD('selected150',T('仅发送所选卷次','Selected sitting only'),rows.map((r,i)=>[i,(r.title||r.title141||'PDF')+' · '+r.id.slice(-8)]),0)+
 checkD('file150',T('包含原卷 PDF 和题图','Include original PDF and images'))+'<div id="estimate150"></div>':emptyD(),'send150');
 if(!rows.length)return;
 const box=$('#estimate150');let version=0;
 async function draw(){
  const n=++version,r=rows[+valD('selected150')],files=$('#file150').checked;
  box.textContent=T('计算中…','Calculating…');
  try{
   const data=bundle150(r),p=data.paper;
   const f=p.doc?await attach140.file(p.doc):null;
   if(!files)data.media=[];
   let huge=files&&f?.size>14*1024*1024;
   if(files&&f&&!huge)data.pdf=base70(new Uint8Array(await f.arrayBuffer()));
   const packet={format:'desk-session-150',device:/Android/i.test(navigator.userAgent)?'Android':'Desktop',saved:r.updatedAt||r.active141?.at(-1)?.end||r.at||r.start,data,hash:await checksum(JSON.stringify(data))};
   const size=new TextEncoder().encode(JSON.stringify(packet)).length+(huge?4*Math.ceil(f.size/3):0);
   if(version!==n||!box.isConnected)return;
   box.innerHTML=brief150(data)+hint((p.doc?f?files?T('含 PDF','PDF included'):T('未选原件','PDF excluded'):T('本机缺原件','Original missing'):'')+' · '+T('题图 ','Images ')+data.media.length+'/'+mediaKeys150(p).size)+
    hint(size+' / 18874328 B · '+T('加密传输 ','Encrypted ')+packetSize150(size)+' / 25165824 B')+
    hint(T('含所选卷题面、答案、解析和笔迹。仅在本次配对有效期内可续传。','Includes questions, keys, explanations and ink. Resume during this pairing only.'))+
    (fits150(size)?primary('pair150',T('确认并配对','Pair and send')):hint(T('超过传输上限，请改用以下方式','Too large. Choose an alternative.'))+
    row(files?xn('only150',T('仅传进度','Progress only')):'',xn('connect140',T('附件同步','Attachment sync')),xn('move80',T('完整迁移包','Full migration'))));
   acts.only150=()=>{$('#file150').checked=false;draw()};
   acts.pair150=(_,b)=>hostPair150(b,packet)
  }catch(e){box.textContent=T('无法读取，先核对原卷或导出迁移包','Check the source paper or export a backup')}
 }
 $('#selected150').onchange=$('#file150').onchange=draw;draw()
};
function local150(id){
 const r=get('run');
 return r?.id===id?r:listD('sheets120').find(x=>x.id===id)
}
const submitted150=id=>listD('mockReports').some(m=>m.id===id)||listD('sheets120').some(s=>s.roundId===id&&s.submitted)||state.attempts.some(a=>a.roundId===id);
function version150(id){
 const run=get('run');
 return JSON.stringify([local150(id),run,submitted150(id),listD('inkPages').filter(i=>[id,run?.id].includes(i.exam)),
  run?.ids.map(q=>get(scratchKey150(run.id,q),'')),source150(id),state._revision])
}
// Compare answers by stable question id. A reorder is not an answer change.
function changes171(left,right){
 const T=trD;
 const index=({paper:p,timer:r,ink,scratch})=>{
  const strokes=new Map();
  for(const x of ink){if(!strokes.has(x.questionId))strokes.set(x.questionId,{});strokes.get(x.questionId)[x.kind]=x.pages}
  return new Map(p.roster141.map(({id},i)=>[id,[(r?.a||p.answers)[i]||[],scratch[i]||'',strokes.get(id)||{},r?r.flags.includes(i):p.marks[i]??null,i+1]]))
 };
 const a=index(left),b=index(right),keys=set([...a.keys(),...b.keys()]);
 const labels=T(['答案','文字草稿','笔迹','标记','题序'],['Answers','Scratch','Ink','Flags','Order']);
 return labels.map((name,i)=>{
  const rows=keys.filter(k=>JSON.stringify(a.get(k)?.[i])!==JSON.stringify(b.get(k)?.[i])).map(k=>{
   const x=a.get(k),y=b.get(k),val=v=>i===2?Object.keys(v||{}).join(' / ')||'—':String(v??'—').slice(0,150);
   return hint('#'+(x?.[4]||'—')+' → #'+(y?.[4]||'—')+' · '+k+' · '+val(x?.[i])+' → '+val(y?.[i]))
  });
  if(i===2)for(const page of set([...Object.keys(left.paper.lines||{}),...Object.keys(right.paper.lines||{})])){
   if(JSON.stringify(left.paper.lines?.[page]||[])!==JSON.stringify(right.paper.lines?.[page]||[]))rows.push(hint('PDF · P'+page))
  }
  const title=name+T('差异 ',' changed ')+rows.length;
  return rows.length?'<details><summary>'+title+'</summary>'+rows.join('')+'</details>':hint(title)
 }).join('')
}
async function receive150(packet,stored=false){
 const T=trD,{data,hash,saved,device}=packet,{paper:p,timer:r,ink,scratch,media,pdf}=data;
 if(await checksum(JSON.stringify(data))!==hash||!Number.isFinite(saved)||!p?.id||typeof p.id!=='string'||p.submitted||
  !Array.isArray(p.roster141)||!p.roster141.length||p.roster141.some(q=>!q.id||!Array.isArray(q.figures141)||!Array.isArray(q.solutions141))||
  ![media,ink,scratch].every(Array.isArray))throw Error('Invalid session');
 const id=p.id,keys=mediaKeys150(p);
 if(media.some(o=>!keys.has(o.id)||!/^data:image\/(png|webp|jpeg|gif);base64,/i.test(o.src)||listD('media141').some(m=>m.id===o.id&&m.src!==o.src)))throw Error('Invalid image');
 if(r){
  if(r.id!==id||!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.end<=r.start||!Number.isInteger(r.i)||r.i<0||r.i>=p.roster141.length||
   ![r.ids,r.spent,r.a,scratch].every(x=>Array.isArray(x)&&x.length===p.roster141.length)||!r.a.every(Array.isArray)||!Array.isArray(r.flags)||!scratch.every(x=>typeof x==='string')||
   r.ids.some((k,i)=>k!==p.roster141[i].id)||ink.some(x=>x.exam!==id||!r.ids.includes(x.questionId)||x.id!==inkKey(x.questionId,x.kind,id)))throw Error('Invalid exam')
 }else if(p.roundId!==id||!p.answers||!p.lines||!p.anchors||!p.marks||!p.doc||!Number.isInteger(p.page)||!Object.values(p.answers).every(Array.isArray))throw Error('Invalid draft');
 const file=pdf?new File([bytes70(pdf)],'CampusDesk-'+String(p.doc).slice(0,10)+'.pdf',{type:'application/pdf'}):null;
 if(file&&await attach140.sha(file)!==p.doc)throw Error('Invalid document');
 const missing=p.doc&&!file&&!await attach140.file(p.doc),images=new Set([...media,...listD('media141')].map(o=>o.id));
 const local=local150(id),done=submitted150(id),same=!stored&&state.received150?.includes(hash),before=version150(id),occupied=get('run');
 const diff=local?changes171(bundle150(local),data):'';
 const keep=same||stored?'':primary('both150',done?T('保存只读副本','Read-only copy'):T('保留两份','Keep both'));
 panel(T('核对接收进度','Review transfer'),hint((device==='Android'?'Android':'Desktop')+' · '+day(saved)+' '+stamp(saved))+brief150(data)+
 (missing||[...keys].some(k=>!images.has(k))?hint(T('缺少原件或题图，请从资料中心补回。','Original or images missing. Import them in Library.')):'')+
 hint(done?T('本机已交卷，旧稿只能保留为只读副本','Submitted. Only a read-only copy is allowed.'):same?T('已接收相同版本','Already received'):local?T('本机 → 收到的进度 · 替换前将备份本机进度','Local → incoming · backed up before replacing'):T('本机没有该卷次','New sitting'))+diff+
 (r&&occupied&&occupied.id!==id?hint(T('本机另有进行中的模考，继续将暂存它，计时不暂停。','The other exam will be saved. Its timer continues.')):'')+
 row(keep,done||same?'':(local?xn:primary)('accept150',local?T('替换本机进度','Replace local progress'):T('继续','Continue')),xn('exit',T('取消','Cancel'))),'receive150');
 function record(d){
  if(!stored)(d.received150??=[]).push(hash);
  else d.saved150=d.saved150.filter(x=>x.hash!==hash)
 }
 acts.both150=()=>{
  if(before!==version150(id))return note(T('进度已变化，请重新核对','Review changes first'));
  if(storeData(d=>{(d.saved150??=[]).push(packet);record(d)}))acts.saved150()
 };
 acts.accept150=async(_,b)=>{
  b.disabled=true;
  const old=r?get('run'):local,park=old?bundle150(old):null;
  const other=park?{data:park,hash:await checksum(JSON.stringify(park)),device:/Android/i.test(navigator.userAgent)?'Android':'Desktop',saved:now()}:null;
  if(file)await savePDF60(file);
  if(!b.isConnected||before!==version150(id)||submitted150(id))return note(T('进度已变化，请重新核对','Review changes first'));
  // Persist a complete recoverable copy before making the first localStorage change.
  if(other&&other.hash!==hash&&!listD('saved150').some(x=>x.hash===other.hash)&&
   !storeData(d=>(d.saved150??=[]).push(other))){b.disabled=false;return}
  const backupVersion=version150(id);
  if(!await deskDB.committed()){b.disabled=false;return note(T('备份未能写入，本机原稿保留','Backup failed. Original retained.'))}
  if(!b.isConnected||backupVersion!==version150(id)||submitted150(id))return note(T('进度已变化，请重新核对','Review changes first'));
  const rollback=[];
  try{
   if(r){
    for(const [key,val] of [...scratch.map((v,i)=>[scratchKey150(id,r.ids[i]),v]),['run',r]]){
     const previous=get(key);put(key,val);rollback.push([key,previous])
    }
   }
   if(!storeData(d=>{

    const name=r?'examPapers150':'sheets120';
    d[name]=[...(d[name]||[]).filter(x=>x.id!==id),p];
    for(const x of media)if(!(d.media141??=[]).some(a=>a.id===x.id))d.media141.push(x);
    if(r)d.inkPages=[...(d.inkPages||[]).filter(x=>x.exam!==id),...ink];
    record(d)
   })||!await deskDB.committed())throw Error('Storage')
  }catch{for(const [k,v] of rollback.reverse())put(k,v);b.disabled=false;return note(T('未能保存，请释放空间后重试','Storage unavailable'))}
  render();if(r)examOpen();else acts.resume120(id)
 }
}
acts.saved150=()=>{
 const T=trD,rows=listD('saved150');
 panel(T('已保留进度','Saved sessions'),rows.map(({data,hash})=>boxD(brief150(data),xn('restore150',T('查看差异','Compare'),hash),
 '<details><summary>'+T('只读作答','Read-only answers')+'</summary>'+data.paper.roster141.map((q,i)=>hint((i+1)+'. '+q.stem+' · '+((data.timer?.a||data.paper.answers)[i]||[]).join(' ')+' · '+(data.scratch[i]||''))).join('')+'</details>')).join('')||emptyD(),'saved150');
 acts.restore150=hash=>receive150(rows.find(x=>x.hash===hash),true)
};
