// A paper remains one collection, whichever layout the learner chooses.
const paperPrefs70=()=>get('paper70',{pin:[],star:[]});
function pin70(key,id,b){
 const p=paperPrefs70(),active=!p[key].includes(id);
 p[key]=active?[id,...p[key]]:p[key].filter(v=>v!==id);put('paper70',p);
 b.setAttribute('aria-pressed',String(active));
 b.textContent=(active?'已':'')+(key==='pin'?'置顶':'收藏');
 $('#paperSearch60')?.dispatchEvent(new Event('input'))
}
acts.pin70=(id,b)=>pin70('pin',id,b);
acts.star70=(id,b)=>pin70('star',id,b);
function setFlags70(id){
 const p=paperPrefs70();
 return ['pin','star'].map(k=>'<button data-x="'+k+'70" data-id="'+E(id)+'" aria-pressed="'+p[k].includes(id)+'">'+(p[k].includes(id)?'已':'')+(k==='pin'?'置顶':'收藏')+'</button>').join('')
}
let activeWork;
function workMode70(id){
 const nav=$('.setHead52',dlg),cards=all('[data-task52]',dlg),index=new Map(state.questions.map(q=>[q.id,q]));
 nav.insertAdjacentHTML('beforeend','<div class="modes70">'+['整卷','逐题','分屏'].map((title,i)=>xn('view70',title,i)).join('')+'</div>');
 cards.forEach((c,i)=>{
  const question=document.createElement('div'),answer=document.createElement('div');
  question.className='prompt70';answer.className='answer70';
  const first=$('.xchoice,textarea',c);
  while(c.firstChild&&c.firstChild!==first)question.append(c.firstChild);
  answer.append(...c.childNodes);c.append(question,answer);
  const q=index.get(c.dataset.task52);
  answer.insertAdjacentHTML('beforeend','<details><summary>查看答案与解析</summary><p>'+tex50(q.answer?.join('、')||'暂无答案')+'</p><p>'+tex50(questionGuidance(q).explanation)+'</p>'+images52(solutionPictures(q))+'</details>');
  maskImages70(question,q);
 });
 const bottom=$('.setBottom52',dlg);
 bottom.insertAdjacentHTML('beforebegin','<div class="turn70">'+xn('move70','‹ 上一题','-1')+'<b></b>'+xn('jumpCard','答题卡')+xn('move70','下一题 ›','1')+'</div>');
 const turn=$('.turn70',dlg);
 const key='position100.'+id,prev=get(key,{});
 let pos=Math.max(0,cards.findIndex(c=>c.dataset.task52===prev.qid)),layout=0;
 const timer=document.createElement('time');$('.xtop h2',dlg).after(timer);
 const ranges=prev.ranges||[];let since=now(),stopped=false;
 const record=()=>{
  if(stopped)return;
  const t=now();
  if(t>since){
   const last=ranges.at(-1);
   if(last&&last.end===since)last.end=t;else ranges.push({start:since,end:t})
  }
  since=t;try{put(key,{qid:cards[pos].dataset.task52,ranges});if(get('lastSet61')!==id)put('lastSet61',id)}catch{note(saveError160());return false}return true;
 };
 const tick=()=>{
  const ms=ranges.reduce((s,r)=>s+r.end-r.start,0)+now()-since;
  timer.textContent=(pos+1)+' / '+cards.length
 };
 activeWork={record,stop(){record();stopped=true;return ranges}};
 const interval=setInterval(()=>{if(!document.hidden){if(now()-since>=4000)record();tick()}},1000);
 window.addEventListener('pagehide',record);
 const visibility=()=>{if(document.hidden)record();else since=now()};
 document.addEventListener('visibilitychange',visibility);


 const draw=()=>{
  dlg.classList.toggle('single70',layout!==0);dlg.classList.toggle('split70',layout===2);
  all('[data-x=view70]',dlg).forEach((b,i)=>b.setAttribute('aria-pressed',String(layout===i)));
  for(const [i,c] of cards.entries()){
   c.hidden=layout!==0&&i!==pos;
   $('#jump52-'+i,dlg).classList.toggle('current',layout!==0&&i===pos)
  }
  $('b',turn).textContent=(pos+1)+' / '+cards.length;
  $('button',turn).disabled=pos===0;turn160(cards,pos,turn,id,layout)
 };
 acts.view70=n=>{layout=+n;put('layout70',layout);draw()};
 acts.jump52=n=>{if(!cards[+n])return;pos=+n;draw();record();tick();cards[pos].scrollIntoView({block:'start'})};
 acts.move70=n=>acts.jump52(pos+Number(n));
 dlg.querySelector('.xbody').addEventListener('focusin',e=>{const c=e.target.closest('[data-task52]');if(c){pos=+c.dataset.index;turn160(cards,pos,turn,id,layout);record();tick()}});
 layout=Number(get('layout70',1));draw();tick();
 if(prev.qid)cards[pos].scrollIntoView({block:'start'});
 onClose=()=>{activeWork?.stop();activeWork=null;clearInterval(interval);window.removeEventListener('pagehide',record);document.removeEventListener('visibilitychange',visibility);delete acts.move70;delete acts.view70;delete acts.jump52}
}
function analysis70(rows){
 const graded=rows.filter(graded60),lost=rows.filter(a=>['wrong','blank'].includes(a.result)),slow=rows.filter(a=>a.elapsed>120000);
 const weaknesses=new Map();
 for(const a of lost){const q=queryQ(a.questionId);if(q)for(const t of topics(q))weaknesses.set(t,(weaknesses.get(t)||0)+1)}
 const key=[...weaknesses].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([s,n])=>s+' × '+n).join('、');
 const boxes=rows.map((a,i)=>'<button class="result70 '+(['correct','wrong','blank'].includes(a.result)?a.result:'pending')+'" data-x="locate70" data-id="'+i+'">'+(i+1)+({correct:' ✓',wrong:' ×',blank:' —'}[a.result]||' ?')+'</button>').join('');
 return '<section class="analysis70"><h3>复盘清单</h3>'+resultSummary(rows)+hint('已判正确率 '+accuracy60(graded)+' · 失分或未答 '+lost.length+' 题'+(rows.some(a=>Number.isFinite(a.elapsed))?' · 超过 2 分钟 '+slow.length+' 题':''))+
 (key?hint('优先回顾 '+key):'')+'<div class="xanswers">'+boxes+'</div>'+hint('✓ 正确　× 答错　— 未答　? 待自评')+
 row(...slow.map(a=>xn('locate70','第 '+(rows.indexOf(a)+1)+' 题 · '+Math.round(a.elapsed/1000)+' 秒',rows.indexOf(a))),xn('aiWeak70','分析薄弱点'))+'</section>'
}
acts.locate70=i=>{
 const el=all(mode==='result'?'.xbody>details.xbox':'.xbody>[data-review70]',dlg)[+i];
 if(el){if(el.matches('details'))el.open=true;el.scrollIntoView({block:'start'})}
};
acts.aiWeak70=()=>{
 const list=mapRows60().filter(r=>r.a.length).slice(0,12).map(r=>r.k+' · '+r.a.length+' 次 · '+accuracy60(r.a));
 if(!list.length)return note('完成几道已判分的题后再试。');
 if(confirm('将向已配置的 AI 发送最多 12 个学科考点名称、作答次数及正确率，继续？'))return aiRead('根据以下全库考点统计列出最需要复习的三项和可操作的练习计划。样本不足时明确说明。',list.join('\n'))
};
function updateArchive70(q,a,prior){
 if(a.result==='wrong'){delete q.solved70;return}
 if(a.manual||a.result!=='correct'||!get('auto70',true)||uncertain80(a))return;
 const dates=new Set([day(a.at)]);
 for(const p of [...prior].sort((x,y)=>y.at-x.at)){
  if(p.at>a.at){if(p.result==='wrong')return;continue}
  if(p.result==='wrong'){
   if(dates.size>=3&&day(p.at)<day(a.at))q.solved70=a.at;
   return
  }
  if(!p.manual&&p.result==='correct'&&!uncertain80(p))dates.add(day(p.at))
 }
}
acts.archive70=()=>{
 const solved=state.questions.filter(q=>q.solved70&&!q.binAt&&!(q.notebookArchived>=q.solved70));
 panel('错题归档','<label class="xcheck"><input type="checkbox" id="auto70" '+(get('auto70',true)?'checked':'')+'>跨 3 天独立答对自动归档</label>'+
 hint('同日只计一次，猜测和不确定不计。30 天后可抽查。再次答错会回到错题本。归档保留题目与历史，可随时恢复。')+
 row(xn('spot80','抽查到期归档'))+'<h3>已归档 '+solved.length+' 题</h3>'+solved.map(q=>'<article class="xbox"><small>'+day(q.solved70)+' · '+E(topics(q).join('、'))+'</small><p>'+E(q.stem.slice(0,140))+'</p>'+row(xn('unarchive70','恢复',q.id),xn('open50','重练',q.id))+'</article>').join(''),'archive70');
 $('#auto70').onchange=e=>put('auto70',e.target.checked)
};
acts.unarchive70=id=>{if(storeData(d=>{const q=d.questions.find(q=>q.id===id);delete q.solved70;markLevel(q,2,now(),'恢复归档');q.notebookReviews.at(-1).day=today();(d.questionReview??={})[id]='待复习'})){render();acts.archive70()}};
acts.weak70=()=>{
 const sub=$('[data-nb-sub]')?.value||'全部',errors=errors60().filter(r=>sub==='全部'||canonicalSubject(r.q.subject)===sub);
 const wrongs=new Map(),tries=new Map();
 for(const a of state.attempts)if(graded60(a)){
  tries.set(a.questionId,1+(tries.get(a.questionId)||0));
  if(a.result==='wrong')wrongs.set(a.questionId,1+(wrongs.get(a.questionId)||0))
 }
 const score=r=>3*Number(deskReviewDue(r))+Math.min(4,r.streak)+2*(wrongs.get(r.q.id)||0)/(tries.get(r.q.id)||1);
 const pick=errors.sort((a,b)=>score(b)-score(a)).slice(0,10).map(r=>r.q);
 panel('错题复习卷',hint(practiceSubjectName(sub)+' · 优先到期题、连续答错和错误率较高的题。每次最多 10 道。')+
 (pick.length?row(primary('drillWeak70','开始练习 · '+pick.length+' 题'),xn('printWeak70','无答案打印'),xn('saveWeak70','保存为新卷'))+
 pick.map((q,i)=>'<article class="xbox"><small>'+E(topics(q).join(' · '))+' · 错 '+(wrongs.get(q.id)||0)+' 次</small><p>'+(i+1)+'. '+E(q.stem.slice(0,90))+'</p></article>').join(''):hint('当前学科暂无错题。'))+row(xn('map60','知识点地图'),xn('aiWeak70','AI 分析薄弱点')),'weak70');
 acts.drillWeak70=()=>run60(pick,true);
 acts.printWeak70=()=>print50(pick,'错题复习 · '+today());
 acts.saveWeak70=()=>{
  const g={id:uid(),name:'错题复习 · '+today(),folder:'复习卷'};
  if(!confirm('复制 '+pick.length+' 道题到新卷，保留原题组和历史记录？'))return;
  if(storeData(d=>{for(const [i,q] of pick.entries()){
   const copy={id:uid(),set52:g,order60:i,number60:i+1};
   for(const k of ['subject','type','stem','options','answer','explanation','knowledge','images','answerImages','status','points60','code','origin60','masks70'])copy[k]=structuredClone(q[k]);
   copy.images=structuredClone(bankImages(q));copy.answerImages=structuredClone(solutionPictures(q));d.questions.push(copy)
  }})){render();acts.manage60(g.id)}
 };
 onClose=()=>{delete acts.drillWeak70;delete acts.printWeak70;delete acts.saveWeak70}
};
function blocks70(boxes,i){
 return (boxes||[]).filter(m=>m.i===i).map(m=>'<span class="block70" style="left:'+100*Number(m.x)+'%;top:'+100*Number(m.y)+'%;width:'+100*Number(m.w)+'%;height:'+100*Number(m.h)+'%"></span>').join('')
}
function maskImages70(root,q){
 if(!q.masks70?.length)return;
 const images=bankImages(q);
 for(const img of all('img.question-image',root)){
  const i=images.indexOf(img.getAttribute('src'));if(i<0||img.closest('.covered70'))continue;
  const layer=blocks70(q.masks70,i);if(!layer)continue;
  const div=document.createElement('div');div.className='covered70';
  img.before(div);div.append(img);div.insertAdjacentHTML('beforeend',layer)
 }
}
acts.mask70=id=>{
 const q=queryQ(id),images=bankImages(q);
 let masks=structuredClone(q.masks70||[]);
 const d=dialog50('遮挡答案',hint('在图片上拖出方框，可多次框选。不修改原图。')+images.map((src,i)=>'<div class="covered70 edit70" data-image70="'+i+'"><img src="'+E(src)+'" alt="题图"><div></div></div>').join('')+
 '<div class="xrow"><button id="unmask70">撤销一块</button><button id="clearMask70">清空</button><button class="primary" id="saveMask70">保存遮挡</button></div>');
 const draw=()=>all('.edit70',d).forEach((el,i)=>$('div',el).innerHTML=blocks70(masks,i));
 draw();
 for(const [i,el] of all('.edit70',d).entries()){
  let first=null;
  const point=e=>{const r=el.getBoundingClientRect(),unit=x=>Math.min(1,Math.max(0,x));return [unit((e.clientX-r.left)/r.width),unit((e.clientY-r.top)/r.height)]};
  el.onpointerdown=e=>{if(!e.isPrimary)return;el.setPointerCapture(e.pointerId);first=point(e);masks.push({i,x:0,y:0,w:0,h:0})};
  el.onpointermove=e=>{if(!first||!e.isPrimary)return;const [a,b]=first,[x,y]=point(e);masks[masks.length-1]={i,x:Math.min(a,x),y:Math.min(b,y),w:Math.abs(a-x),h:Math.abs(b-y)};draw()};
  el.onpointerup=el.onpointercancel=e=>{if(!first)return;first=null;if(masks.at(-1).w<.01||masks.at(-1).h<.01)masks.pop();draw()}
 }
 $('#unmask70',d).onclick=()=>{masks.pop();draw()};
 $('#clearMask70',d).onclick=()=>{masks=[];draw()};
 $('#saveMask70',d).onclick=()=>{if(storeData(s=>s.questions.find(v=>v.id===id).masks70=masks)){d.close();render();toast('遮挡已保存')}}
};
acts.flip70=()=>{
 const pool=bookWords().filter(w=>wordGloss(w)&&!masteredWord(w));
 const ids=wordShuffle(pool).slice(0,10).map(wordKey);
 let i=0,known=0,direction=get('flip70',0),busy=false;
 if(!ids.length)return note('词本中暂无可练习的单词');
 const next=()=>{
  busy=false;
  if(i===ids.length)return panel('本轮小结','<div class="recall70"><h2>'+known+' / '+ids.length+' 已认识</h2>'+hint('还需巩固 '+(ids.length-known)+' 个，已安排复习。')+'</div>'+row(primary('flip70','再学一组'),xn('day70','今日成果')));
  const w=wordV2(ids[i]),back=direction===1||direction===2&&i%2===1;
  kind='flash';
  panel('双向闪卡','<div class="modes70">'+['英译中','中译英','交替'].map((v,n)=>xn('flipWay70',v,n,direction===n?'primary':'')).join('')+'</div>'+
   '<progress value="'+i+'" max="'+ids.length+'"></progress><div class="recall70"><small>'+(i+1)+' / '+ids.length+'</small><h2>'+E(back?wordGloss(w):w.word)+'</h2>'+
   '<div id="answer70">'+primary('flipShow70','查看答案')+'</div></div>'+
   '<div class="rate70">'+xn('flipRate70','忘记',1)+xn('flipRate70','不确定',2)+primary('flipRate70','认识',3)+'</div>','flip70');
  acts.flipShow70=()=>{$('#answer70').innerHTML=wordInfo(w)}
 };
 acts.flipWay70=n=>{direction=+n;put('flip70',direction);next()};
 acts.flipRate70=n=>{if(busy)return;busy=true;if(!rate(wordV2(ids[i]),+n)){busy=false;return}if(+n===3)known++;i++;next()};
 next()
};
acts.words70=id=>{
 const qs=members52(id),freq=new Map();
 for(const q of qs)for(const k of english(qtext(q)))freq.set(k,(freq.get(k)||0)+1);
 const list=[...freq.keys()].filter(k=>!wordV2(k)?.savedWord&&!(wordV2(k)&&masteredWord(wordV2(k)))).sort((a,b)=>Number(!!lex(b))-Number(!!lex(a))||freq.get(b)-freq.get(a)).slice(0,100);
 panel('试卷生词',hint('从题干和选项提取，优先显示有离线释义的词。图片题请先识别题干。')+
 list.map((k,i)=>'<div class="xline"><label class="xcheck"><input type="checkbox" data-word70="'+i+'" '+(lex(k)?'checked':'')+'>'+E(k)+'</label><small>'+E(lex(k)?.[0]||'待补释义')+'</small></div>').join('')+
 '<div class="xsticky">'+row(xn('manage60','返回试卷',id),list.length?primary('saveWords70','加入词本'):'')+'</div>','words70');
 acts.saveWords70=()=>addWords(all('[data-word70]:checked',dlg).map(b=>list[+b.dataset.word70]).map(k=>[k,lex(k)?.[0]||'']),qs[0].set52.name+' · 生词')
};
