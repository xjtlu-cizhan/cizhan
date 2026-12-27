from pathlib import Path
import subprocess,time,psutil,os,json
qa=Path("desktop/frontend/qa")
root=Path('evidence')
for i in range(3):
 for v in ('v140','v150') if i!=1 else ('v150','v140'):
  env=dict(os.environ)
  env['DESK_URL']='http://127.0.0.1:'+('3952' if v=='v140' else '3953')+'/index.html'
  with open(Path('verification/load'),'rb') as test,open(root/f'{v}-perf{i}','w') as log:
   p=subprocess.Popen(['python','-u',str(qa/'test.py'),'390'],stdin=test,stdout=log,stderr=log,env=env)
   r=psutil.Process(p.pid);peak=0
   while p.poll() is None:
    try:peak=max(peak,sum(a.memory_info().rss for a in r.children(recursive=True) if a.name().startswith(('chrom','google-chrome'))))
    except psutil.Error:pass
    time.sleep(.1)
   assert p.returncode==0
  values=json.loads((root/f'{v}-perf{i}').read_text().splitlines()[1]);values.update(peak_browser_tree_rss=round(peak/(1024**2),1),build=v,run=i+1)
  values.update(json.loads((root/f'{v}-perf{i}').read_text().splitlines()[-1]))
  print(json.dumps(values),flush=True)
