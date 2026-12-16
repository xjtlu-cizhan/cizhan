// Small, contextual routes rather than additional levels in the main navigation.
function enhance80(pb,nb,word,screen){
 const home=$('.fast61');
 if(home){
  home.insertAdjacentHTML('afterend','<div class="quick80">'+[['know80','知识库','notes'],['read80','资料中心','stack'],['goals80','目标成绩','target'],['insight80','学习诊断','weekly']].map(([k,t,ico])=>'<button data-x="'+k+'">'+ico61(ico,17)+t+'</button>').join('')+'</div>');
  if(!get('seen80'))home.insertAdjacentHTML('beforebegin','<div class="banner80">'+xn('whats80','0.8.1 新功能 · 配对录卷与分步评分')+'<button data-x="dismiss80" aria-label="关闭新版提示">×</button>'+'</div>');
  let drag=null;
  all('.tile61',home).forEach(b=>{
   b.draggable=true;b.ondragstart=e=>{drag=b.dataset.x;e.dataTransfer.setData('text/plain',drag)};
   b.ondragover=e=>e.preventDefault();b.ondrop=e=>{
    e.preventDefault();const list=pins61(),a=list.indexOf(drag),i=list.indexOf(b.dataset.x);if(a<0||i<0)return;
    list.splice(i,0,...list.splice(a,1));put('home61',list);render()
   }
  })
 }
 if(pb?.classList.contains('cd-list')){
  const dock=$('#content .dock61');
  dock?.insertAdjacentHTML('afterend','<div class="rail80">'+xn('pair80','试卷＋答案')+xn('inbox80','待核对')+xn('draft80','恢复录入')+'</div>')
 }
 if(nb?.classList.contains('cd-list'))$('#content .dock61')?.insertAdjacentHTML('afterend','<div class="rail80">'+xn('inbox80','存疑题')+xn('know80','知识库')+xn('insight80','错因分析')+'</div>');
 if(word&&!$('.word-prompt',word))$('.sub70')?.insertAdjacentHTML('beforeend',xn('word80','拼写测验'));
 const id=$('[data-nb-project]')?.dataset.nbProject||$('#activeQuestion')?.dataset.qid||$('.pb-feedback')?.dataset.question50;
 if(id&&$('.fextra')&&!$('.fextra [data-x=know80]')){
  $('.fextra').insertAdjacentHTML('beforeend',row(xn('know80','关联知识',id),xn('correct80','校订',id),xn('tutor80','AI 引导',id)));
  const field=$('#activeQuestion textarea');if(field)mathKeys80(field)
 }
 if(screen==='settings')tools($('.cd-settings-search'),xn('move80','资料迁移')+xn('limits80','AI 用量'));
}
acts.dismiss80=()=>{put('seen80',true);$('.banner80')?.remove()};
acts.whats80=()=>{
 acts.dismiss80();
 panel('新版指南 · 0.8.1','<div class="hero80"><strong>从试卷到复习</strong><p>选择试卷和答案，核对后保存。打开「我的试卷 → 管理 → 小问与分值」，输入 3+5 即可分开作答。交卷后按步骤给分。</p></div>'+
 quickButton70('pair80','pdf','试卷与答案配对','多份 PDF、双栏切题、继续录入')+quickButton70('inbox80','list','待核对','找回猜对的题与校订记录')+
 quickButton70('know80','notes','知识库','反例、公式、关联题、记忆卡')+quickButton70('insight80','weekly','学习诊断','首答、复发、用时与错因')+
 quickButton70('move80','data','资料迁移','含 PDF 原件和阅读批注')+hint('电脑快捷键：Alt + I 配对录入，Alt + K 知识库，Alt + G 目标成绩。首页常用工具可拖动排序。'),'guideVersion80')
};
document.addEventListener('keydown',e=>{
 if(!e.altKey||e.repeat||e.ctrlKey||e.metaKey||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]'))return;
 const action={KeyI:'pair80',KeyK:'know80',KeyG:'goals80'}[e.code];if(action){e.preventDefault();acts[action]()}
});
function charge80(model){
 const d=get('calls80',[]),cap=get('limit80',20),n=d.filter(e=>day(e.at)===today()).length;
 if(n>=cap){note('已达到今日学习工具调用上限，可在「AI 用量」调整');return false}
 put('calls80',[{at:now(),model:String(model)},...d.filter(v=>now()-v.at<31*86400000)]);return true
}
acts.limits80=()=>{
 const calls=get('calls80',[]),n=calls.filter(v=>day(v.at)===today()).length;
 panel('AI 用量','<div class="hero80"><strong>今天已发起 '+n+' 次</strong>'+hint('仅统计本设备通过学习工具发送的请求，包括失败重试。独立聊天和其他外部服务单独计算。')+'</div>'+
 '<label>每日请求上限（0 停用）<input type="number" min="0" max="1000" id="lim80" value="'+get('limit80',20)+'"></label><label>每次费用估算（元，可选）<input type="number" min="0" step="any" id="cost80" value="'+E(get('cost80',''))+'"></label>'+
 (get('cost80')?hint('按填写的单价，今天约 '+(n*get('cost80')).toFixed(2)+' 元。实际以服务商账单为准。'):'')+primary('saveLimits80','保存')+
 '<h3>最近 30 次</h3>'+calls.slice(0,30).map(e=>hint(day(e.at)+' '+stamp(e.at)+' · '+e.model)).join(''),'limits80');
 acts.saveLimits80=()=>{
  const n=$('#lim80'),c=$('#cost80');if(!n.value||!n.validity.valid||!c.validity.valid)return note('请核对上限与单价');
  put('limit80',+n.value);put('cost80',c.value);acts.limits80()
 }
};
acts.tutor80=id=>{
 const q=queryQ(id),prompts=['只给出第一个必要提示，先提一个引导问题，不给出答案。','判断命题是否成立。若不成立给最简单的反例并逐项验证；若成立则解释条件。','按入门、标准、深入三档解释核心知识点，列出使用条件。','保留数学公式与原文，逐句中英对照翻译。','改变条件或解题角度，设计两道同考点变式，单列答案与校核。'];
 panel('AI 引导','<article class="xbox">'+E(q.stem)+'</article>'+hint('使用题干与选项文字。图片题请先识别或补全题干。')+row(...['只提示一步','寻找反例','分层讲解','双语翻译','变式训练'].map((s,i)=>xn('assist80',s,i)),xn('limits80','AI 用量')),'tutor80');
 acts.assist80=i=>aiRead(prompts[i],qtext(q))
};
// General vocabulary practice uses only the selected book.
const usage80=[
 ['affect','影响（动词）','effect 常用作名词，表示结果。','Stress can affect sleep.'],
 ['effect','结果；影响（名词）','常见搭配 have an effect on。','The change had little effect on sales.'],
 ['increase','增长','反义 decrease。名词形式可搭配 an increase in。','Prices increased by ten percent.'],
 ['decrease','减少','反义 increase。注意 by 表示差值，to 表示终值。','The number decreased to ten.'],
 ['accept','接受','注意 except 表示除……之外。','I accepted the invitation.'],
 ['except','除……之外','易混 accept 表示接受。','Everyone except Tom agreed.'],
 ['rise','上升（不及物）','区别 raise，后者通常接宾语。','Temperatures rise in May.'],
 ['raise','提高；举起','区别 rise。常见搭配 raise a question。','She raised her hand.'],
 ['significant','显著的；重要的','近义 important。名词 significance，副词 significantly。','The results showed a significant difference.'],
 ['practice','练习；惯例','英式拼写中动词常写作 practise。','Daily practice helps.'],
 ['lead','引领；导致','lead to + 名词。lead 读作 /led/ 还可表示铅。','Small steps lead to progress.'],
 ['record','记录；唱片','名词重音在前，动词重音在后。','Record the results in your notebook.']
];
function relate80(k){
 const entry=usage80.find(x=>x[0]===k);
 return entry?'<article class="xbox"><b>'+E(entry[1])+'</b>'+hint(entry[2])+'<p>'+E(entry[3])+'</p></article>':''
}
function readAloud80(text){
 if(!window.speechSynthesis)return note('请启用系统英语语音服务');
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=get('accent80','en-US');u.rate=get('speed80',.9);
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note('无法朗读，请检查系统语音包')};speechSynthesis.speak(u)
}
acts.word80=()=>{
 panel('词汇训练营','<div class="hero80"><strong>当前词本 · '+bookWords().length+' 词</strong><p>抽样测验只计算本轮表现，不改变记忆进度。错词可以单独再练。</p>'+row(primary('spell80','拼写测验'),xn('spell80','听写测验','audio'),xn('spell80','例句听写','sentence'))+'</div>'+
 row(xn('challenge60','挖空训练','cloze'),xn('mix','易混词'),xn('flip70','双向闪卡'),xn('library','切换词本'))+
 '<article class="xbox"><h3>前台发音设置</h3><div class="xgrid"><label>口音<select id="accent80"><option value="en-US">美式</option><option value="en-GB">英式</option></select></label><label>语速<select id="speed80">'+options(['0.6','0.75','0.9','1','1.25','1.5'])+'</select></label><label>连续听词间隔（秒）<select id="gap80">'+options(['0.5','1','2','3','5'])+'</select></label></div>'+xn('sample80','试听')+hint('设置自动保存，适用于本页测验和前台连续听词。可用音色取决于系统语音包。')+'</article>','word80');
 for(const [key,v] of [['accent80','en-US'],['speed80',.9],['gap80',1000]]){
  const el=$('#'+key);el.value=String(key==='gap80'?get(key,v)/1000:get(key,v));el.onchange=()=>put(key,key==='gap80'?el.value*1000:key==='speed80'?+el.value:el.value)
 }
 acts.sample80=()=>readAloud80('Practice makes progress.')
};
acts.spell80=k=>{
 const sentence=k==='sentence',pool=bookWords().filter(w=>wordGloss(w)&&(!sentence||sentence60(w)));
 if(!pool.length)return note('请先选择含释义或例句的词本');
 let list=wordShuffle(pool).slice(0,20),index=0,wrong=[],hints=0;
 const next=()=>{
  if(index>=list.length){
   panel('测验结果','<div class="hero80"><strong>独立答对 '+(list.length-wrong.length)+' / '+list.length+'</strong>'+hint('使用提示 '+hints+' 次。提示题计入重练。')+'</div>'+row(wrong.length?primary('retryWords80','再练错词'):'',xn('word80','返回训练营'))+wrong.map(w=>'<div class="xline"><b>'+E(w.word)+'</b>'+E(wordGloss(w))+'</div>').join(''),'spell80');
   acts.retryWords80=()=>{list=wrong;wrong=[];hints=0;index=0;next()};return
  }
  const w=list[index],answer=sentence?sentence60(w):wordKey(w);let used=0,done=false;
  const clean=s=>s.toLowerCase().replace(/[.,?!:;"“”]/g,'').replace(/\s+/g,' ').trim();
  panel('拼写与听写',hint('第 '+(index+1)+' / '+list.length+' 题')+'<progress max="'+list.length+'" value="'+index+'"></progress><div class="hero80">'+(k?primary('listen80','播放录音'):E(wordGloss(w)))+'</div>'+
  '<input autocomplete="off" autocorrect="off" spellcheck="false" id="spell80" placeholder="输入英文"><p id="clue80"></p><div id="answer80">'+row(xn('clue80','提示一个字母'),primary('judge80','检查'))+'</div>','spell80');
  const input=$('#spell80');
  acts.listen80=()=>readAloud80(answer);
  acts.clue80=()=>{if(!used)hints++;used=Math.min(answer.length,used+1);$('#clue80').textContent=answer.slice(0,used)+'…'};
  acts.judge80=()=>{
   if(done)return;done=true;const user=clean(input.value),target=clean(answer),ok=user===target;
   if(!ok||used)wrong.push(w);
   let i=0;while(i<target.length&&target[i]===user[i])i++;
   input.disabled=true;$('#answer80').innerHTML='<h3>'+E(ok?'拼写正确':'第 '+(i+1)+' 个字符有出入')+'</h3><p>'+E(answer)+'</p>'+primary('next80','继续')+wordInfo(w)
  };
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)acts.judge80()};acts.next80=()=>{index++;next()};
  if(k)acts.listen80()
 };
 next()
};
