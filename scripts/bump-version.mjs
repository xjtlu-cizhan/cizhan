#!/usr/bin/env node
// 改 App 版本号：一次改好 tauri.conf.json、package.json、package-lock.json、Cargo.toml 和 Cargo.lock 里的版本，保证几处一致。
//
//   node scripts/bump-version.mjs campus-desk 0.3.0     # 工作台（desktop/）
//   node scripts/bump-version.mjs cizhan 0.1.1          # 词斩（desktop-cizhan/）
//   node scripts/bump-version.mjs both 0.3.0            # 两个一起
//   node scripts/bump-version.mjs                       # 只显示当前版本
//
// 自动更新按版本号判断新旧：新版本号必须比旧的大（0.2.0 → 0.2.1 / 0.3.0），否则用户不会收到更新。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const APPS = {
  'campus-desk': { dir: 'desktop', label: '工作台' },
  cizhan: { dir: 'desktop-cizhan', label: '词斩' }
};
const ALIASES = { desktop: 'campus-desk', campusdesk: 'campus-desk', '工作台': 'campus-desk', 'desktop-cizhan': 'cizhan', '词斩': 'cizhan' };

function files(app) {
  const d = join(root, APPS[app].dir);
  return {
    conf: join(d, 'src-tauri', 'tauri.conf.json'),
    pkg: join(d, 'package.json'),
    lock: join(d, 'package-lock.json'),
    cargo: join(d, 'src-tauri', 'Cargo.toml'),
    cargoLock: join(d, 'src-tauri', 'Cargo.lock')
  };
}

function current(app) {
  const f = files(app);
  const conf = JSON.parse(readFileSync(f.conf, 'utf8')).version;
  const pkg = JSON.parse(readFileSync(f.pkg, 'utf8')).version;
  const cargo = /^\[package\][^[]*?^version\s*=\s*"([^"]+)"/ms.exec(readFileSync(f.cargo, 'utf8'))?.[1];
  return { conf, pkg, cargo };
}

// 只替换 JSON 顶层的 "version"，不重排文件格式
function setJsonVersion(path, version, { lockfile = false } = {}) {
  let s = readFileSync(path, 'utf8');
  const before = s;
  s = s.replace(/^(\s{2}"version"\s*:\s*")[^"]*(")/m, `$1${version}$2`);
  if (lockfile) s = s.replace(/("packages"\s*:\s*\{\s*""\s*:\s*\{[^}]*?"version"\s*:\s*")[^"]*(")/s, `$1${version}$2`);
  if (s === before && JSON.parse(s).version !== version) throw new Error(`没能改 ${path}`);
  JSON.parse(s); // 确认还是合法 JSON
  writeFileSync(path, s);
}

function bump(app, version) {
  const f = files(app);
  setJsonVersion(f.conf, version);
  setJsonVersion(f.pkg, version);
  if (existsSync(f.lock)) setJsonVersion(f.lock, version, { lockfile: true });

  const cargo = readFileSync(f.cargo, 'utf8');
  const name = /^\[package\][^[]*?^name\s*=\s*"([^"]+)"/ms.exec(cargo)?.[1];
  const cargo2 = cargo.replace(/^(\[package\][^[]*?^version\s*=\s*")[^"]*(")/ms, `$1${version}$2`);
  if (!name || cargo2 === cargo && current(app).cargo !== version) throw new Error(`没能改 ${f.cargo}`);
  writeFileSync(f.cargo, cargo2);

  if (existsSync(f.cargoLock)) {
    const lock = readFileSync(f.cargoLock, 'utf8');
    const re = new RegExp(`(\\[\\[package\\]\\]\\nname = "${name.replace(/[-]/g, '\\-')}"\\nversion = ")[^"]*(")`);
    if (!re.test(lock)) throw new Error(`Cargo.lock 里找不到 ${name}`);
    writeFileSync(f.cargoLock, lock.replace(re, `$1${version}$2`));
  }
  console.log(`${APPS[app].label}（${APPS[app].dir}）→ ${version}`);
}

const [which, rawVersion] = process.argv.slice(2);
if (!which) {
  for (const app of Object.keys(APPS)) {
    const c = current(app);
    const same = c.conf === c.pkg && c.pkg === c.cargo;
    console.log(`${APPS[app].label} ${app}: tauri.conf.json ${c.conf} · package.json ${c.pkg} · Cargo.toml ${c.cargo}${same ? '' : '  ← 不一致'}`);
  }
  process.exit(0);
}
const target = ALIASES[which] || which;
const list = target === 'both' ? Object.keys(APPS) : [target];
if (!list.every((a) => APPS[a])) {
  console.error(`不认识「${which}」，请用 campus-desk / cizhan / both`);
  process.exit(1);
}
const version = String(rawVersion || '').replace(/^v/, '');
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error('版本号格式应为 主.次.修订，例如 0.3.0');
  process.exit(1);
}
for (const app of list) bump(app, version);
console.log('改好后提交，合并到 master，再推送标签（例如 git tag v' + version + ' && git push origin v' + version + '）。');
