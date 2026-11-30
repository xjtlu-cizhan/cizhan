// 把网页版词斩复制进 App。仓库根目录的 index.html 仍是唯一的源文件，App 不另外维护一份。
// 词斩是单文件网页（词库、例句库都内嵌在里面），只需要这一个文件；sw.js 在 App 里用不到（网页里已做判断，App 内不注册）。
import { mkdirSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, '..', 'index.html');
const out = join(root, 'dist');
mkdirSync(out, { recursive: true });
copyFileSync(src, join(out, 'index.html'));
console.log(`copied index.html (${(statSync(src).size / 1048576).toFixed(1)} MB) -> desktop-cizhan/dist/`);
