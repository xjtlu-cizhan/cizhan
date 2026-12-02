#!/usr/bin/env node
// 生成自动更新清单 <feed>-latest.json（Tauri v2 updater 的静态 JSON 格式），由 .github/workflows/apps.yml 的「发布」任务调用。
//
//   node scripts/make-latest-json.mjs --feed campus-desk --prefix CampusDesk --version 0.3.0 \
//        --dir out --sigs sigs --base https://github.com/xjtlu-cizhan/cizhan/releases/download/v0.3.0 \
//        [--notes-file notes.md] [--pub-date 2026-12-01T08:00:00Z] [--out out/campus-desk-latest.json]
//
// --dir  里是已经改好名的安装包：<prefix>-<version>-windows-setup.exe / -windows.msi / -linux.AppImage / -linux-amd64.deb / -android-arm64.apk
// --sigs 里是对应的签名文件：同名加 .sig（tauri build 在 createUpdaterArtifacts 打开、且配置了签名私钥时生成）
// --base 是这些文件的下载地址前缀（GitHub Release 或国内镜像）。
//
// 清单里的平台：
//   windows-x86_64-nsis / windows-x86_64-msi：按用户当初装的是哪种安装包分别更新（插件先找带安装类型的键）
//   windows-x86_64：兜底，用 NSIS 安装包
//   linux-x86_64-appimage / linux-x86_64：AppImage
//   linux-x86_64-deb：.deb（有 .deb.sig 时才写）
//   android：Tauri 不认识这个键（会忽略），安卓版 App 从镜像读它找 APK
// 没有任何签名文件时不生成清单（返回码 2），发布任务据此跳过、给出警告。
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-z-]+)$/.exec(argv[i]);
    if (!m) throw new Error(`看不懂的参数：${argv[i]}`);
    out[m[1]] = argv[++i];
  }
  return out;
}

const a = args(process.argv.slice(2));
for (const k of ['feed', 'prefix', 'version', 'dir', 'sigs', 'base']) if (!a[k]) throw new Error(`缺少 --${k}`);
const base = a.base.replace(/\/+$/, '');
const v = a.version.replace(/^v/, '');
const file = (suffix) => `${a.prefix}-${v}-${suffix}`;

function entry(suffix) {
  const name = file(suffix);
  const sig = join(a.sigs, `${name}.sig`);
  if (!existsSync(join(a.dir, name)) || !existsSync(sig)) return null;
  return { signature: readFileSync(sig, 'utf8').trim(), url: `${base}/${encodeURIComponent(name)}` };
}

const nsis = entry('windows-setup.exe');
const msi = entry('windows.msi');
const appimage = entry('linux.AppImage');
const deb = entry('linux-amd64.deb');

const platforms = {};
if (nsis) platforms['windows-x86_64-nsis'] = nsis;
if (msi) platforms['windows-x86_64-msi'] = msi;
if (nsis || msi) platforms['windows-x86_64'] = nsis || msi;
if (appimage) {
  platforms['linux-x86_64-appimage'] = appimage;
  platforms['linux-x86_64'] = appimage;
}
if (deb) platforms['linux-x86_64-deb'] = deb;

if (!Object.keys(platforms).length) {
  console.error(`${a.feed}: 没有找到任何 .sig 签名文件，不生成 ${a.feed}-latest.json（没配置 TAURI_SIGNING_PRIVATE_KEY？）`);
  process.exit(2);
}

let notes = a['notes-file'] && existsSync(a['notes-file']) ? readFileSync(a['notes-file'], 'utf8') : '';
notes = notes.replace(/\r/g, '').trim();
if (notes.length > 4000) notes = notes.slice(0, 4000) + '\n…';

const manifest = {
  version: v,
  notes,
  pub_date: a['pub-date'] || new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
  platforms
};
const apk = file('android-arm64.apk');
if (existsSync(join(a.dir, apk))) manifest.android = { url: `${base}/${encodeURIComponent(apk)}` };

const outPath = a.out || join(a.dir, `${a.feed}-latest.json`);
writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`${outPath}: ${v}，平台 ${Object.keys(platforms).join(', ')}${manifest.android ? ', android' : ''}`);
