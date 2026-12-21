// Only a user-selected paper or a word list is shared. Keep the key out of the transport.
const native70=(command,args={})=>{
 if(!window.__TAURI_INTERNALS__?.invoke)throw Error('请在安装版工作台中使用');
 return window.__TAURI_INTERNALS__.invoke(command,args).catch(e=>{throw Error(String(e))})
};
const bytes70=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function base70(bytes){
 let r='';for(let i=0;i<bytes.length;i+=24576)r+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
 return r
}
async function send70(data,existing){
 const raw=new TextEncoder().encode(JSON.stringify(data));
 if(raw.length>18*1024*1024-40)throw Error('资料超过 18 MB，请先拆分');
 const secret=existing?bytes70(existing):crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
 const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
 return {code:base70(secret).replace(/=+$/,''),packet:base70(iv)+base70(new Uint8Array(sealed))}
}
async function unseal70(packet,code){
 try{
  const raw=bytes70(packet),key=await crypto.subtle.importKey('raw',bytes70(code),'AES-GCM',false,['decrypt']);
  const text=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},key,raw.slice(12));
  return JSON.parse(new TextDecoder().decode(text))
 }catch{throw Error('无法解密，请核对配对码，或让对方重新发送')}
}
acts.near70=id=>{
 const papers=groups60(),list=papers.map(p=>'<option value="'+E(p.id)+'" '+(p.id===id?'selected':'')+'>'+E(p.name)+'</option>').join('');
 panel('局域网互传',hint('两台设备连接同一 Wi-Fi。保持发送页打开，在另一台的「全部工具 → 局域网互传」输入配对信息。')+
 '<article class="xbox"><h3>发给其他设备</h3><select id="sendList70" aria-label="分享内容">'+list+'<option value="">当前词本 · 单词与释义</option></select>'+
 hint('试卷含题图、答案和解析。不含个人作答、原 PDF 和设置。只分享有权提供的材料。')+primary('send70','生成配对码')+'</article>'+
 '<article class="xbox"><h3>接收资料</h3><label>地址和配对码<input id="pair70" placeholder="地址:端口 空格 配对码" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'+primary('receive70','接收并预览')+'</article>','near70')
};
acts.send70=async(_,b)=>{
 const id=$('#sendList70').value;
 const data=id?shareData60(id):{format:'words70',items:bookWords().map(w=>[wordKey(w),wordGloss(w)||''])};
 if(!data.items.length)return note('当前没有可发送的内容');
 const seq=pageSeq;b.disabled=true;
 try{
  const {code,packet}=await send70(data);if(seq!==pageSeq)return;
  const address=await native70('offer_nearby',{packet});
  if(seq!==pageSeq){await native70('stop_nearby');return}
  const value=address+' '+code;
  panel('等待接收',hint('已选择 '+data.items.length+' 项。请在接收设备输入以下两段内容，用空格分隔。')+
   '<div class="xbox"><small>地址与端口</small><h3>'+E(address)+'</h3><small>配对码 · 区分大小写</small><h3>'+E(code)+'</h3></div>'+
   '<p id="count70"></p>'+row(primary('copyPair70','复制配对信息'),xn('near70','停止发送'))+hint('只把配对信息提供给接收人。关掉此页或倒计时结束即停止发送。'),'sending70');
  acts.copyPair70=async()=>{try{await navigator.clipboard.writeText(value);note('已复制')}catch{prompt('请复制',value)}};
  const until=now()+180000,update=()=>{const s=Math.ceil((until-now())/1000);if(s<=0)acts.near70();else $('#count70').textContent='剩余 '+s+' 秒'};
  const interval=setInterval(update,1000);update();
  onClose=()=>{clearInterval(interval);delete acts.copyPair70;native70('stop_nearby').catch(()=>{})}
 }finally{b.disabled=false}
};
acts.receive70=async(_,b)=>{
 const value=$('#pair70').value.trim().replace(/：/g,':'),[address,code]=value.split(/\s+/);
 if(!/^\d{1,3}(?:\.\d{1,3}){3}:\d{4,5}$/.test(address)||!/^[\w+/]{22}$/.test(code||''))return note('请填写地址、空格和 22 位配对码');
 const seq=pageSeq;b.disabled=true;
 try{
  const data=await unseal70(await native70('receive_nearby',{address}),code);
  if(seq!==pageSeq)return;
  if(!Array.isArray(data?.items)||!data.items.length)throw Error('资料内容为空');
  if(data.format==='desk-paper-1')return accept60(data);
  if(data.format!=='words70'||data.items.length>30000||data.items.some(p=>!Array.isArray(p)||p.length!==2||!p.every(x=>typeof x==='string'&&x.length<4000)))throw Error('无法识别资料');
  if(confirm('收到 '+data.items.length+' 个单词，包含 '+data.items.slice(0,3).map(v=>v[0].slice(0,22)).join('、')+'。加入传入词本？'))addWords(data.items,'局域网接收 · '+today())
 }finally{b.disabled=false}
};
acts.widget70=()=>window.__CAMPUS_DESK_MOBILE__?panel('今日学习小组件',hint('长按手机桌面的空白处，打开「小组件」，找到 Campus Desk 拖到桌面。显示最近打开应用时的学习进度，点按可返回工作台。')):native70('desk_widget',{open:true});
acts.audio70=()=>{
 const entries=bookWords().filter(w=>!masteredWord(w)&&wordGloss(w)).slice(0,80).map(w=>[w.word.slice(0,70),wordGloss(w).slice(0,130)]);
 if(!window.__CAMPUS_DESK_MOBILE__)return practiceWords('play');
 panel('后台听词',hint('当前词本 · '+entries.length+' 词。使用系统中英文语音，锁屏后可在通知栏停止。请先安装系统语音包。')+
 row(primary('play70','开始播放'),xn('stop70','停止播放'))+'<p id="audioStatus70" role="status"></p>'+entries.map(([k,v])=>'<div class="xline"><strong>'+E(k)+'</strong>'+E(v)+'</div>').join(''),'audio70');
 acts.play70=()=>{if(!entries.length)return note('请先选择含释义的词本');window.studyAudio70=JSON.stringify(entries);$('#audioStatus70').textContent='已请求播放，请等待语音服务启动后再锁屏。'};
 acts.stop70=()=>{window.studyAudio70='stop';$('#audioStatus70').textContent='已请求停止播放'}
};
