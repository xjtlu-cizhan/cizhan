// Accent colours are a device preference. Never put a raw user string into CSS or markup.
const theme181=(()=>{
 const palette=[
  ['松绿','Pine','#087F70'],['靛蓝','Indigo','#4C57B9'],['玫红','Rose','#A33B62'],['海蓝','Ocean','#1565C0'],
  ['紫藤','Violet','#7742B5'],['琥珀','Amber','#B45C09'],['青碧','Teal','#147D89'],['石墨','Graphite','#475569']
 ];
 function normalize(s){
  const m=typeof s==='string'&&s.trim().match(/^#?([\da-f]{6})$/i);
  return m?'#'+m[1].toUpperCase():null
 }
 function selected(p){
  const preset=palette.find(([key])=>key===p.accent);
  return preset?.[2]||(p.accent==='自定义'&&normalize(p.customAccent))||palette[0][2]
 }
 const rgb=hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
 function mix(a,b,t){
  const end=rgb(b);
  return '#'+rgb(a).map((x,i)=>Math.round(x+(end[i]-x)*t).toString(16).padStart(2,'0')).join('').toUpperCase()
 }
 function luminance(hex){
  return rgb(hex).reduce((sum,x,i)=>{
   const u=x/255;
   return sum+[.2126,.7152,.0722][i]*(u<=.04045?u/12.92:((u+.055)/1.055)**2.4)
  },0)
 }
 function ratio(a,b){
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
 }
 // Keep the chosen colour intact in preferences. Derive accessible variants per surface.
 function legible(base,toward,surfaces){
  const ok=c=>surfaces.every(bg=>ratio(c,bg)>=4.5);
  if(ok(base))return base;
  let lo=0,hi=1;
  for(let i=0;i<10;i++){
   const t=(lo+hi)/2;
   if(ok(mix(base,toward,t)))hi=t;else lo=t
  }
  return mix(base,toward,hi)
 }
 function colors(p,dark){
  const raw=selected(p),white='#FFFFFF',black='#000000';
  const paper=dark?'#202B34':white,soft=dark?'#141E27':'#F6F8FA';
  const main=legible(raw,black,[white]),tint=mix(paper,raw,dark ? .18 : .11);
  const text=legible(raw,dark?white:black,[paper,tint,soft]);
  return {'--main':main,'--pine':text,'--mint':tint,'--accent-hover':mix(main,black,.15),'--accent-raw':raw}
 }
 function apply(target,p,dark){
  for(const [k,c] of Object.entries(colors(p,dark)))target.style.setProperty(k,c)
 }
 function markup(T){
  return '<section class="accent181" aria-labelledby="accent181Title">'+
   '<div class="a181Head"><h3 id="accent181Title">'+T('主题颜色','Theme color')+'</h3><button type="button" data-a181-reset>'+T('恢复默认','Reset')+'</button></div>'+
   '<div class="a181Swatches" role="group" aria-labelledby="accent181Title">'+palette.map(([zh,en,hex],i)=>
    '<button type="button" data-a181-index="'+i+'" aria-pressed="false"><i aria-hidden="true" style="background:'+hex+'"></i>'+T(zh,en)+'</button>').join('')+'</div>'+
   '<label class="a181Label" for="a181Hex">'+T('自定义颜色','Custom color')+'</label>'+
   '<div class="a181Custom"><input type="color" aria-label="'+T('打开取色器','Open color picker')+'" data-a181-picker>'+
   '<input type="text" id="a181Hex" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="a181Hint" placeholder="#087F70"></div>'+
   '<small id="a181Hint" role="status"></small>'+
   '<div class="a181Preview" aria-label="'+T('效果预览','Preview')+'"><div><span>'+T('刷题','Practice')+'</span><span>'+T('背单词','Words')+'</span><span>'+T('错题','Mistakes')+'</span></div>'+
   '<strong>'+T('继续练习','Resume')+'</strong></div></section>'
 }
 function bind(root,p,T,preview){
  const host=root.querySelector('.accent181'),hex=host.querySelector('#a181Hex');
  const picker=host.querySelector('[data-a181-picker]'),hint=host.querySelector('#a181Hint');
  const choices=[...host.querySelectorAll('[data-a181-index]')];
  const save=root.querySelector('[data-x="savePrefs"]');
  function validity(valid){
   hex.setAttribute('aria-invalid',String(!valid));
   if(save)save.disabled=!valid;
   hint.textContent=valid?T('输入六位色值。按钮和文字会自动调整明暗。','Six hex digits. Text and buttons adapt for contrast.'):
    T('请输入六位十六进制色值，例如 #087F70。','Use six hex digits, e.g. #087F70.')
  }
  function draw(typing=false){
   const value=selected(p);
   if(!typing)hex.value=value;
   picker.value=value;
   const idx=palette.findIndex(a=>a[2]===value);
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)));
   validity(true);preview(p)
  }
  function choose(value,typing=false){
   const next=normalize(value);
   if(!next){validity(false);return}
   const item=palette.find(a=>a[2]===next);
   p.accent=item?.[0]||'自定义';
   if(!item)p.customAccent=next;
   draw(typing)
  }
  choices.forEach((b,i)=>b.onclick=()=>choose(palette[i][2]));
  host.querySelector('[data-a181-reset]').onclick=()=>{delete p.customAccent;choose(palette[0][2])};
  picker.oninput=picker.onchange=()=>choose(picker.value);
  hex.oninput=()=>choose(hex.value,true);
  hex.onchange=()=>choose(hex.value);
  draw();
  return ()=>{if(!normalize(hex.value)){validity(false);hex.focus();return false}return true}
 }
 return {selected,colors,apply,markup,bind,ratio,normalize}
})();
