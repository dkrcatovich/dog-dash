#!/usr/bin/env bash
# Builds the Android app (dist/dog-dash.apk) from the web game. For Ubuntu; one-time setup:
#   sudo apt install aapt apksigner zipalign android-framework-res dalvik-exchange default-jdk-headless zip
#
#   DOGDASH_KEYSTORE=/path/to/dog-dash.keystore DOGDASH_KEYPASS=... android/build.sh
#
# Always sign with the same keystore, or phones refuse the update. Never commit it: this repo is public.
# Raise VERSION_CODE and VERSION_NAME for every build you hand out.
set -euo pipefail
VERSION_CODE=1
VERSION_NAME=1.0
MIN_SDK=30
TARGET_SDK=35

here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
out=$root/dist
work=$out/android-build
: "${DOGDASH_KEYSTORE:?set it to the signing keystore}" "${DOGDASH_KEYPASS:?set it to the keystore password}"

rm -rf "$work"
mkdir -p "$work"/{assets/www,classes,gen}

# The Android 15 framework, to compile against (the Robolectric project's copy on Maven Central).
jar=$out/android-35.jar
if [ ! -s "$jar" ]; then
  curl -fSL --retry 3 -o "$jar.part" \
    https://repo1.maven.org/maven2/org/robolectric/android-all/15-robolectric-12650502/android-all-15-robolectric-12650502.jar
  mv "$jar.part" "$jar"
fi

# The web game, minus the leaderboard: Google refuses sign-in inside an app's web view.
# (Engine code copes with leaderboard.js being absent.) No service worker either; files are local.
cp -r "$root/index.html" "$root/engine" "$root/dogs" "$work/assets/www/"
cd "$work/assets/www"
rm -rf engine/vendor engine/leaderboard.js dogs/*/sw.js dogs/*/assets/photos

cd "$work"
aapt2 compile --dir "$here/res" -o res.zip
aapt2 link -o base.apk -I /usr/share/android-framework-res/framework-res.apk --manifest "$here/AndroidManifest.xml" -A assets --java gen \
  --min-sdk-version $MIN_SDK --target-sdk-version $TARGET_SDK \
  --version-code $VERSION_CODE --version-name $VERSION_NAME res.zip
find "$here/src" gen -name '*.java' > sources.txt
javac -nowarn -Xlint:-options --release 8 -cp "$jar" -d classes @sources.txt
dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex classes
zip -q base.apk classes.dex
zipalign -f -p 4 base.apk aligned.apk
apksigner sign --ks "$DOGDASH_KEYSTORE" --ks-pass env:DOGDASH_KEYPASS --out "$out/dog-dash.apk" aligned.apk
rm -f "$out/dog-dash.apk.idsig"
apksigner verify --min-sdk-version $MIN_SDK "$out/dog-dash.apk"
echo "Built $out/dog-dash.apk"
