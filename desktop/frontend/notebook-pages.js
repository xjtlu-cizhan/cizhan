(() => {
 const label = studyText, tag = esc;
 let view='全部', selected='', group='', batch=false, currentRows=[],offset70=0,signature70='';
 const picks=new Set();
 const previousEntries=mistakeEntries;
 mistakeEntries=()=>previousEntries().filter(r=>!r.q.binAt&&!(r.q.solved70>=r.last.at)&&!(r.q.notebookArchived>=r.last.at));
 const previousFilter=filteredMistakes;
 filteredMistakes=()=>previousFilter().filter(r=>(!group||r.q.notebookProject===group)&&(view==='全部'||(view==='待复习'?due(r):masteredQuestion(r.q))));
 const levels=['完全不会','比较模糊','基本掌握','基本掌握','熟练掌握'];
 const reviews=q=>q.notebookReviews||[];
 const lastReview=q=>reviews(q).at(-1);
 window.deskReviewDue=due;
 document.addEventListener('desk-notebook-list',()=>{selected='';batch=false;picks.clear()});
 document.addEventListener('desk-notebook-home',()=>{
   selected='';group='';batch=false;picks.clear();
   notebookFilter.subject='全部';notebookFilter.query='';
   view=mistakeEntries().some(due)?'待复习':'全部';
 });
 function due(row){
   const review=lastReview(row.q);
   return review && review.at >= row.last.at ? review.day <= today() : !masteredQuestion(row.q);
 }
 const field=(name,val)=>`data-${name}="${tag(String(val))}"`;
 const button=(name,val,text)=>`<button type="button" ${field(name,val)}>${tag(text)}</button>`;
 window.openNote160=id=>{selected=id;batch=false;render()};
 function detail(row){
   const {q,last}=row, review=lastReview(q);
   return `<section class="panel nb-page"><header>${button('nb-back','',label('‹ 返回列表','‹ Back'))}<h2>${label('错题详情','Question review')}</h2><details><summary>更多</summary>
   ${button('edit-mistake-tags',q.id,'编辑考点')}${button('nb-project',q.id,'设置项目')}${button('nb-reflect',q.id,'复盘 · 同考点练习')}${button('review-mistake',q.id,'重练本题')}</details></header>
   <p class="muted">${tag(practiceSubjectName(canonicalSubject(q.subject)))} · ${tag(q.notebookProject||'')} ${tag((q.knowledge||[]).join(' · '))}</p>
   <article><h3>题目</h3><p class="nb-stem">${tag(q.stem)}</p>${bankImages(q).map(src=>`<img class="question-image" src="${tag(src)}" alt="原题">`).join('')}
   ${q.code?`<pre>${tag(q.code)}</pre>`:''}${(q.options||[]).map(o=>`<p>${tag(o.id)}　${tag(o.text)}</p>`).join('')}</article>
   <details class="nb-card"><summary>我的错误答案</summary><p>${tag((last.answer||[]).join('、')||last.responseText||(last.ink50?'已提交手写答案':'尚未记录作答'))}</p></details>
   <details class="nb-card"><summary>正确答案与解析</summary>${supportHTML(q)}${button('nb-analysis',q.id,'添加解析图片或 PDF')}</details>
   <article><h3>这道题掌握了吗？</h3><div class="nb-rates">${[1,2,3,5].map(n=>button('nb-rate',n,levels[n-1])).join('')}</div>
   ${review?`<p class="muted">下次复习 · ${tag(review.day)}</p>${button('nb-next','','复习下一题')}`:''}</article>
   <details class="nb-card"><summary>复习记录 · ${reviews(q).length}</summary>${reviews(q).slice().reverse().map(r=>`<p>${tag(ScheduleCore.day(r.at))} · ${tag(r.rating)} → ${tag(r.day)}</p>`).join('')||'暂无复习记录'}</details></section>`;
 }
 notebookPanel=function(){
   let rows=mistakeEntries();
   const current=selected && rows.find(r=>r.q.id===selected);
   if(current)return detail(current);
   selected='';
   const sub=notebookFilter.subject, options=['全部',...new Set([...PRACTICE_SUBJECTS,...rows.map(r=>canonicalSubject(r.q.subject))])];
   rows=rows.filter(r=>sub==='全部'||canonicalSubject(r.q.subject)===sub);
   const groups=[...new Set(rows.map(r=>r.q.notebookProject).filter(Boolean))];
   if(group&&!groups.includes(group))group='';
   const query=notebookFilter.query.trim().toLowerCase();
   rows=rows.filter(({q})=>(!group||q.notebookProject===group)&&(!query||[q.stem,q.id,...q.knowledge||[]].join(' ').toLowerCase().includes(query))).sort((a,b)=>b.last.at-a.last.at);
   const sets=[rows,rows.filter(due),rows.filter(r=>masteredQuestion(r.q))], names=['全部','待复习','已掌握'];
   const visible=sets[names.indexOf(view)]||rows;currentRows=visible;
   const key70=JSON.stringify([view,group,sub,query]);
   if(key70!==signature70){signature70=key70;offset70=0}
   offset70=Math.min(offset70,30*Math.max(0,Math.ceil(visible.length/30)-1));
   return `<section class="panel nb-page"><header><h2>错题本</h2><details ${query||group?'open':''}><summary>搜索与筛选</summary><input data-nb-search type="search" placeholder="题干、考点或题号" value="${tag(notebookFilter.query)}">${button('nb-find','','搜索')}${query||group||sub!=='全部'?button('nb-clear','','清除筛选'):''}<label>项目<select data-nb-group><option value="">全部项目</option>${groups.map(v=>`<option ${v===group?'selected':''}>${tag(v)}</option>`).join('')}</select></label></details>
   <details><summary>更多</summary>${button('nb-batch','','批量管理')}<button id="studyPdf">导出错题</button></details></header>
   <label>学科 <select data-nb-sub>${options.map(v=>`<option value="${tag(v)}" ${v===sub?'selected':''}>${tag(v==='全部'?v:practiceSubjectName(v))}</option>`).join('')}</select></label>
   <nav class="nb-counts">${names.map((v,i)=>`<button data-nb-view="${v}" aria-pressed="${v===view}"><strong>${sets[i].length}</strong>${v}</button>`).join('')}</nav>
   ${batch?`<div><small>已选 ${picks.size} 题</small> ${button('nb-all','','全选当前列表')}${button('nb-group-set','','设项目')}${button('nb-print','','导出所选 PDF')}${button('nb-remove','','移出所选错题')}${button('nb-batch','','完成')}</div>`:''}
   <div>${visible.slice(offset70,offset70+30).map(({q,last})=>`<button class="nb-row" ${field(batch?'nb-pick':'nb-open',q.id)}><span>${batch?(picks.has(q.id)?'☑ ':'☐ '):''}${tag(q.knowledge?.[0]||(!/^(拍照题目|图片题目|[a-z0-9-]{24,})/i.test(q.stem)&&q.stem.slice(0,55))||q.subject+' · '+(q.number60?'第 '+q.number60+' 题':'图片题'))}</span><small>${tag(practiceSubjectName(canonicalSubject(q.subject)))} · ${tag(ScheduleCore.day(last.at))} · ${levels[window.levelShown50(q)-1]}</small><em>${due({q,last})?'待复习':masteredQuestion(q)?'已掌握':'已安排'}</em>${q.knowledge?.length?`<small>${tag(q.stem.slice(0,75))}</small>`:''}</button>`).join('')||'<p>当前范围暂无错题。</p>'}</div>
   ${window.pages70?.('nb',offset70,visible.length)||''}
   <footer>${studyCameraButton('mistake')}<button class="primary" data-shot="mistake">录入图片 / PDF</button></footer></section>`;
 };
 document.addEventListener('click',e=>{
   const b=e.target.closest('.nb-page button');if(!b)return;const d=b.dataset;
   if('nbOpen'in d){window.rememberPractice160?.();selected=d.nbOpen}
   else if('nbBack'in d){selected='';if(window.returnPractice160?.())return}else if('nbNext'in d){const next=filteredMistakes().find(r=>r.q.id!==selected&&due(r));selected=next?.q.id||'';if(!next)toast('当前范围已复习完成')}
   else if('nbPage'in d)offset70=window.pageOffset70(d.nbPage,currentRows.length)??offset70;
   else if('nbView'in d){view=d.nbView;picks.clear()}
   else if('nbClear'in d){notebookFilter.subject='全部';notebookFilter.query='';group='';view='全部';picks.clear()}
   else if('nbFind'in d){picks.clear();notebookFilter.query=b.parentElement.querySelector('input').value}
   else if('nbBatch'in d){batch=!batch;picks.clear()}
   else if('nbPick'in d){picks.has(d.nbPick)?picks.delete(d.nbPick):picks.add(d.nbPick)}
   else if('nbAll'in d){if(currentRows.every(r=>picks.has(r.q.id)))picks.clear();else currentRows.forEach(r=>picks.add(r.q.id))}
   else if('nbPrint'in d){if(!picks.size)return toast('请先选择题目');window.printSelected50(currentRows.filter(r=>picks.has(r.q.id)));return}
   else if('nbGroupSet'in d){if(!picks.size)return toast('请先选择题目');const name=prompt('项目名称，留空可移出项目');if(name==null)return;if(!commitStudy(s=>s.questions.filter(q=>picks.has(q.id)).forEach(q=>q.notebookProject=name.trim())))return;picks.clear();batch=false;group=''}
   else if('nbRemove'in d){if(!picks.size||!confirm('从错题本移出所选 '+picks.size+' 题？题库和历史作答会保留。'))return;
     if(!commitStudy(s=>s.questions.filter(q=>picks.has(q.id)).forEach(q=>q.notebookArchived=Date.now())))return;picks.clear();batch=false}
   else if('nbProject'in d){const q=state.questions.find(q=>q.id===selected),v=prompt('项目名称（留空取消归类）',q.notebookProject||'');if(v===null)return;commitStudy(s=>s.questions.find(q=>q.id===selected).notebookProject=v.trim())}
   else if('nbReflect'in d){document.querySelector('[data-nb-reflect]').dispatchEvent(new CustomEvent('notebook-reflection',{bubbles:true,detail:selected}));return}
   else if('nbAnalysis'in d){chooseStudyFile('.pdf,image/*',f=>screenshotImport('analysis',f,false,state.questions.find(q=>q.id===d.nbAnalysis)));return}
   else if('nbRate'in d){const n=+d.nbRate;if(!window.rateNote160(selected,n))return;
     toast('已安排 '+lastReview(state.questions.find(q=>q.id===selected)).day+' 复习')}
   else return;
   render();
 });
 document.addEventListener('change',e=>{if(e.target.matches('[data-nb-sub]')){notebookFilter.subject=e.target.value;group=''}else if(e.target.matches('[data-nb-group]'))group=e.target.value;else return;picks.clear();render()});
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-nb-search]'))e.target.parentElement.querySelector('[data-nb-find]').click()});
 const style=document.createElement('style');style.textContent='.nb-page{background:#f5f6f7!important;color:#253136!important;padding:16px}.nb-page header,.nb-page footer,.nb-rates,.nb-counts{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.nb-page header h2{margin-right:auto}.nb-page article,.nb-page .nb-card,.nb-page .nb-row{border:1px solid #d9dfdf;background:white;color:#253136;border-radius:12px;padding:14px;margin:12px 0;box-shadow:none}.nb-page .nb-row{display:grid;width:100%;text-align:left;grid-template-columns:1fr auto;gap:4px 12px;font-size:16px}.nb-row small{grid-column:1;color:#566666}.nb-row em{grid-column:2;grid-row:1;font-size:13px;color:#89551c}.nb-counts button{flex:1}.nb-counts strong{display:block;font-size:20px}.nb-counts [aria-pressed=true]{outline:2px solid #45776b}.nb-page footer{position:sticky;bottom:0;background:#f5f6f7;padding:10px 0;justify-content:center}.nb-page .nb-stem{white-space:pre-wrap;font-size:16px}.nb-rates button{flex:1}.nb-rates button:first-child{color:#983d34}.nb-rates button:last-child{color:#246448}';document.head.append(style);render();
})();
