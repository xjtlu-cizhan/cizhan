import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../frontend/build.py',import.meta.url));
for(const cmd of process.platform==='win32'?['python','py','python3']:['python3','python']){
 const r=spawnSync(cmd,cmd==='py'?['-3',script]:[script],{stdio:'inherit'});
 if(r.error?.code==='ENOENT')continue;
 if(r.error)throw r.error;
 process.exit(r.status??1);
}
throw new Error('Python 3 required for Campus Desk frontend build');
