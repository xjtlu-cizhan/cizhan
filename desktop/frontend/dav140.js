// Inside the existing WebDAV adapter. Never replace the local library before
// the conditional remote write has succeeded. Use the last successful snapshot
// as the common ancestor, including for edit/delete conflicts.
async function count140(){
 const snap=await idbGet('snapshot'),changed=new Set();
 for(const c of COLLS){
  const prev=new Map(Object.entries(snap?.colls?.[c]||{}));
  for(const row of state[c]||[]){
   if(row.id&&prev.get(row.id)?.[0]!==fnv(sj(row)))changed.add(c+':'+row.id);
   prev.delete(row.id)
  }
  for(const k of prev.keys())changed.add(c+':'+k)
 }
 if(!snap)return changed.size;
 return changed.size+Object.keys(localChangePlan(state,snap).tombs).length
}
function conflict140(name,a,b){
 return new Promise(resolve=>{
  const el=document.createElement('dialog');el.className='cd-confirm';document.body.append(el);
  const changed=Array.from(new Set([...Object.keys(a||{}),...Object.keys(b||{})])).filter(k=>!['sourceDevice','updatedAt','contentUpdatedAt'].includes(k)&&sj(a?.[k])!==sj(b?.[k]));
  const describe=o=>o?changed.map(k=>k+' · '+String(JSON.stringify(o[k])||'—').replace(/data:image[^"]*/g,'[image]').slice(0,280)).join('\n'):L('已删除','Deleted');
  el.innerHTML='<h2>'+L('离线编辑冲突','Offline conflict')+'</h2><small>'+esc(name)+'</small>'+
   [L('本机','Local'),L('远端','Remote')].map((v,i)=>'<h3>'+v+'</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:20vh;overflow:auto">'+esc(describe(i?b:a))+'</pre>').join('')+
   '<div class="cd-confirm-actions">'+[L('保留本机','Local'),L('保留远端','Remote'),L('保留两份','Both'),L('取消','Cancel')].map((v,i)=>'<button data-choice140="'+i+'">'+v+'</button>').join('')+'</div>';
  el.onclick=e=>{if(e.target.hasAttribute('data-choice140'))el.close(e.target.dataset.choice140)};
  el.onclose=()=>{const choice=el.returnValue;el.remove();resolve(choice||'3')};el.showModal()
 })
}
async function merge140(local,other,base,reason){
 const out=syncMerge(local,other);

 for(const c of COLLS){
  const prev={...base?.colls?.[c]},ls=new Map((local[c]||[]).map(r=>[r.id,r])),rs=new Map((other[c]||[]).map(r=>[r.id,r]));
  if(c==='mockReports'||c==='sheets120')for(const [id,l] of ls){
   const r=rs.get(id);if(!r||c==='sheets120'&&(!r.submitted||!l.submitted))continue;
   const ids=q=>c==='mockReports'?q.ids:q.roster141?.map(t=>t.attempt141);
   if(!ids(l)||!ids(r)||sj(ids(l))===sj(ids(r)))continue;
   // A device may have submitted the same sitting while disconnected.
   // Resolve the entire sitting together, retaining the other answers read-only.
   if(reason==='auto')throw Error(L('同一卷次有两份成绩，请手动同步','Two submissions. Resolve manually.'));
   const choice=await conflict140(c+' · '+id,l,r);
   if(choice==='3')throw Error(L('已取消，本机未替换','Cancelled. Local data retained.'));
   const remote=choice==='1',keep=remote?r:l,loser=remote?l:r;
   const chosen=new Set(ids(keep)),removed=new Set(ids(loser).filter(a=>!chosen.has(a)));
   const at=Math.max(Date.now(),rowTime(l),rowTime(r))+1;
   (out.transferConflicts??=[]).push({key:c+':'+id+':'+at,local:l,incoming:r,answers:out.attempts.filter(a=>removed.has(a.id)),resolution:'one-grade'});
   out[c]=out[c].filter(x=>x.id!==id);out[c].push({...structuredClone(keep),updatedAt:at});
   out.attempts=out.attempts.filter(a=>!removed.has(a.id));
   ((out.deletedRecords??={}).attempts??={});
   for(const k of removed)out.deletedRecords.attempts[k]={at,device:deviceId()};
   delete prev[id];ls.delete(id)
  }
  if(c==='sheets120')for(const [id,l] of ls){
   const r=rs.get(id);if(!r)continue;
   if(!!l.submitted!==!!r.submitted){
    out[c]=out[c].filter(x=>x.id!==id);out[c].push(structuredClone(l.submitted?l:r));
    (out.transferConflicts??=[]).push({key:c+':'+id,local:l,incoming:r,resolution:'submitted'});
    delete prev[id];continue
   }
   prev[id]??=[null]
  }
  for(const [id,[fp]] of Object.entries(prev)){
   const l=ls.get(id),r=rs.get(id);
   if(!l&&!r||!l&&!local.deletedRecords?.[c]?.[id]||!r&&!other.deletedRecords?.[c]?.[id])continue;
   const lh=l&&fnv(sj(l)),rh=r&&fnv(sj(r));
   if(lh===fp||rh===fp||lh===rh)continue;
   if(reason==='auto')throw new Error(L('需要手动解决同步冲突','Manual conflict resolution required'));
   const choice=await conflict140(c+' · '+id,l,r);
   if(choice==='3')throw new Error(L('已取消，本机未替换','Cancelled. Local data retained.'));
   const value=choice==='2'?(l||r):choice==='0'?l:r;
   const at=Math.max(Date.now(),rowTime(l||{}),rowTime(r||{}))+1;
   out[c]=(out[c]||[]).filter(x=>x.id!==id);
   (out.deletedRecords??={})[c]??={};
   if(value){
    delete out.deletedRecords[c][id];
    out[c].push({...structuredClone(value),updatedAt:at,...c==='questions'?{contentUpdatedAt:at}:{}})
   }else out.deletedRecords[c][id]={at,device:deviceId()};
   if(choice==='2'){
    (out.transferConflicts??=[]).push({key:c+':'+id+':'+at,local:l||null,incoming:r||null,resolution:'kept-both'});
    if(l&&r&&!(c==='sheets120'&&r.submitted)&&c!=='words'&&c!=='sources120'){
     const copy={...structuredClone(r),id:crypto.randomUUID(),updatedAt:at};
     if(c==='sheets120'){
      copy.roundId=copy.id;
      for(const q of copy.roster141||[])q.slot141=JSON.stringify([copy.id,q.id,q.slot141])
     }
     out[c].push(copy);
     if(c==='questions'){
      const existing=new Set(local.attempts.map(a=>a.id)),remoteIds=new Set(other.attempts.filter(a=>a.questionId===id).map(a=>a.id));
      for(const a of out.attempts)if(remoteIds.has(a.id)&&!existing.has(a.id))a.questionId=copy.id
     }
    }
   }
  }
 }
 return out
}
async function retryReq140(...args){
 for(let i=0;;i++){
  try{
   const response=await req(...args);
   if(i>=2||![408,429,500,502,503,504].includes(response.status))return response
  }catch(e){if(i>=2||!['network','cors'].includes(e.code))throw e}
  await new Promise(ok=>setTimeout(ok,400*(2**i)))
 }
}
async function attachments140(c,secret,manifest=[],reason){
 if(!window.attach140||!window.attach140.enabled())return {manifest,commit:async()=>{}};
 if(!c.sealed80)throw Error(L('请启用 WebDAV 加密同步后再同步原件','Enable encrypted WebDAV before syncing originals'));
 const files=window.attach140,remote=new Map(manifest.map(m=>[m.id,m])),staged=[];
 const progress=(n,k)=>{const el=document.querySelector('#status140');if(el)el.textContent='WebDAV · '+n+' / '+k};
 const partURL=hash=>folderUrl(c)+'campus-'+hash+'.part';
 const save=async bytes=>{
  const hashes=[];
  for(let i=0;i<bytes.length;i+=524288){
   const value=files.encode(bytes.subarray(i,i+524288)),hash=await digest101(value),key='sent140:'+fnv(fileUrl(c)+c.user)+':'+hash;
   if(!await idbGet(key)){
    const sealed=await window.crypto80.seal(value,secret);
    const res=await retryReq140(c,'PUT',partURL(hash),{body:JSON.stringify(sealed),headers:{'Content-Type':'application/json'}});
    if(!res.ok)throw httpError(res.status,'PUT');await idbPut(key,true)
   }
   hashes.push(hash);progress(i+1,bytes.length)
  }
  return hashes
 };
 for(const m of manifest){
  if(!/^[a-f0-9]{64}$/.test(m.id)||!Array.isArray(m.parts)||m.parts.length>1024)throw Error('Invalid file index');
  if(await files.file(m.id))continue;
  const parts=[];
  for(const hash of m.parts){
   if(!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid part');
   const res=await retryReq140(c,'GET',partURL(hash));
   if(!res.ok)throw httpError(res.status,'GET');
   const data=await window.crypto80.unseal(JSON.parse(await res.text()),secret);
   if(await digest101(data)!==hash)throw Error('Part checksum mismatch');
   parts.push(files.decode(data));progress(parts.length,m.parts.length)
  }
  const file=new File(parts,m.name,{type:m.type});
  if(await files.sha(file)!==m.id)throw Error('File checksum mismatch');
  staged.push({m,file})
 }
 for(const m of await files.list()){
  if(!remote.has(m.id)){
   const f=await files.file(m.id);if(!f)throw Error('Missing original');
   remote.set(m.id,{...m,type:f.type,parts:await save(new Uint8Array(await f.arrayBuffer()))})
  }
 }
 const pages=await files.pages(),updates=[],digests={};
 for(const m of remote.values()){
  m.notes??={};
  for(const k of new Set([...Object.keys(m.notes),...pages.filter(k=>k.startsWith(m.id+':'))])){
   if(!/^[a-f0-9]{64}:\d+$/.test(k)||!k.startsWith(m.id+':'))throw Error('Invalid page');
   const a=await files.page(k),b=m.notes[k],prev=await idbGet('page140:'+k);
   const left=a&&await digest101(a),right=b&&await digest101(b);
   let value=a||b;
   if(left!==right&&b){
    if(!a||prev===left)value=b;
    else if(prev!==right){
     if(reason==='auto')throw Error('Page conflict');
     const sel=await conflict140(m.name+' · '+k.split(':')[1],a,b);
     if(sel==='3')throw Error('Cancelled');
     value=sel==='0'?a:sel==='1'?b:{lines:[...a.lines,...b.lines],memo:[a.memo,b.memo].join('\n')}
    }
   }
   m.notes[k]=value;digests[k]=await digest101(value);if(value!==a)updates.push([k,value])
  }
 }
 return {manifest:[...remote.values()],commit:async()=>{
  await files.commit(staged,updates);
  for(const [k,v] of Object.entries(digests))await idbPut('page140:'+k,v)
 }}
}
