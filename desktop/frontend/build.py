from pathlib import Path
import base64, hashlib, json, re
root=Path(__file__).resolve().parent
read=lambda n:(root/n).read_text(encoding='utf-8')
html=''.join(read(n+'.html') for n in ('shell','math','reader','planner','study'))
checksums=json.loads(read('vendor/offline/checksums.json'))
from urllib.request import urlopen

sources={
    'ocr-core': 'https://raw.githubusercontent.com/naptha/tesseract.js-core/027867a5ab2e2e5b3736757b199b39e07706cf99/tesseract-core-lstm.wasm.js',
    'pdf-worker': 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs',
}
cache=root.parent/'node_modules'/'.cache'/'campus-desk'

def verified(name, data):
    if hashlib.sha256(data).hexdigest()!=checksums[name]:
        raise ValueError(f'Incomplete or corrupt offline resource: {name}')
    return data

def resource(name):
    if name in sources:
        target=cache/(name+'.bin')
        if target.exists():
            return verified(name,target.read_bytes())
        print('Fetching',sources[name])
        with urlopen(sources[name],timeout=60) as response:
            data=verified(name,response.read(8*1024*1024))
        cache.mkdir(parents=True,exist_ok=True)
        target.write_bytes(data)
        return data
    parts=sorted((root/'vendor'/'offline').glob(name+'.*.bin'))
    return verified(name,b''.join(p.read_bytes() for p in parts))

def embed(match):
    return base64.b64encode(resource(match.group(1))).decode('ascii')
html=re.sub(r'@@offline:([a-z-]+)@@',embed,html)
for n in ('suite.js','theme181.js','suite.css','notebook-pages.js','practice-pages.js','desk-ui.js','desk-ui.css','style.css','storage.js','features.js','sets.js','papers.js','library60.js','trainer.js','insights.js','v60.css','usability.js','usability.css','near70.js','flow70.js','study70.js','capture70.js','flow70.css','intake80.js','practice80.js','learning80.js','desk80.js','vault80.js','desk80.css','studio90.js','campus.js','study-tools.js','organizer.js','safety101.js','depth110.js','history141.js','source120.js','sprint130.js','sync140.js','dav140.js','remedy150.js','session150.js','interaction160.js','map170.js','manual170.js'):
 key='@@'+n+'@@'
 assert html.count(key)==1,n
 html=html.replace(key,read(n))
guide=read('handbook.md')
html=html.replace("'@@handbook170@@'",json.dumps(guide,ensure_ascii=False).replace('<',r'\u003c'))
html=html.replace('@@qr140@@',read('vendor/qrcode.js')+'\n'+read('vendor/jsQR.js'))
html=html.replace('@@appVersion@@',json.loads(read('../package.json'))['version'])
html=html.replace('</head>','<style>'+read('studio90.css')+read('campus.css')+read('sync140.css')+read('sprint130.css')+read('source120.css')+read('depth110.css')+read('interaction160.css')+read('map170.css')+read('theme181.css')+'</style></head>',1)
# Reuse the word dictionary and bilingual examples already distributed with 词斩.
origin=read('../../index.html')
def dataset(key):
    return json.JSONDecoder().raw_decode(origin.split('id="'+key+'-data">',1)[1].lstrip())[0]
dictionary=dataset('dict')
sentences=dataset('sent')
books=json.loads(read('vendor/levels.json'))
keys=sorted(set(w for words in books.values() for w in words))
data=[books,{w:[dictionary[w]['t'].replace(r'\r','').replace(r'\n','；')[:125],dictionary[w].get('p','')] for w in keys},
      {w:v['en']+'\n'+v['zh'] for w,v in sentences.items() if w in keys and v.get('en') and v.get('zh')},
      read('vendor/EDICT-LICENSE')]
html=html.replace('@@extraWords@@',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
math=read('vendor/Temml-Local.css').replace('Temml.woff2\')','data:font/woff2;base64,'+base64.b64encode((root/'vendor/Temml.woff2').read_bytes()).decode()+"')")
html=html.replace('@@mathcss@@',math).replace('<script type="text/desk">/* MIT License','<script type="text/desk">/* Temml 0.11.11\n'+read('vendor/Temml-LICENSE')+'*/\n'+read('vendor/temml.min.js')+'\n</script><script type="text/desk">/* MIT License')
assert 'var temml=' in html
out=root.parent/'dist'
out.mkdir(parents=True,exist_ok=True)
(out/'index.html').write_bytes(html.encode('utf-8'))
print('Built',len(html),'characters')
(out/'today.html').write_text(read('today.html'),encoding='utf-8')
import runpy
runpy.run_path(str(root/'mobile70'/'install.py'))
