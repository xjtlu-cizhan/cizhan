// WebKit may reject Blob/File when using a WKWebView file: origin. Buffer
// everything before opening a write transaction so it stays atomic.
function appleRecord(f, bytes) {
  return { v: 'campus.apple.1', name:f.name, type:f.type, modified:f.lastModified, bytes };
}
async function fetch60(n, k) {
  const value=await dbOp60([n],s=>s(n).get(k));
  if(n!=='files'||value?.v!=='campus.apple.1')return value;
  return new File([value.bytes],value.name,{type:value.type,lastModified:value.modified});
}
const catalog60=()=>dbOp60(['catalog'],s=>s('catalog').getAll());
async function savePDF60(f) {
  const bytes=await f.arrayBuffer();
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(!await fetch60('catalog',id)||!await fetch60('files',id)) {
    await dbOp60(['catalog','files'],s=>{
      s('files').put(appleRecord(f,bytes),id);
      s('catalog').put({id,name:f.name,size:f.size,at:now()},id);
    });
  }
  return id;
}
async function appleCommit(staged,updates) {
  const prepared=await Promise.all(staged.map(async({m,file})=>({
    metadata:{id:m.id,name:m.name,size:file.size,at:m.at},
    record:appleRecord(file,await file.arrayBuffer())
  })));
  return dbOp60(['files','catalog','pages'],s=>{
    for(const {metadata,record} of prepared) {
      s('files').put(record,metadata.id);
      s('catalog').put(metadata,metadata.id);
    }
    for(const [k,v] of updates)s('pages').put(v,k);
  });
}
