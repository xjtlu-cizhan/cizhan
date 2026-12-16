// Reference cards are authored for the app. User content stays editable and separate.
const guides80=[
 ['线代','矩阵的可逆性','可逆|逆矩阵|invertible|行列式|determinant','对 n 阶方阵 A，下列条件等价：可逆、det A ≠ 0、秩为 n、零空间只有零向量、0 不是特征值。','可逆矩阵之和未必可逆。I 与 −I 都可逆，两者相加是零矩阵。','上三角矩阵对角元 2、−1、3，行列式为 −6，因此可逆。'],
 ['线代','秩与零空间','秩|零空间|rank|nullity|kernel|主元','m × n 矩阵满足 rank A + dim ker A = n。每个自由变量对应一个独立方向。','右端取列数。行满秩的宽矩阵仍可能有非零核。','4 × 5 矩阵秩为 3，则零空间维数为 2。'],
 ['线代','单射与满射','单射|满射|onto|one.to.one|线性变换','A 表示从 Rⁿ 到 Rᵐ 的线性映射。列满秩等价于单射，行满秩等价于满射。','维数不同时两者不等价。把平面投影到 x 轴可满射而非单射。','3 × 2 矩阵有两个主元时为单射，但不能覆盖整个 R³。'],
 ['线代','相似与特征空间','相似|特征值|特征空间|similar|eigen','若 B=P⁻¹AP，则同一特征值对应的特征空间满足 E(B)=P⁻¹E(A)，维数相同。','空间本身不一定相同。交换坐标后，特征向量方向可以改变。','diag(1,2) 与 diag(2,1) 相似。特征值 1 对应的方向分别是两条坐标轴。'],
 ['线代','对角化','对角化|diagonaliz','n 阶矩阵在给定数域上可对角化，当且仅当有 n 个线性无关的特征向量。','互异特征值足够，但并非必要。单位矩阵只有一个不同的特征值。','若 A=PDP⁻¹，则对正整数 k 有 Aᵏ=PDᵏP⁻¹。'],
 ['线代','子空间与基','子空间|向量空间|subspace|basis|线性无关','子空间含零向量，且对加法和数乘封闭。基必须线性无关并张成整个空间。','维数表示基向量个数。实数域上的非零子空间有无穷多个向量。','R⁵ 中三维子空间的任一组基恰有三个向量。'],
 ['高数','变限积分求导','定积分|变限|integral|积分上限','被积函数 f 连续、上下限可导时，导数为 f(b(x))b′(x) − f(a(x))a′(x)。','下限项有负号，且上下限都要用链式法则。','从 −x 到 x² 对 2+sin t 积分，在 x=1 处导数为 2(2+sin 1)+(2−sin 1)=6+sin 1。'],
 ['高数','导数与连续性','导数|可导|连续|derivative|differentiab','函数在一点可导，则在该点连续。判断可导可比较左右差商极限。','连续不能保证可导。绝对值函数在 0 处连续，左右导数分别为 −1 和 1。','求切线时，先求斜率 f′(a)，再用 y−f(a)=f′(a)(x−a)。'],
 ['高数','夹逼与极限','极限|夹逼|limit|squeeze','若邻域内 g ≤ f ≤ h，且 g、h 在目标点有相同极限 L，则 f 的极限也为 L。','正弦因子振荡时，不要把它当作单独有极限。','|x² sin(1/x)| ≤ x²，所以 x 趋于 0 时原式趋于 0。'],
 ['高数','拉格朗日中值定理','中值定理|mean value','闭区间连续、开区间可导且 a < b 时，存在 c ∈ (a,b) 使 f′(c) 等于端点割线斜率。','求出的点必须在开区间内。导数不要求连续。','f(x)=x² 在 [1,3] 的平均变化率为 4，解 2c=4 得 c=2。'],
 ['概率','独立与互斥','独立事件|互斥|independent events','独立事件满足 P(A∩B)=P(A)P(B)。互斥事件不能同时发生。','两个概率都大于零的互斥事件不独立。','掷一次公平骰子，偶数与大于 4 同时发生的概率为 1/6，等于 1/2 × 1/3。']
];
const personal80=()=>get('notes80',[]);
function refs80(){
 const list=guides80.map(([group,title,pattern,body,trap,example],i)=>({id:'r'+i,group,title,body,trap,example,test:q=>new RegExp(pattern,'i').test(q.stem+' '+topics(q).join(' '))}));
 return list.concat(personal80().map(n=>({...n,test:q=>n.qid===q.id||topics(q).includes(n.title)})))
}
function card80(front,back,source){
 if(!front.trim()||!back.trim())return note('请先填写标题和内容');
 if(state.studyCards?.some(c=>c.front===front&&c.back===back))return note('复习卡已存在');
 if(storeData(d=>(d.studyCards??=[]).push({id:uid(),front,back,source,at:now()})))note('已加入复习卡')
}
acts.know80=id=>{
 const q=queryQ(id),refs=refs80(),tags=set(refs.map(r=>r.group));
 panel('知识库',row(primary('memo80','新建笔记',q?.id),xn('cards','复习卡片'),xn('map60','考点地图'))+
 '<input id="knowQuery80" type="search" placeholder="搜索公式、概念、例题"><div class="chips80">'+['全部',...tags].map((s,i)=>xn('category80',s,i)).join('')+'</div><div id="refs80"></div>','know80');
 const input=$('#knowQuery80'),out=$('#refs80');
 let group=0;
 function draw(){
  all('[data-x=category80]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)));
  const list=refs.filter(r=>(!group||tags[group-1]===r.group)&&norm(r.title+r.body+(r.example||'')+(r.trap||'')).includes(norm(input.value)));
  if(q)list.sort((a,b)=>Number(b.test(q))-Number(a.test(q)));
  out.innerHTML=list.map(r=>'<button class="line80" data-x="guide80" data-id="'+E(r.id)+'"><span><small>'+E(r.group)+(q&&r.test(q)?' · 当前题相关':'')+'</small><strong>'+E(r.title)+'</strong></span>›</button>').join('')||hint('没有匹配的条目，可新建个人笔记')
 }
 acts.category80=i=>{group=+i;draw()};input.oninput=draw;draw()
};
acts.guide80=id=>{
 const r=refs80().find(v=>v.id===id);if(!r)return;
 const qs=state.questions.filter(q=>!q.binAt&&!q.referenceOnly&&r.test(q)),wrong=new Set(mistakeEntries().map(v=>v.q.id)),errors=qs.filter(q=>wrong.has(q.id));
 panel(r.title,'<article class="hero80"><strong>'+E(r.group)+'</strong><p>'+tex50(r.body)+'</p></article>'+
 (r.trap?'<article class="xbox"><h3>易错点与反例</h3><p>'+E(r.trap)+'</p><h3>例题</h3><p>'+E(r.example)+'</p></article>':'')+
 row(xn('addGuide80','加入复习卡'),r.test&&r.id.startsWith('r')?xn('memo80','写笔记','', ''):xn('changeMemo80','编辑笔记'),xn('know80','知识库'))+
 '<h3>关联练习</h3>'+row(qs.length?primary('trainGuide80','专项练习 · '+qs.length):'',errors.length?xn('mistGuide80','关联错题 · '+errors.length):'')+
 (qs.slice(0,20).map(q=>xn('open50',q.stem.slice(0,65),q.id,'line80')).join('')||hint('录入相关题目后自动关联')),'guide80');
 acts.addGuide80=()=>card80(r.title,[r.body,r.trap,r.example].filter(Boolean).join('\n'),r.group);
 acts.changeMemo80=()=>writeMemo80(r);
 acts.trainGuide80=()=>run60(qs);acts.mistGuide80=()=>run60(errors,true)
};
function writeMemo80(r){
 panel('个人笔记','<label>分类<input id="ng80" value="'+E(r.group||'个人笔记')+'"></label><label>标题或考点<input id="nt80" value="'+E(r.title)+'"></label><label>笔记<textarea rows="9" id="nb80">'+E(r.body)+'</textarea></label>'+hint('保存在本机，可通过资料迁移带走。')+row(primary('saveMemo80','保存笔记'),xn('know80','知识库'),r.id?xn('deleteMemo80','删除笔记'):'') ,'memo80');
 acts.deleteMemo80=()=>{if(r.id&&confirm('删除这条个人笔记？已加入的复习卡将保留。')){put('notes80',personal80().filter(n=>n.id!==r.id));acts.know80()}};
 acts.saveMemo80=()=>{
  const n={id:r.id||'m'+uid(),group:$('#ng80').value.trim()||'个人笔记',title:$('#nt80').value.trim(),body:$('#nb80').value.trim(),qid:r.qid};
  if(!n.title||!n.body)return note('请填写标题和内容');
  put('notes80',[n,...personal80().filter(o=>o.id!==n.id)]);acts.guide80(n.id)
 }
}
acts.memo80=id=>{const q=queryQ(id);writeMemo80({qid:q?.id,title:q?topics(q)[0]:'',group:q?.subject,body:''})};
acts.goals80=id=>{
 const courses=get('courses80',[]),g=courses.find(c=>c.id===id)||{name:'',target:85,rows:[['期中',30,90],['平时',20,95],['期末',50,'']]};
 panel('目标成绩','<div class="chips80">'+courses.map(c=>xn('goals80',c.name,c.id)).join('')+xn('goals80','＋ 新课程')+'</div>'+
 '<div class="hero80" id="need80" role="status"></div><div class="xgrid"><label>课程名称<input id="course80" placeholder="示例 · 高等数学" value="'+E(g.name)+'"></label><label>目标总分<input type="number" min="0" max="100" id="target80" value="'+E(g.target)+'"></label></div>'+
 hint('按百分制计算。留空的项目按同一平均得分估算，示例数据可以直接改。')+
 '<div class="weights80"><b>项目</b><b>权重 %</b><b>成绩</b></div><div id="weights80"></div>'+row(xn('plus80','＋ 项目'),primary('saveGoal80','保存课程'),xn('scores','考试成绩'),g.id?xn('eraseGoal80','删除课程'):'')+
 '<details class="xbox"><summary>班级或年级排名换算</summary><div class="xgrid"><label>排名<input type="number" id="pos80" min="1"></label><label>总人数<input type="number" id="size80" min="1"></label></div><p id="rank80"></p></details>','goals80');
 const box=$('#weights80'),out=$('#need80');
 function add([name='',w='',s='']){
  box.insertAdjacentHTML('beforeend','<div class="weights80"><input aria-label="项目" value="'+E(name)+'"><input aria-label="权重" type="number" min="0" max="100" value="'+E(w)+'"><input aria-label="成绩" type="number" min="0" max="100" value="'+E(s)+'"><button aria-label="移除项目">×</button></div>')
 }
 function update(){
  const rows=all('.weights80',box).map(el=>all('input',el).map(e=>e.value.trim())),t=$('#target80').value;
  let total=0,unknown=0,got=0;
  for(const [,w,s] of rows){total+=+w;if(s==='')unknown+=+w;else got+=w*s/100}
  const need=Math.ceil(((t-got)*100/unknown-1e-9)*100)/100;
  const invalid=!t||+t<0||+t>100||rows.some(([n,w,s])=>!n||+w<=0||+w>100||+s<0||+s>100)||Math.abs(total-100)>.00001;
  out.textContent=invalid?'请填写项目名及有效分数，权重合计须为 100%（当前 '+Number(total.toFixed(2))+'%）':!unknown?'最终成绩 '+got.toFixed(2)+(got+1e-8>=+t?' · 已达标':' · 未达标'):need>100?'目标超出范围 · 最高 '+(got+unknown).toFixed(2)+' 分':need<=0?'已达到目标分数':'剩余项目平均至少需要 '+need+' 分';
  const i=+$('#pos80').value,n=+$('#size80').value;
  $('#rank80').textContent=Number.isInteger(i)&&Number.isInteger(n)&&i>0&&i<=n?'位于前 '+(100*i/n).toFixed(2)+'%':'请输入有效的排名和人数';
  return invalid?null:{name:$('#course80').value.trim(),id:g.id||uid(),rows,target:+t}
 }
 g.rows.forEach(add);$('.xbody',dlg).oninput=update;update();
 box.onclick=e=>{if(e.target.matches('button')){e.target.parentElement.remove();update()}};
 acts.plus80=()=>{add([]);update()};
 acts.eraseGoal80=()=>{if(g.id&&confirm('删除该课程的目标配置？考试记录将保留。')){put('courses80',courses.filter(c=>c.id!==g.id));acts.goals80()}};
 acts.saveGoal80=()=>{const c=update();if(!c?.name)return note('请检查课程名称、成绩和权重');put('courses80',[c,...courses.filter(v=>v.id!==c.id)]);acts.goals80(c.id);note('已保存到本机')}
};
const ratio80=(n,d)=>d?Math.round(n*100/d)+'%':'—';
acts.insight80=()=>{
 const qs=new Map(state.questions.filter(q=>!q.binAt).map(q=>[q.id,q])),rows=state.attempts.filter(a=>graded60(a)&&qs.has(a.questionId)).sort((a,b)=>a.at-b.at);
 const first=new Map(),subjects=new Map(),hours=[0,0,0,0],time=[],causes=new Map(),old=now()-7*86400000;
 for(const a of rows){
  const id=a.questionId,sub=qs.get(id).subject;
  if(!first.has(id))first.set(id,a);
  if(a.elapsed>0)time.push(a.elapsed);
  hours[Math.floor(new Date(a.at).getHours()/6)]++;
  if(!subjects.has(sub))subjects.set(sub,[]);subjects.get(sub).push(a)
 }
 const prev=new Set(),reviewed=new Set(),relapse=new Set(),firstMist=new Set();
 for(const a of rows){
  const id=a.questionId;if(prev.has(id)){reviewed.add(id);if(a.result==='wrong')relapse.add(id)}
  if(a.result==='wrong')firstMist.add(id);else if(firstMist.has(id))prev.add(id)
 }
 for(const e of state.errorLogs||[])for(const reason of e.reasons||[]){
  const v=causes.get(reason)||[0,0];if(e.at>=old-7*86400000)v[+(e.at>=old)]++;causes.set(reason,v)
 }
 const starts=new Map(state.words.map(w=>[wordKey(w),wordFirstAt(w)]));
 const words=(state.wordPracticeEvents||[]).filter(e=>e.at>=old&&starts.get(e.wordKey)<=e.at-14*86400000);
 const cells=[['首答正确率',accuracy60([...first.values()])],['错题复发率',ratio80(relapse.size,reviewed.size)],['计时题平均',time.length?Math.round(sum80(time)/time.length/1000)+' 秒':'—'],['长期词汇复习',ratio80(words.filter(e=>e.outcome==='correct').length,words.length)]];
 panel('学习诊断','<div class="stats80">'+cells.map(([k,t])=>'<div><small>'+k+'</small><strong>'+t+'</strong></div>').join('')+'</div>'+
 hint('统计已判分的在库题目。复发率按错后答对、又复练的题目计算。词汇取近 7 天复习且初学至少 14 天的记录。')+
 '<article class="xbox"><h3>各科正确率</h3>'+([...subjects].map(([k,a])=>'<div class="track70"><span>'+E(k)+'</span><progress value="'+a.filter(x=>x.result==='correct').length+'" max="'+a.length+'"></progress><small>'+accuracy60(a)+' · '+a.length+' 次</small></div>').join('')||hint('完成练习后显示'))+
 '<h3>答题时段</h3>'+hours.map((n,i)=>'<div class="track70"><span>'+['凌晨','上午','下午','晚间'][i]+'</span><progress value="'+n+'" max="'+Math.max(1,...hours)+'"></progress><small>'+n+' 次</small></div>').join('')+'</article>'+
 '<article class="xbox"><h3>错因 · 前七天 → 近七天</h3>'+([...causes].map(([k,v])=>'<div class="xline"><strong>'+E(k)+'</strong><span>'+v.join(' → ')+'</span>'+xn('causeRun80','练习',k)+'</div>').join('')||hint('答错时选择「记录错因」，这里会显示趋势。'))+'</article>'+
 row(primary('weak70','错题复习卷'),xn('map60','知识点趋势'),xn('goals80','目标成绩')),'insight80')
};
acts.causeRun80=k=>{
 const ids=new Set((state.errorLogs||[]).filter(e=>e.reasons.includes(k)).map(e=>e.id));
 const qs=set(state.attempts.filter(a=>ids.has(a.id)).map(a=>a.questionId)).map(queryQ).filter(q=>q&&!q.binAt);
 if(qs.length)run60(qs,true);else note('该错因没有可用题目')
};
