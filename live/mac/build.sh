#!/bin/zsh -l
# Makes "Blots Live.app" and "Blots Live for Mac.zip". It runs on Intel and Apple Macs.
set -e
cd "$(dirname "$0")/.."; NODE=$(node -p 'process.execPath'); W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
F="$W/out/Blots Live"; APP="$F/Blots Live.app"; C="$APP/Contents"; mkdir -p "$C/"{MacOS,Helpers,Resources/game} "$W/icon.iconset"
for a in arm64 x86_64; do swiftc -O -swift-version 5 -target $a-apple-macos13.5 mac/BlotsLive.swift -o "$W/$a" & done; wait
lipo -create "$W/arm64" "$W/x86_64" -output "$C/MacOS/Blots Live"
for s in 16 32 128 256; do sips -z $s $s windows/icon.png --out "$W/icon.iconset/icon_${s}x$s.png" >/dev/null; done
for s in 16 128; do sips -z $((s*2)) $((s*2)) windows/icon.png --out "$W/icon.iconset/icon_${s}x$s@2x.png" >/dev/null; done
iconutil -c icns "$W/icon.iconset" -o "$C/Resources/icon.icns"
# The official Node, unchanged, so it keeps its own signature.
cp "$NODE" "$C/Helpers/node"; chmod 755 "$C/Helpers/node"
cp server.js room.js modes.js classes.js history.js qr.js tunnel.js package.json "$C/Resources/game/"; cp -R public "$C/Resources/game/"
# Question sets that come with the app, if there are any. PUBLIC=1 leaves them out.
[ -z "$PUBLIC" ] && [ -f starter/sets.json ] && { mkdir "$C/Resources/game/starter"; cp starter/sets.json "$C/Resources/game/starter/"; }
cat > "$C/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Blots Live</string><key>CFBundleDisplayName</key><string>Blots Live</string>
<key>CFBundleIdentifier</key><string>local.blotslive.app</string><key>CFBundleExecutable</key><string>Blots Live</string>
<key>CFBundleIconFile</key><string>icon</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string><key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>13.5</string><key>LSMultipleInstancesProhibited</key><true/><key>NSHighResolutionCapable</key><true/>
<key>NSLocalNetworkUsageDescription</key><string>iPads on your Wi-Fi join the class through your network.</string>
</dict></plist>
P
find "$APP" -name .DS_Store -delete; xattr -cr "$APP"; codesign --force -s - "$APP"; codesign --verify --deep --strict "$APP"
cp "mac/READ ME FIRST.txt" "$F/"
O="${OUT:-Blots Live for Mac.zip}"; rm -f "$O"; ditto -c -k --norsrc --keepParent "$F" "$O"; echo built
