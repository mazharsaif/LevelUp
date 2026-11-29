#!/bin/bash
# Makes the Android release signing key: ~/.levelup-android/levelup-release.keystore (alias levelup) + keystore-password.txt.
# Run ONCE (11-29, after the first key was lost with the Mac). Refuses to overwrite an existing key.
# Afterwards back up BOTH files to two places (e.g. a USB stick + a password manager); without them no update installs.
set -euo pipefail
T="$HOME/.levelup-android"
KS="$T/levelup-release.keystore"; PWF="$T/keystore-password.txt"
if [ -e "$KS" ] || [ -e "$PWF" ]; then echo "A key already exists in $T. Not touching it." >&2; exit 1; fi
KT="$(find "$T/jdk" -name keytool -path '*/bin/*' 2>/dev/null | head -1)"; KT="${KT:-$(command -v keytool)}"
[ -n "$KT" ] || { echo "keytool not found (install the JDK in $T/jdk)" >&2; exit 1; }
mkdir -p "$T"; umask 077
head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$PWF"
PW="$(cat "$PWF")"
"$KT" -genkeypair -keystore "$KS" -storetype PKCS12 -alias levelup -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=LevelUp, O=LevelUp" -storepass "$PW" -keypass "$PW"
chmod 600 "$KS" "$PWF"
"$KT" -list -v -keystore "$KS" -alias levelup -storepass "$PW" | grep -E "SHA256:" | head -1
echo "Made $KS and $PWF. Back up both now, to two places."
