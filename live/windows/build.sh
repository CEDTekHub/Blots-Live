#!/bin/zsh -l
# Makes "Blots Live for Windows.zip". Runs on a Mac. Give it the path of node.exe for Windows.
set -e
cd "$(dirname "$0")/.."; NODE="$1"; [ -f "$NODE" ]
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; R="$W/Blots Live"; A="$R/app"; mkdir -p "$A/game"
cp server.js room.js modes.js classes.js history.js qr.js tunnel.js package.json "$A/game/"; cp -R public "$A/game/"; cp windows/icon.png windows/icon.ico "$A/"; cp "$NODE" "$A/node.exe"
for f in "Blots Live.cmd" "READ ME FIRST.txt"; do sed $'s/$/\r/' "windows/$f" > "$R/$f"; done
sed $'s/$/\r/' "windows/Blots Live.ps1" > "$A/Blots Live.ps1"
rm -f "Blots Live for Windows.zip"; (cd "$W" && zip -qrX out.zip "Blots Live" -x '*.DS_Store'); mv "$W/out.zip" "Blots Live for Windows.zip"
