import base64
import hashlib
import json
from pathlib import Path
import zipfile
import pefile
from nacl.signing import VerifyKey

with zipfile.ZipFile('windows.zip') as archive:
    installers = [name for name in archive.namelist() if name.endswith('.exe')]
    assert len(installers) == 1, installers
    installer = installers[0]
    data = archive.read(installer)
    binary = pefile.PE(data=data)
    version = binary.VS_FIXEDFILEINFO[0]
    assert (version.FileVersionMS, version.FileVersionLS >> 16) == (0x00010007, 0)
    sig = base64.b64decode(archive.read(installer + '.sig')).splitlines()
    signature = base64.b64decode(sig[1])
    pubkey = json.loads(Path('app/desktop/src-tauri/tauri.conf.json').read_text())['plugins']['updater']['pubkey']
    public_key = base64.b64decode(base64.b64decode(pubkey).splitlines()[1])
    assert public_key[2:10] == signature[2:10]
    verifier = VerifyKey(public_key[10:])
    verifier.verify(hashlib.blake2b(data).digest() if signature[:2] == b'ED' else data, signature[10:])
    verifier.verify(signature[10:] + sig[2].removeprefix(b'trusted comment: '), base64.b64decode(sig[3]))
    print('Windows installer file version and Tauri updater signature verified')
