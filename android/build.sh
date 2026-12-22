#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
tools=${BUILD_TOOLS:-"$ANDROID_HOME/build-tools/35.0.0"}
jar=${ANDROID_JAR:-"$ANDROID_HOME/platforms/android-35/android.jar"}
: "${JEDA_KEYSTORE:?Missing keystore path}" "${JEDA_PASSWORD:?Missing signing password}"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{classes,dex,gen} build
"$tools/aapt2" compile --dir res -o "$work/res.zip"
"$tools/aapt2" link --manifest AndroidManifest.xml -I "$jar" --java "$work/gen" -o "$work/app.apk" "$work/res.zip"
java com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$tools/core-lambda-stubs.jar:$jar" -encoding UTF-8 -classpath "$jar" -d "$work/classes" src/MainActivity.java "$work/gen/id/qreativa/jeda/R.java"
"$tools/d8" --release --min-api 26 --lib "$jar" --output "$work/dex" "$work"/classes/id/qreativa/jeda/*.class
(cd "$work/dex" && zip -q "$work/app.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/app.apk" "$work/aligned.apk"
out=build/Jeda-1.0.0.apk
"$tools/apksigner" sign --ks "$JEDA_KEYSTORE" --ks-key-alias jeda --ks-pass env:JEDA_PASSWORD --v4-signing-enabled false --out "$out" "$work/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$out"
"$tools/zipalign" -c 4 "$out"
"$tools/aapt" dump badging "$out"
