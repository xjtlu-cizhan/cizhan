// A shared catalog powers the tool finder, the module docks and the editable home shortcuts.
const ico61=(...args)=>window.deskIcon61(...args);
const catalog61=[
 ['刷题与录入','Practice & import',[
  ['library120','资料中心','Materials','stack','资料 文档 来源回跳 查看原文 课件'],
  ['map110','知识地图','Mind map','target','地图 思维导图 脑图 大纲 mind map 知识点 前置知识'],
  ['center130','冲刺中心','Exam sprint','clock','冲刺'],
  ['connect140','设备互传','Transfer','stack','同步 WebDAV'],
  ['blue110','智能组卷','Build a test','notes','模板 组卷'],
  ['review110','更多复习','More reviews','notes','动态复习'],
  ['quick70','快捷录入','Quick add','upload','图片 拖入 粘贴 试卷'],
  ['pair80','试卷配对','Paper pairs','pdf','sjpd 双栏 解析 答案 批量 PDF 试卷导入'],
  ['inbox80','待核对','Review queue','list','dhd 纠错 存疑 草稿'],
  ['shelf60','我的试卷','Papers','notes','管理题组 整组作答 继续本轮 核对作答 生成10分钟补练 逐题复盘 本卷生词回顾 限时考试 答案 打印'],
  ['pdf61','导入 PDF','Add PDF','pdf','整卷 上传 文件 试题 录入 切题 智能切题 从PDF提取题目'],
  ['scan','图片切题','Scan','camera','相册 拍照 拍题 识别 裁剪 OCR'],
  ['editQ','手动录题','Type in','practice','新建 添加 录入 手工'],
  ['paper','组卷模考','Mock exam','clock','练习 随机 顺序 限时 考试 模拟'],
  ['map60','专项训练','Topics','target','按考点 知识点地图 薄弱'],
  ['merge52','合并题目','Group','stack','多题 合成 题组'],
  ['manage51','批量管理','Manage','list','多选 批量删除 考点 项目 移除'],
  ['bin50','回收站','Trash','undo','删除 恢复 找回 误删'],
  ['demo60','导入示例卷','Sample','notes','试用 体验 示例题']
 ]],
 ['错题与复习','Review',[
  ['know80','知识库','Knowledge','notes','zsk gssh 定理 反例 公式手册 笔记'],
  ['weak70','错题复习卷','Weak areas','target','错题 消灭计划 薄弱 组卷 一键'],
  ['archive70','已归档','Archive','notes','错题消灭 恢复 自动归档'],
  ['review60','今日复习','Due today','schedule','错题复习 到期 顽固 连错 动态复习 更多复习'],
  ['retry61','错题组卷','Retry','practice','错题本 错题重练 重做'],
  ['nbPrint50','打印错题','Print','print','排版 错题本 导出 PDF'],
  ['sprint','考前冲刺','Sprint','target','倒计时 考试 计划']
 ]],
 ['单词与阅读','Words & reading',[
  ['read80','双文档对照','Compare files','stack','zlzx 对照 文档 书签 笔记 课件 来源回跳 查看原文'],
  ['word80','词汇训练营','Spelling','words','chxl 词汇测试 发音 拼写 听力 派生词'],
  ['flip70','双向闪卡','Recall','stack','中英 单词自评 记得 忘记'],
  ['audio70','后台听词','Audio','sound','锁屏 听单词 连续听词'],
  ['library','选择词库','Word lists','words','词本 单词书 词库中心 雅思 四级 六级'],
  ['flash','单词卡片','Cards','stack','背词 先学词卡 翻卡'],
  ['wordTools','听写训练','Listening','sound','单词训练 听力 发音 拼写 听音辨词 连续听词'],
  ['train60','语境训练','In context','target','单词 阅读 短文 例句'],
  ['saved','收藏单词','Saved','notes','收藏夹'],
  ['mix','易混词','Similar','list','单词 对比'],
  ['docs60','PDF 阅读','Read PDF','pdf','书架 课本 原件 高亮 批注 笔记 文件'],
  ['materials','课件学习','Materials','words','PPT 文字 课件导入 复制 粘贴 拆题 提取 摘词'],
  ['clips50','学习资料','Resources','stack','素材 收集 课件']
 ]],
 ['计划与统计','Progress',[
  ['goals80','目标成绩','Target grades','target','mbcj 分数计算器 加权成绩 期末'],
  ['insight80','学习诊断','Diagnostics','chart','xxzd 正确率 复发率 错因'],
  ['day70','学习日历','Calendar','schedule','打卡 成就 进度 热力图 学习总结'],
  ['widget70','桌面组件','Widget','more','桌面小组件 悬浮窗'],
  ['focus61','专注计时','Focus','clock','番茄钟 定时器 专注时间'],
  ['calendar61','课程表','Timetable','schedule','上课 日程 课表'],
  ['week61','学习周报','Weekly','weekly','总结 统计'],
  ['assistant61','AI 助手','AI help','ai','智能 问答'],
  ['nextTask','今日任务','Start now','check','开始学习 计划'],
  ['stats','学习统计','Insights','chart','错因分析 错题 正确率'],
  ['report60','学习月报','Monthly','weekly','报告 总结 复盘'],
  ['scores','成绩排名','Scores','scores','考试 成绩 曲线 排名']
 ]],
 ['设置与数据','Settings & data',[
  ['near70','局域网互传','Transfer','upload','分享 接收 传文件 wifi 试卷 词本'],
  ['prefs','目标与主题','Preferences','settings','设置 外观 字号 深色模式 首页 颜色'],
  ['move80','资料迁移','Move data','data','zlqy 完整备份 批注 草稿'],
  ['limits80','AI 用量','AI usage','ai','ai 调用上限 费用'],
  ['manual170','使用说明书','User guide','guide','手册 使用帮助 教程 功能索引 快捷键 manual help'],
  ['whats80','新版指南','New features','guide','版本说明 教程'],
  ['space60','空间与备份','Storage','data','清理 空间 备份 重复'],
  ['restore','恢复备份','Restore','undo','导入校验备份 0.4 合并'],
  ['account','账号与同步','Sync','data','账户 坚果云 数据'],
  ['privacy','隐私与反馈','Privacy','settings','数据 反馈 备份'],
  ['find50','全局搜索','Search all','search','查找 搜题'],
  ['updates','检查更新','Updates','upload','版本 升级']
 ]]
];
const entries61=new Map(catalog61.flatMap(g=>g[2]).map(r=>[r[0],r]));
const defaults61=['pdf61','scan','editQ','docs60'];
function pins61(){
 const list=get('home61');
 return Array.isArray(list)&&list.length<=4&&list.every(k=>entries61.has(k))?set(list):defaults61
}
function tile61(key,extra='',override=''){
 const [,cn,en,icon]=entries61.get(key);
 return '<button type="button" class="tile61" data-x="'+key+'" data-id=""><i>'+ico61(icon,21)+'</i><span>'+E(override||studyText(cn,en))+'</span>'+extra+'</button>'
}
const dock61=keys=>'<div class="dock61" style="--n:'+keys.length+'">'+keys.map(k=>tile61(k)).join('')+'</div>';
function homeDock61(){
 const pins=pins61();
 return '<section class="fast61"><div><strong>'+studyText('常用功能','Shortcuts')+'</strong>'+xn('editDock61',studyText('自定义','Edit'))+'</div>'+ (pins.length?dock61(pins):'')+'</section>'
}
let pinDraft61=[];
acts.editDock61=()=>{pinDraft61=pins61().slice();finder61(true)};
acts.saveDock61=()=>{put('home61',pinDraft61);leave();toast(studyText('已更新首页常用功能','Shortcuts updated'))};
function finder61(edit=false){
 const cn=(a,b)=>studyText(a,b);
 panel(edit?cn('自定义常用功能','Edit shortcuts'):cn('学习中心','Study hub'),
  '<div class="finder61"><label>'+ico61('search',19)+'<input id="toolQuery61" type="search" aria-label="'+cn('搜索工具','Find tools')+'" placeholder="'+cn('只搜功能 · 拍照、组卷、恢复','Search tools')+'"></label>'+
  (edit?'<div id="pinInfo61"></div>':'<div class="cats61"></div>')+'</div><div id="tools61"></div>'+
  (edit?'<div class="xsticky">'+row(xn('default61',cn('恢复默认','Defaults')),primary('saveDock61',cn('保存到首页','Save')) )+'</div>':
  '<p class="xsub">'+cn('电脑上按 Ctrl + K 全局搜索，按 A–D 选答案，按 F 进入沉浸模式。手机左右滑动切题，双击放大题图。','Ctrl + K to search, A–D to answer, F for focus mode. Swipe between questions, double tap to zoom.')+'</p><small>Campus Desk · @@appVersion@@</small>'),'finder61');
 const input=$('#toolQuery61'),out=$('#tools61'),cats=$('.cats61');
 let group=-1;
 const clean=s=>s.toLowerCase().replace(/\s/g,'');
 function draw(){
  const q=clean(input.value);
  if(edit)$('#pinInfo61').innerHTML=cn('已选 '+pinDraft61.length+' / 4 · 点 × 移除，按选择顺序排列',pinDraft61.length+' / 4 · Tap × to remove')+
   '<div>'+pinDraft61.map(k=>{
    const [,zh,en]=entries61.get(k);
    return '<button type="button" data-pin61="'+k+'" aria-label="'+cn('移除 '+zh,'Remove '+en)+'">'+cn(zh,en)+' ×</button>'
   }).join('')+'</div>';
  else cats.innerHTML=[cn('全部','All'),...catalog61.map(g=>cn(g[0].split('与')[0],g[1].split(' ')[0]))].map((s,i)=>'<button type="button" data-cat61="'+(i-1)+'" aria-pressed="'+(group===i-1)+'">'+s+'</button>').join('');
  out.innerHTML=catalog61.map(([title,eng,rows],index)=>{
   if(group!==-1&&group!==index)return '';
   const matches=rows.filter(([,name,en,,tags])=>!q||[title,eng,name,en,...tags.split(' ')].some(v=>clean(v).includes(q)));
   if(!matches.length)return '';
   return '<section><h3>'+cn(title,eng)+'</h3><div class="grid61">'+matches.map(([key])=>{
    const i=pinDraft61.indexOf(key);
    if(!edit)return tile61(key);
    return tile61(key,'<b>'+(i===-1?'+':(i+1))+'</b>').replace('data-x=','aria-pressed="'+(i!==-1)+'" data-pin61=')
   }).join('')+'</div></section>'
  }).join('')||'<p role="status">'+cn('没有匹配的工具，换个词试试。','No tools found.')+'</p>'+xn('clear61',cn('显示全部','Show all'))+(edit?'':row(xn('content180',cn('改搜内容','Search content'),input.value),xn('mapSearch180',cn('到知识地图搜','Search map'),input.value)))
 }
 const reset=()=>{group=-1;input.value='';draw();dlg.scrollTop=0};
 input.oninput=()=>{group=-1;draw();dlg.scrollTop=0};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&out.querySelectorAll('button.tile61').length===1){e.preventDefault();$('button.tile61',out).click()}};
 if(cats)cats.onclick=e=>{const b=e.target.closest('[data-cat61]');if(!b)return;group=+b.dataset.cat61;input.value='';draw();dlg.scrollTop=0};
 const togglePin=e=>{
  const b=e.target.closest('[data-pin61]');if(!b)return;
  const k=b.dataset.pin61,i=pinDraft61.indexOf(k);
  if(i!==-1)pinDraft61.splice(i,1);
  else if(pinDraft61.length===4)return note(cn('最多放 4 项，先点已选项移除一个。','Remove a shortcut first.'));
  else pinDraft61.push(k);
  draw();$('[data-pin61="'+k+'"]',out)?.focus({preventScroll:true})
 };
 if(edit){
  out.onclick=togglePin;
  $('#pinInfo61').onclick=togglePin
 }
 acts.default61=()=>{pinDraft61=defaults61.slice();reset()};
 acts.clear61=reset;draw()
}
acts.focus61=()=>showIn('clock');
acts.calendar61=()=>showIn('schedule');
acts.week61=()=>showIn('weekly');
acts.assistant61=()=>showIn('ai');
acts.reset61=()=>changeFilters({query:'',subject:'全部',mode:'全部',type:'全部',mastery:'未掌握',source:'bank'});
acts.pdf61=()=>{scan();acts.pdfScan50()};
acts.retry61=()=>paper('错题重练');
acts.continue61=id=>{acts.openSet52(id);if(!get('position100.'+id)&&mode==='set52'&&$('.xanswers button:not(.done)',dlg))acts.blank52()};
function progress61(qs){
 return qs.reduce((n,q)=>n+Number(!!(paperAnswer(q).length||written52(q,q.set52.id))),0)
}
function pending61(){
 const exam=get('run');
 if(exam)return ['examOpen',studyText('模考正在计时','Exam running'),(exam.title||'')+' · '+nFilled(exam)+' / '+exam.ids.length,''];
 const last=get('lastSet61');
 if(last){
  const qs=members52(last),n=progress61(qs);
  if(qs.length&&(n||get('position100.'+last)))return ['continue61',qs[0].set52.name,studyText('已答 '+n+' / '+qs.length+' 题 · 草稿已保存',n+' / '+qs.length+' answered · Saved'),last]
 }
 const r=practiceState().round;
 if(r?.ids?.length&&!r.completed&&(r.index>0||get('activeRound61')===r.id)&&r.ids.some(id=>{const q=queryQ(id);return q&&live50(q)}))return ['round61',studyText('上次的练习','Last practice'),studyText('第 '+Math.min(r.index+1,r.ids.length)+' / '+r.ids.length+' 题',Math.min(r.index+1,r.ids.length)+' / '+r.ids.length),'']
}
window.roundActive160=id=>get('activeRound61')===id;
acts.round61=()=>{
 const r=resumeRound160();if(!r||r.completed)return showIn('practice');
 if(r!==practiceState().round&&!storeData(d=>{d.practice.round=r;delete d.practice.paused160}))return;
 if(document.body.dataset.screen==='home')origin160='home';
 showIn('practice');openPractice()
};
function resumeBar61(where,info=pending61()){
 if(!info)return;
 const [action,title,detail,id]=info;
 $('.xplan [data-x=resume]')?.remove();
 where.insertAdjacentHTML('beforebegin','<div class="resume61">'+ico61('clock',22)+'<div><strong>'+E(title)+'</strong><small>'+E(detail)+'</small></div>'+primary(action,studyText('继续','Resume'),id)+'</div>')
}
function refine61(pb,nb,word){
 if(pb?.classList.contains('cd-reading')&&practiceState().round?.id)put('activeRound61',practiceState().round.id);
 if($('.cd-tiles')){
  const plan=$('.xplan:not(.xhidden)'),tiles=$('.cd-tiles:not(.xhidden)');
  if(tiles)tiles.insertAdjacentHTML('afterend',homeDock61());
  if(plan||tiles)resumeBar61(plan||tiles)
 }
 if(pb?.classList.contains('cd-list')){
  pb.insertAdjacentHTML('beforebegin',dock61(['shelf60','pdf61','paper','map60']));
  const filters=$('[data-study-filters]',pb),bar=$('.pb-tools',pb),menu=$('header details',pb);
  const p=practiceState();
  for(const reset of all('[data-clear-practice]',pb))reset.dataset.x='reset61';
  if(p.query||p.subject!=='全部'||p.mode!=='全部'||p.type!=='全部'||p.mastery!=='未掌握'){
   filters.insertAdjacentHTML('afterend','<button class="reset61" data-x="reset61">'+studyText('清除筛选','Clear filters')+'</button>')
  }
  const actions=document.createElement('div');actions.className='actions61';
  bar.before(actions);actions.append(filters);
  const reset=$('.reset61',pb);if(reset)actions.append(reset);
  const has=state.questions.some(q=>!q.binAt);
  if(has&&p.mode!=='原页参考')actions.insertAdjacentHTML('beforeend',xn('merge52',studyText('合并题目','Group')));
  if($('[data-pb-view]',pb))actions.append($('[data-pb-view]',pb));
  $('summary',menu).insertAdjacentHTML('afterend',xn('manage51',studyText('批量管理','Manage questions'))+xn('bin50',studyText('回收站','Trash')));
  $('summary',menu).textContent=studyText('题库管理','Manage');
  $('#practiceSearch').placeholder=studyText('搜题目、题号或试卷名','Question, number or paper');
  if(!has){
   bar.hidden=true;actions.hidden=true;
   $('.cd-empty',pb)?.insertAdjacentHTML('beforeend',xn('demo60',studyText('先试一份示例卷','Try a sample')))
  }else if($('[data-pb-start]',pb)){
   const start=$('[data-pb-start]',pb);
   const r=p.round;
   if(!r||r.completed||(r.index===0&&get('activeRound61')!==r.id)){
    if($('.pb-row',pb)){start.textContent=studyText('逐题练习','Start practice');actions.append(start)}
    else start.remove()
   }else start.textContent=studyText('继续第 '+(r.index+1)+' 题','Resume')
  }
  if(!bar.hidden&&!$('[data-pb-start]',bar)){
   const count=$('span',bar);
   if(count){
    const result=document.createElement('small');result.className='found61';result.textContent=count.textContent;
    $('#practiceSearch').after(result)
   }
   bar.hidden=true
  }
  const progress=pending61();
  if(progress&&progress[0]!=='round61')resumeBar61(pb.previousElementSibling,progress)
 }
 if(nb?.classList.contains('cd-list')){
  nb.insertAdjacentHTML('beforebegin',dock61(['review60','pdf61','weak70','archive70']));
  const due=mistakeEntries().filter(deskReviewDue).length;
  if(due)$('[data-x=review60]',nb.previousElementSibling).insertAdjacentHTML('beforeend','<b class="badge61">'+Math.min(due,99)+(due>99?'+':'')+'</b>');
  $('header details:last-child',nb).insertAdjacentHTML('beforeend',xn('nbPrint50','打印排版')+xn('retry61','自选组卷')+xn('stats','学习统计')+xn('map60','知识点地图'));
  $('header details:last-child summary',nb).textContent=studyText('管理','Manage')
 }
 for(const list of [nb,pb])if(list?.classList.contains('cd-list')){
  const imp=$('[data-shot]',list);
  if(imp){
   imp.innerHTML=ico61('upload',18)+studyText('导入文件','Import');
   imp.insertAdjacentHTML('beforebegin','<button type="button" aria-label="手动录题" title="手动录题" data-x="editQ">'+ico61('practice',18)+studyText('手动录题','Type in')+'</button>')
  }
 }
 if(word&&!$('.word-prompt',word))word.insertAdjacentHTML('beforebegin',dock61(['library','flip70','wordTools','train60']));
 if(nb?.classList.contains('cd-reading')){
  const q=queryQ($('[data-nb-project]',nb)?.dataset.nbProject);
  if(q?.notebookReviews?.length)$('[data-nb-rate="'+levelOf(q)+'"]',nb)?.setAttribute('aria-pressed','true')
 }
 if(nb?.classList.contains('cd-reading')||pb?.classList.contains('cd-reading')){
  const stage=nb||pb,tools=stage.previousElementSibling;
  if(tools?.classList.contains('xtools')&&tools.previousElementSibling?.classList.contains('xtools')){
   const prior=tools.previousElementSibling;prior.append(...tools.children);tools.remove()
  }
 }
}
