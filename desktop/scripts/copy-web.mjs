// 把网页版工作台复制进桌面 App。网页版（campus-desk/index.html）仍是唯一的源文件，桌面版不另外维护一份。
import { mkdirSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, '..', 'campus-desk', 'index.html');
const out = join(root, 'dist');
mkdirSync(out, { recursive: true });
copyFileSync(src, join(out, 'index.html'));
console.log(`copied campus-desk/index.html (${(statSync(src).size / 1048576).toFixed(1)} MB) -> desktop/dist/`);
