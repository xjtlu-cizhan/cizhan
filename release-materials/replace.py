"""Stage and verify all assets before replacing any files in this unpublished candidate."""
from pathlib import Path
import json, hashlib, os, subprocess, mimetypes

draft_id='502674023'
repo='xjtlu-cizhan/cizhan'
api=f'repos/{repo}/releases'
target=os.environ['CANDIDATE']
base='01d1b9e91e85706509d2e7eec2a902719b85af59'
revised=json.loads(Path('release-materials/revised.json').read_text())
expected=json.loads(Path('release-materials/previous.json').read_text())
files={p.name:p for p in Path('out').iterdir()}
hashes={name:'sha256:'+hashlib.sha256(p.read_bytes()).hexdigest() for name,p in files.items()}
assert set(files)==set(expected) and len(files)==13
def call(path,*args):
    raw=subprocess.check_output(['gh','api',path,*args])
    return json.loads(raw) if raw else None
def current():
    data=call(f'{api}/{draft_id}')
    assert data['draft'] and data['published_at'] is None and data['tag_name']=='v1.6.0'
    assert data['target_commitish']==target
    assert data['html_url'].endswith('/untagged-2c1d660fb24136e6347a')
    assert call('repos/'+repo+'/pulls/26')['head']['sha']==target
    return {x['name']:x for x in data['assets']}
def check(x,h,old_id=None):
    assert x['state']=='uploaded' and x['digest']==h and (old_id is None or x['id']==old_id),x['name']
def rename(x,name):
    res=call(api+'/assets/'+str(x['id']),'-X','PATCH','-f','name='+name)
    check(res,x['digest'],x['id'])
    assert res['name']==name
def staged(name):return 'candidate-'+target[:7]+'-'+name
def saved(name):return ('archived-link-' if name in revised else 'prior-'+base[:7]+'-')+name
assets=current()
for n,p in files.items():
    digest=hashes[n]
    old_id,old_hash=revised.get(n,expected[n])
    if n in assets and assets[n]['digest']==digest:
        check(assets[n],digest)
        continue
    check(assets.get(n) or assets[saved(n)],old_hash,old_id)
    if staged(n) in assets:
        check(assets[staged(n)],digest)
        continue
    kind=mimetypes.guess_type(n)[0] or 'application/octet-stream'
    result=subprocess.check_output(['curl','--fail-with-body','-sS','-X','POST','-H',
        'Authorization: Bearer '+os.environ['GH_TOKEN'],'-H','Content-Type: '+kind,'--data-binary','@'+str(p),
        f'https://uploads.github.com/{api}/{draft_id}/assets?name='+staged(n)])
    check(json.loads(result),digest)
    print('Verified staged file',n,flush=True)
assets=current()
for n,digest in hashes.items():
    if n in assets and assets[n]['digest']==digest:continue
    check(assets[staged(n)],digest)
    old_id,old_hash=revised.get(n,expected[n])
    if n in assets:
        check(assets[n],old_hash,old_id)
        rename(assets[n],saved(n))
    rename(assets[staged(n)],n)
assets=current()
for n,h in hashes.items():check(assets[n],h)
# The existing tag, commit, body and draft status are already correct.
for n,(oid,h) in expected.items():
    original='prior-'+base[:7]+'-'+n
    if original not in assets:continue
    check(assets[original],h,oid)
    check(assets[n],hashes[n])
    assert oid!=assets[n]['id']
    call(api+'/assets/'+str(oid),'-X','DELETE')
for n,(oid,h) in revised.items():
    if saved(n) not in assets:continue
    check(assets[saved(n)],h,oid)
    check(assets[n],hashes[n])
    assert oid!=assets[n]['id']
    call(api+'/assets/'+str(oid),'-X','DELETE')
assets=current()
assert set(assets)==set(files)
for n,h in hashes.items():check(assets[n],h)
print('Verified 13 assets, still a draft')
