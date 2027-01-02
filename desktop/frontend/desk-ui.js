// Shared WebView layout for Android and Windows.
(() => {
  const tr=studyText, one=(s,root=document)=>root.querySelector(s);
  const paths={
    pdf:'M6 2h8l5 5v15H5V2zM14 2v6h5M8 13h8M8 17h5',
    target:'M20 12a8 8 0 1 1-8-8M16 12a4 4 0 1 1-4-4m0 4L22 2m-4 0v4h4',
    stack:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    undo:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 8v5l3 2',
    print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
    home:'M3 10 12 3l9 7v10H15v-6H9v6H3z',
    practice:'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h7 M9 12 18 3l3 3-9 9-4 1z M16 5l3 3',
    words:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    notes:'M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 18h16 M10 9l2 2 4-4',
    clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 1h6M12 8v5l3 2',
    chart:'M4 20V10m6 10V4m6 16v-7m5 7H2',
    weekly:'M3 20h18M3 4v16M6 14l5-6 4 3 6-7',
    schedule:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 9h18M8 2v4m8-4v4M8 13h2m4 0h2m-8 4h2',
    health:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 1 11 8 16 7-5 13-11 8-16ZM5 12h4l2-3 2 6 2-3h4',
    ai:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
    settings:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    scores:'M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v7m-5 0h10',
    arrow:'M4 12h15m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',right:'m9 6 6 6-6 6',
    more:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
    bell:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 21h4M12 3V2',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
    upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',camera:'M3 6h4l2-3h6l2 3h4v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    data:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
    check:'M4 13l5 5L20 6',filter:'M3 5h18M6 12h12m-9 7h6',search:'M16 16l5 5m-3-11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1'
  };
  function icon(name,size=20){return `<svg class="cd-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`}
  window.deskIcon61=icon;
  // Three original stationery drawings, with matching line weights.
  function draw(name){
    const art={
      practice:`<g transform="rotate(-12 62 58)"><rect x="27" y="14" width="64" height="80" rx="9" fill="#82ceb8"/><rect x="29" y="11" width="63" height="78" rx="9" fill="white"/><path d="M41 28h27M41 37h36M41 46h18M41 68h6l5 6 10-15" fill="none"/><path d="M41 55h35" opacity=".3"/></g><g transform="rotate(36 89 59)"><path fill="#ffe294" d="M83 28h14v58l-7 12-7-12z"/><path d="M83 81h14m-7 0V40m-7 0h14" fill="none"/><path d="M83 28v-4q0-4 4-4h6q4 0 4 4v4z" fill="white"/></g>`,
      words:`<g transform="rotate(14 72 54)"><rect x="42" y="15" width="64" height="78" rx="9" fill="#bbb6fa"/><path d="M59 28h31M59 36h24" fill="none"/></g><g transform="rotate(-10 54 54)"><rect x="18" y="19" width="67" height="76" rx="9" fill="#fff"/><path d="M30 68l12-31h4l12 31M34 58h20M72 52v16m0-8a7 8 0 1 0-14 0 7 8 0 1 0 14 0" fill="none"/><path d="M32 79h37" opacity=".46"/></g>`,
      notes:`<g transform="rotate(10 62 57)"><rect x="27" y="12" width="69" height="82" rx="8" fill="#ffc092"/><rect x="27" y="12" width="64" height="78" rx="8" fill="white"/><path d="M44 13v76M21 28h12m-12 16h12M21 60h12M21 76h12M54 30h25M54 40h18M54 50h22" fill="none"/><path d="M67 12v13l5-4 5 4V12" fill="#ffb78c"/></g><circle cx="89" cy="76" r="18" fill="#ffe1a3"/><path d="m81 76 6 6 11-13" fill="none" stroke-width="3.5"/>`
    };
    return `<svg class="cd-art" aria-hidden="true" viewBox="0 0 128 110" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="66" cy="97" rx="45" ry="6" fill="currentColor" opacity=".09" stroke="none"/><path d="M11 17h10m-5-5v10m92-4h7m-3.5-3.5v7M112 88h6m-3-3v6"/><circle cx="10" cy="74" r="2" fill="currentColor" stroke="none"/>${art[name]}</svg>`
  }
  const modules={practice:'题库',words:'英语',notes:'错题本',clock:'计时',chart:'学习档案',scores:'成绩'};
  const core=['home','practice','words','notes'];
  const extraLinks=()=>['clock','schedule','plan','scores','stats','ai','health','data','settings'];
  const names=()=>({home:tr('今日','Today'),practice:tr('刷题','Practice'),words:tr('单词','Words'),notes:tr('错题','Mistakes'),plan:tr('学习计划','Planner'),stats:tr('学习统计','Statistics'),data:tr('数据管理','Data'),clock:tr('专注计时','Focus'),schedule:tr('课程表','Timetable'),weekly:tr('学习周报','Weekly report'),chart:tr('学习档案','Records'),scores:tr('考试成绩','Exam scores'),health:tr('健康记录','Health'),ai:tr('AI 助手','AI assistant'),settings:tr('设置','Settings'),more:tr('我的','Me'),bell:tr('提醒中心','Reminders')});
  let selectedPage='home';
  function navBtn(k) {
    const caption=({scores:tr('考试成绩','Scores'),ai:tr('AI 助手','AI help')})[k]||names()[k];
    const active=selectedPage===k||(k==='more'&&!core.includes(selectedPage));
    return `<button aria-label="${names()[k]}" title="${names()[k]}" class="cd-tab cd-${k}" data-desk="${k}" ${active?'aria-current="page"':''}>${icon(({plan:"list",stats:"chart"})[k]||k)}<span>${caption}</span></button>`;
  }
  function moreMenu(){
    const dlg=document.createElement('dialog');
    dlg.className='cd-sheet';
    dlg.innerHTML=`<div><h2>${names().more}</h2><button aria-label="${tr('关闭','Close')}" data-close-sheet>${icon('close')}</button></div><section>${extraLinks().map(navBtn).join('')}</section><small>Campus Desk · @@appVersion@@</small>`;
    document.body.append(dlg);
    dlg.addEventListener('close',()=>dlg.remove());
    dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('button'))dlg.close()});
    dlg.showModal();
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-desk]'); if(!target)return;
    e.preventDefault();
    const k=target.dataset.desk;
    if(k==='more')return moreMenu();
    if(['plan','stats','scores','data'].includes(k)&&!target.dataset.routeOnly){
      if(!saveCurrentDraft())return;
      if(k==='data')return one('#dataManagementGear')?.click();
      return window.studyAction(k);
    }
    if(k==='weekly'||k==='schedule'){const link=document.createElement('button');link.dataset[k==='schedule'?'ttOpen':'wsOpen']='';link.hidden=true;document.body.append(link);link.click();link.remove();return}
    if(!saveCurrentDraft())return;
    if(k==='notes')document.dispatchEvent(new Event(target.closest('.cd-tiles')?'desk-notebook-home':'desk-notebook-list'));
    if(k==='practice')document.dispatchEvent(new Event('desk-practice-list'));
    if(modules[k])studyTab=modules[k];
    routeDesktop(modules[k]?'learn':k==='home'?'todos':k);
    window.scrollTo(0,0);
  });
  function navigation(){
    const nav=one('body > aside nav'), brand=one('body > aside .brand');
    const h=one('#heading'), head=one('main > header');
    if(!nav||!h)return;
    const key=one('#content [data-tt-back]')?(one('#content .tt-page')?'schedule':'weekly'):extra==='reminders'?'bell':page==='study'?(Object.keys(modules).find(k=>modules[k]===studyTab)||'clock'):desktopModule==='todos'?'home':desktopModule;
    selectedPage=key;
    document.body.dataset.screen=key;
    brand.innerHTML=`<i>${icon('words',23)}</i><strong>Campus Desk</strong>`;
    brand.dataset.desk='home';
    const label=(cn,en)=>'<small>'+tr(cn,en)+'</small>';
    nav.innerHTML=label('学习中心','Study')+core.map(navBtn).join('')+navBtn('more')+label('学习工具','Tools')+extraLinks().slice(0,6).map(navBtn).join('')+label('个人管理','Personal')+extraLinks().slice(6).map(navBtn).join('')+navBtn('chart')+navBtn('weekly');
    const gear=one('#dataManagementGear');
    if(gear)gear.innerHTML=icon('data',18)+`<span>${tr('数据管理','Data')}</span>`;
    let title=key==='home'?tr('今日学习','Today'):names()[key];
    if(title)h.textContent=title;
    head.querySelectorAll('.cd-date,.cd-alert').forEach(e=>e.remove());
    if(key==='home'){
      const date=new Date().toLocaleDateString(tr('zh-CN','en-US'),{timeZone:'Asia/Shanghai',weekday:'long',month:'long',day:'numeric'});
      h.insertAdjacentHTML('afterend',`<span class="cd-date">${date}</span>`);
    }
    if(one('#content .welcome'))one('.workbench-header-actions').insertAdjacentHTML('afterbegin',`<button class="cd-alert" aria-label="${names().bell}" title="${names().bell}" data-extra="reminders">${icon('bell',18)}</button>`);
    const studynav=one('#content > .tabs [data-study]')?.parentElement;
    if(studynav)studynav.classList.add('cd-studynav');
  }
  function dashboard(){
    const main=one('#content'),tasks=one('#homeTaskRegion');
    if(!tasks)return;
    const ws=wordStats(), bank=state.questions.filter(q=>!q.binAt).length;
    const mistakes=mistakeEntries(),due=mistakes.filter(deskReviewDue).length;
    const stats={
      practice:tr('题库共 '+bank+' 题',bank+' questions'),
      words:tr('新学 '+ws.new+' · 复习 '+ws.review,ws.new+' new · '+ws.review+' reviewed'),
      notes:tr('待复习 '+due+' · 共 '+mistakes.length+' 题',due+' due · '+mistakes.length+' total')
    };
    const actions={practice:bank?tr('去练习','Practice'):tr('进入题库','Open bank'),words:activeWordStage()?tr('继续学习','Continue'):tr('开始学习','Learn'),notes:due?tr('去复习','Review'):tr('查看错题','Open')};
    main.insertAdjacentHTML('afterbegin',`<div class="cd-tiles">${core.slice(1).map(k=>`<button class="cd-tile cd-${k}" data-desk="${k}"><b>${names()[k]}</b><span>${stats[k]}</span><em>${actions[k]} ${icon('arrow',16)}</em>${draw(k)}</button>`).join('')}</div>`);
    const right=one('.columns > div',main), week=one('.tt-week-mini',main), next=one('.tt-next',main);
    if(right&&week&&next){
      right.classList.add('cd-right');
      const calendar=one('.miniweek',right)?.closest('.panel');
      if(calendar)right.prepend(calendar);
      right.prepend(week,next);
      const subjects=one('.studycard',right)?.closest('section');
      if(subjects)fold(subjects,tr('学习方向','Study subjects'));
    }
    const stage=one('.gk-prompt',main);
    if(stage){
      const container=stage.closest('.gk-home')||stage;
      main.append(container);
      fold(stage,tr('切换学习阶段 · 大学 / 高中','Study level · University / High school'));
    }
    taskTools();
  }
  function fold(item,label,open=false){
    const d=document.createElement('details');
    d.className='cd-fold';d.open=open;
    d.innerHTML=`<summary>${esc(label)}</summary>`;
    item.before(d);d.append(item);
    return d;
  }
  let filtering=false;
  function taskTools(){
    const t=one('#homeTaskRegion > .toolbar');
    if(!t)return;
    const d=fold(t,tr('搜索与筛选','Search & filters'),filtering||!!one('#search',t)?.value||one('#category',t)?.selectedIndex>0||one('#status',t)?.selectedIndex>0);
    d.classList.add('cd-task-search');d.ontoggle=()=>{if(d.isConnected)filtering=d.open};
    const empty=one('#homeTaskRegion .home-default-tasks .empty');
    if(empty)empty.insertAdjacentHTML('afterbegin',`<div class="cd-done">${icon('check',26)}</div>`);
  }
  const beforeRefresh=refreshHomeTaskRegion;
  refreshHomeTaskRegion=function(){const r=beforeRefresh.apply(this,arguments);taskTools();return r};


  function meter(parent,value,max){
    const bar=document.createElement('progress');
    bar.max=Math.max(max,1);bar.value=Math.min(value,max);bar.className='cd-meter';
    bar.setAttribute('aria-label',tr('本轮进度','Round progress'));parent.after(bar);
  }
  function words(){
    const root=one('.word-learning'), card=one('.study-word-session');
    if(!root||!card)return;
    const bar=one('.study-bar',root), book=one('.study-book-row',root), ui=wordModuleUI(), stage=activeWordStage();
    const opts=one('.study-book-row .button-row',root);
    if(!bar||!book||!opts)return;
    const utilities=document.createElement('details');utilities.className='cd-books';
    utilities.innerHTML=`<summary>${icon('settings',16)} ${tr('词本管理','Manage')}</summary>`;
    const importBtn=one('[data-import-book]',bar);
    if(importBtn)opts.prepend(importBtn);
    utilities.append(opts);book.append(utilities);
    const prompt=one('.word-prompt',card);
    if(prompt&&stage){
      root.classList.add('cd-session');
      const config=fold(book,tr('切换词本与管理','Change or manage book'));
      config.classList.add('cd-book-switch');
      card.after(config);
      meter(one('p',card),stage.index+(stage.feedback?1:0),stage.queue.length);
      const audio=one('[data-word-pronounce]',card),w=wordV2(stage.prompt.key);
      if(audio)audio.innerHTML=icon('sound',18)+' '+esc(w.phonetic||tr('发音','Listen'));
      card.querySelectorAll('[data-word-choice]').forEach(btn=>{
        const s=btn.textContent;
        btn.innerHTML=`<span>${esc(s[0])}</span><b>${esc(s.slice(3))}</b>`;
      });
      const feedback=one('.word-feedback',card);
      if(feedback)feedback.dataset.grade=stage.feedback.outcome;
      const example=one('[data-user-text]',card)?.parentElement;
      if(example){
        example.classList.add('cd-example');
        if(!feedback)fold(example,tr('查看例句','Example'));
      }
    } else if(!stage){
      const keys=new Set(bookWordKeys(ui.bookId));
      const learned=state.words.filter(w=>keys.has(wordKeyV2(w))&&(Number.isFinite(wordFirstAt(w))||masteredWord(w)||w.slain)).length;
      const total=keys.size, goal=WORD_LEARNING_POLICY.groupSize, review=ui.module==='review';
      const count=review?rankedWordReview(ui.bookId).length:total;
      const name=state.wordBooks?.find(b=>b.id===ui.bookId)?.name||tr('全部词书','All books');
      const msg=review?tr('可复习 '+count+' 词',count+' ready to review'):tr('已学 '+learned+' / '+total+' 词',learned+' / '+total+' learned');
      card.classList.add('cd-book-start');
      one('p',card)?.remove();
      card.insertAdjacentHTML('afterbegin',`${draw('words')}<h3>${esc(name)}</h3><p>${msg} <span>·</span> ${tr('每组 '+goal+' 词',goal+' per set')}</p>`);
      if(!review)meter(one('p',card),learned,total);
      const action=one('[data-word-start]',card);
      if(action){
        action.insertAdjacentHTML('beforeend',icon('arrow',17));
        if(!count){action.replaceWith(Object.assign(document.createElement('p'),{textContent:review?tr('先学一组单词，再来复习。','Learn some words first.'):tr('从词本管理导入单词。','Import a word list to start.')}))}
      }
    }
  }
  function empty(node,type,title,caption){
    if(!node)return;
    node.className='cd-empty cd-'+type;
    node.innerHTML=`${draw(type)}<b>${esc(title)}</b><span>${esc(caption)}</span>`;
  }
  function lists(){
    const panel=one('.nb-page,.pb-page');if(!panel)return;
    const nb=panel.classList.contains('nb-page'), list=one('footer',panel), header=one('header',panel);
    const breakdown=one('.pb-page + .panel');
    if(breakdown)fold(breakdown,tr('分科练习记录','Practice by subject'));
    if(list){
      panel.classList.add('cd-list');
      const camera=one('[data-study-camera]',list),imp=one('[data-shot]',list);
      if(camera)camera.insertAdjacentHTML('afterbegin',icon('camera',18));
      if(imp){imp.classList.toggle('primary',!camera);imp.insertAdjacentHTML('afterbegin',icon('upload',18))}
      const more=one('details:last-child summary',header);
      if(more)more.innerHTML=`<span aria-hidden="true">•••</span> ${tr('更多','More')}`;
      if(nb){
        const sub=one('select[data-nb-sub]',panel);
        if(sub)header.prepend(sub.closest('label'));
        const search=one('details:first-of-type summary',header);
        if(search)search.innerHTML=icon('search',16)+tr('搜索筛选','Search');
        panel.querySelectorAll('.nb-row').forEach(row=>{
          const em=one('em',row);em.className=em.textContent==='已掌握'?'cd-green':em.textContent==='待复习'?'cd-orange':'cd-slate';
        });
        const has=mistakeEntries().length>0;
        empty(one(':scope > div > p',panel),'notes',has?tr('没有符合条件的错题','No matches'):tr('从第一道错题开始','Start your notebook'),
          has?tr('试试切换学科或清空搜索条件','Change subject or clear the search'):tr('刷题时答错的题会自动收录，也可以导入图片或 PDF。','Missed questions appear here. You can also add photos or PDFs.'));
      } else {
        const filters=one('[data-study-filters] summary',panel);
        if(filters)filters.innerHTML=icon('filter',17)+esc(filters.textContent);
        const has=state.questions.length>0;
        empty(one(':scope > p',panel),'practice',has?tr('没有匹配的题目','No matches'):tr('导入第一份练习','Add your first set'),
          has?tr('可以切换科目或重置筛选','Try a different subject or clear filters'):tr('支持图片、PDF、Excel、CSV 和 JSON。','Add images, PDFs, Excel, CSV or JSON files.'));
        if(has&&one('.cd-empty',panel))one('.cd-empty',panel).insertAdjacentHTML('beforeend',`<button data-clear-practice>${tr('重置筛选','Reset filters')}</button>`);
        panel.querySelectorAll('.pb-row').forEach((row,i)=>{
          row.insertAdjacentHTML('afterbegin',`<span class="cd-num">${String(i+1+Number(panel.dataset.offset||0)).padStart(2,'0')}</span>`);
          row.insertAdjacentHTML('beforeend',icon('right',18));
        });
      }
    } else {
      panel.classList.add('cd-reading');
      if(nb){
        panel.querySelectorAll('[data-nb-rate]').forEach(b=>{
          b.textContent=tr({1:'不会',2:'模糊',3:'掌握',5:'熟练掌握'}[b.dataset.nbRate],{1:'Again',2:'Unsure',3:'Good',5:'Mastered'}[b.dataset.nbRate])
        });
        const retry=one('[data-review-mistake]',panel);
        if(retry)one('article',panel)?.append(retry);
        const details=one('.nb-card',panel);
        if(details){
          const answer=one('details',details);
          if(answer)answer.open=true;
          details.querySelectorAll('details>summary').forEach(s=>{if(!s.children.length)s.textContent=s.textContent.replace('（默认隐藏）','')});
          const explanation=one('[data-edit-analysis]',details)?.closest('details');
          if(explanation)explanation.open=true;
          const ai=one('.ai-assist',details);if(ai)details.append(ai);
        }
      } else {
        const pct=one('header small',panel)?.textContent.split('/').map(Number);
        if(pct?.[1])meter(header,pct[0],pct[1]);
        const q=one('#activeQuestion',panel);
        if(q){
          const pics=one('.answer-images',q);
          if(pics)fold(pics,tr('添加作答过程或原题图片','Add work or images'));
          const ai=one('.ai-assist',q);
          if(ai)fold(ai,tr('AI 讲解与提示','AI explanations & hints'));
          q.querySelectorAll('details > summary').forEach(s=>{if(!s.children.length)s.textContent=s.textContent.replace('（默认隐藏）','')});
          const fav=one('.title-favorite',q),meta=one('.meta',q);if(fav&&meta)meta.before(fav);
        }
        const result=one('.pb-feedback',panel);
        if(result){
          const head=one('h3',result);head.className=head.textContent===tr('回答正确','Correct')?'cd-green':'cd-orange';
          result.querySelectorAll('details>summary').forEach(s=>{if(!s.children.length)s.textContent=s.textContent.replace('（默认隐藏）','')});
          const ai=one('.ai-assist',result);if(ai)fold(ai,tr('AI 讲解与提示','AI explanations & hints'));
        }
      }
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||one('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const key=e.key.toLowerCase();
    if(!/^[a-d1-4]$/.test(key))return;
    const i='abcd'.indexOf(key)>=0?'abcd'.indexOf(key):Number(key)-1;
    const choice=document.querySelectorAll('.word-options [data-word-choice],#activeQuestion .option input')[i];
    if(choice&&!choice.disabled){e.preventDefault();choice.click()}
  });
  // Changing question or page starts at the top; a grade or an answer keeps the scroll position.
  let lastView='';

  let settingsQuery='';
  const openGroups=new Set();
  function utilities(){
    if(selectedPage==='settings'){
      const root=one('#content'), cols=one(':scope > .columns',root);
      if(!cols)return;
      const panels=[...cols.querySelectorAll('section.panel'),...root.querySelectorAll(':scope > section.panel')];
      const search=document.createElement('div');
      search.className='cd-settings-search';
      search.innerHTML=`${icon('search',18)}<input type="search" aria-label="${tr('搜索设置','Search settings')}" placeholder="${tr('搜索设置，如同步、备份、科目','Search settings, e.g. backup')}" value="${esc(settingsQuery)}">`;
      cols.before(search);
      const group=document.createElement('div');
      group.className='cd-settings-list';
      search.after(group);
      const categories=tr(['常用设置','学习与日程','外观与偏好','数据与连接'],['General','Study & schedule','Appearance','Data & connections']);
      const headings=categories.map(name=>{
        const title=document.createElement('h3');title.textContent=name;
        group.append(title);return title;
      });
      const matches=[];
      const accent=document.createElement('button');
      accent.type='button';accent.dataset.x='prefs';accent.className='openAccent181';
      accent.textContent=tr('主题颜色','Theme color');
      headings[3].before(accent);
      matches.push({el:accent,category:2,label:'主题颜色 主题色 取色器 换色 配色 自定义颜色 强调色 自选主题颜色 调色 外观 色值 深色 浅色 主题 设置 theme color colour appearance accent hex'});
      const bank=one('#retryBank')?.closest('section');
      if(bank&&!bundledBankData.questions.length){
        const h=one('h2',bank);
        if(h)h.textContent=tr('内置词库','Built-in vocabulary');
        one('p',bank).textContent=tr('内置 '+bundledBankData.words.length+' 词。练习题请从刷题页导入。',bundledBankData.words.length+' words. Import questions in Practice.');
        one('.muted',bank)?.remove();
        one('#retryBank').textContent=tr('检查并合并内置词库','Check and merge vocabulary');
      }
      panels.forEach((panel,i)=>{
        const h=one('h2',panel);
        if(!h)return;
        const label=h.textContent.trim(),key='pref-'+i;
        const category= /个人背景|金句|陪伴|background|quote/i.test(label)?2:
          /数据与备份|偏好设置|多设备同步|自动备份|preferences|data & backup|sync|automatic backup/i.test(label)?0:
          /阶段|课程表|提醒|科目|词库|使用设置|开始使用|level|timetable|reminder|subject|vocabulary|get started/i.test(label)?1:3;
        const el=fold(panel,label,openGroups.has(key));
        h.hidden=true;el.classList.add('cd-pref');
        el.addEventListener('toggle',()=>{if(el.isConnected){if(el.open)openGroups.add(key);else openGroups.delete(key)}});
        headings[category+1]?headings[category+1].before(el):group.append(el);
        matches.push({el,category,label:(label+' '+panel.textContent).toLowerCase()});
      });
      if(!cols.querySelector('input,button,select,form,section'))cols.remove();
      const result=document.createElement('p');result.className='muted';
      result.textContent=tr('没有匹配的设置','No matching settings');group.append(result);
      function searchGroups(){
        settingsQuery=one('input',search).value;
        const term=settingsQuery.toLowerCase().trim();
        const visible=new Set();
        matches.forEach(({el,category,label})=>{el.hidden=!label.includes(term);if(!el.hidden)visible.add(category)});
        headings.forEach((h,i)=>h.hidden=!visible.has(i));result.hidden=visible.size!==0;
      }
      search.oninput=searchGroups;searchGroups();
    }else settingsQuery='';
    if(selectedPage==='clock'){
      const focus=one('#content > .panel');
      if(!focus)return;
      focus.classList.add('cd-focus');
      const title=one('h2',focus), live=one('#liveTime',focus);
      if(title)title.innerHTML=icon('clock',21)+tr(live?' 本次专注':' 新的专注',live?' Current session':' New session');
      const note=one(':scope > p.muted:not(.pomo-fields)',focus);
      if(note){
        note.textContent=tr('计时记录保存在本机，刷新后可恢复。安卓锁屏计时尚未经过实机验证。','The timer resumes locally after a refresh. Android screen lock has not been device-tested.');
        const box=fold(note,tr('计时说明','Timer details'));focus.append(box);
      }
      const mode=one('#focusMode',focus), mins=one('#focusTarget',focus);
      if(mode&&mins){
        const dial=document.createElement('div');dial.className='cd-dial';
        focus.insertBefore(dial,one(':scope > label',focus));
        function preview(){
          const n=Number(mins.value);
          dial.innerHTML=`<span>${esc(mode.selectedOptions[0].textContent)}</span><b>${mode.value==='up'||!Number.isFinite(n)||n<1?'00':String(Math.floor(n)).padStart(2,'0')}:00</b>`;
        }
        preview();mode.addEventListener('change',preview);mins.addEventListener('input',preview);
      }
    }
  }


  const original=render;
  render=function(){
    const r=original.apply(this,arguments);
    document.body.classList.add('desk36');
    navigation();dashboard();words();lists();utilities();
    const view=[selectedPage,one('.cd-reading')?'read':'',one('[data-submit-practice]')?.dataset.submitPractice||'',one('.pb-feedback')?'review':'',one('.word-prompt')?.textContent||''].join('/');
    if(lastView&&lastView!==view)window.scrollTo(0,0);
    lastView=view;
    return r;
  };
  render();
})();
