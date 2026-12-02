#!/usr/bin/env bash
# 发布任务用：把各构建任务下载下来的产物改成统一的文件名放进 out/，签名文件（.sig）放进 sigs/（不上传到 Release，
# 内容会写进 *-latest.json）。也可以在本地用假的目录结构试跑：
#   bash scripts/collect-release.sh artifacts out sigs 0.3.0 0.1.1
set -euo pipefail
ART=$1 OUT=$2 SIGS=$3 CD=$4 CZ=$5
mkdir -p "$OUT" "$SIGS"

# put <源文件通配> <新文件名>：安装包必须存在；对应的 .sig 有就一起改名放到 sigs/
put() {
  local src
  src=$(ls $1 2>/dev/null | head -1 || true)
  if [ -z "$src" ]; then echo "找不到 $1" >&2; exit 1; fi
  cp "$src" "$OUT/$2"
  if [ -f "$src.sig" ]; then cp "$src.sig" "$SIGS/$2.sig"; fi
}

for app in "campus-desk CampusDesk $CD" "cizhan CiZhan $CZ"; do
  set -- $app
  dir=$1 name=$2 ver=$3
  put "$ART/$dir-android/*.apk"                              "$name-$ver-android-arm64.apk"
  put "$ART/$dir-windows/release/bundle/nsis/*.exe"          "$name-$ver-windows-setup.exe"
  put "$ART/$dir-windows/release/bundle/msi/*.msi"           "$name-$ver-windows.msi"
  put "$ART/$dir-linux/release/bundle/deb/*.deb"             "$name-$ver-linux-amd64.deb"
  put "$ART/$dir-linux/release/bundle/appimage/*.AppImage"   "$name-$ver-linux.AppImage"
done
ls -la "$OUT" "$SIGS"
