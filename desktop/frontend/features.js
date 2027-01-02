
// 0.5 • local practice studio
const levelLabels=['还不会','看懂解析','独立完成','反复答对','稳定掌握'],intervals50=[1,3,7,10,15];
const levelOf=q=>masteredQuestion(q)?5:Math.min(4,Number(q.level50)||1);window.levelShown50=levelOf;
function markLevel(q,n,at,source,rows=state.attempts.filter(a=>a.questionId===q.id),event181){
 const interval=interval110(q,n,at,intervals50[n-1],rows);
 q.level50=n;q.levelAt50=at;q.mastered=q.slain=n===5;q.mastery=q.mastered?'mastered':'learning';
 const scheduled=q.notebookReviews?.at(-1),manual=!(source==='答题'&&n===1)&&scheduled&&['manual','手动安排'].includes(scheduled.source)&&scheduled.day>=day(at);
 (q.notebookReviews??=[]).push({event181,kind181:source==='自评'?'self':source==='答题'?'attempt':'plan',rule:'1.4.1',rating:'L'+n+' · '+levelLabels[n-1],day:source==='答题'&&n===1?day(at):manual?scheduled.day:shiftDay(day(at),interval),at,source:manual?scheduled.source:source})
}
window.levelResult50=(d,a)=>{
 const q=d.questions.find(x=>x.id===a.questionId);
 if(!q||!['wrong','correct'].includes(a.result)||a.lastLevelResult===a.result)return;a.lastLevelResult=a.result;
 const prior=d.attempts.filter(x=>x.questionId===q.id&&x.id!==a.id&&x.result!=='blank');
 if(!q.level50&&!prior.some(wasWrongAttempt)&&a.result!=='wrong')return;
 updateArchive70(q,a,prior);
 const t=a.assessedAt||a.at,level=levelOf(q);
 const n=a.result==='wrong'?1:level<3?3:level===4&&t-(q.levelAt50||0)<7*86400000?4:Math.min(5,level+1);
 markLevel(q,n,t,'答题',[...prior,a],a.id);(d.questionReview??={})[q.id]=n===5?'已掌握':'待复习'
};
window.levelDesk50=(id,n)=>storeData(d=>{const q=d.questions.find(q=>q.id===id);markLevel(q,n,now(),'自评',undefined,uid());(d.questionReview??={})[id]=n===5?'已掌握':'待复习'});
const inkKey=(id,kind,exam='')=>JSON.stringify([id,kind,exam]), inkFind=(id,d=state)=>d.inkPages?.find(p=>p.id===id);
const hasLines=p=>p?.some(x=>x.length), inkAnswer=(id,exam='',d=state)=>inkFind(inkKey(id,'答题',exam),d)?.pages;
window.hasDeskInk=id=>!!hasLines(inkAnswer(id));
window.stampAttempt50=(d,a,exam='')=>{
 const pages=inkAnswer(a.questionId,exam,d);
 if(hasLines(pages))a.ink50=structuredClone(pages);
 window.levelResult50(d,a)
};
const mathPattern=/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$([^$\n]+?)\$/g;
function tex50(txt){
 const value=String(txt||'');let out='',last=0;
 for(const m of value.matchAll(mathPattern)){
  out+=E(value.slice(last,m.index));last=m.index+m[0].length;
  try{const expr=m[1]||m[2]||m[3]||m[4];if(expr.length>3000)throw Error();
   out+='<span class="fmath">'+temml.renderToString(expr,{displayMode:!!(m[1]||m[2]),trust:false,throwOnError:true,maxExpand:300,maxSize:[10,10]})+'</span>'
  }catch{out+=E(m[0])}
 }
 return out+E(value.slice(last))
}
function typeset50(root){
 if(!root)return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walk.nextNode()){const n=walk.currentNode;if(!n.parentElement.closest('textarea,pre,code,math,script,style,select,button:not(.pb-row,.nb-row),.fmath')&&/[$]|\\[([]/.test(n.data))nodes.push(n)}
 for(const n of nodes){const t=document.createElement('template');t.innerHTML=tex50(n.data);if(t.content.querySelector('math'))n.replaceWith(t.content)}
}
function dialog50(title,body){
 const d=document.createElement('dialog');d.className='desk50 sx';
 d.innerHTML=`<header><h2>${E(title)}</h2><button data-fdone>完成</button></header><section>${body}</section>`;
 document.body.append(d);$('button[data-fdone]',d).onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.showModal();return d
}
function paintInk(c,lines){
 const ct=c.getContext('2d');ct.fillStyle='#fff';ct.fillRect(0,0,1000,1200);ct.strokeStyle='#edf1f5';ct.lineWidth=1.5;ct.beginPath();
 for(let i=0;i<=1200;i+=50){ct.moveTo(0,i);ct.lineTo(1000,i);ct.moveTo(i,0);ct.lineTo(i,1200)}ct.stroke();
 ct.lineCap=ct.lineJoin='round';
 for(const [color,width,ps] of lines){
  if(!ps.length)continue;
  ct.beginPath();ct.strokeStyle=color;ct.lineWidth=width;ct.moveTo(...ps[0]);ct.lineTo(ps[0][0]+.1,ps[0][1]);for(let i=1;i<ps.length;i++)ct.lineTo(...ps[i]);ct.stroke()
 }
}
function inkPad(id,kind,record){
 const q=queryQ(id);if(!q)return;
 const exam=mode==='set52'?paperInkScope(q,$('[data-x=submit52]',dlg).dataset.id,kind):run&&mode==='exam'?run.id:'',key=inkKey(id,kind,exam);
 let pages=structuredClone(record||inkFind(key)?.pages||[[]]),index=0,undo=[],redo=[],color='#182f43',width=5,erasing=false,active=null;
 const d=dialog50(record?'手写作答记录':'手写'+kind,`<div class="ftopic">${tex50(q.stem)}${bankImages(q).map(src=>'<img src="'+E(src)+'" alt="题图">').join('')}${(q.options||[]).map(o=>'<div>'+E(o.id)+'　'+tex50(o.text)+'</div>').join('')}</div>
 ${record?'':`<div class="ftool"><button data-color="#182f43">黑笔</button><button data-color="#1661cf">蓝笔</button><button data-color="#c74448">红笔</button><button data-color="#ffcf0070">荧光笔</button><button id="ferase">橡皮</button><button id="fwidth">细笔</button><button id="fundo">撤销</button><button id="fredo">重做</button><button id="fclear">清页</button></div>`}
 <canvas width="1000" height="1200" class="ipad50"></canvas><div class="ftool"><button id="fprev">上页</button><b id="fnum"></b><button id="fnext">下页</button>${record?'':'<button id="fplus">加页</button>'}<button id="fout">导出图片</button></div><small id="fmsg"></small>`);
 d.classList.add('fpad');const c=$('canvas',d),msg=$('#fmsg',d);
 const show=()=>{paintInk(c,pages[index]);$('#fnum',d).textContent=(index+1)+' / '+pages.length;$('#fprev',d).disabled=!index;$('#fnext',d).disabled=index===pages.length-1;
 all('[data-color],#ferase',d).forEach(b=>b.classList.toggle('fsel',erasing?b.id==='ferase':b.dataset.color===color))};
 const bind=(sel,fn)=>{let el=$(sel,d);if(el)el.onclick=fn};
 const savePage=()=>{
 const ok=storeData(draft=>{draft.inkPages??=[];let p=inkFind(key,draft);if(!p){p={id:key,questionId:id,kind,exam};draft.inkPages.push(p)}p.pages=structuredClone(pages);p.at=now()});
 msg.textContent=ok?'笔迹已记录 · '+(kind==='答题'?'交卷后可自评手写答案':'草稿不参与交卷'):'保存失败，请先导出图片';
 if(ok&&mode==='exam'&&run&&kind==='答题'){run.ink??={};run.ink[run.i]=!!hasLines(pages);checkpoint()}
 };
 function move(i){index=i;undo=[];redo=[];show()}
 bind('#fprev',()=>move(index-1));bind('#fnext',()=>move(index+1));bind('#fplus',()=>{pages.push([]);move(pages.length-1)});
 bind('#fout',()=>c.toBlob(blob=>download('手写'+kind+'-'+(index+1)+'.png',blob,'image/png')));
 show();if(record)return;
 d.addEventListener('close',()=>{if(exam&&run&&mode==='exam')examQuestion();else if(mode==='set52')progress52();else if(!exam)render()});
 all('[data-color]',d).forEach(b=>b.onclick=()=>{color=b.dataset.color;erasing=false;show()});
 bind('#ferase',()=>{erasing=!erasing;show()});bind('#fwidth',e=>{width=width===5?10:5;e.target.textContent=width===5?'细笔':'粗笔'});
 const push=()=>{undo.push(pages[index].slice());if(undo.length>35)undo.shift();redo=[]};
 bind('#fclear',()=>{if(confirm('清空这一页？可以撤销。')){push();pages[index]=[];show();savePage()}});
 bind('#fundo',()=>{if(undo.length){redo.push(pages[index]);pages[index]=undo.pop();show();savePage()}});
 bind('#fredo',()=>{if(redo.length){undo.push(pages[index]);pages[index]=redo.pop();show();savePage()}});
 function draw(e){
 if(active!==e.pointerId)return;
 const b=c.getBoundingClientRect(),x=Math.round((e.clientX-b.left)*1000/b.width),y=Math.round((e.clientY-b.top)*1200/b.height);
 if(erasing)pages[index]=pages[index].filter(([,,ps])=>!ps.some(([u,v])=>Math.hypot(u-x,v-y)<38));
 else pages[index].at(-1)[2].push([x,y]);paintInk(c,pages[index])
 }
 c.onpointerdown=e=>{if(active!==null||e.button!==0)return;e.preventDefault();active=e.pointerId;c.setPointerCapture(active);push();if(!erasing)pages[index].push([color,color==='#ffcf0070'?32:width,[]]);draw(e)};
 c.onpointermove=draw;c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(active===e.pointerId){active=null;savePage()}};
}
acts.answerInk=id=>inkPad(id,'答题');acts.scratchInk=id=>inkPad(id,'草稿');
acts.pastInk=id=>{const a=state.attempts.find(x=>x.id===id);if(a?.ink50)inkPad(a.questionId,'答题',a.ink50)};
function inkButtons(id,exam=''){
 return row(xn('answerInk',hasLines(inkAnswer(id,exam))?'已写答案 ✓':'手写答题',id),xn('scratchInk','草稿纸',id))
}
const isFilled=(run,i)=>!!(run.a[i].length||run.ink?.[i]);
const nFilled=r=>r.ids.reduce((n,_,i)=>n+Number(isFilled(r,i)),0);
function score50(m){
 const map=new Map(state.attempts.map(a=>[a.id,a])),values=m.points||m.ids.map(()=>1);
 let max=0,total=0,toDo=0;
 m.ids.forEach((id,i)=>{const a=map.get(id),v=+values[i]||1;max+=v;if(!a||a.result==='ungraded')toDo++;total+=earned80(a,v)});
 return {total,max,toDo,pct:Math.round(100*total/Math.max(1,max))}
}

// Weighted blueprints, estimated difficulty and practice recommendations
function difficulty50(){
 const map=new Map();
 for(const a of state.attempts){
 if(!['wrong','correct'].includes(a.result)||a.manual)continue;
 const x=map.get(a.questionId)||[0,0,0,0];x[0]++;x[1]+=Number(a.result==='wrong');
 if(a.elapsed>0){x[2]+=a.elapsed;x[3]++}map.set(a.questionId,x)
 }
 return q=>{const x=map.get(q.id);if(!x)return q.diff50||'未评';
 const p=(x[1]+1)/(x[0]+2)+Math.min(.18,x[2]/Math.max(1,x[3])/900000);
 return p>=.6?'较难':p>=.4?'中等':'基础'}
}
const smartUI=()=>`<details id="blueprint"><summary>自定义试卷 · 题型、难度与分值</summary>
 <label>试卷名<input id="fname" placeholder="如 期末综合练习"></label>
 <label class="xcheck"><input type="checkbox" id="fcheck">按下方分组配题，替代上方总题量</label>
 ${hint('每组按填写顺序选题，不重复。难度参考历史错题率与用时；未作答的题采用录入难度。')}
 <div id="fsections"></div>${row(xn('addSec','＋ 添加一组'),xn('saveSec','保存模板'),xn('loadSec','套用模板'))}</details>`;
let weights50=[],sheetMsg='',sectionNames=[],candidatePool=[],examTitle='';
function section50(v={}){
 const d=document.createElement('div');d.className='xbox fsection';
 d.innerHTML=`<div class="xgrid"><label>题型<select>${options(['不限',...set(state.questions.map(q=>q.type))],v.type)}</select></label><label>难度<select>${options(['不限','未评','基础','中等','较难'],v.diff)}</select></label><label>题数<input type="number" min="1" max="200" value="${E(v.n??5)}"></label><label>每题分数<input type="number" min="1" max="999" value="${E(v.pts??5)}"></label></div><label>指定知识点<input placeholder="可留空" value="${E(v.topic)}"></label>${xn('dropSec','移除本组')}`;
 $('#fsections').append(d);
}
const secValues=()=>all('.fsection',dlg).map(el=>{const [type,diff,n,pts,topic]=all('select,input',el).map(i=>i.value.trim());return {type,diff,n:+n,pts:+pts,topic}});
acts.addSec=()=>{section50();$('#fcheck').checked=true;selectSheet()};
acts.dropSec=(_,b)=>{b.closest('.fsection').remove();if(!$('.fsection'))$('#fcheck').checked=false;selectSheet()};
acts.saveSec=()=>{put('blueprint',{rows:secValues(),title:$('#fname').value,min:$('#xlimit').value});note('已保存到本机')};
acts.loadSec=()=>{const v=get('blueprint');if(!v)return note('还没有模板');$('#fsections').replaceChildren();v.rows.forEach(section50);$('#fname').value=v.title;$('#xlimit').value=v.min;$('#fcheck').checked=true;selectSheet()};
function balance50(pool,defaultList){
 const chosen=[],diff=difficulty50();sheetMsg='';weights50=[];sectionNames=[];candidatePool=pool;
 if(!$('#fcheck').checked){weights50=defaultList.map(()=>1);return defaultList}
 const rows=secValues();
 if(!rows.length||rows.some(v=>!Number.isInteger(v.n)||!Number.isInteger(v.pts)||v.n<=0||v.pts<=0||v.pts>999)||rows.reduce((a,v)=>a+v.n,0)>200){sheetMsg='请填写正整数题数和分值，总题量最多 200 题。';return []}
 // Find a distinct match per slot. Earlier broad sections can yield to later narrow ones.
 const matches=rows.map(v=>pool.filter(q=>(v.type==='不限'||q.type===v.type)&&(v.diff==='不限'||diff(q)===v.diff)&&(!v.topic||topics(q).join(' ').toLowerCase().includes(v.topic.toLowerCase()))));
 const slots=rows.flatMap((v,i)=>Array.from({length:v.n},()=>i)),owner=new Map();
 function assign(index,seen){
 const items=matches[slots[index]];
 for(const q of items)if(!owner.has(q.id)){owner.set(q.id,index);chosen[index]=q;return true}
 for(const q of items)if(!seen.has(q.id)){seen.add(q.id);if(assign(owner.get(q.id),seen)){owner.set(q.id,index);chosen[index]=q;return true}}
 return false
 }
 for(const [i,k] of slots.entries()){
 if(!assign(i,new Set())){sheetMsg='第 '+(k+1)+' 组可用题目不足或与其他组重叠，请放宽条件或减少题量。';return []}
 weights50.push(rows[k].pts);sectionNames.push('第 '+(k+1)+' 组')
 }
 return chosen
}
function reportHeader50(m){
 const {total,max,toDo}=score50(m),sums=new Map(),index=new Map(state.attempts.map(a=>[a.id,a]));
 (m.sections||[]).forEach((k,i)=>{const v=sums.get(k)||[0,0];v[1]+=m.points[i];v[0]+=earned80(index.get(m.ids[i]),m.points[i]);sums.set(k,v)});
 return `<h2>${total} / ${max} 分${toDo?' · 暂计':''}</h2>`+(sums.size>1?hint([...sums.entries()].map(([k,[n,t]])=>k+'　'+n+' / '+t).join('　 · 　')):'')
}
function similar50(id){
 const q=queryQ(id),k=topics(q),terms=new Set(english(q.stem));
 return state.questions.filter(p=>p.id!==id&&!p.binAt&&!p.referenceOnly&&p.subject===q.subject).map(p=>[p,topics(p).filter(t=>k.includes(t)).length*6+Number(p.type===q.type)+english(p.stem).filter(w=>terms.has(w)).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,8)
}
acts.like50=id=>{const list=similar50(id);panel('相似题练习',hint('优先匹配同学科、同考点、题型和相同英文术语。')+(list.length?list.map((q,i)=>`<div class="xbox"><b>${i+1}　${E(topics(q).join(' · '))}</b><p>${tex50(q.stem)}</p>${xn('open50','练习此题',q.id)}</div>`).join('')+primary('group50','开始本组',id):hint('暂无相似题，可先导入同考点材料。')))};
acts.group50=id=>{spec={};drill(similar50(id))};
acts.open50=id=>{spec={};const q=queryQ(id);if(q&&!q.binAt)drill([q])};
// Professional print export. Pagination and text wrapping stay local.
let printRows=[],printName='',printPoints=[];
function print50(qs,title='',pts=[]){
 if(!qs.length)return note('请先选择题目');
 printRows=qs;printName=title||'专项练习';printPoints=pts;
 panel('打印排版',`<label>标题<input id="ptitle" maxlength="50" value="${E(printName)}"></label><div class="xgrid">
 <label>模板<select id="tmpl80">${options(['常规练习','纯题目','答题留白','附答案','详细解析','考前精简','双栏省纸'])}</select></label><label>字号<select id="font80">${options(['标准','较小','较大'])}</select></label><label>页边距<select id="mar80">${options(['标准','紧凑','宽松'])}</select></label><label>纸张<select id="psize">${options(['A4','A5'])}</select></label><label>布局<select id="pcol">${options(['单栏','双栏'])}</select></label>
 <label>每题留白（行）<input id="pspace" type="number" min="0" max="24" value="3"></label>
 <label>题间距<select id="spacing70"><option>标准</option><option>紧凑</option><option>宽松</option></select></label><label>答案与解析<select id="pkey">${options(['不显示','文末附答案','独立答案册'])}</select></label></div>
 <label class="xcheck"><input id="ptoc" type="checkbox" checked>添加目录与题目页码</label><label class="xcheck"><input id="pnotes" type="checkbox">答案中加入错因笔记</label>
 ${hint('共 '+qs.length+' 题。题图区会应用已保存的遮挡，请检查图片中的其他答案。生成后可在系统 PDF 查看器中打印。')}${row(primary('runPrint','生成 PDF'),xn('keyPrint','生成答案册'))}<p id="pstatus"></p>`,'print');
 $('#tmpl80').onchange=()=>{
  const j=$('#tmpl80').selectedIndex;
  $('#pkey').selectedIndex=[0,0,0,1,1,1,0][j];$('#pcol').selectedIndex=+(j===6);$('#pspace').value=[3,0,8,2,2,0,1][j];$('#mar80').selectedIndex=+(j>=5);$('#font80').selectedIndex=+(j>=5);$('#spacing70').selectedIndex=+(j>=5)
 };
 $('#pkey').onchange=()=>$('#pstatus').textContent=$('#pkey').value==='独立答案册'?'先生成试题，再单独点「生成答案册」下载第二份文件。':''
}
acts.layout50=()=>print50(sheet,$('#fname')?.value,weights50);
acts.nbPrint50=()=>print50(filteredMistakes().map(r=>r.q),'错题复习');
window.printSelected50=rows=>print50(rows.map(r=>r.q),'错题复习');
acts.keyPrint=()=>createPdf50(true);acts.runPrint=()=>createPdf50(false);
async function createPdf50(keyOnly){
 const status=$('#pstatus'),dseq=pageSeq,rows=printRows,pts=printPoints;
 const title=$('#ptitle').value.trim()||'练习卷',a5=$('#psize').value==='A5',cols=$('#pcol').selectedIndex+1,space=Math.max(0,Math.min(24,Math.round(+$('#pspace').value))),withKey=$('#pkey').selectedIndex===1,notes=$('#pnotes').checked,contents=$('#ptoc').checked;
 const pw=a5?419.53:595.28,ph=a5?595.28:841.89,W=Math.round(pw*2.4),H=Math.round(ph*2.4),margin=[75,44,108][$("#mar80").selectedIndex],font80=[26,22,31][$("#font80").selectedIndex],brief80=[3,5].includes($("#tmpl80").selectedIndex),gap=50,bw=(W-margin*2-(cols-1)*gap)/cols,limit=H-100;
 const doc=await PDFLib.PDFDocument.create(),c=canvas(W,H),ct=c.getContext('2d'),toc=[];
 const perIndex=Math.floor((H-270)/46),offset=contents?Math.ceil(rows.length/perIndex):0;
 let col=0,y=145,num=0,header='',saved=0;
 const x=()=>margin+col*(bw+gap);
 const draw=(s,l,t,size=25,bold=false,wide=bw)=>{ct.fillStyle='#203342';ct.font=(bold?'bold ':'')+size+'px sans-serif';ct.fillText(String(s),l,t,wide)};
 function fresh(label,idx){ct.fillStyle='#fff';ct.fillRect(0,0,W,H);draw(title,margin,77,33,true,W-390);draw(label,W-280,76,23,false,213);ct.fillStyle='#15816c';ct.fillRect(margin,100,W-margin*2,3);draw('—  '+idx+'  —',W/2-40,H-45,22);col=0;y=149}
 async function flush(at){const jpg=await doc.embedJpg(c.toDataURL('image/jpeg',.91)),pg=at===undefined?doc.addPage([pw,ph]):doc.insertPage(at,[pw,ph]);pg.drawImage(jpg,{width:pw,height:ph})}
 async function room(n){if(y+n<=limit)return;if(col+1<cols){col++;y=149}else{await flush();fresh(header,offset+ ++num)}}
 async function para(text){
 const rendered=await mathRaster50(String(text||''),bw-2);
 if(rendered){
 const k=Math.min(1,bw/rendered.width,(H-320)/rendered.height),h=rendered.height*k;
 await room(h+10);ct.drawImage(rendered,x(),y-22,rendered.width*k,h);y+=h+5;return
 }
 for(const line of String(text||'').split('\n')){
 let buf='';ct.font=font80+'px sans-serif';
 for(const ch of line){if(ct.measureText(buf+ch).width>bw-4){await room(36);draw(buf,x(),y,font80);y+=37;buf='';ct.font=font80+'px sans-serif'}buf+=ch}
 if(buf){await room(37);draw(buf,x(),y,font80);y+=37}
 }}
 async function photo(src,blocks=[]){
 if(!/^data:image\//i.test(src))return;const im=new Image();im.src=src;
 try{await im.decode()}catch{return para('［题图读取失败，请核对］')}
 const k=Math.min(bw/im.width,(H-320)/im.height,2.2),h=k*im.height;await room(h+24);ct.drawImage(im,x(),y-17,im.width*k,h);ct.fillStyle="#fff";for(const m of blocks)ct.fillRect(x()+m.x*im.width*k,y-17+m.y*h,m.w*im.width*k,m.h*h);y+=h+22
 }
 const buttons=all('#sx [data-x=runPrint],#sx [data-x=keyPrint]');buttons.forEach(b=>b.disabled=true);
 try{
 for(const answer of keyOnly?[true]:withKey?[false,true]:[false]){
 header=answer?'答案与解析':'试题';fresh(header,offset+ ++num);
 for(const [i,q] of rows.entries()){
 if(dseq!==pageSeq)return;
 status.textContent='正在排版 '+(i+1)+' / '+rows.length;
 await room(138);
 if(!answer||keyOnly)toc.push([i+1,q.knowledge?.join('、')||q.subject||q.type,offset+num]);
 draw((i+1)+'.   '+q.type+(pts[i]?'　'+pts[i]+' 分':''),x(),y,26,true);y+=42;
 if(answer){
 await para('答案　'+(q.answer?.join('、')||'待核对'));if(!brief80)await para(questionGuidance(q).explanation);
 if(!brief80)for(const src of solutionPictures(q))await photo(src);
 if(notes){const ids=new Set(state.attempts.filter(a=>a.questionId===q.id).map(a=>a.id));for(const entry of (state.errorLogs||[]).filter(e=>ids.has(e.id)))await para(entry.reasons.join('、')+' '+entry.note)}
 }else{
 await para(q.stem);await para(q.code);
 for(const [idx,src] of [...bankImages(q),...(state.questionPictures?.[q.id]||[]).map(x=>x.dataURL)].entries())await photo(src,(q.masks70||[]).filter(m=>m.i===idx));
 for(const o of q.options||[])await para(o.id+'. '+o.text);
 for(let j=0;j<space;j++){await room(42);ct.fillStyle='#e1e6e9';ct.fillRect(x(),y+18,bw,1);y+=42}
 }
 y+=[35,14,70][$("#spacing70").selectedIndex];if(i%8===0)await new Promise(r=>setTimeout(r,0))
 }
 await flush()
 }
 for(let i=0;i<offset;i++){
 fresh('目录',i+1);draw('共 '+rows.length+' 题'+(pts.length?'　满分 '+pts.reduce((a,b)=>a+b,0)+' 分':''),margin,157,27,true,W-160);
 toc.slice(i*perIndex,(i+1)*perIndex).forEach(([n,name,p],j)=>{draw(n+'.  '+name,margin,217+j*46,25,false,W-340);draw('第 '+p+' 页',W-195,217+j*46,23)});
 await flush(i)
 }
 if(dseq!==pageSeq)return;
 download(title.replace(/[\\/:*?"<>|]/g,'_')+(keyOnly?'_答案册':withKey?'_含解析':'_试题')+'.pdf',await doc.save(),'application/pdf');status.textContent='已生成 '+doc.getPageCount()+' 页'+(!keyOnly&&$('#pkey').selectedIndex===2?'，请再点「生成答案册」。':'。')
 }finally{buttons.forEach(b=>b.disabled=false)}
}

// Open saved material, collect words without losing an answer, and search across modules.
const archived50=(q)=>q.binAt||(q.notebookArchived&&q.notebookArchived>=Math.max(0,...state.attempts.filter(a=>a.questionId===q.id&&wasWrongAttempt(a)).map(a=>a.at))?q.notebookArchived:0);
const live50=q=>!q.binAt&&!q.referenceOnly;
const dayMs=86400000;
function removeQuestions51(ids){
 const selected=new Set(ids);
 const targets=state.questions.filter(q=>!q.binAt&&selected.has(q.id));
 if(!targets.length)return note('请先选择题目');
 if(get('run')?.ids.some(id=>selected.has(id)))return note('所选题目中有正在考试的题目，请先交卷或取消选择。');
 const title=targets.length===1?'「'+targets[0].stem.slice(0,45)+'」':targets.length+' 道题';
 if(!confirm('删除'+title+'？题目会从题库、错题本和当前练习中移除。保留作答统计，30 天内可从回收站恢复。'))return;
 const stamp=now(),round=structuredClone(state.practice?.round);
 if(!storeData(d=>{
  for(const q of d.questions)if(!q.binAt&&selected.has(q.id))q.binAt=stamp;
  const r=d.practice?.round;
  if(!r?.ids.some(id=>selected.has(id)))return;
  const before=r.ids.slice(0,r.index).filter(id=>!selected.has(id)).length;
  r.ids=r.ids.filter(id=>!selected.has(id));
  if(!r.ids.length)d.practice.round=null;
  else r.index=r.completed?r.ids.length:Math.min(before,r.ids.length-1);
 }))return;
 document.dispatchEvent(new Event('desk-practice-home'));
 document.dispatchEvent(new Event('desk-notebook-home'));
 leave();undoMessage70(selected,stamp,round)
}
acts.toBin50=id=>removeQuestions51([id]);
acts.manage51=()=>manageQuestions(false);
acts.merge52=()=>manageQuestions(true);
function manageQuestions(merge,selectedId){
 const questions=merge?practiceQueue().filter(q=>!q.referenceOnly):practiceQueue().slice().reverse();
 panel(merge?'合并题目':'批量管理',merge?hint('按题库顺序合并，原题和作答记录保留。可跨页选择。')+
 window.deskSets.fields()+sourcePicker52(questions)+checkD('move171','移动到目标卷（移出原主卷，默认保留）')+
 '<input id="search51" type="search" placeholder="搜索题目或知识点"><div id="rows51"></div>'+
 '<div class="xsticky">'+row(xn('select51','全选本页'),xn('clear51','清空选择'),primary('apply52','合并'))+'</div>':
 hint('当前筛选范围 · 最近入库的排在前面。点题图可展开查看。')+
 '<input id="search51" type="search" placeholder="搜索题干、项目、知识点" aria-label="搜索题目"><div id="rows51"></div>'+
 '<div class="xsticky">'+row(xn('select51','全选本页'),xn('clear51','清空选择'),xn('tag70','添加考点'),xn('project70','设项目'),xn('copySelection','复制所选'),xn('delete51','删除所选','','fremove'))+'</div>','manage51');
 const picks=new Set(selectedId?[selectedId]:[]), list=$('#rows51'),search=$('#search51'),del=$(merge?'[data-x=apply52]':'[data-x=delete51]');
 const source=$('#source52',dlg),select=$('[data-set-mode]',dlg);
 if(merge){
   select.remove(0);
   source.onchange=()=>{
     start=0;picks.clear();search.value='';
     if(source.value){
      for(const q of questions)if(file52(q)===source.value)picks.add(q.id);
      $('[data-set-name]',dlg).value=source.value.replace(/\.pdf$/i,'').slice(0,64)
     }
     draw()
   };
   acts.apply52=()=>merge52(new Set(questions.filter(q=>picks.has(q.id)).map(q=>q.id)),window.deskSets.read(dlg),$('#move171').checked)
 }
 let start=selectedId?Math.max(0,Math.floor(questions.findIndex(q=>q.id===selectedId)/20)*20):0,visible=[];
 function count(){del.disabled=!picks.size;del.textContent=(merge?'加入试卷':'删除所选')+' ('+picks.size+')'}
 function draw(){
  const needle=search.value.trim().toLowerCase();
  const matches=questions.filter(q=>(!source?.value||file52(q)===source.value)&&[q.stem,q.set52?.name,q.notebookProject,...topics(q)].join(' ').toLowerCase().includes(needle));
  visible=matches.slice(start,start+20);
  list.innerHTML=hint('共 '+matches.length+' 题'+(matches.length?' · 第 '+(start/20+1)+' / '+Math.ceil(matches.length/20)+' 页':''))+
   visible.map((q,i)=>{
    const src=bankImages(q)[0];
    return '<article class="xbox"><label class="xcheck"><input type="checkbox" data-pick51="'+i+'" '+(picks.has(q.id)?'checked':'')+'><span>'+E(q.stem.slice(0,180))+'<br><small>'+E([q.subject,q.set52?.name,q.notebookProject,...(q.knowledge||[])].filter(Boolean).join(' · '))+'</small></span></label>'+
     (src?'<details><summary><img loading="lazy" style="max-height:86px;max-width:90%;object-fit:contain" src="'+E(src)+'" alt="题图预览"></summary><img style="width:100%" src="'+E(src)+'" alt="完整题图"></details>':'')+'</article>'
   }).join('')+row(start?xn('prev51','上一页'):'',start+20<matches.length?xn('next51','下一页'):'');
  count()
 }
 list.onchange=e=>{const q=visible[e.target.dataset.pick51];if(q){if(e.target.checked)picks.add(q.id);else picks.delete(q.id);count()}};
 search.oninput=()=>{start=0;draw()};
 acts.next51=()=>{start+=20;draw();dlg.scrollTop=0};
 acts.prev51=()=>{start-=20;draw();dlg.scrollTop=0};
 acts.select51=()=>{visible.forEach(q=>picks.add(q.id));draw()};
 acts.clear51=()=>{picks.clear();draw()};
 acts.tag70=acts.project70=(_,button)=>{
  if(!picks.size)return note('请先选择题目');
  const topic=button.dataset.x==='tag70',v=prompt((topic?'追加考点（多个用逗号隔开）':'替换项目名称')+' · 已选 '+picks.size+' 道题')?.trim();
  if(!v)return;
  if(storeData(d=>{for(const q of d.questions)if(picks.has(q.id)){
    if(topic)q.knowledge=[...new Set([...(q.knowledge||[]),...v.split(/[,，、]/).map(s=>s.trim()).filter(Boolean)])];
    else q.notebookProject=v
  }})){leave();toast('已更新 '+picks.size+' 道题')}
 };
 acts.copySelection=()=>{
  if(!picks.size)return note('请先选择题目');
  const name=prompt('复制到新试卷，原题及历史保留。请输入卷名')?.trim();if(!name)return;
  const g={id:uid(),name};
  if(storeData(d=>{let n=0;for(const q of d.questions)if(picks.has(q.id))linkPaper(q,g,n++)})){leave();toast('已复制到新试卷')}
 };
 acts.delete51=()=>removeQuestions51(picks);
 onClose=()=>{for(const key of ['copySelection','apply52','next51','prev51','select51','clear51','tag70','project70','delete51'])delete acts[key]};
 draw()
};
function purgeRecord(d,key){
 const [kind,id]=JSON.parse(key);
 if(kind==='note'){const q=d.questions.find(q=>q.id===id);if(q)q.notebookPurged=q.notebookArchived;return}
 if(kind==='clip'){d.clips50=(d.clips50||[]).filter(c=>c.id!==id);return}
 d.questions=d.questions.filter(q=>q.id!==id);
 for(const k of ['questionNotes','questionDrafts','questionReview','questionPictures'])if(d[k])delete d[k][id];
 d.inkPages=(d.inkPages||[]).filter(p=>p.questionId!==id);
 for(const a of d.attempts)if(a.questionId===id)delete a.ink50
}
function binRows50(){
 const list=[];for(const q of state.questions){
 const t=archived50(q);if(!t||(!q.binAt&&t===q.notebookPurged))continue;
 list.push({title:q.stem,t,k:q.binAt?'question':'note',id:q.id})
 }
 for(const c of state.clips50||[])if(c.binAt)list.push({title:c.name,t:c.binAt,k:'clip',id:c.id});
 return list.sort((a,b)=>b.t-a.t)
}
function bin50(){
 const list=binRows50();panel('回收站',(undoD.length?xn('undoD','撤销移除试卷'):'')+paperTrash()+hint('移出的错题可恢复到错题本，题库和资料删除后保留 30 天。超过期限后下次打开应用时清理。历史作答统计保留。')+(list.map(r=>{
 const id=JSON.stringify([r.k,r.id]);return `<article class="xbox"><small>${({question:'题库',note:'错题本',clip:'资料'})[r.k]} · 剩余 ${Math.max(0,30-Math.floor((now()-r.t)/dayMs))} 天</small><p>${E(r.title.slice(0,110))}</p>${row(xn('recover50','恢复',id),xn('purge50','彻底移出',id))}</article>`
 }).join('')||'<div class="xbox">还没有移出的内容</div>')+row(xn('restore','从校验备份恢复'),xn('backup','下载校验备份')),'trash')
}
acts.bin50=bin50;
acts.recover50=key=>{
 const [k,id]=JSON.parse(key);if(storeData(d=>{const q=(k==='clip'?d.clips50:d.questions).find(x=>x.id===id);if(k==='note'){delete q.notebookArchived;delete q.notebookPurged}else delete q.binAt})){render();bin50();note('已恢复')}
};
acts.purge50=key=>{if(confirm('确定彻底移出？无法再从回收站恢复。移出错题本的题目仍保留在题库。')&&storeData(d=>purgeRecord(d,key)))bin50()};
const expired50=binRows50().filter(r=>now()-r.t>=30*dayMs);
if(expired50.length)storeData(d=>expired50.forEach(r=>purgeRecord(d,JSON.stringify([r.k,r.id]))));
function lookup50(k,qid,context){
 const w=wordV2(k),word=lex(k),q=queryQ(qid);
 const d=dialog50('随手查词',`<div class="fcard"><h2>${E(k)}</h2>${sentences[k]?'<p>'+E(sentences[k])+'</p>':''}<small>${E(w?.phonetic||word?.[1])}</small><button id="listen50">▷ 发音</button></div><label>释义<input id="meaning50" placeholder="离线词库未收录，可手动填写" value="${E(w&&wordGloss(w)||word?.[0])}"></label>${q?'<p>'+E(q.stem.slice(0,360))+'</p>':''}<button class="primary" id="collect50">加入「题目生词」</button><p id="collectMsg"></p>`);
 $('#listen50',d).onclick=()=>{if(!window.speechSynthesis){$('#collectMsg',d).textContent='请启用系统英语语音包';return}const u=new SpeechSynthesisUtterance(k);u.lang='en-US';speechSynthesis.speak(u)};
 $('#collect50',d).onclick=()=>{
 const meaning=$('#meaning50',d).value.trim();if(!meaning&&!context)return $('#collectMsg',d).textContent='请先填写释义';
 if(storeData(s=>{
 s.wordBooks??=[];let book=s.wordBooks.find(b=>b.name==='题目生词');if(!book){book={id:uid(),name:'题目生词',createdAt:now(),wordIds:[]};s.wordBooks.push(book)}
 let v=wordV2(k,s);if(!v){v={id:uid(),word:k,phonetic:word?.[1]||'',history:[],meaning};s.words.push(v)}
 if(context){
   const list=v.contexts120??=[];
   if(!list.some(x=>x.id===context.id&&x.page===context.page&&x.sentence===context.sentence))list.push(context)
 }
 if(meaning)v.preferredMeaning=meaning;v.savedWord=true;if(q)v.questionLinks=set([...(v.questionLinks||[]),qid]);book.wordIds=set([...book.wordIds,v.id])
 }))$('#collectMsg',d).textContent='已收藏，可在单词详情回到原题。'
 }
}
let selectTimer50;
document.addEventListener('selectionchange',()=>{
 clearTimeout(selectTimer50);selectTimer50=setTimeout(()=>{
 const sel=getSelection(),k=sel.toString().trim().toLowerCase();
 if(!/^[a-z][a-z'-]{1,39}$/.test(k)||$('dialog[open]')||!sel.anchorNode?.parentElement?.closest('#activeQuestion,.nb-stem,.pb-feedback,.nb-page article'))return;
 const id=$('#activeQuestion')?.dataset.qid||$('[data-nb-project]')?.dataset.nbProject||$('.pb-feedback')?.dataset.question50;
 sel.removeAllRanges();lookup50(k,id)
 },460)
});
acts.lex50=id=>{
 const q=queryQ(id);if(!q)return;
 const found=english(qtext(q));if(!found.length)return note('题干暂无英文，可先对题图做识别。');
 const d=dialog50('题目词汇',`<div class="ftool">${found.slice(0,180).map(k=>`<button data-lex="${E(k)}">${E(k)}</button>`).join('')}</div>`);d.onclick=e=>{const k=e.target.dataset.lex;if(k)lookup50(k,id)}
};
function search50(){
 const categories=['全部','收藏','最近','试卷','题目','错题','单词','词书','笔记','待办','考试','功能','资料','卡片'];
 const quick=['全部','题目','试卷','单词'];
 const filterButton=t=>'<button data-filter="'+t+'" class="'+(t==='全部'?'fsel':'')+'">'+t+'</button>';
 const small=matchMedia('(max-width:760px)').matches;
 const more=small?'<details class="moreSearch181"><summary>更多</summary><div class="ftool">'+categories.filter(t=>!quick.includes(t)).map(filterButton).join('')+'</div></details>':'';
 panel('全局搜索','<input id="find50" type="search" placeholder="搜内容与功能 · 题目、单词、工具"><div class="ftool search181">'+
  (small?quick:categories).map(filterButton).join('')+more+'</div><div id="matches50"></div>','find');
 const mistakes=new Set(mistakeEntries().map(r=>r.q.id)),answers=new Map(state.attempts.map(a=>[a.id,a.questionId]));
 const entries=[],add=(kind,id,title,extra='',act='')=>entries.push({kind,id,title,extra,act,query:norm(title+' '+extra)});
 for(const [key,[,cn,en,,tags]] of entries61)if(key!=='find50'){
  add('功能','',studyText(cn,en),'',key);entries.at(-1).query=norm(cn+' '+en+' '+tags)
 }
 for(const g of groups60())add('试卷',g.id,g.name,[g.folder,g.chapter].filter(Boolean).join(' · '),'openSet52');
 for(const q of state.questions.filter(live50))add(mistakes.has(q.id)?'错题':'题目',q.id,q.stem,[q.subject,...topics(q),q.notebookProject,q.explanation,...(q.options||[]).map(o=>o.text)].filter(Boolean).join(' · '),'open50');
 for(const w of words())add('单词',wordKey(w),w.word,wordGloss(w),'info');
 for(const b of state.wordBooks||[])add('词书',b.id,b.name,'','book');
 for(const e of state.examScores||[])add('考试',e.id,e.name,[e.date,...(e.scores||[]).map(s=>s.subject+' '+s.score+'/'+s.full)].join(' · '),'scoreInfo');
 for(const q of state.questions)if(q.reflection100&&!q.binAt)add('笔记',q.id,q.stem,q.reflection100.thinking+' '+q.reflection100.note,'open50');
 for(const w of words())if(w.notes100)add('笔记',wordKey(w),w.word,w.notes100,'info');
 for(const c of state.clips50||[])if(!c.binAt)add('资料',c.id,c.name,(c.tags||'')+' '+c.text,'clip50');
 for(const c of state.studyCards||[])add('卡片',c.id,c.front,c.back,'findCard50');
 for(const m of personal80())add('笔记',m.id,m.title,m.body||'','showMemo100');
 for(const t of state.tasks) add('待办',t.id,t.title,t.date+' '+(t.notes||''),'task50');
 for(const r of state.errorLogs||[]){const id=answers.get(r.id),q=queryQ(id);if(q&&!q.binAt)add('笔记',id,r.note||r.reasons.join('、'),r.reasons.join('、')+' '+q.stem,'open50')}
 const saved=new Set([...paperPrefs70().star,...state.questions.filter(q=>q.favorite).map(q=>q.id),...words().filter(w=>w.savedWord).map(wordKey),...state.tasks.filter(t=>t.star100).map(t=>t.id)]);
 const recent=get('order70',[]).map(r=>r.id);
 const input=$('#find50');
 input.insertAdjacentHTML('afterend','<div class="xrow" id="history100"></div>');
 const history=get('history100',[]);
 $('#history100').innerHTML=history.map((v,i)=>xn('recall100',v,i)).join('')+(history.length?xn('resetHistory','清除历史'):'');
 acts.recall100=i=>{input.value=history[i];draw()};
 acts.resetHistory=()=>{put('history100',null);search50()};
 let filter='全部',cap=30;
 const highlight=text=>{
  const key=input.value.trim().toLowerCase(),i=key?text.toLowerCase().indexOf(key):-1;
  return i<0?E(text):E(text.slice(0,i))+'<mark>'+E(text.slice(i,i+key.length))+'</mark>'+E(text.slice(i+key.length))
 };
 onClose=()=>{const v=input.value.trim().slice(0,60);if(v)put('history100',set([v,...get('history100',[])]).slice(0,6));delete acts.recall100;delete acts.resetHistory};

 const draw=()=>{const val=norm($('#find50').value),list=entries.filter(x=>(filter!=='全部'||val||x.kind!=='功能')&&(filter==='全部'||filter==='收藏'&&saved.has(x.id)||filter==='最近'&&recent.includes(x.id)||filter===x.kind||filter==='题目'&&x.kind==='错题')&&x.query.includes(val));
 if(filter==='最近')list.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id));
 $('#matches50').innerHTML=hint(list.length?'共 '+list.length+' 项':'没有找到匹配内容。')+list.slice(0,cap).map(v=>`<button class="fresult" title="${E(v.title+' · '+v.extra)}" data-x="${v.act}" data-id="${E(v.id)}"><small>${v.kind}</small><strong>${highlight(v.title.slice(0,90))}</strong><span>${highlight(v.extra.slice(0,80))}</span></button>`).join('')+(list.length>cap?'<button id="findMore">查看更多</button>':'');
 if(val&&!list.length){
  const suggestion=filter!=='全部'?xn('content180','改搜全部',input.value):/地图|考点/.test(input.value)?xn('mapSearch180','到知识地图搜',input.value):xn('tools180','改搜功能',input.value);
  $('#matches50').insertAdjacentHTML('beforeend',row(suggestion))
 }
 if($('#findMore'))$('#findMore').onclick=()=>{cap+=40;draw()}
 };
 all('[data-filter]',dlg).forEach(b=>b.onclick=()=>{filter=b.dataset.filter;
  if(small){const more=$('.moreSearch181',dlg);more.open=false;$('summary',more).textContent=quick.includes(filter)?'更多':filter}
  all('[data-filter]',dlg).forEach(a=>a.classList.toggle('fsel',a===b));cap=30;draw()});
 $('#find50').oninput=()=>{cap=30;draw()};draw();$('#find50').focus()
}
function query180(id,s){const field=$(id);field.value=s;field.dispatchEvent(new Event('input',{bubbles:true}))}
acts.tools180=s=>{finder61();query180('#toolQuery61',s)};
acts.content180=s=>{search50();query180('#find50',s)};
acts.mapSearch180=s=>{acts.map110();query180('#kmQuery',s)};
acts.find50=search50;acts.findCard50=id=>{cardList=state.studyCards.filter(c=>c.id===id);cardIndex=0;reviewCard()};
acts.task50=id=>{
 const t=state.tasks.find(t=>t.id===id);if(!t)return;
 recent70('task',id);
 panel('待办详情',`<h3>${E(t.title)}</h3><small>${E(t.date)}</small><p>${E(t.notes)}</p>`+row(planTarget(t)?primary('openLinked','开始学习',id):'',xn('plan','学习计划'),xn('pinTask',t.star100?'取消收藏':'收藏',id)),'task')
};
function clipList50(){
 const cs=(state.clips50||[]).filter(c=>!c.binAt);
 panel('学习资料',row(primary('materials','导入资料'),xn('find50','搜索'),xn('bin50','回收站'))+hint('保留核对后的文字，可用于查词、拆题和制作卡片。原文件请另行保存。')+cs.map(c=>`<article class="xbox"><b>${E(c.name)}</b>${hint(c.tags+' · '+c.text.length+' 字')}${row(xn('clip50','打开',c.id),xn('clipBin50','移入回收站',c.id))}</article>`).join(''),'clips')
}
acts.clips50=clipList50;
let openClip50='';
acts.saveClip50=()=>{
 if(!ensureText())return;
 const old=state.clips50?.find(c=>c.id===openClip50&&!c.binAt);
 const name=prompt('资料名称',docName||'学习笔记');if(!name?.trim())return;
 const tags=prompt('分类标签（可选）',old?.tags||'');if(tags===null)return;
 const id=old?.id||uid();
 if(storeData(d=>{d.clips50??=[];const clip={id,name:name.trim(),at:now(),text:docText,tags};if(old)Object.assign(d.clips50.find(c=>c.id===id),clip);else d.clips50.unshift(clip)})){docName=name;openClip50=id;note('已保存到学习资料')}
};
acts.clip50=id=>{const c=state.clips50.find(c=>c.id===id);openClip50=id;docName=c.name;docText=c.text;materials()};
acts.newClip50=()=>{openClip50='';docText=docName='';materials()};
acts.clipBin50=id=>{if(storeData(d=>d.clips50.find(c=>c.id===id).binAt=now()))clipList50()};
function featureEnhance(root){
 const hub=$('.xhub');if(hub){
 all('.fsearch').forEach(b=>b.remove());
 hub.insertAdjacentHTML('beforebegin','<button type="button" class="fsearch" title="全局搜索" aria-label="全局搜索" data-x="find50"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg></button>')
 }
 const active=$('#activeQuestion'),feedback=$('.pb-feedback'),nb=$('.nb-page.cd-reading'),id=active?.dataset.qid||feedback?.dataset.question50||$('[data-nb-project]')?.dataset.nbProject;
 if(id){
 const q=queryQ(id);if(!q)return;
 const a=latestAttempt(id),where=active||feedback||nb;
 const block=document.createElement('div');block.className='sx fextra';
 block.innerHTML=(active?inkButtons(id):'')+row(!active&&a?.ink50?xn('pastInk','手写作答',a.id):'',!active?xn('scratchInk','草稿纸',id):'',/[a-z]{2}/i.test(qtext(q))?xn('lex50','查词',id):'',xn('like50','相似题',id));
 const target=$('.pb-navigation',where)||$('.nb-card',where)||$('[data-pb-next]',where);
 if(target)target.before(block);else where.append(block);
 const menu=$('.pb-page .pb-navigation + details')||$('.nb-page header details');
 if(menu)menu.insertAdjacentHTML('beforeend',xn('toBin50','从题库移入回收站',id,'fremove'));
 }
 if($('.pb-page.cd-list')){
 if(!$('.question51')){
  for(const b of all('.pb-row[data-pb-id]')){
   const wrap=document.createElement('div');wrap.className='question51';
   b.before(wrap);wrap.append(b);wrap.insertAdjacentHTML('beforeend',xn('toBin50','删除',b.dataset.pbId,'fremove'));
  }
 }
 const dif=difficulty50();for(const b of all('.pb-row[data-pb-id]')){const q=queryQ(b.dataset.pbId);if(q&&$('small',b))$('small',b).textContent+=' · '+dif(q)}}
 typeset50($('.pb-page,.nb-page',root))
}
document.addEventListener('keydown',e=>{if(!e.target.closest('input,textarea,select,[contenteditable]')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){e.preventDefault();search50()}})

acts.match50=()=>{
 const pairs=new Map(),raw=$('#keys50').value.trim().replace(/(\d+)[．.、:：)）\s]+([a-hA-H√×]+)(?=\s+\d+)/g,'$1.$2\n');
 for(const line of raw.split(/\n|[,，;；]/)){
  const m=line.trim().match(/^(\d+)[．.、:：)）\s]+(.+)$/);if(m)pairs.set(+m[1],m[2].trim())
 }
 let count=0;
 for(const [i,input] of all('#batch [data-ans]').entries())if(pairs.get(i+1)&&!input.value.trim()){
 input.value=pairs.get(i+1);input.dispatchEvent(new Event('input',{bubbles:true}));$('[data-verified]',input.closest('[data-item]')).checked=false;count++}
 note(count?'已填入 '+count+' 道题，请逐题核对。':'没有匹配到空白答案，请核对题号。')
};
async function withScan50(fn){
 const seq=pageSeq,progress=$('#scanProgress'),btn=all('#sx button:not([data-x=exit])');
 const locked=()=>{if(seq!==pageSeq)throw Error();for(const b of all('#sx button:not([data-x=exit])'))if(!control.contains(b))b.disabled=true};
 let paused=false,cancel=false;
 const control=document.createElement('div');control.innerHTML='<button>暂停</button> <button>停止任务</button>';progress.after(control);
 control.firstChild.onclick=e=>{paused=!paused;e.target.textContent=paused?'继续':'暂停'};
 control.lastChild.onclick=()=>{cancel=true;paused=false};
 const gate=async()=>{while(paused&&seq===pageSeq)await new Promise(r=>setTimeout(r,120));if(cancel||seq!==pageSeq)throw Error('任务已停止')};
 try{locked();await fn(t=>{locked();progress.textContent=t},()=>seq===pageSeq&&!cancel,gate)}
 catch(e){if(seq===pageSeq)note(e.message||'处理失败，请检查文件')}
 finally{control.remove();if(seq===pageSeq){progress.textContent='';for(const b of all('#sx button'))b.disabled=false}}
}
acts.pdfScan50=()=>{
 const seq=pageSeq;
 chooseStudyFile('.pdf',f=>{if(seq===pageSeq)return scanPDF70(f)})
};
function cleanPage50(){
 const c=warp(src,points4,$('#cleanInk').checked);
 if(!$('#light50').checked)return c;
 const ctx=c.getContext('2d'),w=c.width,h=c.height,p=ctx.getImageData(0,0,w,h),d=p.data;
 const step=64,n=Math.ceil(w/step),m=Math.ceil(h/step),white=new Float32Array(n*m).fill(130);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
 const i=(y*w+x)*4,j=Math.floor(y/step)*n+Math.floor(x/step);
 white[j]=Math.max(white[j],(d[i]+d[i+1]+d[i+2])/3)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=Math.max(0,x/step-.5),v=Math.max(0,y/step-.5),a=Math.floor(u),b=Math.floor(v),sx=u-a,sy=v-b;
 const mix=r=>white[r*n+a]*(1-sx)+white[r*n+Math.min(n-1,a+1)]*sx;
 const bg=mix(b)*(1-sy)+mix(Math.min(m-1,b+1))*sy,i=(y*w+x)*4;
 for(let k=i;k<i+3;k++)d[k]=(d[k]/bg-.16)*380
 }
 ctx.putImageData(p,0,0);return c
}
acts.allScan50=()=>withScan50(async(update,alive,gate)=>{
 const flags=['cleanInk','light50','doSplit','keepOriginal'].map(id=>[id,$('#'+id).checked]);
 while(src&&alive()){
 await gate();
 update('正在处理第 '+(atPhoto+1)+' / '+photoQueue.length+' 页');
 for(const [id,val] of flags)$('#'+id).checked=val;
 await acts.addPhoto();await new Promise(r=>setTimeout(r,30))
 }
});
acts.adjust50=()=>{
 const orig=cleanPage50(),w=orig.width,h=orig.height,base=canvas(w,h),ct=base.getContext('2d');
 const ui=dialog50('精细切题',row('<select id="boxMode"><option>框选题目</option><option>细橡皮</option><option>粗橡皮</option></select>','<button id="boxUndo">撤销</button>','<button id="boxReset">重置</button>')+hint('按题目顺序拖出方框，支持双栏。橡皮会擦掉经过的所有内容。未框选时按上一页的设置切题。')+'<canvas id="manual50"></canvas><button id="boxSave" class="primary">确认切题</button>');
 $('[data-fdone]',ui).textContent='取消';
 const c=$('#manual50',ui),v=c.getContext('2d'),tool=$('#boxMode',ui);c.width=w;c.height=h;
 let ops=[],moving;
 const boxes=()=>ops.filter(o=>!o.size),area=o=>[Math.min(o.x,o.l),Math.min(o.y,o.t),Math.abs(o.x-o.l),Math.abs(o.y-o.t)];
 function paint(){
 ct.drawImage(orig,0,0);ct.strokeStyle='white';ct.lineCap=ct.lineJoin='round';
 for(const o of ops)if(o.size){ct.lineWidth=o.size;ct.beginPath();ct.moveTo(o.x,o.y);ct.lineTo(o.x+.2,o.y);for(const p of o.points)ct.lineTo(...p);ct.stroke()}
 v.drawImage(base,0,0);v.strokeStyle='#07836b';v.lineWidth=w/200;v.font='bold '+w/24+'px sans-serif';
 boxes().forEach((o,i)=>{const rect=area(o);v.strokeRect(...rect);v.fillStyle='#07836b1e';v.fillRect(...rect);v.fillStyle='#07836b';v.fillText(i+1,rect[0]+w/100,rect[1]+w/20)});
 $('#boxSave',ui).textContent=boxes().length?'切出 '+boxes().length+' 题':'确认切题'
 }
 function pos(e){const r=c.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*w),Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*h)]}
 c.onpointerdown=e=>{if(moving)return;const [x,y]=pos(e);moving={pid:e.pointerId,x,y,l:x,t:y,points:[],size:[0,w/42,w/13][tool.selectedIndex]};ops.push(moving);c.setPointerCapture(e.pointerId);paint()};
 c.onpointermove=e=>{if(moving?.pid!==e.pointerId)return;const p=pos(e);[moving.l,moving.t]=p;moving.points.push(p);paint()};
 c.onpointerup=c.onpointercancel=e=>{if(moving?.pid!==e.pointerId)return;if(!moving.size&&Math.min(...area(moving).slice(2))<14)ops.pop();moving=null;paint()};
 $('#boxUndo',ui).onclick=()=>{ops.pop();paint()};$('#boxReset',ui).onclick=()=>{ops=[];paint()};
 $('#boxSave',ui).onclick=async()=>{
 const imgs=boxes().length?boxes().map(o=>{const [x,y,l,t]=area(o),p=canvas(l,t);p.getContext('2d').drawImage(base,x,y,l,t,0,0,l,t);return p}):segments(base,$('#doSplit').checked);
 const original100=await originalPhoto();if(mode!=='scan')return;bound.push([drafts.length,atPhoto]);drafts.push(...imgs.map(i=>({original100,image:i.toDataURL('image/jpeg',.9),stem:'',origin60:photoQueue[atPhoto]?.origin60})));ui.close();await acts.skipPhoto()
 };paint()
};

async function mathRaster50(txt,width){
 if(!/[$]|\\[([]/.test(txt))return null;
 const block=document.createElement('div');
 block.style.cssText='background:white;color:#203342;font:26px/1.55 sans-serif;overflow-wrap:anywhere;white-space:pre-wrap;box-sizing:border-box;padding:4px;width:'+Math.floor(width)+'px';
 block.innerHTML=tex50(txt);
 if(!block.querySelector('math'))return null;
 const probe=document.createElement('div');probe.style.cssText='position:fixed;left:-16000px;top:0;visibility:hidden;';probe.append(block);
 document.body.append(probe);
 const w=Math.max(block.scrollWidth,Math.floor(width)),h=block.scrollHeight+8;
 probe.remove();if(w>4000||h>2800||h<10)return null;
 const nodes=new XMLSerializer().serializeToString(block),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${nodes}</foreignObject></svg>`;
 try{
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();
 const out=canvas(w,h),ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0);
 const d=ctx.getImageData(0,0,w,h).data;for(let j=0;j<d.length;j+=4)if(d[j]<165)return out
 }catch{}
 return null
}


function levelChart50(errors){
 if(!errors.length)return '';
 const levels=levelLabels.map((name,i)=>{const count=errors.filter(r=>levelOf(r.q)===i+1).length;
 return `<div class="levelRow"><span>L${i+1}　${name}</span><progress value="${count}" max="${errors.length}"></progress>${count?xn('repeatLevel50',count+' 题 ›',i+1):'<small>0 题</small>'}</div>`});
 return '<div class="xbox"><h3>错题掌握度 · 当前</h3>'+levels.join('')+hint('点题数按级别练习。答错会回退，连续答对可升级。进入 L4 后至少隔一周再答对，自动升至 L5。')+'</div>'
}
acts.repeatLevel50=id=>{const qs=mistakeEntries().filter(r=>levelOf(r.q)===+id).map(r=>r.q);if(qs.length){spec={type:'错题重练'};drill(qs)}};

