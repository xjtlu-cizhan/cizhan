workLinks.push(['connect140','设备互传','Devices']);
const T140=trD,wait140=ms=>new Promise(ok=>setTimeout(ok,ms));
// Keep the offline QR codecs out of the startup path.
function ensureQR140(){
 const source=document.getElementById('qrLib140');
 if(!source)return;
 const script=document.createElement('script');
 script.textContent=source.textContent;
 document.body.appendChild(script);
 script.remove();
 source.remove()
}
function qr140(data){
 ensureQR140();
 const qr=qrcode(0,'M');qr.addData(data);qr.make();
 return '<img class="qr140" alt="QR" src="'+qr.createDataURL(5,20)+'">'
}
acts.connect140=async()=>{
 const T=T140,gs=groups60(),sync=campusDeskSync,st=sync.status(),seq=pageSeq,pending=await sync.count140();if(seq!==pageSeq)return;
 panel(T('设备互传','Devices'),row(primary('send150',T('发送当前进度','Send progress')),xn('saved150',T('已保留进度','Saved sessions')))+titleD(T('同一 Wi-Fi · 配对有效 3 分钟','Same Wi-Fi · pairing expires in 3 minutes'))+
 pickD('sendD',T('发送内容','Share'),[['receive',T('等待手机上传题图','Receive phone photo')],...gs.map(g=>[g.id,g.name])],'receive')+
 row(primary('host140',T('生成二维码','Show QR')),xn('near70',T('兼容旧版','Legacy transfer')))+
 boxD(row(xn('scan140',T('拍摄二维码','Scan QR')),xn('photo140',T('从图片识别','Read QR image'))),fieldD('pairD',T('或粘贴配对信息','Or paste pairing details')),primary('join140',T('连接','Connect')))+
 titleD('WebDAV')+hint(T('最近成功','Last success')+' · '+(st.lastSyncAt?day(st.lastSyncAt)+' '+stamp(st.lastSyncAt):'—')+' · '+T('待同步','Pending')+' '+pending)+
 hint(st.error||'')+row(xn('account',T('配置','Settings')),xn('sync140',T('同步 / 重试','Sync / retry')))+
 '<p id="status140" role="status"></p>'+hint(T('原件与批注仅在显式选择加密同步后发送。','Originals and annotations require explicit encrypted sync.'))+
 checkD('docs140',T('加密同步资料原件与批注','Sync originals & annotations with encryption'),get('files140',false)),'connect140');
 $('#docs140').onchange=e=>put('files140',e.target.checked)
};
acts.sync140=async(_,b)=>{
 b.disabled=true;const el=$('#status140');
 try{el.textContent='WebDAV…';await campusDeskSync.syncNow();if(el.isConnected)await acts.connect140()}
 catch(e){el.textContent=String(e.message||e)}finally{b.disabled=false}
};
async function readQR140(f){
 try{
  const pic=await imageCanvas(f),c=pic.getContext('2d'),image=c.getImageData(0,0,pic.width,pic.height);
  ensureQR140();
  const result=jsQR(image.data,pic.width,pic.height);
  if(!result)return note(T140('未识别，请重拍或粘贴配对信息','No QR detected. Retry or paste the code.'));
  $('#pairD').value=result.data;acts.join140()
 }catch(e){note(e.message)}
}
acts.scan140=()=>chooseStudyPhoto(readQR140);
acts.photo140=()=>chooseStudyFile('image/*',readQR140);
async function receive140(data){
 if(data?.format==='desk-session-150')return receive150(data);
 if(data?.format!=='desk-paper-1'||!Array.isArray(data.items)||data.items.length>1000||!data.items.length)throw Error('Invalid packet');
 const id=await checksum(JSON.stringify(data));
 if(state.questions.some(q=>q.transfer140===id))return note(T140('已接收，未重复导入','Already received'));
 accept60(data,false,id)
}
acts.host140=(_,b)=>hostPair150(b);
async function hostPair150(b,selected){
 const T=T140,id=selected?'progress':valD('sendD'),upload=id==='receive',seq=pageSeq;
 if(!selected&&!upload&&!confirm(T('分享试题、图像、答案与解析？不含个人作答。','Share paper, images, answers and solutions?')))return;
 b.disabled=true;
 try{
  const {code,packet}=await send70(selected||(upload?{}:shareData60(id)));if(seq!==pageSeq)return;
  const host=await native70('open_pair',{packet:upload?'':packet}),expires=now()+180000;
  if(seq!==pageSeq)return native70('stop_nearby');
  const value=['CD140',host,code,expires,upload?'photo':selected?'progress':'paper'].join('|');
  panel(T('核对两端配对码','Compare device PINs'),qr140(value)+hint(host)+'<p id="pairClock"></p><div id="approvalD"></div>'+row(xn('copy140',T('复制配对信息','Copy code')),xn('connect140',T('撤销配对','Revoke'))),'host140');
  const el=$('#approvalD'),clock=$('#pairClock');let done=false,timer;
  acts.copy140=()=>navigator.clipboard.writeText(value);
  onClose=()=>{clearTimeout(timer);done=true;native70('stop_nearby').catch(()=>{})};
  async function poll(approve=''){
   if(done)return;
   clearTimeout(timer);
   if(now()>expires)return acts.connect140();
   try{
    const result=await native70('poll_pair',{approve});
    if(done)return;
    clock.textContent=Math.ceil((expires-now())/1000)+' s · '+(result.total?avg(result.offset,result.total):'—');
    if(result.pin&&!result.ready)el.innerHTML=titleD(result.pin)+primary('approve140',T('号码一致，允许传输','PIN matches. Allow transfer'),result.pin);
    if(result.ready)el.textContent=upload?T('正在接收','Receiving'):T('已授权发送','Approved');
    if(result.data){done=true;await receive140(await unseal70(result.data,code));return}
   }catch(e){el.textContent=e.message}
   if(!done)timer=setTimeout(()=>poll(),850)
  }
  acts.approve140=pin=>poll(pin);poll()
 }finally{b.disabled=false}
};
acts.join140=()=>{
 const T=T140,[schema,address,key,until,kind]=valD('pairD').split('|'),expires=+until;
 if(schema!=='CD140'||!/^\d{1,3}(?:\.\d{1,3}){3}:\d{4,5}$/.test(address)||!/^[A-Za-z0-9+/]{22}$/.test(key)||!['photo','paper','progress'].includes(kind)||!Number.isFinite(expires)||expires<=now()||expires>now()+210000)return note(T('配对信息无效或已过期','Invalid or expired QR'));
 if(!confirm(T('连接到 ','Connect to ')+address+' · '+kind+' ?'))return;
 const pin=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
 const upload=kind==='photo';
 let pos=0,packet='',total=0,active=false;
 panel(T('等待另一端确认','Waiting for approval'),titleD(pin)+hint(address)+
 '<p id="blockD"></p>'+row(xn('resume140',T('重试 / 续传','Resume')),xn('connect140',T('取消','Cancel')))+
 (upload?row(primary('camera140',T('拍摄题目','Take photo')),xn('importPhoto140',T('选择题图','Choose image'))):''),'join140');
 const progress=$('#blockD');
 async function sendPhoto(f){
  if(active)return;
  try{
   const img=await imageCanvas(f);
   if(!confirm(T('将本张题图发往配对设备？','Send this image to paired device?')))return;
   const data={format:'desk-paper-1',name:T('手机拍题','Phone capture'),items:[{stem:T('拍照题目','Photo question'),images:[img.toDataURL('image/jpeg',.9)],answer:[],options:[],type:'简答'}]};
   packet=(await send70(data,key)).packet;total=packet.length;pos=0;transfer()
  }catch(e){note(e.message)}
 }
 acts.camera140=()=>chooseStudyPhoto(sendPhoto);
 acts.importPhoto140=()=>chooseStudyFile('image/*',sendPhoto);
 async function transfer(){
  if(active||upload&&!total)return;
  active=true;let failures=0;
  try{
   do{
    if(!progress.isConnected)return;
    if(now()>expires)throw Error(T('配对已过期','Pairing expired'));
    let answer;
    try{answer=await native70('pair_block',{address,request:{pin,offset:pos,total:upload?total:0,data:upload?packet.slice(pos,pos+196608):''}});failures=0}
    catch(e){if(++failures>3)throw e;progress.textContent=e.message+' · '+failures+'/3';await wait140(400*2**failures);continue}
    if(!progress.isConnected)return;
    if(answer==='WAIT'){progress.textContent=T('请在另一端确认','Confirm on the other device');await wait140(950);continue}
    if(upload){
     if(!Number.isInteger(+answer)||+answer<=pos||+answer>total)throw Error('Offset mismatch');pos=+answer
    }else{
     const [n,part]=answer.split(':');
     if(!(Number.isInteger(+n)&&+n>0&&+n<=25165824&&(!total||total===+n)&&part&&pos+part.length<=+n))throw Error('Size mismatch');
     total=+n;packet+=part;pos=packet.length
    }
    progress.textContent=avg(pos,total)
   }while(!total||pos<total);
   if(!upload){const data=await unseal70(packet,key);if(!progress.isConnected||now()>expires)return;await receive140(data)}
   if(progress.isConnected)progress.textContent=T('传输完成','Transfer complete')
  }catch(e){progress.textContent=e.message}finally{active=false}
 }
 acts.resume140=transfer;if(!upload)transfer()
};
window.attach140={
 enabled:()=>get('files140',false),
 encode:base70,decode:bytes70,file:id=>fetch60('files',id),list:catalog60,
 sha:async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join(''),
 pages:()=>dbOp60(['pages'],s=>s('pages').getAllKeys()),page:k=>fetch60('pages',k),
 commit:(staged,updates)=>dbOp60(['files','catalog','pages'],s=>{
  for(const {m,file} of staged){s('files').put(file,m.id);s('catalog').put({id:m.id,name:m.name,size:file.size,at:m.at},m.id)}
  for(const [k,v] of updates)s('pages').put(v,k)
 })
};
// Limit generated previews to 64 thumbnails. Only use local photo data.
function cover140(img,key){
 if(previews101.has(key)){img.src=previews101.get(key);return}
 if(!img.src.startsWith('data:image/'))return;
 img.decode().then(()=>{
  if(!img.isConnected||!img.naturalWidth)return;
  const scale=Math.min(1,152/img.naturalWidth,208/img.naturalHeight);
  const out=canvas(img.naturalWidth*scale,img.naturalHeight*scale);out.getContext('2d').drawImage(img,0,0,out.width,out.height);
  const data=out.toDataURL('image/webp',.8);
  if(previews101.size>=64)previews101.delete(previews101.keys().next().value);
  previews101.set(key,data);img.src=data
 }).catch(()=>{})
}
