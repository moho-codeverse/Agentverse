# Auto upload / auto update কীভাবে কাজ করে (Bangla)

## মূল আইডিয়া
তুমি শুধু Muse-কে বলবে "Agentverse-এ এই feature যোগ করো"।
বাকিটা automatic:
```
Muse code বদলায় → GitHub-এ push → GitHub Actions নিজে build করে
  → Android APK + iOS (iPhone) / iPadOS (iPad) build + Mac DMG + Windows EXE তৈরি
  (মোট ৫টা target: Android, iOS, iPadOS, macOS, Windows)
  → version tag দিলে Release-এ 4 app download-এর জন্য ready
  → GitHub Pages web version-ও নিজে update
```

## একবারের setup (তুমি নিজে, মোট ~৫ মিনিট)
Muse-এর GitHub integration দিয়ে নতুন repo তৈরি করা যায়নি (403 error),
তাই এই দুটো step তোমার হাতে:
1. **Repo তৈরি:** github.com → + → New repository → নাম `agentverse`,
   Public, কোনো tick না দিয়ে Create। (বিস্তারিত: GITHUB-UPLOAD-BANGLA.md)
2. **Muse-কে access:** GitHub Settings → Applications → Muse →
   Repository access-এ `agentverse` select করে Save।
3. **Pages চালু:** repo Settings → Pages → Source: GitHub Actions।

এরপর আর তোমাকে upload নিয়ে ভাবতে হবে না।

## কোন workflow কী করে
- **ci.yml** — প্রতিটা push/PR-এ code check (JS syntax, JSON, build হয় কিনা)।
- **build-all.yml** — main-এ push হলেই 4 platform-এর app build করে
  Actions tab-এ artifact হিসেবে রাখে।
- **release.yml** — `v1.1.0`-এর মতো version tag push হলেই 4 app বানিয়ে
  GitHub Release-এ attach করে — সবাই download করতে পারে।
- **pages.yml** — web/PWA version https://moho-codeverse.github.io/agentverse/
  ঠিকানায় নিজে deploy করে। iPhone/iPad-এ এখান থেকেই Add to Home Screen।

## নতুন version বের করা
Muse-কে বলো: "Pixel Office v1.1 release করো" — Muse code update করে
push করবে, CHANGELOG লিখবে, `v1.1.0` tag দেবে। Actions বাকিটা করবে।
তুমি শুধু Release page থেকে নতুন app download/install করবে।

## সৎ সীমা
- **iOS (iPhone) + iPadOS (iPad) signed build:** একই universal app দুটোতেই
  চলে, কিন্তু নিজের iPhone/iPad-এ native install করতে Apple Developer
  account ($99/year) + certificate GitHub secrets-এ রেখে TestFlight/App
  Store signing, অথবা sideload signing লাগবে। এখনকার build unsigned
  (simulator)। Signing ছাড়াই আজই ব্যবহার: GitHub Pages link Safari-তে
  খুলে Share → Add to Home Screen (PWA) — iPhone আর iPad দুটোতেই।
- **Windows/Mac unsigned:** SmartScreen/Gatekeeper সতর্ক করবে
  (More info → Run anyway / right-click → Open)। Signing certificate
  কিনলে এটা যাবে — v3 roadmap-এ আছে।
- **Android APK** এখন debug build — নিজে install করার জন্য ঠিক আছে;
  Play Store-এর জন্য signed release build লাগবে (v3)।
- Actions build fail হলে repo-র Actions tab-এ লাল ✗ দেখাবে; Muse-কে
  বললেই সে log দেখে fix করে আবার push করবে।
