// One question keeps its identity, even when several sub-answers share a prompt.
const uncertain80=a=>['猜测','不确定'].includes(a?.confidence80);
const earned80=(a,max)=>a?.result==='correct'?max:a?.result==='wrong'?Math.max(0,Math.min(max,Number(a.earned80)||0)):0;
const validParts80=(p,m)=>Array.isArray(p)&&p.length>1&&p.length<=26&&p.every(n=>Number.isInteger(n)&&n>0)&&p.reduce((a,b)=>a+b,0)===m?p:undefined;
const partName80=i=>'('+String.fromCharCode(i+97)+')';
const sum80=p=>p.reduce((a,b)=>a+b,0);
acts.parts80=id=>{
 const qs=members52(id);
 panel('小问与分值',hint('简答、计算和证明题可拆分小问。输入 3+5 表示 (a) 3 分、(b) 5 分。单个数字表示整题分值。')+
 qs.map((q,i)=>'<label class="xbox">第 '+(q.number60||i+1)+' 题 · '+E(q.stem.slice(0,64))+'<input data-rubric80="'+i+'" value="'+E(q.parts80?.join('+')||q.points60||1)+'"></label>').join('')+
 '<div class="xsticky">'+row(xn('manage60','返回',id),primary('rubric80','保存分值'))+'</div>','parts80');
 acts.rubric80=()=>{
  const values=all('[data-rubric80]').map(e=>e.value.split(/[+＋,，]/).map(Number));
  for(const [i,p] of values.entries()){
   const q=qs[i];
   if(sum80(p)>999||p.length>26||p.some(v=>!Number.isInteger(v)||v<=0))return note('请核对第 '+(i+1)+' 题分数');
   if(p.length>1&&['单选','多选','判断'].includes(q.type))return note('第 '+(i+1)+' 题为客观选择题，只能设置整题分值');
   if(get('run')?.ids.includes(q.id)||paperAnswer(q).length&&JSON.stringify(q.parts80)!==JSON.stringify(validParts80(p,sum80(p))))return note('请先提交进行中的试卷，再调整小问')
  }
  const map=new Map(qs.map((q,i)=>[q.id,values[i]]));
  if(storeData(d=>{for(const q of d.questions)if(map.has(q.id)){const p=map.get(q.id);q.points60=sum80(p);q.parts80=validParts80(p,q.points60)}})){render();acts.manage60(id)}
 }
};
function mathKeys80(field){
 const bar=document.createElement('details');bar.className='keyboard80';
 bar.innerHTML='<summary>数学符号</summary><div class="xrow"></div>';
 const keys=['π','∞','√()','²','⁻¹','∫','∑','Δ','≠','≤','≥','→','∈','分数','矩阵'];
 for(const k of keys){
  const b=document.createElement('button');b.type='button';b.textContent=k;
  b.onclick=()=>{
   const s=field.value.slice(field.selectionStart,field.selectionEnd);
   const v=k==='分数'?'\\frac{'+s+'}{}':k==='矩阵'?'\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}':k==='√()'?'√('+s+')':k;
   field.setRangeText(v,field.selectionStart,field.selectionEnd,'end');field.focus();field.dispatchEvent(new Event('input',{bubbles:true}))
  };
  $('div',bar).append(b)
 }
 field.after(bar)
}
function wireAnswer80(box,q,i,mock){
 const field=$('textarea',box),parts=q.parts80;
 const focus=document.createElement('div');focus.className='confidence80';
 const current=mock?run.conf80?.[i]:get('conf80.'+q.id);
 focus.innerHTML='<span>把握</span>'+['确定','不确定','猜测'].map(s=>'<button type="button" aria-pressed="'+(current===s)+'">'+s+'</button>').join('');
 focus.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const value=b.getAttribute('aria-pressed')==='true'?null:b.textContent;
  all('button',focus).forEach(k=>k.setAttribute('aria-pressed',String(value===k.textContent)));
  if(mock){(run.conf80??={})[i]=value;checkpoint()}else put('conf80.'+q.id,value);
  const target=mock?all('.xanswers button',dlg)[i]:$('#jump52-'+i);
  target?.classList.toggle('doubt80',uncertain80({confidence80:value}))
 };
 const marker=mock?all('.xanswers button',dlg)[i]:$('#jump52-'+i);
 marker?.classList.toggle('doubt80',uncertain80({confidence80:current}));
 const anchor=$('[data-x=answerInk]',box)?.closest('.xrow')||$('details',box);
 if(anchor)anchor.before(focus);else box.append(focus);
 if(!field)return;
 if(!parts?.length){mathKeys80(field);return}
 field.hidden=true;field.style.display='none';
 const saved=field.value.split(/\n(?=\([a-z]\) )/);
 const root=document.createElement('div');field.after(root);
 root.innerHTML=parts.map((pts,k)=>'<label>'+partName80(k)+' · '+pts+' 分<textarea rows="2" data-part80="'+k+'">'+E((saved[k]||'').replace(/^\([a-z]\) /,''))+'</textarea></label>').join('');
 const fields=all('textarea',root);
 fields.forEach(mathKeys80);
 root.oninput=e=>{
  e.stopPropagation();
  field.value=fields.some(f=>f.value.trim())?fields.map((f,k)=>partName80(k)+' '+f.value.trim()).join('\n'):'';
  field.dispatchEvent(new Event('input',{bubbles:true}))
 }
}
function markBox80(a,max){
 const p=validParts80(a.rubric80,max)||[max];
 return (a.confidence80?hint('作答把握 · '+a.confidence80+(uncertain80(a)?' · 已列入待巩固':'')):'')+
 (a.result==='blank'?'':'<details class="mark80"><summary>按步骤给分 · '+earned80(a,max)+' / '+max+'</summary>'+p.map((n,i)=>'<label>'+(p.length>1?partName80(i):'得分')+' / '+n+'<input data-mark80 type="number" min="0" max="'+n+'" step="0.5" value="'+E(a.marks80?.[i]??(a.result==='correct'?n:0))+'"></label>').join('')+xn('mark80','保存评分',a.id)+'</details>')
}
acts.mark80=(id,b)=>{
 const fields=all('[data-mark80]',b.closest('details')),marks=fields.map(x=>x.valueAsNumber);
 if(fields.some(f=>!f.value||!f.validity.valid))return note('每项可按 0.5 分递增，不能超过该项满分');
 const earned=sum80(marks),max=sum80(fields.map(f=>+f.max)),mock=mode==='result';
 if(!storeData(d=>{
  const a=d.attempts.find(a=>a.id===id);
  (a.assessmentHistory??=[]).push({result:a.result,grading:a.grading,earned80:a.earned80,at:now()});
  a.result=earned===max?'correct':'wrong';a.selfAssessed=true;a.assessedAt=now();a.marks80=marks;a.earned80=earned;
  a.grading={method:'manual',basis:'按步骤自评 '+earned+' / '+max};window.levelResult50(d,a)
 }))return;
 render();if(mock)report(lastReport);else acts.recalc80()
};
function paperStat80(qs,h){
 const scores=h.filter(r=>!r.unknown&&r.rows.length===qs.length&&r.total).map(r=>Math.round(100*r.points/r.total));
 const n=qs.filter(q=>q.diff50==='较难').length;
 return '全卷 '+qs.reduce((s,q)=>s+(q.points60||1),0)+' 分 · '+(scores.length?'完整作答最高 '+Math.max(...scores)+'%':'待完成整卷')+(n?' · 较难 '+n+' 题':'')
}
acts.compare80=id=>{
 const records=records60(id);
 if(records.length<2)return note('同一套卷至少提交两次才能对比');
 panel('两次作答对比','<div class="xgrid">'+[1,0].map((i,k)=>'<label>'+(k?'本次':'上次')+'<select data-compare80>'+records.map((r,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>第 '+(records.length-j)+' 次 · '+day(r.at)+'</option>').join('')+'</select></label>').join('')+'</div><div id="diff80"></div>'+xn('manage60','返回试卷',id),'compare80');
 const sels=all('[data-compare80]'),out=$('#diff80');
 function draw(){
  const [a,b]=sels.map(s=>records[s.selectedIndex]);
  const time=r=>r.rows.some(v=>Number.isFinite(v.elapsed))?clock(Math.round(r.rows.reduce((n,v)=>n+(v.elapsed||0),0)/1000)):'未计时';
  const label=v=>v?({ungraded:'待评',wrong:'失分',blank:'未答',correct:'答对'}[v.result]+' '+earned80(v,v.points60||1)):'未提交';
  out.innerHTML='<div class="hero80">'+score60(a)+' → '+score60(b)+'<p>用时 '+time(a)+' → '+time(b)+'</p></div>'+members52(id).map((q,i)=>{
   const getRow=r=>r.rows.find(x=>x.questionId===q.id);
   return '<div class="xline"><small>第 '+(i+1)+' 题</small><span>'+label(getRow(a))+' → '+label(getRow(b))+'</span>'+xn('compare60','详情',q.id)+'</div>'
  }).join('')
 }
 sels.forEach(s=>s.onchange=draw);draw()
};
acts.folder80=()=>{
 const gs=groups60();
 panel('整理文件夹',hint('勾选试卷，再输入文件夹路径。用 / 分隔多级目录，例如「数学 / 期末」。留空可移回未归档。')+
 '<input id="folder80" list="paths80" placeholder="文件夹路径"><datalist id="paths80">'+set(gs.map(g=>g.folder).filter(Boolean)).map(v=>'<option value="'+E(v)+'"></option>').join('')+'</datalist>'+
 gs.map((g,i)=>'<label class="xcheck"><input type="checkbox" data-folder80="'+i+'">'+E(g.name)+' · '+E(g.folder||'未归档')+'</label>').join('')+row(xn('shelf60','返回'),primary('moveFolder80','移动所选')),'folder80');
 acts.moveFolder80=()=>{
  const ids=new Set(all('[data-folder80]:checked').map(e=>gs[e.dataset.folder80].id)),folder=$('#folder80').value.split('/').map(v=>v.trim()).filter(Boolean).join(' / ');
  if(!ids.size)return note('请选择试卷');
  if(storeData(d=>{for(const q of d.questions)for(const m of memberships(q))if(ids.has(m.group.id))m.group.folder=folder})){render();acts.shelf60()}
 }
};
acts.spot80=()=>{
 const last=new Map();
 for(const a of state.attempts)last.set(a.questionId,Math.max(last.get(a.questionId)||0,a.at));
 const qs=state.questions.filter(q=>q.solved70&&!q.binAt&&Math.max(q.solved70,last.get(q.id)||0)<=now()-30*86400000);
 if(!qs.length)return note('暂无满 30 天未练的归档题');run60(qs.slice(0,10),true)
};
function consolidate80(){
 const map=new Map();for(const a of state.attempts)map.set(a.questionId,a);
 return state.questions.filter(q=>!q.binAt&&uncertain80(map.get(q.id)))
}
acts.inbox80=()=>{
 const check=state.questions.filter(q=>!q.binAt&&q.issue80),qs=consolidate80();
 panel('待核对',row(xn('draft80','恢复录入草稿'),xn('pair80','试卷配对'))+
 '<div class="hero80">答题存疑 · '+qs.length+' 题'+hint('猜测或不确定的题，再次作答且未标记存疑后移出。')+(qs.length?primary('doubt80','重练存疑题'):'')+'</div>'+
 '<h3>报错待处理 · '+check.length+'</h3>'+check.map(q=>'<article class="xbox">'+E(q.issue80)+'<p>'+E(q.stem.slice(0,96))+'</p>'+xn('correct80','校订题目',q.id)+'</article>').join('')+
 row(xn('keysShelf80','去试卷核对答案')),'inbox80')
};
acts.keysShelf80=()=>acts.shelf60();
acts.doubt80=()=>run60(consolidate80(),true);
acts.correct80=id=>{
 const q=queryQ(id);if(!q)return;
 panel('校订题目','<label>问题分类<select id="issue80">'+options(['已解决','题干缺失','答案错误','解析有误','其他问题'],q.issue80)+'</select></label>'+
 '<label>题干<textarea rows="4" id="stem80">'+E(q.stem)+'</textarea></label><label>答案<input id="ans80" value="'+E(q.answer?.join('、'))+'"></label><label>解析<textarea rows="4" id="exp80">'+E(q.explanation)+'</textarea></label>'+hint('标记问题后暂停自动判分。校订不会修改历史分数。')+primary('fix80','保存校订',id),'fix80')
};
acts.fix80=id=>{
 const q=queryQ(id),stem=$('#stem80').value.trim(),answer=$('#ans80').value.trim(),explanation=$('#exp80').value,issue80=$('#issue80').selectedIndex?$('#issue80').value:'';
 if(!stem||get('run')?.ids.includes(id))return note('请补全题干，并在模考结束后校订');
 const a=answer?(q.type==='多选'?set(answer.toUpperCase().replace(/[\s,、，]/g,'').split('')):[q.type==='单选'?answer.toUpperCase():answer]):[];
 if(q.type==='判断'&&a.length&&!['对','错'].includes(a[0]))return note('判断题答案请填写对或错');
 if(q.options?.length&&a.some(v=>!q.options.some(o=>o.id===v)))return note('请填写选项字母');
 if(!issue80&&a.length&&!confirm('确认题干及答案无误？'))return;
 if(storeData(d=>Object.assign(d.questions.find(v=>v.id===id),{stem,answer:a,explanation,issue80,status:!issue80&&a.length?'已确认':'待核对'})))leave()
};
