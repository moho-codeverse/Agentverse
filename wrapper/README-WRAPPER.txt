NATIVE WRAPPERS (later step, optional)
=====================================
These files are ready-made config so Agentverse — Pixel Office can become real native
apps later. They are NOT built installers yet.

Android (Capacitor): install Node.js, then in this folder:
  npm install
  npx cap add android
  npx cap sync
  npx cap open android     (opens Android Studio -> Build APK)
Needs: Android Studio (free).

Windows / Mac (Electron):
  npm install
  npm run electron         (opens the desktop app)
For .exe/.dmg installers add electron-builder later.

iOS / iPadOS native: needs a Mac + Xcode + Apple Developer signing
($99/year for App Store). NOT included here. Until then, iPhone/iPad
users install the PWA with Safari "Add to Home Screen" — same app,
full screen, offline. See README-BANGLA.txt.
