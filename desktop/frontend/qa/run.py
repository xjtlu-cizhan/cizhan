import os,subprocess,sys
from pathlib import Path
qa=Path(__file__).parent
checks181=['theme181','pdf181','rounds181','share181','report181','import181','offline181']
if os.getenv('DESK_V180_HTML'):
    checks181.append('legacy181')
scenarios181=tuple((name,width) for width in (390,1366) for name in checks181)
for name,width in scenarios181+(('regress171',1366),('upgrade180',390),('regress171',390),('journey180',390),('journey180',1366),('upgrade180',1366),('touch170',390),('layout170',390),('manual170',320),('manual170',1366),('branches170',390),('branches170',1366),('map170',390),('map170',1366),('labels160',320),('labels160',360),('labels160',768),('labels160',800),('labels160',1366),('gesture160',390),('interaction160',390),('interaction160',1366),('import160',390),('import160',1366),('feedback151',390),('feedback151',1366),('ui90',390),('ui90',1366),('batch81',390),('studio80',390),('studio80',1280),('flow70',390),('flow70',1280),('transfer70',390),('mask70',390),('mask70',1280),('usability61',390),('usability61',1280),('share60',390),('papers60',390),('papers60',1280),('docs60',390),('docs60',1280),('train60',390),('train60',1280),('sets52',390),('sets52',1280),('delete51',390),('delete51',1280),('edges',390),('moreqa',360),('syncflow',1280),('ocrqa',390),('checkflow',390),('workflows',390),('workflows',1280),('studio',390),('studio',1280),('scan50',390),('scan50',1280),('storage50',390),('final50',390),('legacy50',1280),('campus100',390),('campus100',1366),('ink100',390),('restore100',390),('ai100',390),('layout100',390),('depth110',390),('template110',390),('template110',1366),('safety101',390),('source120',390),('source120',1280),('sprint130',390),('assistant130',1280),('sync140',390),('backup140',1280)):
    with (qa/name).open('rb') as suite:
        subprocess.run([sys.executable, str(qa/'test.py'),str(width)],stdin=suite,check=True)
    print('PASS',name,width,flush=True)
