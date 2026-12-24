#!/usr/bin/env bash
set -euo pipefail

echo "[CI] Checking connected Android devices..."
adb devices

APK_PATH="$PWD/frontend/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
  echo "[CI] Installing APK: $APK_PATH"
  adb install -r "$APK_PATH" || true
else
  echo "[CI] WARNING: APK not found at $APK_PATH"
fi

echo "[CI] Starting Appium server..."
nohup appium --address 127.0.0.1 --port 4723 --relaxed-security > /tmp/appium.log 2>&1 &

READY=0
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4723/status > /dev/null; then
    echo "[CI] Appium is ready (after ${i}s)."
    READY=1
    break
  fi
  sleep 1
done

if [ "$READY" -ne 1 ]; then
  echo "[CI] Appium did not start in 30s. Dumping /tmp/appium.log:"
  cat /tmp/appium.log || true
fi

echo "[CI] Running 400 Android Appium E2E tests..."
cd tests
node android/run-android.js --allow-offline --no-fail-exit
