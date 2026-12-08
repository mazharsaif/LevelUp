#!/bin/bash
# Builds the signed Android app from native/ → app/download/levelup-native.apk (the only Android app from 11-22).
# Release build: id de.com.levelup.app.native, named "LevelUp", talks to https://levelrise.org.
# Signing key: ~/.levelup-android/levelup-release.keystore, alias levelup. The first key (11-20, Mac) is lost; the
# current one is made by tools/android/new_keystore.sh (11-29). BACK IT UP: without it no update installs.
set -euo pipefail
T="$HOME/.levelup-android"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
export JAVA_HOME="$(dirname "$(dirname "$(find "$T/jdk" -name java -path '*/bin/*' | head -1)")")"
export ANDROID_HOME="$T/sdk"
export PATH="$JAVA_HOME/bin:$PATH"   # apksigner runs java (the Mac had a system java; Linux may not)
BT="$(ls -d "$T"/sdk/build-tools/* | sort -V | tail -1)"
PW="$(cat "$T/keystore-password.txt")"
VER="${VERSION:-$("$ROOT/tools/next_version.sh" 2>/dev/null | sed 's/^v//' || date +%Y.%m.%d.01)}"
CODE="$(echo "$VER" | tr -d . )"
"$ROOT/tools/android/launcher_icons.sh" || echo "launcher icons: renderer is Mac-only, using the committed ones"   # full-bleed launcher icon, no white edges
cd "$ROOT/native"
./gradlew -q clean :app:assembleDirectRelease -Plu.versionCode="$CODE" -Plu.versionName="$VER-native"
OUT="app/build/outputs/apk/direct/release"
"$BT/zipalign" -f -p 4 "$OUT/app-direct-release-unsigned.apk" "$OUT/aligned.apk"
"$BT/apksigner" sign --ks "$T/levelup-release.keystore" --ks-key-alias levelup \
  --ks-pass "pass:$PW" --key-pass "pass:$PW" --v4-signing-enabled false --out "$ROOT/app/download/levelup-native.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify "$ROOT/app/download/levelup-native.apk"
# what the app checks at start to offer an update (NOTES="…" adds a line about what's new).
# "reinstallBelow" (kept from the old file; REINSTALL=1 sets it to this build): apps older than it were signed with the
# lost pre-11-29 key and are shown reinstall steps instead of "Update" (app.js reinstallSheet).
python3 - "$ROOT/app/download/native.json" "$CODE" "$VER" "${NOTES:-}" "${REINSTALL:-}" "$ROOT/app/download/levelup-native.apk" <<'PY'
import hashlib, json, os, sys
p, code, ver, notes, reinstall, apk = sys.argv[1:7]
old = json.load(open(p)) if os.path.exists(p) else {}
out = {"versionCode": int(code), "versionName": ver, "url": "download/levelup-native.apk", "notes": notes,
       "sha256": hashlib.sha256(open(apk, "rb").read()).hexdigest()}   # the app checks its download against this
below = int(code) if reinstall else old.get("reinstallBelow")
if below: out["reinstallBelow"] = below
json.dump(out, open(p, "w"), indent=1)
PY
"$BT/aapt2" dump badging "$ROOT/app/download/levelup-native.apk" | head -1
ls -la "$ROOT/app/download/levelup-native.apk"
