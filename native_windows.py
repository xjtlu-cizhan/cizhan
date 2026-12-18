"""Run only in the isolated Windows CI session with its own fresh WebView2 profile."""
from pathlib import Path
import json, sys, time, urllib.request
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
qa=Path('app/desktop/frontend/qa')
with sync_playwright() as p:
    address="http://127.0.0.1:9298"
    b=p.chromium.connect_over_cdp(address,timeout=15000)
    page=next(page for c in b.contexts for page in c.pages if 'tauri.localhost' in page.url and 'today.html' not in page.url)
    page.set_default_timeout(18000)
    page.on('dialog',lambda d:d.accept())
    page.on('pageerror',lambda e:print('WEBVIEW ERROR',str(e)[:120]))
    page.wait_for_selector('.xplan')
    ev=page.evaluate
    def click(selector):page.locator(selector).first.click()
    def tab(k):click('aside nav [data-desk='+k+']')
    def x(k):click(('dialog[open] ' if ev("!!document.querySelector('#sx[open]')") else '')+'[data-x="'+k+'"]')
    def seed():
        ev("""state.questions=Array.from({length:8},(_,i)=>({id:'q'+i,type:'单选',subject:'高数',knowledge:[i%2?'导数':'极限'],stem:'题目 '+i,status:'已确认',answer:['B'],options:[{id:'A',text:'3'},{id:'B',text:String((i+1)*2)},{id:'C',text:'1'}],explanation:'解析'}));state.attempts=[{id:'a',questionId:'q1',result:'wrong',answer:['A'],at:Date.now()}];render()""")
    probe="[state.questions,state.attempts,state.words[0],state.examScores,state.settings.suite]"
    if mode=='before':
        code=(qa/'upgrade100').read_text(encoding='utf8')
        exec('seed()'+code.split('seed()',1)[1].split('page.unroute(url)',1)[0])
        Path('fixture.json').write_text(json.dumps(before))
        print('0.9.0 WebView test data persisted')
    else:
        page.screenshot(path='native-home.png')
        assert json.loads(Path('fixture.json').read_text())==ev(probe)
        tab('practice');x('openSet52')
        assert page.is_checked('[name=choice52-0][value=B]')
        print('1.0.0 native questions, images, settings, word, exam, history and answer verified')
        x('exit');tab('home')
        page.set_viewport_size({'width':1050,'height':760})
        x('collapse')
        assert ev("document.body.classList.contains('compact100')")
        x('collapse')
        page.keyboard.press('Control+n')
        page.wait_for_selector('#sx[open]')
        page.keyboard.press('Escape')
        page.wait_for_selector('#sx[open]',state='hidden')
        page.keyboard.press('Control+k')
        page.fill('#find50','题目')
        page.wait_for_selector('#matches50 mark')
        x('exit')
        tab('clock')
        click('[data-session=start]')
        page.wait_for_function("!!state.activeSession && !deskDB.pending")
        x('miniClock')
        page.wait_for_timeout(2600)
        targets=json.loads(urllib.request.urlopen(address+'/json/list',timeout=5).read())
        assert any('today.html' in t.get('url','') for t in targets)
        print('Windows sidebar, Ctrl+N, Escape, Ctrl+K and native mini window verified')
        page.screenshot(path='native-focus.png')
