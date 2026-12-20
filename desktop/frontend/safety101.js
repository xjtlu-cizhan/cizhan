// Only thumbnails are disposable. Originals and page annotations never enter this store.
const previews101=new Map(),L101=t90;
async function refs101(id){
 const out=[];
 for(const [k,v] of Object.entries(state))if(Array.isArray(v)){
  for(const o of v)if(o&&JSON.stringify(o).includes(id))out.push(k+' · '+String(o.title||o.name||o.word||o.stem||o.id).slice(0,42))
 }
 const count=await dbOp60(['pages'],s=>s('pages').count(IDBKeyRange.bound(id+':',id+':\uffff')));
 if(count)out.push(count+L101(' 页批注',' annotated pages'));
 return out
}
acts.check101=async date=>{
 const {data,hash}=await campusDeskSync.loadBackup(date);
 normalizeState(structuredClone(data));
 panel(date,hint(hash?'SHA-256 ✓ '+hash:L101('旧备份只有结构检查','Legacy format • structure only'))+
 ['questions','words','attempts','mockReports','inkPages','tasks'].map(k=>hint(k+' · '+(data[k]?.length||0)+' / '+(state[k]?.length||0))).join('')+
 hint(L101('备份 / 当前 · 合并或替换前还将保存当前快照','Backup / current · a snapshot will be saved before restore'))+
 row(xn('space60',L101('返回','Back')),primary('restore70',L101('恢复','Restore'),date)),'verify101')
};
function inspect101(d){
 const q=new Set(d.questions.map(x=>x.id)),bad=d.attempts.filter(a=>!q.has(a.questionId));
 const copies=new Map();let duplicate=0;
 for(const item of d.questions)for(const img of item.images||[])if(typeof img==='string'){
  if(copies.has(img))duplicate++;
  copies.set(img,item.id)
 }
 const fix=d.questions.filter(x=>new Set(x.images||[]).size!==(x.images||[]).length);
 return {bad,duplicate,fix}
}
acts.diagnose101=async()=>{
 const docs=await catalog60(),{bad,duplicate,fix}=inspect101(state),missing=[];
 for(const d of docs)if(!(await fetch60('files',d.id)))missing.push(d.name);
 panel(L101('学习库诊断','Library health'),
 hint(L101('缺少原题的历史（保留）','Orphan history (kept)')+' · '+bad.length+' / '+L101('缺少原件','Missing files')+' · '+missing.length+' '+missing.join(', '))+
 hint(L101('原件按 SHA-256 去重。重复题图 / 同题可修复','Originals deduplicated by SHA-256. Repeated images / fixable')+' · '+duplicate+' / '+fix.length)+
 row(xn('repair101',L101('备份并合并同题重复图','Back up & remove repeated images')),xn('purge101',L101('清除缩略图缓存','Clear thumbnails')+' · '+previews101.size),xn('errors101',L101('导出脱敏日志','Export sanitized log')))+
 (deskDB.read(KEY+'-upgrade')?row(xn('rollback100',L101('恢复本次升级前快照','Restore pre-upgrade snapshot'),'upgrade')):'')+
 docs.map(d=>row(xn('refs101',d.name,d.id))).join('')+row(xn('space60',L101('返回','Back'))),'diag101')
};
acts.refs101=async id=>panel(L101('引用记录','References'),(await refs101(id)).map(hint).join('')+row(xn('erase60',L101('检查并移除','Check & remove'),id),xn('diagnose101',L101('返回','Back'))),'refs101');
acts.repair101=async()=>{
 const {fix}=inspect101(state);
 if(!fix.length||!confirm(L101('只合并同题完全相同的图像。继续？','Merge identical images within each question?')))return;
 await campusDeskSync.createBackup(true);
 if(storeData(d=>{for(const x of inspect101(d).fix)x.images=set(x.images);normalizeState(d)}))return acts.diagnose101()
};
acts.purge101=()=>{previews101.clear();return acts.diagnose101()};
acts.errors101=()=>download('CampusDesk-log.json',JSON.stringify({app:'@@appVersion@@',failed:deskDB.failed,events:recentFaults}),'application/json');
