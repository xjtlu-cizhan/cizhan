from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os,tempfile
working=tempfile.TemporaryDirectory()
work=Path(working.name)
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
page=b.new_page(viewport=dict(width=int(sys.argv[1]),height=842),locale='zh-CN',timezone_id='Asia/Shanghai')
page.set_default_timeout(9800)
errors=[]
def err(e):
 errors.append(str(e));print('ERR',e,e.stack[:420])
page.on('pageerror',err)
if int(sys.argv[1])<=700:page.add_init_script("Object.defineProperty(navigator,'userAgent',{value:'Android'})")
app_url=os.getenv('DESK_URL') or Path('desktop/dist/index.html').resolve().as_uri()
page.goto(app_url)
page.wait_for_function("typeof state!=='undefined' && !!document.querySelector('.xplan')",timeout=25000)
ev=page.evaluate
def shot(n):
 page.wait_for_timeout(200);page.screenshot(path=str(work/(n+'.png')))
def show():print(page.locator('dialog[open]' if ev("!!document.querySelector('dialog[open]')") else 'body').last.inner_text()[:610])
def click(s):
 # Arrive through the visible menu, including nested review and question-card controls.
 target=page.locator(s).first
 if target.count() and not target.is_visible():
  for _ in range(4):
   closed=target.locator('xpath=ancestor::details[not(@open)]').first
   if not closed.count():break
   closed.locator(':scope > summary').click()
 target.click()
def x(k):
 scope='dialog[open] ' if ev("!!document.querySelector('#sx[open]')") else ''
 if k=='submit52' and page.locator('#sx.sx-set52 [data-x=finish160]').count() and not page.locator('#sx [data-x=submit52]').is_visible():
  k='finish160'
 selector=scope+'[data-x="'+k+'"]:not(:disabled)'
 if page.locator(selector+':visible').count():selector+=':visible'
 click(selector)
def tab(k):
 if page.locator('body.reading160').count():
  click('[data-pb-back]')
 click('aside nav [data-desk='+k+']')
def seed():
 ev("""state.questions=Array.from({length:8},(_,i)=>({id:'q'+i,type:'单选',subject:'高数',knowledge:[i%2?'导数':'极限'],stem:'求 f(x) = x² 在 x = '+(i+1)+' 处的导数。',status:'已确认',answer:['B'],options:[{id:'A',text:'3'},{id:'B',text:String((i+1)*2)},{id:'C',text:'1'}],explanation:'代入导数 2x'}));state.attempts=[{id:'a',questionId:'q1',result:'wrong',answer:['A'],at:Date.now()}];render()""")
try:
 exec(sys.stdin.read())
 assert not errors,errors
except Exception:
 show();shot('failed');raise
finally:b.close()
