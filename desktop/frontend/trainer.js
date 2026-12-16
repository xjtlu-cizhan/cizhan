const [extraBooks60,extraLex60,extraExamples60,license60]=@@extraWords@@;
Object.assign(catalog,extraBooks60);
for(const k of Object.keys(extraLex60))if(!lex(k))glossary[k]=extraLex60[k];
for(const k of Object.keys(extraExamples60))if(!sentences[k])sentences[k]=extraExamples60[k];
const units60=[
 ['数学 · 线性代数与微积分',`rank|秩；排名|The rank of this matrix is two.|这个矩阵的秩为二。
span|张成；跨度|Two independent vectors span the plane.|两个线性无关的向量张成这个平面。
kernel|核；零空间|The kernel contains the zero vector.|核包含零向量。
eigenvalue|特征值|A triangular matrix has each diagonal entry as an eigenvalue.|三角矩阵的每个对角元都是特征值。
eigenvector|特征向量|An eigenvector cannot be zero.|特征向量不能为零。
eigenspace|特征空间|The eigenspace is a subspace.|特征空间是一个子空间。
determinant|行列式|Swapping two rows changes the sign of the determinant.|交换两行会改变行列式的符号。
inverse|逆；逆矩阵|A singular matrix has no inverse.|奇异矩阵不存在逆矩阵。
basis|基；基础|These columns form a basis for the column space.|这些列构成列空间的一组基。
dimension|维数；尺寸|The dimension equals the number of vectors in a basis.|维数等于一组基中向量的个数。
nullity|零空间维数|Rank plus nullity equals the number of columns.|秩与零空间维数之和等于列数。
pivot|主元|Each nonzero row in echelon form has a pivot.|阶梯形矩阵的每个非零行都有一个主元。
subspace|子空间|A line through the origin is a subspace.|过原点的直线是子空间。
orthogonal|正交的|The two vectors are orthogonal.|这两个向量正交。
diagonalizable|可对角化的|Every real symmetric matrix is diagonalizable over the reals.|每个实对称矩阵都能在实数域上对角化。
injective|单射的|An injective linear map has a trivial kernel.|单射线性映射的核只有零向量。
surjective|满射的|A surjective map reaches every element of the codomain.|满射覆盖陪域中每个元素。
derivative|导数；衍生物|The derivative measures the instantaneous rate of change.|导数衡量瞬时变化率。
integral|积分；必要的|The definite integral gives the signed area.|定积分给出有向面积。
converge|收敛|The terms converge to zero.|这些项收敛到零。
continuity|连续性|Differentiability implies continuity.|可导蕴含连续。
asymptote|渐近线|The curve has a vertical asymptote.|该曲线有一条垂直渐近线。
substitution|换元；代入|Use substitution to simplify the integral.|用换元法简化积分。
concavity|凹凸性|The sign of the second derivative indicates concavity.|二阶导数的符号反映凹凸性。`],
 ['计算机 · 算法与系统',`array|数组|The array stores ten integers.|该数组存储十个整数。
recursion|递归|The solution uses recursion to visit each node.|这个解法使用递归访问每个节点。
iteration|迭代|Each iteration reduces the error.|每次迭代都减小误差。
complexity|复杂度|The algorithm has linear time complexity.|该算法具有线性时间复杂度。
queue|队列|The queue processes requests in order.|队列依次处理请求。
stack|栈|The stack returns the most recent item first.|栈最先返回最近加入的元素。
pointer|指针|The pointer refers to an address in memory.|指针指向内存中的一个地址。
compiler|编译器|The compiler reports a missing bracket.|编译器报告缺少括号。
cache|缓存|The cache avoids repeated downloads.|缓存避免重复下载。
latency|延迟|A local server can reduce latency.|本地服务器可以减少延迟。
throughput|吞吐量|The new design improves throughput.|新设计提高了吞吐量。
concurrency|并发|The program supports concurrency.|该程序支持并发。
inference|推理|The model runs inference on the device.|模型在设备上运行推理。
overfitting|过拟合|Validation can help detect overfitting.|验证有助于发现过拟合。
gradient|梯度|The gradient points toward the steepest increase.|梯度指向上升最快的方向。`],
 ['经济学 · 市场与决策',`elasticity|弹性|Demand elasticity varies across products.|不同产品的需求弹性不同。
equilibrium|均衡|Supply equals demand at market equilibrium.|市场均衡时供给等于需求。
marginal|边际的|The marginal cost of another copy is low.|再复制一份的边际成本很低。
subsidy|补贴|A subsidy can lower production costs.|补贴能降低生产成本。
inflation|通货膨胀|High inflation erodes purchasing power.|高通胀削弱购买力。
liquidity|流动性|Cash offers immediate liquidity.|现金具有即时流动性。
scarcity|稀缺性|Scarcity forces us to make choices.|稀缺性迫使我们作出选择。
incentive|激励|A bonus provides an incentive to work faster.|奖金提供了加快工作的激励。
deficit|赤字|Spending exceeded revenue and created a deficit.|支出超过收入形成了赤字。
depreciation|折旧；贬值|The firm records depreciation each year.|企业每年计提折旧。
surplus|剩余；盈余|The harvest produced a surplus.|丰收带来了盈余。
externality|外部性|Noise is a negative externality.|噪音是一种负外部性。`],
 ['学术英语 · 论证与研究',`hypothesis|假设|The data support our hypothesis.|数据支持我们的假设。
correlation|相关性|A correlation does not establish causation.|相关性不能确立因果关系。
variable|变量|We changed one variable at a time.|我们每次改变一个变量。
sample|样本|The sample included students from three cities.|样本包括三个城市的学生。
bias|偏差|Random selection can reduce selection bias.|随机选择可以减少选择偏差。
replicate|重复验证|Another team tried to replicate the study.|另一个团队尝试重复这项研究。
assumption|假定|We tested the assumption with a second survey.|我们用第二次调查检验了这个假定。
evidence|证据|The evidence supports a different conclusion.|证据支持另一种结论。
framework|框架|The framework links theory to practice.|这一框架将理论与实践联系起来。
limitation|局限|A small sample is a limitation of the study.|样本较小是本研究的一个局限。`]
];
for(const [name,raw] of units60){
 catalog[name]=raw.split('\n').map(line=>{
  const [w,m,en,zh]=line.split('|');glossary[w]=[m,lex(w)?.[1]||''];sentences[w]=en+'\n'+zh;return w
 })
}
acts.source60=()=>panel('离线词库',hint(Object.keys(glossary).length+' 条释义 · '+Object.keys(sentences).length+' 个例句词条。考试标签取自 ECDICT，与词斩内置词典交叉筛选，按词频分为两档，不代表官方大纲或等级。不同词本可能重叠。')+
 hint('英文释义和例句沿用项目词斩词典与 Tatoeba 双语语料，补充原创学科例句。')+
 '<p>https://tatoeba.org · CC BY 2.0 FR · https://creativecommons.org/licenses/by/2.0/fr/</p><details><summary>ECDICT · MIT</summary><p>https://github.com/skywind3000/ECDICT</p><pre>'+E(license60)+'</pre></details>');
const passages60=[
 ['矩阵与维数','A matrix has three columns and two pivots. Its rank is two, so its nullity is one. A single nonzero vector in its kernel forms a basis for that space.','rank nullity kernel basis'],
 ['处理请求','A queue stores each incoming request. A small cache avoids repeated downloads. The team measures latency and throughput before changing the design.','queue cache latency throughput'],
 ['市场政策','A subsidy lowers the marginal cost of production. The market moves toward a new equilibrium. The change in sales depends in part on demand elasticity.','subsidy marginal equilibrium elasticity'],
 ['检验假设','Our sample came from a single class. To reduce bias, we collected more evidence from other schools. We then tested our hypothesis again.','sample bias evidence hypothesis']
];
acts.train60=()=>{
 panel('语境训练',hint('按当前词本练习，每轮最多 10 词，结果计入复习计划。先在词库中心选用词本。')+
 row(primary('challenge60','例句挖空','cloze'),xn('challenge60','英选中','meaning'),xn('challenge60','看中文拼词','spell'),xn('flash','听写','dictate'),xn('flash','听音辨词','hear'),xn('mix','易混词'),xn('library','词库中心'))+
 '<h3>学科短文</h3>'+passages60.map(([title,body,list],i)=>'<article class="xbox"><h3>'+title+'</h3><p>'+body.replace(/[a-zA-Z]+/g,w=>lex(w.toLowerCase())?xn('lookup60',w,w.toLowerCase(),'lookup70'):w)+'</p>'+row(...list.split(' ').map(k=>xn('lookup60',k,k)),xn('readWords60','加入词本',i))+'</article>').join(''))
};
acts.readWords60=i=>{const [title,,list]=passages60[i];addWords(list.split(' ').map(k=>[k,lex(k)[0]]),title)};
const sentence60=w=>String(exampleOf(w)||sentences[wordKey(w)]||'').split('\n')[0];
function blank60(w){
 const k=wordKey(w);if(!/^[a-z '-]+$/.test(k))return '';
 const text=sentence60(w),out=text.replace(new RegExp('\\b'+k+'\\b','ig'),'_____');
 return text===out?'':out
}
let round60=[];
acts.challenge60=k=>{
 const pool=bookWords().filter(w=>wordGloss(w)&&(k!=='cloze'||blank60(w)));
 round60=wordShuffle(pool).slice(0,10).map(wordKey);
 if(!round60.length)return note('当前词本没有可练习的词条，请先加入一个学科词本');
 kind=k;acts.nextWord60()
};
acts.nextWord60=()=>{
 const w=wordV2(round60.shift()||'');if(!w)return acts.train60();
 answered=false;
 const pool=wordShuffle(bookWords().filter(v=>wordGloss(v)&&wordGloss(v)!==wordGloss(w))).slice(0,3);
 panel('语境训练',hint('剩余 '+(round60.length+1)+' 词')+'<article class="xbox"><h3>'+E(kind==='cloze'?blank60(w):kind==='meaning'?w.word:wordGloss(w))+'</h3>'+
 (kind==='meaning'?row(...wordShuffle([w,...pool]).map(v=>xn('judge60',wordGloss(v),wordKey(v)))):'<input autocomplete="off" id="wordInput60" placeholder="输入英文">'+primary('judge60','核对'))+'</article><div id="wordResult60"></div>','challenge60');
 acts.judge60=k=>{
  if(answered)return;
  const val=k||$('#wordInput60')?.value.trim()||'',ok=val.toLowerCase()===wordKey(w);
  if(!rate(w,ok?3:1,val))return;
  answered=true;$('#wordResult60').innerHTML='<h3>'+(ok?'答对了':'再记一次')+'</h3>'+wordInfo(wordV2(wordKey(w)))+primary('nextWord60',round60.length?'下一词':'结束')
 };
 if($('#wordInput60'))$('#wordInput60').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)acts.judge60('')}
};
