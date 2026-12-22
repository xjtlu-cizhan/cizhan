#!/bin/bash
# Run on a clean Mac test account. Only the separate QA app loads Smoke.m.
set -euo pipefail
cd "$(dirname "$0")/../build"
mkdir -p screens
mode="${1:-all}"
cpu=$(uname -m)
arch=$([[ "$cpu" == arm64 ]] && echo aarch64 || echo x86_64)
sim="iOS-Simulator-$cpu/Campus Desk.app"
mac="macOS-Universal/Campus Desk.app"
sim_target="$arch-apple-ios"
if [[ "$cpu" == arm64 ]]; then sim_target="$sim_target-sim"; fi
make_test_app() {
  local source="$1" target="$2" platform="$3" triple="$4" sdk="$5" fw="$6" ios="$7" path="$8"
  local app="Smoke-$platform.app" binary="CampusDesk"
  if [[ "$ios" == 0 ]]; then binary="MacOS/CampusDesk"; fi
  ditto "$source" "$app"
  /usr/libexec/PlistBuddy -c "Set :CFBundleIdentifier com.cizhan.campusdesk.qa" "$app/$path"Info.plist
  xcrun --sdk "$sdk" clang -isysroot "$(xcrun --sdk "$sdk" --show-sdk-path)" -target "$triple" \
     -fobjc-arc -fblocks -Os "-DCAMPUS_IOS=$ios" ../qa/Smoke.m \
     "../transport/target/$target/release/libcampus_apple_transport.a" \
     -framework Foundation -framework WebKit -framework CoreGraphics -framework UserNotifications \
     -framework "$fw" -Wl,-dead_strip -o "$app/$path$binary"
  codesign --force --sign - "$app"
}
check_report() {
  local file="$1"
  for attempt in {1..55}; do
    if [[ -s "$file" ]]; then
      cat "$file"
      echo
      grep -qx PASS "$file"
      return
    fi
    sleep 1
  done
  echo "Missing WKWebView report for $file"
  return 1
}
status=0
if [[ "$mode" == all || "$mode" == build ]]; then
  open "$mac"
  sleep 9
  pgrep -x CampusDesk
  screencapture -x screens/Mac.png || echo "Screen recording unavailable"
  make_test_app "$mac" "$arch-apple-darwin" Mac "$cpu-apple-macos14.0" macosx AppKit 0 "Contents/"
  make_test_app "$sim" "$sim_target" Sim "$cpu-apple-ios17.0-simulator" iphonesimulator UIKit 1 ""
  CAMPUS_SMOKE="$PWD/screens/Mac.txt" Smoke-Mac.app/Contents/MacOS/CampusDesk &
  mac_pid=$!
  tar -czf native-sim.tar.gz "$sim" Smoke-Sim.app
  check_report "$PWD/screens/Mac.txt" || status=1
  kill "$mac_pid" || true
  if [[ "$mode" == build ]]; then exit "$status"; fi
fi
xcrun simctl list devices available -j > devices.json
for kind in iPhone iPad; do
  if [[ "$mode" != all && "$mode" != "$kind" ]]; then continue; fi
  udid=$(python3 -c 'import json,sys
pairs=json.load(open("devices.json"))["devices"]
print(next(d["udid"] for osname, devices in sorted(pairs.items(),reverse=True) if ".iOS-" in osname for d in devices if d["name"].startswith(sys.argv[1])))' "$kind")
  xcrun simctl bootstatus "$udid" -b
  xcrun simctl install "$udid" "$sim"
  pid=$(xcrun simctl launch "$udid" com.cizhan.campusdesk | awk '{print $NF}')
  sleep 14
  ps -p "$pid" -o comm=
  xcrun simctl io "$udid" screenshot "screens/$kind.png"
  xcrun simctl install "$udid" Smoke-Sim.app
  xcrun simctl launch "$udid" com.cizhan.campusdesk.qa
  data=$(xcrun simctl get_app_container "$udid" com.cizhan.campusdesk.qa data)
  if check_report "$data/tmp/CampusDeskSmoke.txt" && grep -qx 'Campus Desk' "$data/Documents/export.txt"; then
    echo 'PASS · WKWebView, native permission, transport bridge, PDF storage, HTTPS guard, Files export' > "screens/$kind.txt"
  else
    echo "Native integration failed on $kind"
    status=1
  fi
  xcrun simctl shutdown "$udid"
done
exit "$status"
