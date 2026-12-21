from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_STORED
import struct
exe=next(Path('portable').rglob('campus-desk.exe')).read_bytes()
assert exe[:2]==b'MZ' and struct.unpack_from('<H',exe,struct.unpack_from('<I',exe,60)[0]+4)[0]==0x8664
with ZipFile('out/CampusDesk-1.4.0-Windows-x64-Portable.zip','w',compression=ZIP_STORED) as z:
    z.writestr(ZipInfo('CampusDesk-1.4.0/campus-desk.exe'),exe)
    z.writestr(ZipInfo('CampusDesk-1.4.0/README.txt'),('Campus Desk 1.4.0 · Windows x64\r\n解压后运行 campus-desk.exe。需要 Microsoft Edge WebView2 Runtime。学习库仍保存在当前用户的应用数据目录，与安装版共享。请勿同时运行两份。\r\nExtract before launch. Requires WebView2. Uses the same per-user app data as the installed edition. Do not run both at once.\r\n').encode('utf-8-sig'))
print('PE x64',len(exe),'bytes')
