"""Inspect the installed app through Windows UI Automation on a fresh runner."""
import sys,time,ctypes
from pywinauto import Desktop
from PIL import Image
import win32gui,win32ui
pid=int(sys.argv[1])
mode=sys.argv[2]
app=Desktop(backend="uia").window(process=pid,title_re=".*Campus Desk.*").wrapper_object()
handle=app.handle
def snap(name):
    left,top,right,bottom=win32gui.GetWindowRect(handle)
    w,h=right-left,bottom-top
    dc=win32gui.GetWindowDC(handle)
    src=win32ui.CreateDCFromHandle(dc)
    dest=src.CreateCompatibleDC()
    bmp=win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(src,w,h)
    dest.SelectObject(bmp)
    if ctypes.windll.user32.PrintWindow(handle,dest.GetSafeHdc(),2):
        img=Image.frombuffer('RGB',(w,h),bmp.GetBitmapBits(True),'raw','BGRX',0,1)
        print('WINDOW',name,w,h,img.getextrema())
        img.save('native-'+name+'.png')
    win32gui.DeleteObject(bmp.GetHandle())
    dest.DeleteDC()
    src.DeleteDC()
    win32gui.ReleaseDC(handle,dc)
def buttons():
    return app.descendants(control_type="Button")
def click(*items):
    for b in buttons():
        if any(text in b.window_text() for text in items):
            b.invoke()
            time.sleep(2)
            return True
    return False
snap(mode)
buttons_visible=[b.window_text() for b in buttons()]
print('UI',mode,buttons_visible[:32])
if mode=='before':
    if click('示例试卷','导入示例卷','Sample','示例卷'):
        click('确定','OK','确认')
        time.sleep(2)
        snap('sample')
else:
    if click('刷题','Practice'):
        snap('practice')
        print('PAPER',any('自测 01' in e.window_text() for e in app.descendants()))
    if click('专注计时','Focus'):
        click('开始专注','开始计时','开始','Start')
        snap('clock')
        if click('迷你悬浮窗','Mini timer'):
            print('WIDGET',any('今日学习' in w.window_text() for w in Desktop(backend='uia').windows(process=pid)))
