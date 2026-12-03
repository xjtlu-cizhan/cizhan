// 把网页版工作台复制进桌面 App。网页版（campus-desk/index.html）仍是唯一的源文件，桌面版不另外维护一份。
import { mkdirSync, copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, '..', 'campus-desk', 'index.html');
const out = join(root, 'dist');
mkdirSync(out, { recursive: true });
// 打包分支把网页源码的改动保存为补丁，在临时目录应用后打包。
const staging = mkdtempSync(join(tmpdir(), 'campus-desk-build-'));
try {
  const web = join(staging, 'campus-desk');
  mkdirSync(web);
  const stagedPage = join(web, 'index.html');
  copyFileSync(src, stagedPage);
  execFileSync('git', ['apply', '--whitespace=nowarn', join(root, 'campus-camera-notebook.patch')], {
    cwd: staging,
    stdio: 'inherit'
  });
  copyFileSync(stagedPage, join(out, 'index.html'));
} finally {
  rmSync(staging, { recursive: true, force: true });
}
console.log(`copied campus-desk/index.html (${(statSync(src).size / 1048576).toFixed(1)} MB) -> desktop/dist/`);

// Wry 用 resolveActivity 查找系统相机。Android 11 起需要声明可查询的拍照意图。
const manifest = join(root, 'src-tauri', 'gen', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (existsSync(manifest)) {
  const xml = readFileSync(manifest, 'utf8');
  const cameraAction = 'android.media.action.IMAGE_CAPTURE';
  if (!xml.includes(cameraAction)) {
    const intent = `        <intent><action android:name="${cameraAction}" /></intent>`;
    const withCamera = /<\/queries>/.test(xml)
      ? xml.replace(/^[ \t]*<\/queries>/m, `${intent}\n    </queries>`)
      : xml.replace('</manifest>', `    <queries>\n${intent}\n    </queries>\n</manifest>`);
    writeFileSync(manifest, withCamera);
  }
}
