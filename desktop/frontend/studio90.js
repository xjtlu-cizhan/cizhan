// Presentation only. Existing actions own persistence, drafts, scoring and imports.
window.starredPapers90=()=>paperPrefs70().star;
const t90=studyText;
const hills90=`<svg class="hills90" aria-hidden="true" viewBox="0 0 300 180" preserveAspectRatio="xMaxYMax slice">
 <circle cx="215" cy="60" r="28" fill="#ffe6a5"/>
 <path d="M60 138Q110 66 141 88T197 96Q255 56 300 70V180H60" fill="#87d8bd" opacity=".64"/>
 <path d="M45 154Q121 93 165 110T253 93L300 75V180H45" fill="#47af99"/>
 <path d="M0 180Q100 120 176 131T300 104V180" fill="#158b79"/>
 <path d="M130 180Q188 151 220 156T300 127V180" fill="#09685c"/>
 <path d="M140 180Q154 163 192 155T196 140Q163 134 205 128Q184 135 202 138Q231 148 196 156T168 180" fill="#c9f8db"/>
 <g fill="none" stroke="#e9fff6" stroke-width="1.7" stroke-linecap="round"><path d="M130 53q5 0 8 5q2-6 9-8M151 40q4 0 6 4q2-4 7-5"/></g>
 <g fill="#06584e"><path d="M271 68l-12 27h6l-13 22h10l-13 23h44l-14-23h10l-13-22h6z"/><path d="M241 101l-9 19h5l-10 18h7l-9 15h32l-10-15h7l-9-18h5z"/></g></svg>`;
function home90(main){
 const plan=$('.xplan',main), tiles=$('.cd-tiles',main);
 const {v,active,goals,percent,streak}=progress();
 const intro=$('.resume61',main);
 if(plan){
  const action=$('.xline button',plan);
  const resume=$('[data-x=resume]',plan);
  const hero=document.createElement('div');hero.className='hero90';
  hero.innerHTML=hills90+'<div><small>'+t90('今日进度','Today')+'</small><strong>'+percent+'%</strong><p>'+t90('专注 '+v[4]+' 分钟　·　连续 '+streak+' 天',v[4]+' min · '+streak+' day streak')+'</p></div>';
  if(!intro&&resume&&percent<100)hero.append(resume);
  else hero.append(action);
  $('.xline',plan).replaceWith(hero);
  const tasks=$('.xtasks',plan);
  tasks.className='tasks90';tasks.removeAttribute('style');
  const titles=t90(['学习新词','复习单词','刷题练习','错题复习','专注计时'],['New words','Review words','Practice','Mistakes','Focus']);
  tasks.innerHTML='<div class="section90"><strong>'+t90('今日任务','Daily tasks')+'</strong></div>'+active.map(i=>
   '<button data-x="goal" data-id="'+i+'"><i>'+ico61(v[i]>=goals[i]?'check':['words','undo','practice','notes','clock'][i])+'</i><b>'+titles[i]+'</b><progress max="'+goals[i]+'" value="'+v[i]+'"></progress><span>'+v[i]+' / '+goals[i]+'</span>'+ico61('right',16)+'</button>').join('');
  const links=$('.xrow',plan);
  $('.section90',tasks).append($('[data-x=prefs]',links));
  if(intro)hero.after(intro);
  if(!$('.xsprint',main)&&!ui().hide?.includes('sprint')){
   const exam=$('[data-x=sprint]',links);
   exam.innerHTML=ico61('schedule',18)+t90('添加考试计划','Plan an exam');
  }
  links.classList.add('links90');
 }
 $('.quick80',main)?.remove();
 for(const b of all('button[data-desk]',tiles)){
  $('.cd-art',b)?.remove();b.insertAdjacentHTML('afterbegin',ico61(b.dataset.desk,22))
 }
 const recent=$('.history70',main), fast=$('.fast61',main);
 if(recent&&fast)fast.before(recent);
 const side=document.createElement('div');side.className='side90';
 if(plan&&fast&&tiles&&!tiles.classList.contains('xhidden')&&(!ui().order||ui().order.join()===Object.keys(blocks).join())){
  plan.after(side);side.append(tiles);
  const sprint=$('.xsprint:not(.xhidden)',main);
  if(sprint)side.append(sprint);
  if(recent)side.append(recent);
  side.append(fast);
  side.insertAdjacentHTML('beforeend','<div class="center90">'+quickButton70('guide','stack',t90('学习中心','Study hub'),t90('资料、统计、成绩与计划','Materials, scores & plans'))+'</div>');
 }
}
function studio90(main,pb,nb,word,screen){
 const hub=$('.xhub');
 if(hub){hub.title=t90('学习中心','Study hub');hub.setAttribute('aria-label',hub.title);hub.innerHTML=ico61('stack',19)+'<span>'+hub.title+'</span>'}
 if($('.cd-tiles',main))home90(main);
 const dock=$(':scope > .dock61',main), rail=$('.rail80',main);
 if(dock&&rail){
  if(nb){
   const review=$('[data-x=review60]',dock),due=mistakeEntries().filter(deskReviewDue).length;
   review.className='review90';review.innerHTML=ico61('notes',24)+'<span><strong>'+t90('今日待复习 '+due+' 题',due+' due today')+'</strong><small>'+t90('全部学科','All subjects')+'</small></span><b>'+t90('开始复习','Review')+'</b>';
   dock.before(review);dock.style.setProperty('--n',3);
   $('header details:last-child',nb).append(...rail.children);rail.remove()
  }else if(pb){
   const menu=$('header details',pb);
   menu.append($('[data-x=inbox80]',rail),$('[data-x=draft80]',rail));
   rail.className='pair90';const actions=$('.actions61',pb);if(!actions.hidden)actions.prepend(rail);
   const active=$('[data-view90][aria-pressed=true]',pb).dataset.view90;
   if(active==='2'){
    const start=$('[data-pb-start]',pb);
    if(start)start.textContent=t90('练习收藏','Study saved');
    const empty=$('.cd-empty',pb);
    if(empty)empty.textContent=t90('暂无匹配的收藏。可以在「我的试卷」中收藏试卷，也可以在答题时收藏单题。','No matches. Save a paper or a question to find it here.')
   }
   const map=new Map();
   for(const q of state.questions)if(q.set52&&!q.binAt)map.set(q.id,window.paperLinks(q).map(g=>g.id));
   const stats=new Map();
   for(const a of state.attempts){
    if(!graded60(a))continue;for(const id of map.get(a.questionId)||[]){
    if(!stats.has(id))stats.set(id,[]);
    stats.get(id).push(a)}
   }
   for(const card of all('.setCard',pb)){
    const rows=stats.get(card.dataset.id);
    if(rows)$('small',card).textContent+=' · '+t90('正确率 ','Accuracy ')+accuracy60(rows);
    $('.cd-num',card).innerHTML=ico61('stack',21)
   }
  }
 }
 if(word&&dock){
  const session=$('.cd-book-start',word);
  if(session){
   const cover=$('.cd-art',session);
   if(cover)cover.outerHTML='<div class="book90">'+ico61('words',32)+'<b>Aa</b></div>';
   const sub=$('.sub70',main);
   session.after(dock);if(sub)dock.after(sub);
  }
 }
 if(screen==='settings'){
  const search=$('.cd-settings-search',main);
  if(search){
   const box=document.createElement('div');box.className='prefs90';
   for(const [a,i] of [['prefs','settings'],['move80','data'],['privacy','undo'],['space60','stack'],['limits80','ai'],['updates','upload']]){
    const btn=$('.xtools [data-x="'+a+'"]',main);
    if(btn){btn.insertAdjacentHTML('afterbegin',ico61(i));box.append(btn)}
   }
   search.before(box);
   for(const group of all('.xtools',main))if(!group.children.length)group.remove()
  }
 }
}
