#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../build"
mkdir -p screens
open "macOS-Universal/Campus Desk.app"
sleep 7
pgrep -x CampusDesk
screencapture -x screens/Mac.png || echo "Screen recording unavailable"
xcrun simctl list devices available -j > devices.json
for kind in iPhone iPad; do
  udid=$(python3 -c 'import json,sys
pairs=json.load(open("devices.json"))["devices"]
print(next(d["udid"] for osname, devices in sorted(pairs.items(),reverse=True) if ".iOS-" in osname for d in devices if d["name"].startswith(sys.argv[1])))' "$kind")
  xcrun simctl bootstatus "$udid" -b
  xcrun simctl install "$udid" "iOS-Simulator-$(uname -m)/Campus Desk.app"
  pid=$(xcrun simctl launch "$udid" com.cizhan.campusdesk | awk '{print $NF}')
  sleep 9
  ps -p "$pid" -o comm=
  xcrun simctl io "$udid" screenshot "screens/$kind.png"
  xcrun simctl shutdown "$udid"
done
