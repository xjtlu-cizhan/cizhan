"""Build the standalone HTML and PDF from frontend/handbook.md, with optional UI captures."""
from html import escape
from pathlib import Path
from base64 import b64encode
import argparse,json,os,re
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("out",type=Path)
parser.add_argument("--screens",type=Path,help="Directory containing desktop and phone captures of the same example")
args=parser.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
version=json.loads((root/'package.json').read_text())['version']
src=(root/'frontend'/'handbook.md').read_text(encoding='utf8')
chapters=re.split(r'^## ',src,flags=re.M)[1:]
names=[ch.splitlines()[0] for ch in chapters]
def screenshot(name,alt):
    if not args.screens:
        return ''
    data=b64encode((args.screens/(name+'.png')).read_bytes()).decode()
    return f'<img alt="{alt}" src="data:image/png;base64,{data}">'
def sheet(num,body,kind=''):
    return f'''<article class="sheet {kind}" id="p{num}"><header><b>Campus Desk</b><span>使用说明书　/　v{version}</span></header><div class="content">{body}</div>
    <footer><a href="#p0">返回目录 ↑</a><span>{num+1:02}</span></footer></article>'''

style="""
*{box-sizing:border-box}
body{--ink:#192e42;--accent:#05766c;--line:#dae6e7;background:#eff4f5;color:var(--ink);margin:0;font-family:system-ui,"Noto Sans CJK SC",sans-serif;line-height:1.7;font-size:15px}
a{color:var(--accent);text-decoration:none}
.bar{position:sticky;top:0;background:#12323d;color:white;padding:10px;z-index:4;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
.bar a{color:white}
input,button{border-radius:6px;padding:9px 12px;min-width:0;font:inherit;border:0;line-height:1.3}
input{width:min(410px,47vw)}button{background:#ceefe7;color:#134c49;cursor:pointer;white-space:nowrap}
.sheet{width:min(210mm,100%);margin:24px auto;padding:13mm 16mm;box-shadow:0 2px 16px #1c384210;background:white;position:relative;scroll-margin-top:76px}
header,footer{display:flex;justify-content:space-between;align-items:center;color:#55707b;font-size:13px}
header{border-bottom:1px solid var(--line);padding-bottom:13px}
header b{font-size:19px;letter-spacing:.4px;color:var(--accent)}
footer{margin-top:28px;padding-top:12px;border-top:1px solid var(--line)}
h1,h2,h3,p{margin:0}
h1{font-size:39px;line-height:1.4;letter-spacing:1px;margin:22px 0 4px}
h2{font-size:27px;margin:23px 0 16px;line-height:1.45}
h3{font-size:17px;color:var(--accent);margin-bottom:5px}
section{margin:0 0 15px}
p{margin:3px 0;text-align:justify}
li{margin:4px 0 4px 1.3em}
li::marker{color:var(--accent)}
img{max-width:100%;display:block;border-radius:11px;border:1px solid var(--line)}
.cover img{margin:21px auto 12px}
.cover p,.plate p{color:#48616c}
.cover h2{margin:12px 0 8px;font-size:19px}
nav{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,auto);column-gap:26px}
nav a{border-bottom:1px solid #e3ecec;font-size:14px;line-height:2.5;white-space:nowrap;color:var(--ink)}
nav b,h2 b{color:var(--accent);margin-right:14px}
nav a:hover{text-decoration:underline}
figure{margin:16px 0 6px}
figcaption{font-size:14px;margin:6px 0 18px;color:#436172}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.pair img{max-height:612px;margin:auto}
.pair strong{display:block;font-size:17px;color:var(--accent);margin-bottom:5px}
@media screen and (max-width:670px){
 .sheet{padding:20px 16px;margin:12px auto}
 h1{font-size:28px}h2{font-size:20px}header{font-size:12px}
 nav{grid-template-rows:repeat(14,auto)}
 .bar{font-size:13px;gap:7px}.bar button{padding:9px}
 .pair{display:block}
}
@page{size:A4;margin:0}
@media print{
 .bar{display:none}
 body{background:white}
 .sheet{margin:0;height:296.8mm;box-shadow:none;break-after:page}
 .sheet:last-child{break-after:auto}
 footer{position:absolute;left:16mm;right:16mm;bottom:11mm}
}
"""
toc=''.join(f'<a href="#p{i}"><b>{t[:2]}</b>{escape(t[3:])}</a>' for i,t in enumerate(names,1))
pages=[sheet(0,'<h1>Campus Desk 使用说明书</h1><p>从第一张知识地图到整卷复盘　·　点击目录可直接跳转</p>'+
             screenshot('after1366','知识地图及当前节点的练习与掌握度')+'<h2>目录</h2><nav>'+toc+'</nav>','cover')]
for i,ch in enumerate(chapters,1):
    blocks=re.split(r'^### ',ch,flags=re.M)
    name=blocks[0].strip()
    body=f'<h2><b>{name[:2]}</b>{escape(name[3:])}</h2>'
    for block in blocks[1:]:
        title,*lines=block.strip().splitlines()
        body+='<section><h3>'+escape(title)+'</h3>'
        listing=False
        for line in lines:
            if not line:continue
            if line.startswith('- '):
                if not listing:body+='<ul style="margin:0;padding:0">';listing=True
                body+='<li>'+escape(line[2:])+'</li>'
            else:
                if listing:body+='</ul>';listing=False
                body+='<p>'+escape(line)+'</p>'
        body+=('</ul>' if listing else '')+'</section>'
    pages.append(sheet(i,body))

if args.screens:
    pages.append(sheet(len(pages),'''<h2>图解　手机上的知识地图</h2>
        <p>示例使用同一份高数题库。拖动空白处切换可见区域，点节点后可直接操作下方工具栏。</p><div class="pair">'''+
        '<figure>'+screenshot('initial390','手机导图全屏视图')+'<figcaption><strong>1　选中主题</strong>用加号添加下级或同级，用铅笔编辑。点底部的节点标题展开详情。</figcaption></figure>'+
        '<figure>'+screenshot('after390','手机导数节点详情')+'<figcaption><strong>2　针对薄弱点补练</strong>选中导数后，可做全部 4 道题，也可只重练 3 道曾答错的题。上滑查看笔记和列表。</figcaption></figure></div>','plate'))
html='''<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Campus Desk 使用说明书</title><style>'''+style+'''</style><body><div class="bar">
<a href="#p0">目录</a><input type="search" id="query" placeholder="搜索章节、功能和操作" aria-label="搜索说明书"><span id="count" role="status"></span>
<button onclick="clearAll();print()">打印全书</button></div>'''+''.join(pages)+'''
<script>
const find=document.getElementById('query')
const apply=()=>{
 const q=find.value.trim().toLowerCase()
 let count=0
 document.querySelectorAll('.sheet').forEach(ch=>{
   const title=ch.querySelector('h2').textContent.toLowerCase().includes(q)
   let matches=0
   ch.querySelectorAll('section').forEach(p=>{
     p.hidden=!title&&!p.textContent.toLowerCase().includes(q)
     if(!p.hidden)matches++
   })
   ch.hidden=!!q&&!matches
   if(matches)count++
 })
 document.getElementById('count').textContent=q?count+' 章':''
}
function clearAll(){find.value='';apply()}
document.querySelectorAll('a[href="#p0"]').forEach(a=>a.onclick=clearAll)
find.oninput=()=>{apply();scrollTo(0,0)}
</script></body></html>'''
base=args.out/f'CampusDesk-{version}-Guide'
Path(str(base)+'.html').write_text(html,encoding='utf8')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page()
    page.set_content(html,wait_until='load')
    page.emulate_media(media='print')
    page.evaluate('document.fonts.ready')
    gaps=page.evaluate("""Array.from(document.querySelectorAll('article'),a=>Math.floor(a.querySelector('footer').getBoundingClientRect().top-a.querySelector('.content').getBoundingClientRect().bottom))""")
    print('Footer clearances in CSS pixels',gaps)
    assert min(gaps)>6
    page.pdf(path=str(base)+'.pdf',prefer_css_page_size=True,print_background=True,outline=True)
    page.emulate_media(media='screen')
    page.fill('#query','前置')
    assert page.locator('article:visible').count()>=2
    page.click('.bar a')
    assert page.locator('article:visible').count()==len(pages)
    b.close()
