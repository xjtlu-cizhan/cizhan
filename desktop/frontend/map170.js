// Knowledge map. Persist only learning data; view preferences never change a study record.
(()=>{
const T=trD, keyView='knowledgeView170', palette=['#087b70','#4069c3','#996037','#8850b1','#337c41','#be506e'];
const glyphs={
 map:'M4 12h5m0 0V5h6m-6 7v7h6M2 10h4v4H2zM15 3h7v4h-7zM15 17h7v4h-7z',
 tree:'M3 3h7v5H3zM6 8v11h6M6 12h6m0-2h9v4h-9zm0 7h9v4h-9z',
 list:'M4 5h16M8 12h12M8 19h12M4 12h.1M4 19h.1',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M18 6L6 18',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',
 center:'M12 2v4m0 12v4M2 12h4m12 0h4M12 5a7 7 0 1 0 .01 14A7 7 0 1 0 12 5M12 11v2',
 undo:'M9 5L3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6m5-6H10q-7 0-7 8',
 edit:'M4 16L16 4l4 4L8 20H4zM13 7l4 4',focus:'M3 10h5V5m8 0v5h5M3 15h5v5m8 0v-5h5',
 search:'M10 3a7 7 0 1 0 .01 14A7 7 0 1 0 10 3m5 12 6 6',
 file:'M4 4h6l2 3h9v12H4zM12 10v6m-3-3 3 3 3-3',more:'M5 11h1v1H5zm6 0h1v1h-1zm6 0h1v1h-1z',
 link:'M9 15l6-6M7 11l-2 2a4 4 0 0 0 6 6l2-2m-2-10 2-2a4 4 0 0 1 6 6l-2 2',
 bank:'M3 6l9-4 9 4-9 4zM3 12l9 4 9-4M3 18l9 4 9-4',
 arrow:'M6 12h12m-5-6 6 6-6 6',note:'M5 3h14v13l-5 5H5zM9 8h6m-6 4h5m0 9v-5h5',
 fold:'M8 5l7 7-7 7',open:'M5 9l7 7 7-7',box:'M4 4h16v16H4zM4 9h16m-8 0v11',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',help:'M12 2a10 10 0 1 0 .01 20A10 10 0 1 0 12 2m-3 7a3 3 0 1 1 5 2l-2 2v1m0 3v.1'
};
const icon=k=>'<svg class="km-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[k]+'"/></svg>';
const btn=(a,t,k='',id='',cl='',attrs='')=>'<button type="button" class="km-btn '+cl+'" data-km="'+a+'" data-key="'+E(id)+'" aria-label="'+E(t)+'" title="'+E(t)+'" '+attrs+'>'+(k?icon(k):'')+(cl.includes('symbol')?'':'<span>'+E(t)+'</span>')+'</button>';
const names=()=>T(['未学习','数据不足','薄弱','需巩固','已掌握'],['Unstudied','Few attempts','Weak','Developing','Mastered']);
const clean=s=>String(s??'').trim(), refs=a=>Array.isArray(a)?set(a.filter(v=>typeof v==='string'&&v)):[];
const norm=s=>clean(s).toLocaleLowerCase();
const warning=()=>T('上级和前置知识不能形成循环','Circular dependency');
function checkGraph(nodes){
 const m=new Map(nodes.map(n=>[n.id,n]));
 if(m.size!==nodes.length||nodes.some(n=>!n.id||!clean(n.name)))throw Error(T('节点名称或编号无效','Invalid topic or ID'));
 const next=new Map(),count=new Map(),ready=[];
 for(const n of nodes){
  const req=set([n.parent,...refs(n.prereq)].filter(Boolean));
  if(req.some(x=>!m.has(x)))throw Error(T('找不到关联节点','Unknown dependency'));
  count.set(n.id,req.length);if(!req.length)ready.push(n.id);
  for(const x of req){if(!next.has(x))next.set(x,[]);next.get(x).push(n.id)}
 }
 for(let i=0;i<ready.length;i++)for(const id of next.get(ready[i])||[]){
  count.set(id,count.get(id)-1);if(!count.get(id))ready.push(id)
 }
 if(ready.length!==nodes.length)throw Error(warning())
}
function model(data,paper=''){
 // Index by label and question once instead of scanning every attempt for every node.
 const nodes=data.map(n=>({...n,parent:n.parent||'',prereq:refs(n.prereq),questions:refs(n.questions)}));
 const by=new Map(nodes.map(n=>[n.id,n])),children=new Map([['',[]]]),topicsIndex=new Map(),questions=new Map(),attempts=new Map();
 for(const n of nodes)children.set(n.id,[]);
 for(const n of nodes){if(!by.has(n.parent))n.parent='';n.prereq=n.prereq.filter(k=>by.has(k));children.get(n.parent).push(n.id)}
 for(const q of qD()){
  if(paper&&!inPaper(q,paper))continue;
  questions.set(q.id,q);
  for(const label of set([q.subject,q.originalSubject,q.chapter,...topics(q)].filter(Boolean))){
   if(!topicsIndex.has(label))topicsIndex.set(label,[]);
   topicsIndex.get(label).push(q)
  }
 }
 for(const a of state.attempts)if(questions.has(a.questionId)){
  if(!attempts.has(a.questionId))attempts.set(a.questionId,[]);
  attempts.get(a.questionId).push(a)
 }
 const ordered=[],seen=new Set(),depth=new Map(),colors=new Map(),stack=children.get('').map((id,i)=>[id,0,i]).reverse();
 // Damaged legacy parent pointers must not make a branch invisible or recurse forever.
 function walk(){
  while(stack.length){
   const [id,d,c]=stack.pop();if(seen.has(id))continue;
   seen.add(id);ordered.push(id);depth.set(id,d);
   const n=by.get(id);colors.set(id,palette.includes(n.color170)?n.color170:palette[c%palette.length]);
   const list=children.get(id);
   for(let i=list.length-1;i>=0;i--)stack.push([list[i],d+1,d===0&&children.get('').length===1?i:palette.indexOf(colors.get(id))])
  }
 }
 walk();
 for(const n of nodes)if(!seen.has(n.id)){
  children.set(n.parent,children.get(n.parent).filter(x=>x!==n.id));n.parent='';children.get('').push(n.id);stack.push([n.id,0,0]);walk()
 }
 const info=new Map();
 for(const n of nodes){
  const ids=new Set(n.questions.filter(k=>questions.has(k)));
  for(const q of topicsIndex.get(n.match170??n.name)||[])if(matchesTopic170(n,q))ids.add(q.id);
  const rows=[...ids].flatMap(k=>attempts.get(k)||[]).sort((a,b)=>a.at-b.at);
  const ev=evidence110(rows),{n:total,percent:p,scored}=ev;
  const status=!total?0:p==null?1:weak141(p)?2:p<80||new Set(scored.filter(a=>a.result==='correct').map(a=>a.questionId)).size<2?3:4;
  const wrong=new Set(ev.wrong.map(a=>a.questionId));
  info.set(n.id,{ids,rows,wrong,status,percent:p,caption:(n.kind170==='chapter'?T('章节 · ','Chapter · '):'')+names()[status]+(p==null?'':' '+p+'%')})
 }
 const path=id=>{const a=[];while(by.has(id)){a.push(id);id=by.get(id).parent}return a.reverse()};
 const sub=id=>{const a=[id];for(let i=0;i<a.length;i++)a.push(...(children.get(a[i])||[]));return a};
 return {nodes,by,ordered,children,depth,colors,questions,info,path,sub}
}
// A tidy tree layout in logical coordinates. Each subtree owns a non-overlapping band.
const BW=190,BH=74,DX=248,DY=102;
function layout(m,focus,fold,sideways){
 const top=focus?[focus]:m.children.get(''),root=top.length===1?top[0]:'',visible=[],sizes=new Map(),pos=new Map();
 const kids=id=>fold.has(id)?[]:m.children.get(id);
 if(!top.length)return {pos,visible,width:1,height:1,root};
 const todo=[root];
 while(todo.length){const id=todo.pop();visible.push(id);const cs=kids(id);for(let j=cs.length-1;j>=0;j--)todo.push(cs[j])}
 for(let j=visible.length-1;j>=0;j--){const id=visible[j];sizes.set(id,Math.max(1,kids(id).reduce((a,k)=>a+sizes.get(k),0)))}
 const left=[],right=[];let l=0,r=0;
 for(const id of kids(root)){
  if(sideways&&l<r){left.push(id);l+=sizes.get(id)}else{right.push(id);r+=sizes.get(id)}
 }
 pos.set(root,{x:0,y:0,dir:1});
 const jobs=[[root,right,1,r],[root,left,-1,l]];
 for(let i=0;i<jobs.length;i++){
  const [parent,cs,dir,sum]=jobs[i],p=pos.get(parent);let y=p.y-sum*DY/2;
  for(const id of cs){
   const h=sizes.get(id)*DY;
   pos.set(id,{x:p.x+dir*DX,y:y+h/2,dir,parent});y+=h;
   if(kids(id).length)jobs.push([id,kids(id),dir,sizes.get(id)])
  }
 }
 let x0=0,x1=0,y0=0,y1=0;
 for(const p of pos.values()){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
 for(const p of pos.values()){p.x+=44-x0;p.y+=38-y0}
 return {pos,visible,width:x1-x0+BW+88,height:y1-y0+BH+76,root}
}
function connectors(m,g,relations){
 const wires=[];
 for(const [id,b] of g.pos){
  if(b.parent===undefined)continue;
  const a=g.pos.get(b.parent),x=a.x+(b.dir>0?BW:0),y=a.y+BH/2,u=b.x+(b.dir>0?0:BW),v=b.y+BH/2;
  wires.push({d:'M'+x+' '+y+' C'+(x+b.dir*32)+' '+y+' '+(u-b.dir*32)+' '+v+' '+u+' '+v,color:m.colors.get(id)})
 }
 if(relations)for(const [id,b] of g.pos)for(const k of m.by.get(id)?.prereq||[]){
  const a=g.pos.get(k);if(!a)continue;
  if(a.x===b.x&&Math.abs(a.y-b.y)>DY*1.5){
   const dir=b.dir,x=a.x+(dir>0?BW:0),y=a.y+BH/2,v=b.y+BH/2,u=x+dir*32;
   wires.push({d:'M'+x+' '+y+' Q'+u+' '+y+' '+u+' '+(y+Math.sign(v-y)*29)+' L'+u+' '+(v-Math.sign(v-y)*29)+' Q'+u+' '+v+' '+x+' '+v,color:'#bb7821',rel:true});
   continue
  }
  const dir=a.y<=b.y?1:-1,x=a.x+BW/2,u=b.x+BW/2,y=a.y+(dir>0?BH:0),v=b.y+(dir>0?0:BH);
  const bend=dir*Math.min(38,Math.abs(y-v)/2);
  wires.push({d:'M'+x+' '+y+' C'+(x+24)+' '+(y+bend)+' '+(u+24)+' '+(v-bend)+' '+u+' '+v,color:'#bb7821',rel:true})
 }
 return wires
}
function lines(m,g,relations){
 return '<defs><marker id="kmTip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#bb7821"/></marker></defs>'+
 connectors(m,g,relations).map(w=>'<path fill="none" stroke="'+w.color+'" stroke-width="'+(w.rel?1.8:2.4)+'" opacity=".74" '+(w.rel?'stroke-dasharray="5 5" marker-end="url(#kmTip)"':'')+' d="'+w.d+'"/>').join('')
}
function topic(name,parent='',extra={}){return {id:uid(),name,parent,prereq:[],questions:[],updatedAt:now(),...extra}}
const origin171=n=>JSON.stringify([n.kind170,n.subject170??'',n.chapter170??'',n.kind170==='subject'?n.subject170:n.match170??n.name]);
function bank(m){
 const out=[],known=new Map();
 for(const n of m.nodes)if(n.kind170&&!known.has(origin171(n)))known.set(origin171(n),n.id);
 function add(name,parent,kind,subject,chapter){
  const key=origin171({kind170:kind,subject170:subject,chapter170:chapter,name});if(known.has(key))return known.get(key);
  const n=topic(name,parent,{kind170:kind,subject170:subject,chapter170:chapter,match170:name});
  known.set(key,n.id);out.push(n);return n.id
 }
 for(const q of m.questions.values()){
  const s=q.subject||'',c=q.chapter||'',label=s||T('未分类','Other');
  let parent=add(label,'','subject',s,'');
  if(c)parent=add(c,parent,'chapter',s,c);
  for(const v of set(q.knowledge||[]))if(v) add(v,parent,'topic',s,c)
 }
 return out
}
const templates=()=>[
 [T('高等数学','Calculus'),[T('函数与极限','Limits'),T('数列极限','Sequences'),T('连续性','Continuity')],[T('微分学','Differentiation'),T('导数','Derivative'),T('微分中值定理','Mean value theorem')],[T('积分学','Integration'),T('定积分','Definite integrals'),T('换元积分','Substitution')],[T('无穷级数','Infinite series'),T('收敛判别','Convergence'),T('幂级数','Power series')]],
 [T('考试复习','Exam review'),[T('基础概念','Concepts'),T('定义','Definitions'),T('常用公式','Formulas')],[T('典型例题','Examples'),T('解题步骤','Methods'),T('易错点','Pitfalls')],[T('考前自测','Self-test'),T('薄弱章节','Weak topics'),T('错题回顾','Mistakes')]],
 [T('阅读笔记','Reading notes'),[T('核心观点','Key ideas'),T('关键词','Keywords'),T('论据','Evidence')],[T('我的思考','Reflection'),T('疑问','Questions'),T('应用','Application')]]
];
function fromTemplate(i){
 const [title,...branches]=templates()[i],root=topic(title),out=[root];
 for(const [label,...leaves] of branches){
  const n=topic(label,root.id);out.push(n);
  for(const leaf of leaves)out.push(topic(leaf,n.id))
 }
 return out
}
// Machine-readable backups preserve graph IDs. Imports remap every internal reference.
function readMap(raw){
 const fail=()=>{throw Error(T('文件格式错误，请选择地图 JSON 或缩进列表','Use map JSON or an indented list'))};
 if(raw.length>4*1024*1024)throw Error(T('文件超过 4 MB','File exceeds 4 MB'));
 raw=raw.trim();let result=[];
 if(raw.startsWith('{')){
  const obj=JSON.parse(raw);
  if(obj.format!=='campusdesk.map.1'||!Array.isArray(obj.nodes))fail();
  const ids=new Map();
  for(const n of obj.nodes){
   if(!n||typeof n.id!=='string'||!n.id||ids.has(n.id)||typeof n.name!=='string'||!clean(n.name))fail();
   ids.set(n.id,uid())
  }
  const ref=id=>{if(!ids.has(id))fail();return ids.get(id)};
  result=obj.nodes.map(n=>{
   if(!Array.isArray(n.prereq)||!Array.isArray(n.questions))fail();
   const extra={id:ref(n.id),prereq:set(n.prereq.map(ref)),questions:refs(n.questions)};
   for(const k of ['formula','note','match170','kind170','subject170','chapter170'])if(typeof n[k]==='string')extra[k]=n[k];
   if(palette.includes(n.color170))extra.color170=n.color170;
   return topic(n.name,n.parent?ref(n.parent):'',extra)
  })
 }else{
  const stack=[];
  for(const line of raw.split(/\r?\n/)){
   if(!line.trim())continue;
   const item=line.replace(/\t/g,'  ').match(/^( *)(?:[-*+] +)(.+)$/);
   if(!item||item[1].length%2||!item[2].trim())fail();
   const depth=item[1].length/2;if(depth>stack.length)fail();
   const n=topic(item[2].trim(),stack[depth-1]||'');
   stack.length=depth;stack.push(n.id);result.push(n)
  }
 }
 if(!result.length||result.length>3000)throw Error(T('请导入 1 至 3000 个节点','Import 1–3000 topics'));
 checkGraph(result);return result
}
function exportImage(m,g,relations,png){
 const width=g.width,height=g.height;
 if(!g.visible.length)return;
 const header='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><rect width="100%" height="100%" fill="#f4f8f9"/>';
 const body=header+lines(m,g,relations)+g.visible.map(id=>{
  const n=m.by.get(id),p=g.pos.get(id),c=m.colors.get(id)||palette[0],root=g.root===id;
  const name=n?.name||T('我的知识地图','Knowledge map');
  const stat=n?m.info.get(id).caption+' · '+m.info.get(id).ids.size+T(' 题',' Q'):m.nodes.length+T(' 个节点',' topics');
  const label=(s,y,size,bold)=>'<text x="15" y="'+y+'" font-size="'+size+'" font-family="sans-serif" font-weight="'+(bold?650:400)+'" fill="'+(root?'#fff':bold?'#19333a':'#526571')+'" '+(Array.from(s).reduce((sum,x)=>sum+(x.charCodeAt(0)>255?1:.6),0)*size>158?'textLength="158" lengthAdjust="spacingAndGlyphs"':'')+'>'+E(s)+'</text>';
  return '<g transform="translate('+p.x+' '+p.y+')"><rect width="'+BW+'" height="'+BH+'" rx="14" fill="'+(root?c:'#fff')+'" stroke="'+c+'"/>'+label(name,30,16,true)+label(stat,55,13,false)+'</g>'
 }).join('')+'</svg>';
 const file='CampusDesk-'+today();
 if(!png)return download(file+'.svg',body,'image/svg+xml');
 const url=URL.createObjectURL(new Blob([body],{type:'image/svg+xml'})),img=new Image();
 img.onload=()=>{
  try{
   const canvas=document.createElement('canvas'),scale=Math.min(2,8192/Math.max(width,height),Math.sqrt(16000000/(width*height)));
   canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   canvas.toBlob(b=>b?download(file+'.png',b,'image/png'):note(T('请尝试 SVG','Try SVG instead')))
  }finally{URL.revokeObjectURL(url)}
 };
 img.onerror=()=>{URL.revokeObjectURL(url);note(T('图片生成失败，请导出 SVG','Try exporting SVG'))};img.src=url
}
let current=null;
let undoTags180;
function organizePaper180(id){
 const qs=members52(id).filter(q=>!q.referenceOnly);
 if(!qs.length)return note(T('本卷没有可练习题','No practice items'));
 const missing=qs.filter(q=>!q.knowledge?.some(t=>t.trim()));
 const linked=new Set(nodesD().flatMap(n=>(n.questions||[])));
 const eligible=qs.filter(q=>!missing.includes(q)||linked.has(q.id));
 const previous=undoTags180?.id===id?undoTags180:null;
 panel(T('按本卷整理考点','Map this paper'),titleD(qs[0].set52.name)+
  hint(T('仅本卷 ','This paper ')+qs.length+T(' 题 · 已标 ',' · tagged ')+(qs.length-missing.length)+T(' · 缺考点 ',' · untagged ')+missing.length+T(' · 可关联 ',' · linkable ')+eligible.length)+
  hint(T('全库 ','Bank ')+qD().length+T(' 题。题图、来源与原有考点不变。',' questions. Preserves images, sources and existing tags.'))+
  row(primary('previewPaper180',T('仅本卷 · 整理','Map this paper')),xn('openPaperMap180',T('跳过补标','Skip tagging')),xn('map110',T('全库地图','Whole bank')))+
  (previous?xn('undoTags180',T('撤销补标','Undo tagging')):'')+
  (missing.length?fieldD('tag180',T('给勾选题目补充考点','Tag selected questions'))+row(xn('selectTags180',T('全选 / 取消','Toggle all')),xn('applyTags180',T('批量补标','Add tags')))+
   missing.map((q,i)=>boxD(checkD('missing180_'+i,'#'+(q.number60||qs.indexOf(q)+1)+' · '+(q.stem||q.type)),images52(bankImages(q).slice(0,1)))).join(''):'')+
  xn('manage60',T('返回试卷','Back to paper'),id),'paperMap180');
 const inputs=missing.map((q,i)=>$('#missing180_'+i));
 acts.selectTags180=()=>{const on=inputs.some(b=>!b.checked);for(const b of inputs)b.checked=on};
 acts.applyTags180=()=>{
  const tags=set(valD('tag180').split(/[,，、]/).map(t=>t.trim()).filter(Boolean));
  const before=new Map(missing.filter((q,i)=>inputs[i].checked).map(q=>[q.id,q.knowledge]));
  if(!tags.length||!before.size)return note(T('请填写考点并勾选题目','Enter a tag and select questions'));
  if(storeData(d=>{
   for(const q of d.questions)if(before.has(q.id)){
    if(!inPaper(q,id)||JSON.stringify(q.knowledge)!==JSON.stringify(before.get(q.id)))throw Error('stale');
    q.knowledge=tags.slice()
   }
  })){undoTags180={id,before,tags};render();organizePaper180(id)}
 };
 acts.undoTags180=()=>{
  if(previous&&storeData(d=>{
   for(const q of d.questions)if(previous.before.has(q.id)){
    if(JSON.stringify(q.knowledge)!==JSON.stringify(previous.tags))throw Error('stale');
    q.knowledge=previous.before.get(q.id)
   }
  })){undoTags180=null;render();organizePaper180(id)}
 };
 acts.openPaperMap180=()=>openMap('',id);
 acts.previewPaper180=()=>openMap('',id).bank()
}
acts.paperMap180=organizePaper180;
function openMap(wanted='',paper='',resume=null){
 if(mode==='map110'&&current){current.select(wanted||current.id);return current}
 const pref=resume||get(keyView,{}),history=[],future=[],abort=new AbortController();
 let m=model(nodesD(),paper),view=['map','tree','list'].includes(pref.view)?pref.view:'map',
  active=m.by.has(wanted)?wanted:paper?m.ordered.find(k=>m.info.get(k).ids.size)||'':m.by.has(pref.id)?pref.id:m.ordered[0]||'',
  focus='',fold=new Set(refs(pref.fold)),relations=pref.relations!==false,
  filter='all',query='',matches=[],g,z=1,tx=0,ty=0,base=JSON.stringify(nodesD()),
  linkFrom='',sheet=null,saveSheet=null,expanded=!!wanted,cardLimit=6;
 const small=()=>matchMedia('(max-width:760px)').matches;
 for(const k of m.path(active).slice(0,-1))fold.delete(k);
 panel(paper?T('仅本卷','Paper only'):T('知识地图','Knowledge map'),'<div class="km-work"></div>','map110',T('关闭','Close'));
 const body=$('.xbody',dlg),work=$('.km-work',dlg),head=$('.xtop',dlg);
 head.querySelector('h2').insertAdjacentHTML('afterbegin',icon('map'));
 head.querySelector('[data-x=exit]').innerHTML=icon('close');
 const exit=head.querySelector('[data-x=exit]');exit.title=T('关闭','Close');exit.setAttribute('aria-label',exit.title);
 head.querySelector('h2').insertAdjacentHTML('afterend','<span class="km-count"></span><div class="km-history">'+
  btn('undo',T('撤销','Undo'),'undo','','symbol')+btn('redo',T('重做','Redo'),'redo','','symbol')+'</div>'+
  btn('help',T('地图帮助','Map help'),'help','','symbol')+btn('menu',T('更多操作','More actions'),'more','','symbol'));
 const toolbar=document.createElement('div');toolbar.className='km-tools';body.prepend(toolbar);
 toolbar.innerHTML='<div class="km-views">'+['map','tree','list'].map((key,i)=>btn('view',T(['导图','树状','大纲'],['Map','Tree','Outline'])[i],key,key)).join('')+'</div>'+
  '<label class="km-search">'+icon('search')+'<input id="kmQuery" type="search" placeholder="'+T('搜地图节点与笔记','Search topics, notes')+'" aria-label="'+T('查找节点','Find topics')+'"><span></span></label>'+
  '<select aria-label="'+T('筛选掌握度','Filter progress')+'" id="kmFilter">'+['all','weak','wrong','new','done'].map((v,i)=>'<option value="'+v+'">'+T(['全部节点','薄弱','有错题','未学习','已掌握'],['All topics','Weak','Mistakes','Unstudied','Mastered'])[i]+'</option>').join('')+'</select>'+
  btn('bank',T('从题库整理','From bank'),'bank')+btn('new',T('新建主题','New topic'),'plus','','solid');
 work.innerHTML='<div class="km-stage"><div class="km-view" tabindex="0" role="region" aria-label="'+T('知识地图画布','Map canvas')+'"></div><div class="km-chips"></div><div class="km-controls"></div><div class="km-mini"></div></div><article class="km-info"></article>';
 const viewport=$('.km-view',work),info=$('.km-info',work),controls=$('.km-controls',work),mini=$('.km-mini',work),chips=$('.km-chips',work);
 const find=$('#kmQuery',toolbar),filterEl=$('#kmFilter',toolbar);
 const session={get id(){return active},select,edit,bank:offerBank,back};current=session;
 const listen=(el,type,fn,opts={})=>el.addEventListener(type,fn,{signal:abort.signal,...opts});
 function remember(){
  if(paper)return;
  try{put(keyView,{view,id:active,fold:[...fold].filter(k=>m.by.has(k)),relations})}catch{/* View preferences are optional. */}
 }
 let initial=!!resume;
 const ro=new ResizeObserver(()=>{if(initial){initial=false;return}if(current===session&&!abort.signal.aborted&&view!=='list'&&m.nodes.length)fit(true)});
 ro.observe(viewport);
 onClose=()=>{remember();ro.disconnect();abort.abort();current=null};
 function back(){
  if(sheet){dismiss();return true}
  if(linkFrom){linkFrom='';drawChips();return true}
  if(expanded&&small()){expanded=false;side();return true}
  if(focus){focus='';draw(true);return true}
  return false
 }
 function overlay(title,html,apply){
  dismiss();
  sheet=document.createElement('div');sheet.className='km-shade';
  sheet.innerHTML='<section class="km-sheet" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><div class="km-title"><h3>'+E(title)+'</h3>'+btn('dismiss',T('取消','Cancel'),'close','','symbol')+'</div><div class="km-form">'+html+'</div></section>';
  dlg.append(sheet);saveSheet=apply;
  body.inert=head.inert=true;
  const input=$('input:not([type=checkbox]),textarea',sheet);
  (input||$('button',sheet)).focus({preventScroll:true});
 }
 function dismiss(){
  if(!sheet)return;
  sheet.remove();sheet=null;saveSheet=null;
  body.inert=head.inert=false;
  viewport.focus({preventScroll:true})
 }
 function push(stack,snapshot){stack.push(snapshot);if(stack.length>30)stack.shift()}
 function snap(){return {data:nodesD(),id:active,fold:[...fold],focus}}
 function write(data,id,move,restored){
  try{checkGraph(data)}catch(e){note(e.message);return false}
  if(JSON.stringify(nodesD())!==base){note(T('地图已在别处更新，请关闭后重开','Map changed elsewhere. Close and reopen.'));return false}
  const prior=snap();
  if(!storeData(d=>{d.nodes110=structuredClone(data)}))return false;
  if(move==='undo'){history.pop();push(future,prior)}
  else if(move==='redo'){future.pop();push(history,prior)}
  else{push(history,prior);future.length=0}
  base=JSON.stringify(nodesD());m=model(nodesD(),paper);
  focus=restored?restored.focus:focus;
  fold=new Set(restored?.fold||fold);active=m.by.has(id)?id:m.ordered[0]||'';
  if(!m.path(active).includes(focus))focus='';
  fold=new Set([...fold].filter(k=>m.children.get(k)?.length));
  if(!restored)for(const k of m.path(active).slice(0,-1))fold.delete(k);
  resetSearch();dismiss();linkFrom='';expanded=false;cardLimit=6;draw(true);remember();return true
 }
 function undo(dir){const s=(dir==='undo'?history:future).at(-1);if(s)write(s.data,s.id,dir,s)}
 function resetSearch(){query=find.value='';filter=filterEl.value='all'}
 function search(){
  const s=norm(query);
  matches=m.ordered.filter(id=>{
   const n=m.by.get(id),f=m.info.get(id);
   return (!s||norm([n.name,n.formula,n.note].join(' ')).includes(s))&&
    (filter==='all'||filter==='weak'&&f.status===2||filter==='wrong'&&f.wrong.size||filter==='new'&&f.status===0||filter==='done'&&f.status===4)
  });
  $('.km-search span',toolbar).textContent=query||filter!=='all'?matches.length:'';
  return new Set(matches)
 }
 function drawChips(){
  chips.innerHTML=(paper?xn('paperMap180',T('本卷 · ','Paper · ')+m.questions.size,paper):'')+(query&&!matches.length?xn('tools180',T('改搜功能','Find tools'),query)+xn('content180',T('改搜内容','Find content'),query):'')+(focus?btn('unfocus',T('全部分支','All branches'),'map'):'')+
   (linkFrom?btn('cancelLink',T('点选前置节点 · 取消','Pick prerequisite · Cancel'),'close'):'')+
   (query||filter!=='all'?btn('match',matches.length?T('下一项','Next')+' · '+matches.length:T('无匹配','No matches'),'arrow','','',matches.length?'':'disabled')+btn('clear',T('清除筛选','Clear filter'),'close','','symbol'):'')
 }
 function draw(refit=false){
  const ok=search(),has=!!m.nodes.length;
  if(!m.by.has(active))active=m.ordered[0]||'';
  if((filter!=='all'||query)&&matches.length&&!ok.has(active))active=matches[0];
  const opened=new Set(fold);
  if(filter!=='all'||query)for(const k of matches)for(const p of m.path(k))opened.delete(p);
  g=layout(m,focus,opened,view!=='tree');
  for(const b of all('[data-km=view]',toolbar))b.setAttribute('aria-pressed',String(view===b.dataset.key));
  $('.km-count',head).textContent=m.nodes.length+T(' 个节点',' topics');
  $('[data-km=undo]',head).disabled=!history.length;
  $('[data-km=redo]',head).disabled=!future.length;
  work.classList.toggle('empty',!has);work.classList.toggle('outline',view==='list');
  drawChips();
  if(!has){
   viewport.innerHTML='<section class="km-welcome"><div class="km-example">'+
     '<svg viewBox="0 0 420 144" aria-hidden="true"><g fill="none" stroke-width="2.8"><path stroke="#429d91" d="M207 70C135 70 160 28 91 28M207 70C135 70 160 114 91 114"/><path stroke="#879dda" d="M207 70C285 70 259 28 329 28M207 70C285 70 259 114 329 114"/></g></svg>'+
     T(['高等数学','微分学','积分学','极限','级数'],['Calculus','Derivative','Integral','Limits','Series']).map(s=>'<b>'+s+'</b>').join('')+'</div>'+
    '<h3>'+T('从一个主题开始','Start with one idea')+'</h3><p>'+T('题库整理可离线使用。模板只提供目录，可手动关联已有题目。','Generate topics from questions or use a template.')+'</p><div class="km-actions">'+
    btn('bank',T('从题库整理','From bank'),'bank','','solid')+btn('templates',T('选择模板','Templates'),'box')+btn('import',T('导入大纲','Import'),'file')+'</div></section>';
   info.innerHTML=controls.innerHTML=mini.innerHTML='';return
  }
  const item=(id,p)=>{
   const n=m.by.get(id),f=m.info.get(id),cs=m.children.get(id),label=n?.name||T('我的知识地图','Knowledge map');
   const color=m.colors.get(id)||palette[0],root=id===g.root,outline=view==='list';
   const stat=f?f.caption+' · '+f.ids.size+T(' 题',' Q'):m.nodes.length+T(' 个节点',' topics');
   const foldButton=cs.length&&id?btn('fold',opened.has(id)?T('展开','Expand'):T('折叠','Collapse'),opened.has(id)?'fold':'open',id,'symbol km-fold','aria-expanded="'+!opened.has(id)+'"'):'';
   return '<div class="km-item'+(root?' km-root':'')+(p.dir<0?' km-left':'')+(id===active?' selected':'')+(id&&!ok.has(id)?' dim':'')+'" data-topic="'+E(id)+'" style="--branch:'+color+';'+
    (outline?'--indent:'+Math.min(9,Math.max(0,m.depth.get(id)-(m.depth.get(focus)||0)))+';':'left:'+p.x+'px;top:'+p.y+'px;')+'">'+foldButton+
    '<button type="button" class="km-node" data-km="select" data-key="'+E(id)+'" title="'+E(label+' · '+stat)+'" aria-pressed="'+(id===active)+'">'+
    '<strong>'+E(label)+'</strong><small><i class="km-dot s'+(f?.status||0)+'"></i>'+E(stat)+'</small>'+
    (n?.note||n?.formula?icon('note'):'')+'</button></div>'
  };
  if(view==='list'){
   viewport.innerHTML='<div class="km-outline">'+g.visible.filter(Boolean).map(id=>item(id,g.pos.get(id))).join('')+'</div>';
   mini.innerHTML='';
  }else{
   viewport.innerHTML='<div class="km-world" style="width:'+g.width+'px;height:'+g.height+'px"><svg class="km-lines" width="'+g.width+'" height="'+g.height+'" aria-hidden="true">'+lines(m,g,relations)+'</svg>'+g.visible.map(id=>item(id,g.pos.get(id))).join('')+'</div>';
   mini.innerHTML='<svg viewBox="0 0 '+g.width+' '+g.height+'" preserveAspectRatio="none" aria-hidden="true">'+[...g.pos].map(([k,p])=>'<rect x="'+p.x+'" y="'+p.y+'" width="190" height="74" rx="12" fill="'+(m.colors.get(k)||palette[0])+'"/>').join('')+'<rect class="km-frame" vector-effect="non-scaling-stroke"/></svg>'
  }
  controls.innerHTML=(view==='list'?'':btn('minus',T('缩小','Zoom out'),'minus','','symbol')+btn('fit','100%','','','km-zoom')+btn('plus',T('放大','Zoom in'),'plus','','symbol')+btn('fit',T('适应窗口','Fit view'),'fit','','symbol')+btn('center',T('定位所选','Center'),'center','','symbol'))+
   btn('allFold',fold.size?T('展开全部','Expand all'):T('折叠分支','Fold branches'),fold.size?'open':'fold');
  side();if(view!=='list'){if(refit)fit(true);else transform()}
  if((query||filter!=='all')&&matches.length)locate()
 }
 function side(){
  const n=m.by.get(active);if(!n)return;
  const id=n.id,f=m.info.get(id),qs=[...f.ids].map(k=>m.questions.get(k));
  const parent=m.by.get(n.parent),pre=n.prereq.map(k=>m.by.get(k)).filter(Boolean);
  const nav=o=>btn('go',o.name,'',o.id,'km-tag');
  info.classList.toggle('expanded',expanded);
  const counts=qs.length+T(' 题 · 曾错 ',' Q · ')+f.wrong.size+T(' 题',' wrong');
  const action=f.wrong.size?btn('errors',T('练错题 ','Errors ')+f.wrong.size,'','','solid'):'';
  const train=qs.length?btn('train',T('练全部 ','All ')+qs.length,'','',action?'':'solid'):btn('associate',T('关联题目','Link questions'),'','','solid');
  info.innerHTML='<div class="km-summary">'+
   '<button type="button" class="km-mobile" data-km="expand"><strong>'+E(n.name)+'</strong><small>'+E(counts)+'</small>'+icon(expanded?'open':'fold')+'</button>'+
   '<h3 class="'+(n.name.length<10?'short':'')+'">'+E(n.name)+'</h3>'+
   '<div class="km-infohead">'+hint(counts)+btn('focus',T('聚焦分支','Focus branch'),'focus','','symbol')+'</div>'+
   '<div class="km-actions km-train">'+action+train+btn('organize',T('编辑','Edit'))+'</div></div>'+
   '<div class="km-detail"><div class="km-mobedit km-actions">'+btn('focus',T('聚焦','Focus'),'focus')+'</div>'+
   '<section class="km-stat">'+metricD(f.rows)+(f.percent!=null?'<progress max="100" value="'+f.percent+'"></progress>':'')+'</section>'+
   (parent?'<div class="km-crumb">'+T('上级','Parent')+nav(parent)+'</div>':'')+
   (pre.length?'<h4>'+T('先学什么','Prerequisites')+'</h4><div class="km-actions">'+pre.map(nav).join('')+'</div>':'')+
   (n.formula?'<section class="km-formula">'+tex50(n.formula)+'</section>':'')+
   (n.note?'<p class="km-memo">'+E(n.note)+'</p>':'')+
   '<h4>'+T('关联题目','Linked questions')+' · '+qs.length+'</h4>'+
   (qs.length?qs.slice(0,cardLimit).map((q,i)=>'<button type="button" class="km-q" data-km="question" data-key="'+E(q.id)+'"><i>'+ (f.wrong.has(q.id)?'⚑':i+1)+'</i><span>'+E(q.stem||q.type)+'</span>'+icon('fold')+'</button>').join('')+(qs.length>cardLimit?btn('load',T('查看更多','Show more')):''):
    '<p>'+T('模板只提供目录。可选已有题或从试卷导入，题库整理可离线使用。','Matching topics link automatically. Edit to link a question manually.')+'</p>')+
   (f.rows.length?'<details><summary>'+T('掌握轨迹','History')+'</summary>'+f.rows.slice(-12).reverse().map((a,i)=>'<div class="km-log">'+E(day(a.at))+' · '+E(a.result==='wrong'?T('答错','Incorrect'):a.result==='correct'?T('答对','Correct'):T('未判分','Ungraded'))+metricD(f.rows.slice(0,f.rows.length-i))+'</div>').join('')+'</details>':'')+
   '</div>';
  if(n.formula)typeset50($('.km-formula',info));
  info.scrollTop=0
 }
 function select(id,center=false){
  if(!id){fit();return}
  if(!m.by.has(id))return;
  if(linkFrom){
   const source=m.by.get(linkFrom);linkFrom='';drawChips();
   if(id===source.id)return note(warning());
   if(source.prereq.includes(id))return note(T('已有该前置知识','Already linked'));
   relations=true;
   if(write(m.nodes.map(n=>n===source?{...n,prereq:[...n.prereq,id],updatedAt:now()}:n),source.id))note(T('已添加前置关系','Prerequisite added'));
   return
  }
  const same=active===id;active=id;cardLimit=6;
  expanded=small()&&(same||center);
  if(!g.pos.has(id)){
   focus='';for(const k of m.path(id))fold.delete(k);
   draw(true);center=true
  }else{
   for(const el of all('.km-item',viewport)){
    const selected=el.dataset.topic===id;
    if(el.classList.contains('selected')===selected)continue;
    el.classList.toggle('selected',selected);$('.km-node',el).setAttribute('aria-pressed',String(selected))
   }
   side();
   if(small()&&view!=='list'&&!center){
    const p=g.pos.get(active);
    center=p.x*z+tx<4||(p.x+BW)*z+tx>viewport.clientWidth-4
   }
  }
  if(center)locate();remember()
 }
 function edit(id='',parent=''){
  const n=m.by.get(id),item=n||topic('',parent),other=m.nodes.filter(o=>o.id!==id);
  const label=o=>(o.subject170&&o.subject170!==o.name?o.subject170+' / ':'')+o.name;
  const opts=[['',T('顶层主题','Top level')],...other.map(o=>[o.id,label(o)])];
  const picked=new Set(item.questions);
  const title=n?T('编辑节点','Edit topic'):T('新建节点','New topic');
  overlay(title,fieldD('nodeName',T('知识点名称','Topic name'),item.name,'text','autocomplete="off"')+
   pickD('parentD',T('上级主题','Parent'),opts,item.parent)+
   '<div class="km-swatches" role="group" aria-label="'+T('分支颜色','Branch color')+'">'+['',...palette].map((c,i)=>'<button type="button" data-swatch="'+c+'" title="'+(i?T('配色 ','Color ')+i:T('自动','Auto'))+'" aria-pressed="'+((item.color170||'')===c)+'" style="--tone:'+(c||'transparent')+'">'+(i?'':T('自动','Auto'))+'</button>').join('')+'</div>'+
   (other.length?'<details class="km-pres" '+(item.prereq.length?'open':'')+'><summary>'+T('前置知识','Prerequisites')+'</summary><div>'+other.map((o,i)=>checkD('pre'+i,label(o),item.prereq.includes(o.id))).join('')+'</div></details>':'')+
   areaD('formulaD',T('公式（支持 $…$）','Formula ($…$)'),item.formula,2)+areaD('noteD',T('学习笔记','Study notes'),item.note)+
   (item.match170?hint(T('题库匹配项','Bank match')+' · '+item.match170):'')+
   fieldD('nodeFind',T('搜索题干，手动关联','Find a question to link'),'','search')+'<div id="nodePicks"></div><div class="km-picked"></div>'+
   '<div class="km-submit">'+btn('dismiss',T('取消','Cancel'))+btn('apply',T('保存','Save'),'','','solid')+'</div>',()=>{
    const name=valD('nodeName'),up=valD('parentD');
    if(!name||((!n||n.name!==name||n.parent!==up)&&other.some(o=>o.parent===up&&norm(o.name)===norm(name)&&(!o.subject170||o.subject170===item.subject170))))return note(T('请输入名称，同级节点请勿重名','Enter a unique name under this parent'));
    const changed={...item,name,parent:up,prereq:other.filter((o,i)=>$('#pre'+i,sheet).checked).map(o=>o.id),
     note:valD('noteD'),formula:valD('formulaD'),color170:$('[data-swatch][aria-pressed=true]',sheet).dataset.swatch,questions:[...picked],updatedAt:now()};
    write(n?m.nodes.map(o=>o===n?changed:o):[...m.nodes,changed],changed.id)
   });
  const showPicks=()=>{
   const s=norm(valD('nodeFind'));
   $('#nodePicks',sheet).innerHTML=s?[...m.questions.values()].filter(q=>norm(q.stem).includes(s)&&!picked.has(q.id)).slice(0,12).map(q=>'<button type="button" data-add-q="'+E(q.id)+'">'+icon('plus')+'<span>'+E(q.stem)+'</span></button>').join('')||hint(T('没有更多匹配题目','No more matches')):'';
   $('.km-picked',sheet).innerHTML=[...picked].map(k=>'<button type="button" data-remove-q="'+E(k)+'">'+icon('close')+'<span>'+E(m.questions.get(k)?.stem||k)+'</span></button>').join('')
  };
  $('#nodeFind',sheet).oninput=showPicks;
  sheet.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-swatch'))for(const a of all('[data-swatch]',sheet))a.setAttribute('aria-pressed',String(a===b));
   if(b.dataset.addQ){picked.add(b.dataset.addQ);showPicks()}
   if(b.dataset.removeQ){picked.delete(b.dataset.removeQ);showPicks()}
  };
  showPicks();$('#nodeName',sheet).select()
 }
 function move(id,parent){
  const n=m.by.get(id);
  if(!n||n.parent===parent)return;
  if(m.nodes.some(o=>o.parent===parent&&o.name===n.name))return note(T('这个分支下已有同名节点','Duplicate name under this parent'));
  write(m.nodes.map(o=>o===n?{...o,parent,updatedAt:now()}:o),id)
 }
 function reorder(dir){
  const ids=m.children.get(m.by.get(active).parent),i=ids.indexOf(active),other=ids[i+dir];if(!other)return;
  const data=m.nodes.slice(),a=data.findIndex(o=>o.id===active),b=data.findIndex(o=>o.id===other);
  [data[a],data[b]]=[data[b],data[a]];write(data,active)
 }
 function remove(){
  const node=m.by.get(active),branch=m.sub(active);
  overlay(T('删除节点','Delete topic'),'<h4>'+E(node.name)+'</h4>'+hint(T('仅删除地图内容。保留题库和作答记录，关闭地图前可撤销。','Questions and attempts stay intact. Undo before closing this map.'))+
   (branch.length>1?checkD('kmSub',T('同时删除分支，共 ','Remove whole branch · ')+branch.length+T(' 个节点',' topics')):'')+
   '<div class="km-submit">'+btn('dismiss',T('取消','Cancel'))+btn('apply',T('确认删除','Delete'),'','','danger')+'</div>',()=>{
    const gone=new Set($('#kmSub',sheet)?.checked?branch:[active]);
    const rest=m.nodes.filter(o=>!gone.has(o.id)).map(o=>gone.has(o.parent)||o.prereq.some(k=>gone.has(k))?
     {...o,parent:gone.has(o.parent)?node.parent:o.parent,prereq:o.prereq.filter(k=>!gone.has(k)),updatedAt:now()}:o);
    write(rest,node.parent)
   })
 }
 function preview(add,title){
  if(!add.length){dismiss();return note(T('没有新增考点，请先录入题目或选择模板','No new topics. Add questions or choose a template.'))}
  const parent=new Map([...m.nodes,...add].map(n=>[n.id,n.name]));
  overlay(title,hint(T('将新增 ','Add ')+add.length+T(' 个节点，不覆盖原有内容。',' topics without replacing existing content.'))+
   '<ol class="km-preview">'+add.slice(0,50).map(n=>'<li>'+E([parent.get(n.parent),n.name].filter(Boolean).join(' › '))+'</li>').join('')+'</ol>'+
   (add.length>50?hint(T('仅预览前 50 项','First 50 shown')):'')+
   '<div class="km-submit">'+btn('dismiss',T('取消','Cancel'))+btn('apply',T('添加到地图','Add to map'),'plus','','solid')+'</div>',
   ()=>write(m.nodes.concat(add),add[0].id))
 }
 function offerBank(){
  const seen=new Map(),duplicates=[];
  for(const n of m.nodes.filter(n=>n.kind170)){
   const k=origin171(n);
   if(seen.has(k))duplicates.push(hint(seen.get(k).name+' + '+n.name+' · '+n.match170));
   else seen.set(k,n)
  }
  const proceed=()=>preview(bank(m),paper?T('仅本卷 · ','Paper · ')+m.questions.size:T('从题库整理','From bank'));
  if(!duplicates.length)return proceed();
  overlay(T('同源合并预览','Duplicate preview'),duplicates.join('')+hint(T('仅预览。两个节点的笔记、公式和前置关系均保留。','Preview only. Both nodes retain notes, formulas and prerequisites.'))+btn('apply',T('查看新增项','Preview additions')),proceed)
 }
 // Share an allowlist. Never serialize the source node, IDs or dependency graph here.
 function paperNodes181(notes=false){
  const keep=new Set(),direct=new Set(),allMap=notes?model(m.nodes):null;
  for(const n of m.nodes){
   if(!m.info.get(n.id).ids.size)continue;
   if(n.questions.length&&!n.questions.some(k=>m.questions.has(k)))continue;
   direct.add(n.id);
   for(const id of m.path(n.id))keep.add(id)
  }
  const ids=new Map(m.ordered.filter(k=>keep.has(k)).map((k,i)=>[k,'n'+(i+1)]));
  return [...ids].map(([k,id])=>{
   const n=m.by.get(k),out={id,name:n.name,parent:ids.get(n.parent)||'',questions:[],prereq:[]};
   if(notes&&direct.has(k)&&!n.questions.some(v=>!m.questions.has(v))&&
      [...allMap.info.get(k).ids].every(v=>m.questions.has(v))){
    if(n.note)out.note=n.note;
    if(n.formula)out.formula=n.formula
   }
   return out
  })
 }
 function export181(type){
  const full=type==='backup181',scope=paper&&!full;
  const list=scope?paperNodes181():m.nodes;
  if(!list.length)return note(T('本卷暂无可分享的关联节点','No linked topics on this paper'));
  const name=full?T('备份全库地图','Back up all topics'):T('分享本卷大纲','Share paper outline');
  const count=nodes=>nodes.filter(n=>n.note).length;
  const outside=paper?list.length!==paperNodes181().length||qD().some(q=>!m.questions.has(q.id)):groups60().length>1;
  const stats=nodes=>nodes.length+T(' 个节点 · ',' topics · ')+count(nodes)+T(' 条笔记',' notes');
  overlay(name,hint(full?T('全部层级、笔记、公式和关联编号。','All branches, notes, formulas and IDs.')+
   (outside?T('包含其他试卷内容。','Includes other papers.'):T('范围为全库，可能包含独立笔记。','Includes standalone notes.')):
   T('仅包含本卷相关标题和上级，不含题目编号。','Only this paper’s titles and ancestors. No question IDs.'))+
   '<p id="exportCount181">'+E(stats(list))+'</p>'+
   (full?'<label class="xcheck"><input type="checkbox" id="full181">'+T('确认导出全库地图','Confirm full backup')+'</label>':
    type==='json'?'<label class="xcheck"><input type="checkbox" id="notes181">'+T('包括笔记和公式（不含跨卷共享节点的笔记和公式）','Include notes and formulas for exclusive topics')+'</label>':'')+
   btn('apply',T('导出','Export')+' '+(full?'JSON':type.toUpperCase()),'export','','solid'),()=>{
    if(full&&!$('#full181',sheet).checked)return;
    const nodes=scope?paperNodes181(!!$('#notes181',sheet)?.checked):m.nodes;
    dismiss();
    const file='CampusDesk-'+(full?'all-':'paper-')+today();
    if(type==='outline')return download(file+'.md',outline181(model(nodes,paper)),'text/markdown');
    if(type==='svg'||type==='png'){
     const scoped=model(nodes,paper);
     return exportImage(scoped,layout(scoped,'',new Set(),view!=='tree'),false,type==='png')
    }
    download(file+'.json',JSON.stringify({format:'campusdesk.map.1',nodes}),'application/json')
   });
  const confirm=$('#full181',sheet),include=$('#notes181',sheet),apply=$('[data-km=apply]',sheet);
  if(confirm){apply.disabled=true;confirm.onchange=()=>apply.disabled=!confirm.checked}
  if(include)include.onchange=()=>$('#exportCount181',sheet).textContent=stats(paperNodes181(include.checked))
 }
 function outline181(data){
  return data.ordered.map(k=>'  '.repeat(data.depth.get(k))+'- '+data.by.get(k).name.replace(/[\r\n]+/g,' ')).join('\n')
 }
 function menu(){
  const menuRows=[
   ['bank',T('从题库整理','From bank'),'bank'],['templates',T('选择模板','Templates'),'box'],
   ['relations',relations?T('隐藏前置线','Hide dependencies'):T('显示前置线','Show dependencies'),'link'],
   ['trend',T('考点趋势','Topic trends'),'tree'],['ai',T('AI 整理考点','AI topics'),'map'],
   ['import',T('导入地图','Import'),'file'],['json',paper?T('分享本卷大纲','Share outline'):T('备份全库地图','Full backup'),'export'],
   ...(paper?[['backup181',T('备份全库地图','Full backup'),'export']]:[]),['outline',T('导出大纲','Markdown'),'list'],
   ['png',T('导出 PNG','Save PNG'),'export'],['svg',T('导出 SVG','Save SVG'),'export'],['help',T('操作指南','Map guide'),'help'],['manual',T('全功能说明书','User guide'),'note']
  ];
  overlay(T('地图工具','Map tools'),'<div class="km-menu">'+menuRows.map(([k,label,ico])=>btn(k,label,ico,'','',!m.nodes.length&&['json','outline','png','svg'].includes(k)?'disabled':'')).join('')+'</div>'+
   hint(paper?T('本卷分享、图片和大纲仅含关联层级。全库备份包含所有笔记和关联。','Shares, images and outlines use this paper. Backups include all notes and links.'):T('图片导出已展开分支，大纲含全库标题。备份含全部笔记和关联。','Images use expanded branches. Outlines contain all titles. Backups include all notes and links.')))
 }
 function importMap(){
  overlay(T('导入地图','Import map'),hint(T('选择地图 JSON 或 Markdown 列表。也可粘贴大纲，每行以「- 」开头，每层缩进两个空格。','Select map JSON or a Markdown list. You can also paste a list with "- " and two spaces per level.'))+
   '<input id="kmFile" type="file" accept=".json,.md,.txt">'+areaD('kmText',T('粘贴大纲','Paste outline'),'',7)+
   '<div class="km-submit">'+btn('apply',T('预览导入','Preview'),'arrow','','solid')+'</div>',async()=>{
    const file=$('#kmFile',sheet).files[0],original=sheet;
    if(file?.size>4194304)throw Error(T('文件超过 4 MB','File exceeds 4 MB'));
    const raw=file?await file.text():valD('kmText');
    if(original===sheet&&current===session)preview(readMap(raw),T('导入预览','Import preview'))
   });
  const input=$('#kmText',sheet);
  input.placeholder='- '+T('数学','Math')+'\n  - '+T('导数','Derivative');
  input.spellcheck=false;
  // Avoid thousands of separate editing operations when pasting a long outline.
  input.onpaste=e=>{
   const text=e.clipboardData?.getData('text/plain');
   if(!text||text.length<4096)return;
   e.preventDefault();
   if(text.length+input.value.length-(input.selectionEnd-input.selectionStart)>4194304)return note(T('文件超过 4 MB','File exceeds 4 MB'));
   input.setRangeText(text,input.selectionStart,input.selectionEnd,'end')
  }
 }
 function transform(){
  const world=$('.km-world',viewport);if(!world)return;
  const w=viewport.clientWidth,h=viewport.clientHeight;
  tx=Math.max(60-g.width*z,Math.min(w-60,tx));ty=Math.max(60-g.height*z,Math.min(h-60,ty));
  world.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';
  const label=$('.km-zoom span',controls);if(label)label.textContent=Math.round(z*100)+'%';
  const rect=$('.km-frame',mini);if(!rect)return;
  for(const [k,v] of Object.entries({x:-tx/z,y:-ty/z,width:w/z,height:h/z}))rect.setAttribute(k,v);
  mini.hidden=g.width*z<=w&&g.height*z<=h
 }
 function fit(readable=false){
  if(!g||!m.nodes.length||view==='list')return;
  const w=viewport.clientWidth,h=viewport.clientHeight;
  z=Math.min(1.15,Math.max(1,w)/g.width,Math.max(1,h-44)/g.height);
  tx=(w-z*g.width)/2;ty=(h-44-z*g.height)/2;if(readable&&z<.71&&g.pos.has(active))locate();else transform()
 }
 function locate(){
  if(view==='list'){
   const item=$('.km-item.selected',viewport);if(item)item.scrollIntoView({block:'nearest'});return
  }
  const p=g.pos.get(active);if(!p)return;
  const w=viewport.clientWidth;
  const near=g.pos.get(p.parent) || g.pos.get(m.children.get(active)?.[0]);
  const pair=small()&&near&&z<.9;
  z=pair?Math.min(.9,Math.max(1,w-26)/(DX+BW)):Math.max(z,.88);
  tx=w/2-z*((pair?(p.x+near.x)/2:p.x)+BW/2);
  ty=(viewport.clientHeight-44)/2-z*(p.y+BH/2);transform()
 }
 function zoom(scale,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
  const to=Math.max(Math.min(.08,viewport.clientWidth/g.width,Math.max(1,viewport.clientHeight-44)/g.height),Math.min(2.6,z*scale));tx=x-(x-tx)*to/z;ty=y-(y-ty)*to/z;z=to;transform()
 }
 function searchChanged(){
  const rebuild=!!focus||fold.size>0;
  query=find.value.trim();filter=filterEl.value;focus='';expanded=false;cardLimit=6;
  const ids=search();if(ids.size&&(filter!=='all'||query))active=matches[0];
  if(rebuild||!m.nodes.length){draw(true);return}
  // The layout has not changed. Keep large maps mounted while typing.
  for(const el of all('.km-item',viewport)){
   const id=el.dataset.topic,selected=id===active;
   el.classList.toggle('dim',!!id&&!ids.has(id));
   if(el.classList.contains('selected')!==selected){
    el.classList.toggle('selected',selected);
    $('.km-node',el).setAttribute('aria-pressed',String(selected))
   }
  }
  drawChips();side();
  if(ids.size&&(filter!=='all'||query))locate();else fit(true)
 }
 function toggle(id){
  if(!id)return;
  if(fold.has(id))fold.delete(id);
  else{fold.add(id);if(m.path(active).includes(id))active=id}
  resetSearch();draw(true);remember()
 }
 function mapState(){
  return {id:active,name:m.by.get(active)?.name,paper,view,fold:[...fold],focus,filter,query,expanded,z,tx,ty,relations}
 }
 function start(list,errors){
  if(!list.length)return;
  const ongoing=practiceState().round;
  const begin=()=>{spec={type:errors?'错题重练':'专项练习'};return drill(list,mapState())};
  if(!ongoing?.ids?.length||ongoing.completed)return begin();
  overlay(T('还有未完成的练习','Practice in progress'),hint(ongoing.ids.length+T(' 题 · 进度和输入将一并保留',' questions · position and drafts will be kept'))+
   row(xn('keepRound180',T('继续原练习','Resume')),btn('apply',T('暂存并开始','Save & start'),'','','solid')),begin)
 }
 function organize(){
  overlay(T('编辑节点','Edit topic'),'<div class="km-actions">'+btn('edit',T('编辑内容','Edit details'),'edit')+
   btn('child',T('子主题','Child'),'plus')+btn('sibling',T('同级','Sibling'),'plus')+btn('link',T('前置','Prerequisite'),'link')+
   btn('up',T('上移','Move up'))+btn('down',T('下移','Move down'))+btn('delete',T('删除','Delete'),'','','danger')+'</div>')
 }
 function act(a,id){
  switch(a){
   case 'organize':return organize();
   case 'associate':edit(active);$('#nodeFind',sheet).focus();$('#nodeFind',sheet).scrollIntoView({block:'center'});break;
   case 'select':return select(id);
   case 'go':return select(id,true);
   case 'expand':expanded=!expanded;side();break;
   case 'undo':case 'redo':return undo(a);
   case 'view':view=id;expanded=false;draw(true);remember();break;
   case 'menu':return menu();
   case 'fold':return toggle(id);
   case 'allFold':
    fold=fold.size?new Set():new Set(m.ordered.filter(k=>m.children.get(k).length&&(k!==g.root||!m.children.get(k).some(c=>m.children.get(c).length))));
    if(fold.size&&!fold.has(active))active=focus||m.ordered[0];
    resetSearch();draw(true);if(!g.pos.has(active)){active=focus||m.ordered[0];draw()}remember();break;
   case 'clear':resetSearch();draw(true);break;
   case 'match':if(matches.length)select(matches[(matches.indexOf(active)+1)%matches.length],true);break;
   case 'fit':fit();break;
   case 'center':return locate();
   case 'minus':case 'plus':zoom(a==='plus'?1.2:1/1.2);break;
   case 'relations':relations=!relations;dismiss();draw();remember();break;
   case 'link':dismiss();linkFrom=linkFrom?'':active;expanded=false;side();drawChips();break;
   case 'cancelLink':linkFrom='';drawChips();break;
   case 'focus':case 'unfocus':
    focus=a==='focus'?active:'';fold.delete(active);expanded=false;resetSearch();draw(true);break;
   case 'up':case 'down':dismiss();reorder(a==='up'?-1:1);break;
   case 'new':return edit();
   case 'child':return edit('',active);
   case 'sibling':return edit('',m.by.get(active)?.parent);
   case 'edit':return edit(active);
   case 'delete':return remove();
   case 'bank':return offerBank();
   case 'templates':return overlay(T('选择模板','Templates'),templates().map(([name],i)=>btn('template',name,'map',i)).join(''));
   case 'template':return preview(fromTemplate(+id),T('模板预览','Preview'));
   case 'apply':return saveSheet?.();
   case 'dismiss':return dismiss();
   case 'question':return acts.detail110(id,null,{view:mapState(),node:m.by.get(active),ids:m.info.get(active).ids});
   case 'load':cardLimit+=20;side();break;
   case 'train':case 'errors':{
    const f=m.info.get(active);start([...(a==='errors'?f.wrong:f.ids)].map(k=>m.questions.get(k)),a==='errors');break
   }
   case 'trend':return paper?acts.history60(paper):acts.map60();
   case 'ai':return acts.ai130('map');
   case 'manual':return acts.manual170();
   case 'help':return overlay(T('地图操作','Map controls'),[
    T('拖动画布平移，滚轮或双指缩放。双击节点编辑。拖到另一个节点上可更改上级，手机也可在编辑中选择上级。','Drag to pan, scroll or pinch to zoom. Double-click to edit. Drop a node on a new parent or edit its parent.'),
    T('实线表示上下级，虚线箭头从前置知识指向当前节点。点「编辑 → 前置」后选择先学的节点，在编辑里取消勾选可解除。','Solid lines show hierarchy. Dashed arrows run from prerequisites to dependents. Choose Prerequisite, then the required topic. Uncheck in Edit to remove.'),
    T('先点画布中的节点。Tab 新增子主题，Enter 新增同级，F2 编辑，Delete 删除，方向键切换，Ctrl / ⌘ + Z 撤销，Shift + Ctrl / ⌘ + Z 重做。','Select a canvas topic. Tab adds a child, Enter a sibling. F2 edits, Delete removes, arrows navigate. Ctrl / ⌘ + Z to undo, add Shift to redo.'),
    T('熟练度沿用学习记录，至少三次有效判分才显示百分比。关闭地图会结束本次撤销历史。','Progress needs three graded attempts. Undo history ends when you leave the map.')
   ].map(hint).join('')+btn('manual',T('全功能说明书','User guide'),'note'));
   case 'import':return importMap();
   case 'backup181':return export181(a);
   case 'json':return export181(paper?a:'backup181');
   case 'outline':if(paper)return export181(a);dismiss();return download('CampusDesk-'+today()+'.md',outline181(m),'text/markdown');
   case 'png':case 'svg':if(paper)return export181(a);dismiss();return exportImage(m,g,relations,a==='png')
  }
 }
 let blockClick=0;
 listen(dlg,'click',async e=>{
  if(e.target===sheet){if(!saveSheet)dismiss();return}
  const b=e.target.closest('[data-km]');if(!b||b.disabled)return;
  if(performance.now()<blockClick&&viewport.contains(b))return;
  try{await act(b.dataset.km,b.dataset.key)}catch(err){note(err.message)}
 });
 listen(viewport,'dblclick',e=>{const b=e.target.closest('.km-node');if(b?.dataset.key)edit(b.dataset.key)});
 listen(find,'input',searchChanged);listen(filterEl,'change',searchChanged);
 listen(dlg,'keydown',e=>{
  if(e.isComposing)return;
  const k=e.key,mod=e.ctrlKey||e.metaKey;
  if(sheet){
   if(k==='Enter'&&((e.target.id==='nodeName')||mod)&&saveSheet){e.preventDefault();Promise.resolve(saveSheet()).catch(err=>note(err.message))}
   return
  }
  if(e.target===find&&k==='Enter'){e.preventDefault();act('match');return}
  if(e.target.closest('input,textarea,select,summary'))return;
  if(mod&&k.toLowerCase()==='f'){e.preventDefault();find.focus();find.select();return}
  if(mod&&['z','y'].includes(k.toLowerCase())){e.preventDefault();undo(e.shiftKey||k.toLowerCase()==='y'?'redo':'undo');return}
  if(!active||!viewport.contains(e.target))return;
  if(!e.shiftKey&&(k==='Tab'||k==='Enter')&&e.target.matches('.km-node[aria-pressed=true]')){
   e.preventDefault();act(k==='Tab'?'child':'sibling');return
  }
  if(k==='Delete'||k==='F2'){e.preventDefault();act(k==='F2'?'edit':'delete');return}
  if(k.startsWith('Arrow')){
   e.preventDefault();
   const ids=g.visible.filter(Boolean),i=ids.indexOf(active),n=m.by.get(active);
   const dest=k==='ArrowUp'?ids[i-1]:k==='ArrowDown'?ids[i+1]:k==='ArrowRight'?m.children.get(active)[0]:n.parent;
   if(dest){select(dest,true);$('.km-item.selected .km-node',viewport)?.focus({preventScroll:true})}
  }
 });
 listen(viewport,'wheel',e=>{
  if(view==='list'||!m.nodes.length)return;e.preventDefault();
  const r=viewport.getBoundingClientRect();zoom(Math.exp(Math.max(-.4,Math.min(.4,-e.deltaY*.002))),e.clientX-r.left,e.clientY-r.top)
 },{passive:false});
 const touches=new Map();let drag=null,pinch=null,hover=null;
 const clearDrag=()=>{hover?.classList.remove('drop');hover=null;drag=null;viewport.classList.remove('moving')};
 function point(e){const r=viewport.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 function pair(){
  const [a,b]=touches.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 listen(viewport,'pointerdown',e=>{
  if(view==='list'||!m.nodes.length||e.button!==0||e.target.closest('.km-fold'))return;
  const p=point(e);touches.set(e.pointerId,p);
  if(touches.size>=2){clearDrag();pinch=pair();viewport.setPointerCapture(e.pointerId);return}
  drag={...p,tx,ty,id:e.target.closest('.km-item')?.dataset.topic||'',moved:false}
 });
 listen(viewport,'pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  const p=point(e);touches.set(e.pointerId,p);
  if(touches.size>=2&&pinch){
   const to=pair();zoom(to.d/pinch.d,pinch.x,pinch.y);tx+=to.x-pinch.x;ty+=to.y-pinch.y;pinch=to;transform();return
  }
  if(!drag)return;
  const dx=p.x-drag.x,dy=p.y-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  drag.moved=true;viewport.setPointerCapture(e.pointerId);viewport.classList.add('moving');
  if(!drag.id){tx=drag.tx+dx;ty=drag.ty+dy;transform();return}
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.km-item');
  hover?.classList.remove('drop');hover=target&&target.dataset.topic!==drag.id?target:null;hover?.classList.add('drop')
 });
 function release(e){
  if(!touches.delete(e.pointerId))return;
  if(drag?.moved||pinch)blockClick=performance.now()+320;
  if(e.type==='pointerup'&&drag?.id&&hover&&drag.moved)move(drag.id,hover.dataset.topic);
  if(touches.size<2)pinch=null;clearDrag()
 }
 for(const event of ['pointerup','pointercancel'])listen(window,event,release);
 listen(mini,'click',e=>{
  const b=mini.getBoundingClientRect();tx=viewport.clientWidth/2-(e.clientX-b.left)*g.width*z/b.width;
  ty=viewport.clientHeight/2-(e.clientY-b.top)*g.height*z/b.height;transform()
 });
 if(resume){
  ({query,filter,focus,expanded,z,tx,ty}=resume);
  if(!m.by.has(focus))focus='';
  find.value=query;filterEl.value=filter;draw()
 }else{draw(true);if(wanted)locate()}
 return session
}
acts.map110=()=>openMap();
acts.keepRound180=()=>{close();openPractice()};
acts.restoreMap180=(_,b)=>{
 const v=b?.mapView||practiceState().round?.map180;
 if(v&&saveCurrentDraft())openMap(v.id,v.paper,v)
};
acts.node110=id=>openMap(id);
acts.edit110=id=>openMap().edit(id);
acts.from110=()=>openMap().bank();
acts.mapBack170=()=>current?.back();
})();
