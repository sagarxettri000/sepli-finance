# Build the Android APK

This app is wrapped as an Android app using [Capacitor](https://capacitorjs.com). The web build is bundled inside the APK, so the app works offline.

## Prerequisites

- Node.js 20+ and Bun
- Java 21 (Temurin) — `JAVA_HOME` set
- Android SDK with platform 34 and build-tools 34.0.0 — `ANDROID_HOME` set

## Build steps

```bash
# 1. Install dependencies
bun install

# 2. Build the web app (static export) and sync into the Android project
bun run build:android
```

`build:android` runs:
1. `next build` (static export to `out/`)
2. Removes any previously built APK from `out/downloads/`
3. `npx cap sync android` (copies web assets into `android/`)
4. `./gradlew assembleDebug` (builds the APK)

The APK is produced at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

## Install on a device

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

Or download the prebuilt APK from `releases/sepli-finance-debug.apk`.

## Download link (after Vercel deploy)

The prebuilt APK is also served at:
```
https://sepli-finance.vercel.app/downloads/sepli-finance.apk
```

## Release build

For a signed release APK, configure a keystore in `android/app/build.gradle` and run:
```bash
cd android && ./gradlew assembleRelease
```
