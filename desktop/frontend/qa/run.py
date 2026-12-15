import subprocess,sys
from pathlib import Path
qa=Path(__file__).parent
for name,width in (('sets52',390),('sets52',1280),('delete51',390),('delete51',1280),('edges',390),('moreqa',360),('syncflow',1280),('ocrqa',390),('checkflow',390),('workflows',390),('workflows',1280),('studio',390),('studio',1280),('scan50',390),('scan50',1280),('storage50',390),('final50',390),('legacy50',1280)):
    with (qa/name).open('rb') as suite:
        subprocess.run([sys.executable, str(qa/'test.py'),str(width)],stdin=suite,check=True)
    print('PASS',name,width,flush=True)
