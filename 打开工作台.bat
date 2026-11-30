@echo off
rem 工作台 · 免安装启动（Windows 10/11 自带 Edge 即可）
rem 用 Edge 的「应用窗口」打开，没有地址栏；数据单独保存在本文件夹的 data 子目录，
rem 不会被清理浏览器记录误删。整个文件夹可以拷到 U 盘或别的电脑继续用。
cd /d "%~dp0"
set "PAGE=%~dp0campus-desk\index.html"
set "PROFILE=%~dp0data\edge-profile"
if not exist "%PAGE%" (
  echo 找不到 campus-desk\index.html，请把本文件放在仓库根目录。
  pause
  exit /b 1
)
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=msedge"
start "" "%EDGE%" --app="file:///%PAGE:\=/%" --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --window-size=1280,860
