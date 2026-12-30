// The app, Markdown download and printable guide use one source.
(()=>{
 const source='@@handbook170@@';
 const book=source.trim().split(/^## /m).slice(1).map(part=>{
  const [name,...blocks]=part.trim().split(/^### /m);
  const pages=blocks.map(block=>{
   const [title,...lines]=block.trim().split('\n');
   return {title,lines:lines.filter(Boolean),keys:(title+' '+lines.join(' ')).toLowerCase()}
  });
  return {name:name.trim(),pages}
 });
 acts.manual170=()=>{
  const T=trD;
  panel(T('使用说明书','User guide · 中文'),
   '<div class="guideTools"><input type="search" id="guideFind" aria-label="搜索说明书" placeholder="搜索说明书，如 前置、错题、同步"><button id="guideSave">下载手册</button></div>'+
   '<div class="guideBody"><div class="guideNav" role="navigation" aria-label="手册目录"></div>'+
   '<select id="guideSelect" aria-label="选择章节">'+book.map((c,i)=>'<option value="'+i+'">'+E(c.name)+'</option>').join('')+
   '</select><div class="guideRead" tabindex="0"></div></div>','manual170');
  const search=$('#guideFind',dlg),toc=$('.guideNav',dlg),out=$('.guideRead',dlg),select=$('#guideSelect',dlg);
  let selected=0;
  const renderPage=()=>{
   const q=search.value.trim().toLowerCase();
   const items=book.map(c=>q&&!c.name.toLowerCase().includes(q)?c.pages.filter(p=>p.keys.includes(q)):c.pages);
   toc.innerHTML=book.map((c,i)=>'<button data-chapter="'+i+'" aria-pressed="'+(!q&&i===selected)+'" '+(!items[i].length?'disabled':'')+'>'+E(c.name)+'</button>').join('');
   select.value=String(selected);
   const count=items.reduce((n,a)=>n+a.length,0);
   const heads=q?'<small role="status">'+count+' 个匹配小节 · 清空搜索返回目录</small>':'';
   const chapters=book.map((c,i)=>{
    if(!items[i].length||(!q&&i!==selected))return '';
    return '<h2>'+E(c.name)+'</h2>'+items[i].map(p=>{
     const links=[...entries61].filter(([id,v])=>p.title.includes(v[1])&&['map110','library120','know80','shelf60','map60','prefs','space60','move80','connect140','center130','review110','blue110'].includes(id));
     return '<section><h3>'+E(p.title)+'</h3>'+p.lines.map(line=>'<p>'+E(line.replace(/^- /,'• '))+'</p>').join('')+
      links.map(([id,v])=>'<button data-x="'+id+'">打开'+E(v[1])+' ↗</button>').join('')+'</section>'
    }).join('')
   }).join('');
   out.innerHTML=heads+(chapters||'<p>未找到相关条目。请换一个短一些的关键词，例如「地图」。</p>')+
    (!q?'<div class="guidePager">'+(selected?'<button data-chapter="'+(selected-1)+'">上一章</button>':'')+
     '<small>'+(selected+1)+' / '+book.length+'</small>'+(selected<book.length-1?'<button data-chapter="'+(selected+1)+'">下一章</button>':'')+'</div>':'');
   out.scrollTop=0
  };
  const openChapter=i=>{selected=+i;search.value='';renderPage();$('.guideNav [aria-pressed=true]',dlg)?.scrollIntoView({block:'nearest'})};
  $('.guideBody',dlg).onclick=e=>{const b=e.target.closest('[data-chapter]');if(b)openChapter(b.dataset.chapter)};
  select.onchange=()=>openChapter(select.value);
  search.oninput=renderPage;
  $('#guideSave',dlg).onclick=()=>download('CampusDesk-@@appVersion@@-Guide.md',source,'text/markdown;charset=utf-8');
  renderPage()
 }
})();
