// Keep single-threaded state access in the UI, commit snapshots atomically in IndexedDB.
(async()=>{
const banner=document.createElement('div');banner.id='save50';document.body.append(banner);
function message(t){banner.hidden=!t;banner.textContent=t}
message('正在打开本机学习库…');
let recovery;
try{
 const db=await new Promise((resolve,reject)=>{
 const req=indexedDB.open('campus-study-50',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('app');
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 req.onblocked=()=>message('请先关闭其他工作台窗口，再重新打开。')
 });
 const cache=new Map();
 await new Promise((ok,fail)=>{const tx=db.transaction('app'),r=tx.objectStore('app').openCursor();
 r.onsuccess=()=>{const c=r.result;if(c){cache.set(c.key,c.value);c.continue()}};
 tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)});
 // Snapshot before any 1.0 migration writes. Never overwrite this recovery point.
 const primary='wbshare-campus-v1',snapshot=primary+'-before-1.0';
 recovery=cache.get(primary+'-upgrade')||cache.get(snapshot);
 const old=cache.get(primary)??localStorage.getItem(primary);
 if(old && !cache.has('_campus100')){
   const previous=JSON.parse(old);
   if(!previous||typeof previous!=='object'||Array.isArray(previous))throw Error('旧版数据格式异常');
   await new Promise((ok,fail)=>{
     const tx=db.transaction('app','readwrite'),store=tx.objectStore('app');
     store.add(old,snapshot);store.add(true,'_campus100');
     tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);
   });
   cache.set(snapshot,old);
 }else if(!old && !cache.has('_campus100')){
   await new Promise((ok,fail)=>{
     const tx=db.transaction('app','readwrite');
     tx.objectStore('app').put(true,'_campus100');
     tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)
   })
 }
 const version='@@appVersion@@',key101=primary+'-upgrade';
 if(cache.get('_release')!==version){
  if(old)JSON.parse(old);
  await new Promise((ok,fail)=>{
   const tx=db.transaction('app','readwrite'),store=tx.objectStore('app');
   const current=store.get('_release');
   current.onsuccess=()=>{
    if(current.result!==cache.get('_release')){tx.abort();return}
    const revision=store.get('_revision');
    revision.onsuccess=()=>{
     if(revision.result!==cache.get('_revision')){tx.abort();return}
     if(old)store.put(old,key101);
     store.put(version,'_release');
     store.put((revision.result||0)+1,'_revision')
    }
   };
   tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)
  });
  cache.set("_revision",(cache.get("_revision")||0)+1);if(old)cache.set(key101,old)
 }
 let rev=cache.get('_revision')||0,dirty=new Map(),busy=false,failed=false,timer=0;
 const waiting=new Set();
 function settle(ok){for(const resolve of waiting)resolve(ok);waiting.clear()}
 const fail=()=>{busy=false;failed=true;settle(false);message('尚未写入磁盘。请立即导出备份，并检查存储空间或其他窗口。')};
 function flush(){
 if(failed||busy||!dirty.size)return;
 busy=true;const batch=dirty;dirty=new Map();
 try{
 const tx=db.transaction('app','readwrite'),store=tx.objectStore('app'),check=store.get('_revision');
 check.onsuccess=()=>{if((check.result||0)!==rev){tx.abort();return}for(const [k,v] of batch)store.put(v,k);store.put(rev+1,'_revision')};
 tx.oncomplete=()=>{rev++;busy=false;if(dirty.size)flush();else{clearTimeout(timer);timer=0;message('');settle(true)}};
 tx.onabort=fail
 }catch{fail()}
 }
 window.deskDB={read:k=>cache.has(k)?cache.get(k):localStorage.getItem(k),
 write(k,v){if(failed)throw Error('本机数据库写入失败');if(cache.get(k)===v)return;cache.set(k,v);dirty.set(k,v);if(!timer)timer=setTimeout(()=>{if(!failed)message('正在保存到本机…')},320);flush()},
 committed(){return failed?Promise.resolve(false):this.pending?new Promise(resolve=>waiting.add(resolve)):Promise.resolve(true)},
 get pending(){return busy||dirty.size>0},get failed(){return failed}};
 window.addEventListener('beforeunload',e=>{if(deskDB.pending||failed){e.preventDefault();e.returnValue=''}});
 message('');
 for(const node of document.querySelectorAll('script[type="text/desk"]')){
 const script=document.createElement('script');if(node.dataset.layer)script.dataset.layer=node.dataset.layer;
 script.textContent=node.textContent;node.replaceWith(script)
 }
 document.dispatchEvent(new Event('deskready'));
}catch(e){message('学习库打开失败，未清空数据。请关闭其他窗口并检查存储空间。 / Close other windows and check storage.');
 const retry=document.createElement('button');retry.textContent='重试 / Retry';retry.onclick=()=>location.reload();banner.append(retry);
 if(recovery){
  const backup=document.createElement('button');backup.textContent='取回升级快照 / Save recovery copy';
  backup.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([recovery],{type:'application/json'}));a.download='CampusDesk-local-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
  banner.append(backup)
 }}
})();
