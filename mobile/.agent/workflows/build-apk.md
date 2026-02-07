---
description: How to build an Android APK for the Bloom mobile app
---

# Build Android APK

This workflow describes how to create an Android APK file for the Bloom mobile app.

## Prerequisites

- Node.js installed
- Android SDK (via Android Studio) installed
- Java JDK 17+ installed
- ANDROID_HOME environment variable set

## Steps

1. Navigate to the mobile directory:
```bash
cd "c:\Users\PCSAT\Desktop\app Gross\mobile"
```

2. Install dependencies (if not already done):
```bash
npm install
```

3. Generate native Android project (creates android/ folder):
```bash
npx expo prebuild --platform android
```

4. Navigate to the Android directory:
```bash
cd android
```

// turbo
5. Build the release APK:
```bash
.\gradlew assembleRelease
```

6. Find the APK file:
```
The APK will be at: android/app/build/outputs/apk/release/app-release.apk
```

7. Transfer to phone:
- Connect phone via USB cable
- Enable USB file transfer on phone
- Copy app-release.apk to phone storage
- Open file manager on phone and install the APK
- You may need to enable "Install from unknown sources" in settings

## Troubleshooting

- If build fails with SDK error: Set ANDROID_HOME environment variable
- If Java error: Ensure JDK 17+ is installed and JAVA_HOME is set
- If gradlew not executable: Run `chmod +x gradlew` (on Unix) or use `gradlew.bat` on Windows
