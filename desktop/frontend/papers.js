// Paper metadata travels with the questions. Single-question practice keeps its original IDs.
const tags60=[
 ['行列式',/行列式|determinant|\bdet\b/i],['特征值与对角化',/eigen|diagonali|特征值|对角化/i],
 ['向量空间',/subspace|basis|linear independence|向量空间|线性无关|维数/i],['矩阵',/matrix|matrices|矩阵/i],
 ['极限',/limit|极限|\\lim/i],['积分',/integral|integrate|积分|\\int/i],['导数',/derivative|differentiat|导数|求导/i],
 ['概率',/概率|probability/i],['函数',/函数|function/i],['循环',/循环|while loop|for loop/i]
];
function infer60(q){
 if(!q.knowledge?.length)q.knowledge=tags60.filter(([,r])=>r.test(q.stem)).map(([t])=>t);
 q.points60=q.points60||Number(q.stem.match(/[（(\[]\s*(\d{1,2})\s*(?:分|marks?|points?)/i)?.[1])||1
}
const num60=q=>q.stem.match(/^\s*(?:(?:Question|Q|第)\s*)?(\d{1,3})\s*(?:题|[.)、:：．])/i)?.[1]||q.stem.match(/\.pdf\s*·\s*第\s*(\d+)\s*题/i)?.[1];
function groups60(){
 const m=new Map();
 for(const q of state.questions)if(live50(q))for(const {group} of memberships(q))m.set(group.id,group);
 return [...m.values()].reverse()
}
function records60(id){
 const rounds=new Map();
 for(const a of state.attempts)if(a.set60===id&&a.roundId){
  if(!rounds.has(a.roundId))rounds.set(a.roundId,{id:a.roundId,at:a.at,yes:0,points:0,total:0,unknown:0,rows:[]});
  const r=rounds.get(a.roundId);
  r.rows.push(a);r.total+=a.points60||1;
  if(a.result==='correct')r.yes++;r.points+=earned80(a,a.points60||1)
  if(a.result==='ungraded')r.unknown++
 }
 return [...rounds.values()].sort((a,b)=>b.at-a.at)
}
const score60=r=>r?(r.unknown?'待自评 '+r.unknown+' 题':r.points+' / '+r.total+' 分'):'未提交';
acts.shelf60=()=>{
 const books=groups60(),seen=new Set(state.attempts.map(a=>a.questionId));
 const cards=books.map(g=>{
  const qs=members52(g.id),sub=set(qs.map(q=>practiceSubjectName(q.subject))).join('、'),h=records60(g.id);
  return {g,qs,sub,h,folder:g.folder||'未归档'}
 });
 panel('我的试卷',row(primary('pair80','试卷配对'),xn('combine','合并试卷'),xn('folder80','整理文件夹'),undo60?xn('undo60','撤销编辑'):'',xn('pdf61','导入 PDF'),xn('scan','图片切题'),xn('import60','接收题组'),xn('demo60','示例卷'))+
 '<input id="paperSearch60" type="search" placeholder="试卷名、章节或考点"><label class="xcheck"><input type="checkbox" id="stars70">只看收藏</label><details><summary>筛选与排序</summary><div class="xgrid"><select aria-label="学科" id="subject60">'+options(['全部学科',...set(cards.flatMap(c=>c.qs.map(q=>practiceSubjectName(q.subject))))])+'</select><select aria-label="文件夹" id="folder60">'+options(['全部文件夹',...set(cards.flatMap(c=>c.folder.split(' / ').map((_,i,a)=>a.slice(0,i+1).join(' / '))))])+'</select></div>'+
 '<select id="sort60" aria-label="排序">'+options(['按入库顺序倒排','按名称','最近练习','未完成优先','最近得分率最低优先'])+'</select></details><div id="shelfRows"></div>','shelf60');
 const draw=()=>{
  const search=$('#paperSearch60').value.trim().toLowerCase(),sub=$('#subject60'),folder=$('#folder60'),sort=$('#sort60').selectedIndex;
  const prefs=paperPrefs70();
  const list=cards.filter(c=>(!$("#stars70").checked||prefs.star.includes(c.g.id))&&(!folder.selectedIndex||c.folder===folder.value||c.folder.startsWith(folder.value+" / "))&&(!sub.selectedIndex||c.qs.some(q=>practiceSubjectName(q.subject)===sub.value))&&[c.g.name,c.folder,c.g.chapter,...c.qs.flatMap(topics)].join(' ').toLowerCase().includes(search));
  const missing=c=>c.qs.filter(q=>!seen.has(q.id)).length;
  const rate=c=>c.h.find(r=>!r.unknown&&r.total),rank=c=>rate(c)?rate(c).points/rate(c).total:2;
  list.sort((a,b)=>sort===1?a.g.name.localeCompare(b.g.name,'zh'):sort===2?(b.h[0]?.at||0)-(a.h[0]?.at||0):sort===3?missing(b)-missing(a):sort===4?rank(a)-rank(b):0);
  list.sort((a,b)=>Number(prefs.pin.includes(b.g.id))-Number(prefs.pin.includes(a.g.id)));
  $('#shelfRows').innerHTML=list.map(c=>{
   const {g,qs,h}=c,done=qs.length-missing(c),draft=progress61(qs);
   return `<article class="xbox"><small>${E([c.sub,c.folder,g.chapter].filter(Boolean).join(' / '))}</small><div class="tools70"><h3>${E(g.name)}</h3>${setFlags70(g.id)}</div>
   <small>${paperStat80(qs,h)}</small><progress max="${qs.length}" value="${done}"></progress><p>已练 ${done}/${qs.length}　${draft?'草稿已答 '+draft+' 题':'最近 · '+score60(h[0])}</p>
   ${row(draft?primary('continue61','继续练习',g.id):primary('openSet52','开始练习',g.id),xn('manage60','管理',g.id),xn('history60','成绩 · '+h.length,g.id))}</article>`
  }).join('')||hint('没有匹配的试卷。可以导入示例卷，或在刷题列表选择「合并题目」。')
 };
 for(const el of all('input,select',dlg))el.oninput=draw;
 shelfD(draw)
};
acts.manage60=id=>{
 const qs=members52(id),g=qs[0]?.set52;if(!g)return note('试卷已移除');
 const draft=progress61(qs);
 panel(g.name,hint('共 '+qs.length+' 题 · '+qs.reduce((n,q)=>n+(q.points60||1),0)+' 分'+(draft?' · 草稿已答 '+draft+' 题':''))+
 row(draft?primary('continue61','继续练习',id):primary('openSet52','开始练习',id),xn('timed60','限时考试',id),xn('memorize60','背题模式',id))+
 hint('日常练习只计已答题。限时考试会把未答题计为零分。')+
 row(setFlags70(id),xn('rename52','重命名',id))+'<h3>整理试卷</h3>'+row(primary('paperMap180',trD('按本卷整理考点','Map this paper'),id),xn('combine','合并试卷'),xn('split52','解散题组',id),xn('arrange60','编辑与排序',id),xn('parts80','小问与分值',id),xn('keys60','匹配答案 PDF',id))+
 '<h3>成绩与复盘</h3>'+row(xn('paper120',trD('原卷作答','PDF exam'),id),xn('history60','历次成绩',id),xn('compare80','两次对比',id),xn('aiPaper60','AI 分析',id),xn('words70','提取生词',id))+
 '<h3>导出与分享</h3>'+row(xn('print60','打印与答案册',id),xn('share60','导出题组',id),xn('near70','局域网传送',id))+
 '<h3>其他操作</h3>'+row(xn('copy60','复制试卷',id),xn('removePaper','移除试卷（保留原题）',id,'fremove'),xn('manage51','管理或删除原题'))+xn('shelf60','‹ 我的试卷'),'manage60')
};
acts.print60=id=>{const qs=members52(id);print50(qs,qs[0].set52.name,qs.map(q=>q.points60||1))};
acts.timed60=id=>{
 if(get('run'))return acts.examOpen();
 sheet=members52(id);weights50=sheet.map(q=>q.points60||1);sectionNames=[];spec={type:'限时考试',sub:'全部'};
 panel('限时考试','<label>名称<input id="fname" value="'+E(sheet[0].set52.name)+'"></label><label>考试分钟<input id="xlimit" type="number" min="1" max="360" value="'+(sheet[0].set52.mins110||60)+'"></label>'+hint('暂离后继续计时，未答题计零分。')+primary('startMock',trD('确认并开始计时','Confirm & start timer')),'timed60')
};
acts.memorize60=id=>panel('背题模式',hint('先自己作答，再展开答案。此模式不记录成绩。')+members52(id).map((q,i)=>'<article class="xbox"><h3>'+(i+1)+' · '+tex50(q.stem)+'</h3>'+images52(bankImages(q))+(q.options||[]).map(o=>'<p>'+E(o.id)+' '+tex50(o.text)+'</p>').join('')+'<details><summary>揭晓答案与解析</summary>'+tex50(q.answer?.join('、')||'未录入')+'<p>'+tex50(questionGuidance(q).explanation)+'</p>'+images52(solutionPictures(q))+'</details></article>').join('')+xn('manage60','返回管理',id));
acts.history60=id=>{
 const records=records60(id),valid=records.filter(r=>!r.unknown),best=valid.sort((a,b)=>b.points/b.total-a.points/a.total)[0];
 panel('历次成绩',trend60(records)+row(xn('manage60','返回试卷',id))+hint('从本版本起记录 · 最高得分率 '+(best?avg(best.points,best.total):'—'))+
 (records.map(r=>'<div class="xbox"><small>'+day(r.at)+' '+stamp(r.at)+' · '+(r.rows[0].source==='mock'?'限时':'整组')+' · '+r.rows.length+' 题</small><h3>'+score60(r)+'</h3><progress value="'+r.points+'" max="'+r.total+'"></progress>'+row(xn('inspect60','查看记录',r.id))+'</div>').join('')||hint('还没有提交记录')))
};
acts.inspect60=rid=>{
 if(state.mockReports?.some(r=>r.id===rid))return report(rid);
 const rows=state.attempts.filter(a=>a.roundId===rid).map((a,i)=>({q:queryQ(a.questionId),i,attempt:a.id})).filter(r=>r.q&&live50(r.q));
 if(!rows.length)return note('原题已移除');
 const id=state.attempts.find(a=>a.roundId===rid).set60;
 if(!members52(id).length)return note('原试卷已解散');
 results52(id,rows)
};
let undo60=null;
function remember60(ids){
 undo60=new Map(state.questions.filter(q=>ids.has(q.id)).map(q=>[q.id,structuredClone({legacyPaper100:q.legacyPaper100,papers100:q.papers100,set52:q.set52,order60:q.order60,number60:q.number60,points60:q.points60,knowledge:q.knowledge})]))
}
acts.undo60=()=>{
 if(!undo60)return note('本次打开期间没有可撤销的编辑');
 if(storeData(d=>{for(const q of d.questions)if(undo60.has(q.id))Object.assign(q,undo60.get(q.id))})){undo60=null;render();acts.shelf60()}
};
acts.arrange60=id=>{
 const qs=members52(id),g=qs[0].set52;
 panel('编辑试卷',`<label>试卷名称<input id="title60" maxlength="80" value="${E(g.name)}"></label><div class="xgrid"><label>文件夹<input id="dir60" value="${E(g.folder)}"></label><label>章节<input id="chapter60" value="${E(g.chapter)}"></label></div>`+
 hint('拖动或点箭头调整顺序。勾选要移出或拆分的题目，原题和记录保留。添加题目可从「合并题目」选加入本卷。')+
 '<div id="order60">'+qs.map((q,i)=>`<article draggable="true" class="xbox" data-index60="${i}"><label class="xcheck"><input type="checkbox"> ${i+1} · ${E(q.stem.slice(0,100))}</label>
 ${images52(bankImages(q).slice(0,1))}<div class="xgrid"><label>原题号<input data-serial60 type="tel" inputmode="numeric" value="${E(q.number60||num60(q)||i+1)}"></label><label>分值<input type="number" min="1" max="999" value="${E(q.points60||1)}"></label><label>考点<input type="text" value="${E((q.knowledge||[]).join('，'))}"></label></div>
 ${row(xn('up60','↑ 上移'),xn('down60','↓ 下移'))}</article>`).join('')+'</div><div class="xsticky">'+row(primary('arrSave60','保存','save'),xn('arrSave60','移出所选','remove'),xn('arrSave60','拆为新卷','split'))+'</div>','arrange60');
 const root=$('#order60');let dragged;
 root.ondragstart=e=>{dragged=e.target.closest('article');e.dataTransfer.setData('text/plain','move')};
 root.ondragover=e=>e.preventDefault();
 root.ondrop=e=>{e.preventDefault();const target=e.target.closest('article');if(dragged&&target&&dragged!==target)target.before(dragged)};
 acts.arrSave60=kind=>{
  const boxes=all('[data-index60]',root),selected=boxes.filter(b=>$('input',b).checked),name=$('#title60').value.trim();
  if(boxes.some(b=>!/^\d{1,3}$/.test($('[data-serial60]',b).value)||!+$('[data-serial60]',b).value))return note('原题号应为 1 到 999');
  if(!name||boxes.some(b=>!Number.isInteger(+$('[type=number]',b).value)||+$('[type=number]',b).value<1||+$('[type=number]',b).value>999))return note('请填写卷名，分值为 1 至 999 的整数');
  if(kind!=='save'&&(!selected.length||selected.length===boxes.length))return note('请勾选部分题目，至少留下一题');
  const group={id,name,folder:$('#dir60').value.trim(),chapter:$('#chapter60').value.trim()};
  const sub=kind==='split'?{...group,id:uid(),name:prompt('新试卷名称',name+' · 分卷')?.trim()}:null;
  if(sub&&!sub.name)return;
  remember60(new Set(qs.map(q=>q.id)));
  if(storeData(d=>{
   const map=new Map(d.questions.map(q=>[q.id,q]));

   boxes.forEach((b,i)=>{
    const q=map.get(qs[b.dataset.index60].id);
    const member=inPaper(q,id),points=+$('[type=number]',b).value,number=+$('[data-serial60]',b).value;
    const meta={...member.group,...group,score110:points,number171:number};
    if(q.set52?.id===id){
     q.set52=meta;q.order60=i;
     // Shared questions keep their base values for other, unscored memberships.
     if(!q.papers100?.length){q.number60=number;q.points60=points}
    }else{member.group=meta;member.order=i}
    q.knowledge=$('[type=text]',b).value.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
    if(kind!=='save'&&selected.includes(b)){unlinkPaper(q,id);if(sub)linkPaper(q,{...meta,...sub},i)}
   })
  })){render();acts.shelf60();note('已保存，可撤销最近一次编辑')}
 };
 onClose=()=>delete acts.arrSave60
};
acts.up60=(_,b)=>{const a=b.closest('article');a.previousElementSibling?.before(a)};
acts.down60=(_,b)=>{const a=b.closest('article');a.nextElementSibling?.after(a)};
function shareData60(id){
 const qs=members52(id);
 return {format:'desk-paper-1',name:qs[0].set52.name,items:qs.map(q=>({subject:q.subject,type:q.type,parts80:q.parts80,number60:q.number60,stem:q.stem,options:q.options,answer:q.answer,knowledge:q.knowledge,points60:q.points60,code:q.code,explanation:q.explanation,images:bankImages(q),answerImages:solutionPictures(q)}))}
}
acts.share60=id=>{if(confirm('导出试题、题图、答案和题库解析，不含个人作答。请确认拥有分享权限。'))download('试卷-'+today()+'.json',JSON.stringify(shareData60(id)),'application/json')};
function accept60(data,copy=false,transfer140){
 if(data?.format!=='desk-paper-1'||!Array.isArray(data.items)||!data.items.length||data.items.length>1000)throw Error('需要本应用导出的题组文件，最多 1000 题');
 const g={id:uid(),name:String(data.name||'练习').slice(0,80)+(copy===true?' · 副本':'')};
 const pictures=arr=>(arr||[]).filter(s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s));
 const rows=data.items.map((v,i)=>{
  if(typeof v.stem!=='string'||!v.stem.trim())throw Error('第 '+(i+1)+' 题缺少题干');
  const q={id:uid(),transfer140,set52:g,order60:i,parts80:validParts80(v.parts80,+v.points60),number60:Number(v.number60)||num60(v)||i+1,stem:v.stem,code:String(v.code||''),subject:PRACTICE_SUBJECTS.includes(v.subject)?v.subject:PRACTICE_SUBJECTS[0],type:['单选','多选','简答','计算','判断','填空'].includes(v.type)?v.type:'简答',options:(v.options||[]).map(o=>({id:String(o.id),text:String(o.text)})),answer:(v.answer||[]).map(String),images:pictures(v.images),answerImages:pictures(v.answerImages),explanation:String(v.explanation||''),knowledge:(v.knowledge||[]).map(String),points60:Math.min(999,Math.max(1,Number(v.points60)||1)),status:copy&&v.status==='已确认'?'已确认':'待核对'};
  infer60(q);return q
 });
 if(!confirm('添加「'+g.name+'」共 '+rows.length+' 题？'+(copy?'':'导入答案需重新确认。')))return;
 if(storeData(d=>d.questions.push(...rows))){render();acts.manage60(g.id)}
}
acts.copy60=id=>{const data=shareData60(id),qs=members52(id);data.items.forEach((v,i)=>v.status=qs[i].status);accept60(data,true)};
acts.import60=()=>chooseStudyFile('.json',async f=>{try{accept60(JSON.parse(await f.text()))}catch(e){note('导入失败 · '+e.message)}});
acts.demo60=()=>accept60({format:'desk-paper-1',name:'线性代数 · 自测 01',items:[
 ['若 A 的行列式为零，A 一定不可逆吗？','是','方阵可逆当且仅当其行列式非零。','行列式'],
 ['A 是 4 × 3 矩阵，秩为 2。求零空间维数。','1','由秩与零度定理，3 − 2 = 1。','维数'],
 ['两个相似矩阵的特征空间一定相同吗？','否','交换两个坐标轴可把 diag(1,2) 变为 diag(2,1)，特征值 1 的特征空间不同。','特征值与对角化'],
 ['不同特征值对应的特征向量是否线性无关？','是','对同一矩阵选取对应不同特征值的非零特征向量，得到线性无关组。','特征值与对角化']
].map(([stem,a,explanation,t])=>({subject:'线代',stem,answer:[a],type:'填空',status:'已确认',explanation,knowledge:[t]}))},'demo');
// Read answer numbers separately from positions. Never silently replace a verified key.
function keyMap60(text){
 const keys=new Map(),duplicates=new Set(),values181=new Map();
 const record=(n,v)=>{
  n=Number(n);v=v.trim();
  if(!n||!v)return;
  if(!values181.has(n))values181.set(n,[]);values181.get(n).push(v);
  if(keys.has(n))duplicates.add(n);else keys.set(n,v)
 };
 const lines=text.normalize('NFKC').split(/\r?\n/).filter(l=>l.trim());
 for(let i=0;i<lines.length;i++){
  const line=lines[i],nums=line.trim().replace(/^(?:题号|questions?)\s*:?\s*/i,'').split(/[\s,|]+/);
  if(nums.length>=2&&nums.every(n=>/^\d{1,3}$/.test(n))){
   const answers=lines[i+1]?.trim().replace(/^(?:答案|answers?)\s*:?\s*/i,'').split(/[\s,|]+/);
   if(answers?.length===nums.length&&answers.every(a=>/^[a-h√×]{1,8}$/i.test(a))){
    nums.forEach((n,j)=>record(n,answers[j]));i++;continue
   }
  }
  const range=line.match(/^\s*(\d+)\s*[-~至–]\s*(\d+)\s*[:.、]?\s*([a-hA-H\s]{2,})$/);
  if(range){const chars=range[3].replace(/\s/g,'');if(chars.length===+range[2]-range[1]+1)[...chars].forEach((ch,i)=>record(+range[1]+i,ch));continue}
  const row=[...line.matchAll(/(?:^|[\s,;，；])(?:Q(?:uestion)?\s*|第\s*)?(\d{1,3})(?:\s*题\s*[:.]?|\s*[.):、](?!\d)|\s+(?=[a-hA-H√×]+(?:\s|$))|(?=[A-H](?:\s|$)))\s*/gi)];
  row.forEach((m,i)=>record(m[1],line.slice(m.index+m[0].length,row[i+1]?.index).trim().replace(/^(?:答案|answer)\s*[:：]?\s*/i,'')))
 }
 return {keys,duplicates,values181}
}
acts.keys60=id=>{
 const qs=members52(id);
 panel('核对答案','<label class="xcheck"><input type="checkbox" id="exact60">截图简答题按填空题判分（只适合唯一短答案）</label>'+hint('支持带题号的答案 PDF、图片和文字。例 1.A  2.B  或 1-5 ABCDA。先核对原题号，再勾选要写入的答案。')+
 '<input type="file" id="keyFile60" accept=".pdf,image/*,.txt"><small id="keyStatus60"></small><textarea id="keyText60" rows="4" placeholder="粘贴答案，简答题每题一行"></textarea>'+
 row(primary('match60','预览匹配'),xn('manage60','取消',id))+'<div id="keyRows60"></div>','keys60');
 const seq=pageSeq;
 $('#keyFile60').onchange=async e=>{
  const f=e.target.files[0],status=$('#keyStatus60');if(!f)return;
  try{status.textContent='识别中…';const text=await readFile(f,s=>status.textContent=s,()=>seq!==pageSeq);
   if(seq!==pageSeq)return;
   $('#keyText60').value=text;status.textContent='请核对识别结果';acts.match60()
  }catch(err){status.textContent=err.message}
 };
 $('#keyText60').oninput=()=>$('#keyRows60').replaceChildren();
 acts.match60=()=>{
  const {keys,duplicates}=keyMap60($('#keyText60').value);
  const nums=qs.map((q,i)=>Number(q.number60||num60(q)||i+1));
  const conflict=n=>duplicates.has(n)||nums.indexOf(n)!==nums.lastIndexOf(n);
  const extra=[...keys.keys()].filter(n=>!nums.includes(n));
  $('#keyRows60').innerHTML=hint('识别 '+keys.size+' 个编号 · 无对应题号 '+(extra.join('、')||'无')+'。红色提示请手工核对。')+
   qs.map((q,i)=>{
    const n=nums[i],v=keys.get(n),old=q.answer?.join('、')||'';
    return `<article class="xbox" data-key60="${i}"><label class="xcheck"><input type="checkbox" ${!old&&v&&!conflict(n)?'checked':''}>第 ${n} 题 · ${E(q.stem.slice(0,70))}</label>
    ${images52(bankImages(q).slice(0,1))}<small class="${conflict(n)||!v?'warn60':''}">${conflict(n)?'题号重复，请手填':!v?'未匹配':'已匹配'} · 原答案 ${E(old||'空')}</small>
    <input type="text" aria-label="第 ${n} 题新答案" value="${E(conflict(n)?'':v)}"></article>`
   }).join('')+'<div class="xsticky">'+primary('saveKeys60','已核对，写入勾选题目')+'</div>'
 };
 acts.saveKeys60=()=>{
  const changes=new Map();
  for(const b of all('[data-key60]',dlg)){
   if(!$('[type=checkbox]',b).checked)continue;
   const q=qs[b.dataset.key60],v=$('[type=text]',b).value.trim();
   if(!v)return note('勾选题目不能留空');
   const objective=['单选','多选'].includes(q.type);
   const a=objective?set([...v.toUpperCase().replace(/[,，、\s]/g,'')]):[v];
   if(objective&&(!a.length||q.type==='单选'&&a.length!==1||a.some(x=>!q.options.some(o=>String(o.id)===x))))return note('第 '+(+b.dataset.key60+1)+' 题选项不匹配');
   changes.set(q.id,a)
  }
  if(!changes.size)return note('请先勾选要保存的题目');
  if(!confirm('确认写入 '+changes.size+' 题？原有答案会被替换，历史作答不重新判分。'))return;
  const exact=$('#exact60').checked;
  if(storeData(d=>{for(const q of d.questions)if(changes.has(q.id)){q.answer=changes.get(q.id);q.status='已确认';if(exact&&q.type==='简答'&&q.images?.length)q.type='填空'}})){render();acts.manage60(id);note('答案已保存，未转换的简答题需自评')}
 };
 onClose=()=>{delete acts.match60;delete acts.saveKeys60}
};
function trend60(records){
 const past=records.filter(r=>!r.unknown).slice(0,12).reverse();
 if(past.length<2)return '';
 const xy=past.map((r,i)=>[20+i*280/(past.length-1),105-90*r.points/r.total]);
 return hint('最近 '+past.length+' 次得分率 · 从左到右由旧至新')+
 '<svg viewBox="0 0 320 120" style="width:100%;max-height:155px" role="img" aria-label="得分率变化"><path d="M20 15H300M20 60H300M20 105H300" stroke="#8ba9a2" opacity=".4"/><polyline points="'+xy.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#138670" stroke-width="3"/>'+xy.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#138670"><title>'+avg(past[i].points,past[i].total)+'</title></circle>').join('')+'</svg>'
}
