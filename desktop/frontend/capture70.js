// Keep one PDF open per source, rasterize pages on demand.
let documents70=[];
function release70(){for(const pdf of documents70)pdf.destroy().catch(()=>{});documents70=[]}
async function pageImage70(item){
 if(!item.pdf70)return imageCanvas(item);
 const pg=await item.pdf70.getPage(item.origin60.page),v=pg.getViewport({scale:1});
 const view=pg.getViewport({scale:1800/Math.max(v.width,v.height)}),c=canvas(view.width,view.height);
 try{
  await pg.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
  const text=await pg.getTextContent(),lines=[];
  for(const x of text.items){
   if(!x.str?.trim())continue;
   const [left,y]=view.convertToViewportPoint(x.transform[4],x.transform[5]),h=Math.max(10,x.height*view.scale);
   const prior=lines.at(-1);
   if(prior&&Math.abs(prior.y-y)<Math.max(4,h*.3)&&left>=prior.left-3)prior.text+=' '+x.str.trim();
   else lines.push({left,y,top:y-h,text:x.str.trim()})
  }
  item.lines70=lines.sort((a,b)=>a.y-b.y||a.left-b.left);
  return c
 }finally{pg.cleanup()}
}
function scanPDF70(f){
 return withScan50(async(update,alive,gate)=>{
  update('正在打开 PDF…');
  const lib=await loadStudyPdf(),pdf=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
  try{
   if(!alive())return;
   let start=1,end=pdf.numPages;
   if(end>12){
    const part=prompt('共 '+end+' 页，每批最多 30 页。请输入页码范围。','1-'+Math.min(12,end));if(!part)return;
    const m=part.match(/^\s*(\d+)\s*(?:[-–至]\s*(\d+))?\s*$/);if(!m)throw Error('请输入页码或范围，如 1-12');
    start=+m[1];end=+(m[2]||m[1]);if(start<1||end<start||end>pdf.numPages||end-start>=30)throw Error('页码范围超出限制')
   }
   await gate();const id=await savePDF60(f);
   if(!alive())return;
   documents70.push(pdf);scanFile52=f.name;
   for(let i=start;i<=end;i++)photoQueue.push({pdf70:pdf,origin60:{id,name:f.name,page:i}});
   if(!src)await loadPhoto();else updateScan();
   if(alive())note('已加入 '+(end-start+1)+' 页。文字版可按题号切题。')
  }finally{if(!documents70.includes(pdf))await pdf.destroy().catch(()=>{})}
 })
}
function parsed70(text){
 const lines=text.replace(/\r/g,'').replace(/[（(]([A-F])[)）]/g,'\n$1. ').trim();
 const q=parseItems(lines)[0]||{stem:text};
 const points=lines.match(/[（(\[]\s*(\d{1,3})\s*(?:分|pts?|marks?|points?)\s*[)）\]]/i);
 return {...q,points60:points?Math.min(999,+points[1]):1}
}
acts.numberScan70=()=>withScan50(async(update,alive,gate)=>{
 const from=atPhoto,allPages=photoQueue.slice(from),placed=[];
 if(allPages.some(p=>!p.pdf70||p.pdf70!==allPages[0].pdf70))throw Error('请每次处理一份 PDF');
 let current=null;
 for(const [j,p] of allPages.entries()){
  await gate();update('按题号提取第 '+p.origin60.page+' 页');
  const image=await pageImage70(p);
  if(!alive())return;
  const lines=p.lines70,positions=lines.filter(l=>l.left<image.width*.42&&num60({stem:l.text})&&!/^\d+\.\d/.test(l.text));
  const piece=(top,end)=>{
   if(!current||end-top<5)return;
   const linesHere=lines.filter(l=>l.y>top&&l.y<end);
   if(!linesHere.length&&end-top<image.height*.12)return;
   const c=canvas(image.width,end-top);c.getContext('2d').drawImage(image,0,-top);
   current.pics.push(c.toDataURL('image/jpeg',.87));current.text.push(linesHere.map(l=>l.text).join('\n'));c.width=0
  };
  let top=0;
  for(const l of positions){
   const y=Math.max(0,Math.floor(l.top-8));
   if(current)piece(top,y);
   current={pics:[],text:[],source:p.origin60,n:num60({stem:l.text})};placed.push(current);top=y
  }
  piece(top,image.height);image.width=0
 }
 if(!placed.length)throw Error('没有识别到题号，请改用留白切题或手动框选。');
 if(!alive())return;
 const next=placed.filter(r=>r.pics.length).map(r=>({...parsed70(r.text.join('\n')),image:r.pics[0],extra70:r.pics.slice(1),number60:r.n,origin60:r.source}));
 if(!next.length)throw Error('未找到有效题图，请手动框选。');
 bound.push([drafts.length,from]);drafts.push(...next);atPhoto=photoQueue.length;await loadPhoto();
 note('已提取 '+next.length+' 题，请核对跨页部分、选项和分值。')
});
function dispatchFile70(files){
 if(!files.length)return;
 if($('dialog[open]')&&!['add70','scan'].includes(mode))return note('先完成当前操作，再导入文件');
 if(mode!=='scan')scan();
 if(files.length===1&&(/\.pdf$/i.test(files[0].name)||files[0].type==='application/pdf'))return scanPDF70(files[0]);
 if(!files.every(f=>f.type.startsWith('image/')))return note('每次请拖入一份 PDF 或一组图片');
 photoQueue.push(...files);if(!src)return loadPhoto().catch(e=>note(e.message));updateScan()
}
window.addEventListener('paste',e=>{
 if(e.defaultPrevented||e.target.closest?.('input,textarea,[contenteditable]'))return;
 const files=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));
 if(files.length){e.preventDefault();e.stopImmediatePropagation();if(mode==='add70'&&['words','files'].includes(dest160))confirm160(files[0]);else dispatchFile70(files)}
},true);
window.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
window.addEventListener('drop',e=>{
 if(!e.dataTransfer.files.length||e.target.matches('input[type=file]'))return;
 e.preventDefault();e.stopImmediatePropagation();dispatchFile70([...e.dataTransfer.files])
},true);
