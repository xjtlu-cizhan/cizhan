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
for n in ('suite.js','suite.css','notebook-pages.js','practice-pages.js','desk-ui.js','desk-ui.css','style.css','storage.js','features.js','sets.js'):
 key='@@'+n+'@@'
 assert html.count(key)==1,n
 html=html.replace(key,read(n))
math=read('vendor/Temml-Local.css').replace('Temml.woff2\')','data:font/woff2;base64,'+base64.b64encode((root/'vendor/Temml.woff2').read_bytes()).decode()+"')")
html=html.replace('@@mathcss@@',math).replace('<script type="text/desk">/* MIT License','<script type="text/desk">/* Temml 0.11.11\n'+read('vendor/Temml-LICENSE')+'*/\n'+read('vendor/temml.min.js')+'\n</script><script type="text/desk">/* MIT License')
assert 'var temml=' in html
out=root.parent/'dist'
out.mkdir(parents=True,exist_ok=True)
(out/'index.html').write_bytes(html.encode('utf-8'))
print('Built',len(html),'characters')
