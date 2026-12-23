# Agentverse — Pixel Office: Project Guide (Bangla)

## এটা কী?
Agentverse তোমার নিজের software project, Moho (ভেতরের office screen-এর নাম Pixel Office)। একটা virtual pixel-art
অফিস, যেখানে তোমার সব AI worker (Muse, Gemini, ChatGPT, Claude) একসাথে
কাজ করে। তুমি leader: Broadcast-এ task দাও, Agent Talk-এ discussion plan
করো, প্রতিটা worker-এর report collect করো, Monitor-এ progress দেখো।
চলে ৫টা target-এ: **Android, iOS (iPhone), iPadOS (iPad), macOS (MacBook),
Windows** — সব জায়গায়, offline-ও। iPhone আর iPad একই universal app,
কিন্তু layout দুটোতেই আলাদা করে check করা (iPhone portrait + notch
safe-area, iPad বড় screen)।

## Feature list
- **Office:** animated pixel অফিস (boss office, work area, lounge, kitchen,
  meeting room), worker-এ tap, report bubble, weather, meeting, seasonal, photo।
- **Accounts:** সর্বোচ্চ 10 worker, rename, role, provider, search, tab।
- **Broadcast:** এক task সবাইকে; copy task packet → আসল account-এ paste →
  report paste back; status pending → working → done।
- **Muse Talk:** group chat, Demo reply (labelled) + আসল reply paste।
- **Agent Talk:** Muse+Gemini+ChatGPT+Claude, rounds, leader summary, copy prompt।
- **Monitor:** আসল data থেকে হিসাব, 7-day activity, all slots progress।
- **Sessions:** সব broadcast/discussion-এর history।
- **Settings:** plum/mint theme, weather, sound, seasonal, JSON backup, Bangla help।

## Architecture (সহজ ভাষায়)
- **HTML** (`src/index.html`) — পেজের কাঠামো, কোন screen-এ কী আছে।
- **CSS** (`src/styles.css`) — রঙ, layout, animation। Theme বদলায় CSS
  variable দিয়ে (`--bg`, `--accent`…)। Phone/tablet/desktop responsive।
- **JavaScript** (`src/app.js`) — সব logic: worker, task, chat, monitor হিসাব।
  Code section অনুযায়ী comment করা, first-year CSE student-এর পড়ার মতো।
- **localStorage** — browser-এর ভেতরের ছোট database। Data এই device-এই
  থাকে, server নেই, তাই private + offline। অন্য device-এ নিতে JSON export/import।
- **PWA** (`manifest.webmanifest` + `sw.js`) — website-কে install করা
  app বানায়; service worker ফাইল cache করে offline চালায়।
- **Capacitor** — একই web code থেকে Android + iOS/iPadOS native app।
- **Electron** — একই web code থেকে Windows (.exe) + macOS (.dmg) app।
- **GitHub Actions** — code push হলেই 4 platform-এর app নিজে build হয়।

## Folder map
```
Agentverse-App/
  Agentverse.html        এক ফাইলের ready app (offline)
  README-BANGLA.txt       install/use guide
  pwa/                    installable version (host করতে হয়)
  project/                ← GitHub repo হবে এটা
    README.md  LICENSE  CONTRIBUTING.md  CHANGELOG.md  SECURITY.md
    package.json          scripts: start / dev / build + Electron builder config
    server.js             ছোট static server (কোনো package লাগে না)
    build.js              src থেকে এক ফাইলের Agentverse.html বানায়
    capacitor.config.json Android/iOS config
    electron/main.js      Windows/Mac wrapper
    src/                  index.html, styles.css, app.js, PWA ফাইল, icon
    .github/workflows/    ci, build-all, release, pages (auto build)
    docs/                 এই guide গুলো
  docs/                   Bangla guide (project, GitHub, auto-update)
  wrapper/                native config-এর copy
```

## Windows laptop-এ চালানো
1. Node.js install করুন (nodejs.org, LTS version) — একবারই।
2. `project` ফোল্ডারে terminal খুলুন (folder-এ right-click → Open in Terminal)।
3. `npm start` → browser-এ http://localhost:8080
4. এক ফাইলের version বানাতে: `npm run build` → `dist/Agentverse.html`
Node ছাড়াও শুধু `Agentverse.html` double-click করলেই app চলবে।

## Install (সব platform)
- **iOS (iPhone):** Safari-তে hosted link (GitHub Pages) → Share → Add to
  Home Screen। Native install-এর জন্য Apple Developer/TestFlight signing লাগবে।
- **iPadOS (iPad):** একই উপায় — Safari → Share → Add to Home Screen;
  native build-ও একই universal app।
- **Android:** Chrome-এ link → Install app; অথবা Release থেকে APK।
- **Windows:** Chrome/Edge → Install; অথবা Release থেকে .exe (SmartScreen: More info → Run anyway)।
- **Mac:** Chrome → Install; অথবা Release থেকে .dmg (right-click → Open)।
বিস্তারিত: `README-BANGLA.txt`।

## Multi-agent flow + সৎ সীমা
App তোমার অন্য AI account-এ login করতে পারে না — কোনো website-ই পারে না,
আর password দেওয়াও উচিত না। তাই flow: **copy task → আসল AI-তে paste →
উত্তর copy → report paste back**। এতে আসল উত্তরই app-এ জমে, bubble/Monitor
update হয়। ভেতরের "Demo reply" শুধু plan বোঝার জন্য, label দেওয়া থাকে।
API key কখনো app-এ লিখবে না।

## Roadmap
- **v1 (এখন):** office, worker, broadcast flow, talks, monitor, PWA, 4 platform build।
- **v2:** নিজের API key দিয়ে real API connector (secure storage-এ key),
  cloud sync (সব device-এ এক data), notification।
- **v3:** signed store build — Play Store, App Store (Apple Developer লাগবে),
  worker-দের নিজেদের মধ্যে auto message।

## Viva / portfolio-তে কীভাবে বলবে
**Easy English:** "Agentverse is my open-source software project. Its main screen is a pixel office. It is a
virtual AI office where multiple AI agents work together. I built it with
HTML, CSS and JavaScript. Data is stored locally with localStorage, so it
works offline and privately. It is a PWA, so it installs on phone and
computer. From one codebase, Capacitor builds Android and iOS apps, and
Electron builds Windows and macOS apps. GitHub Actions automatically builds
all four apps on every push, and publishes a release on every version tag."

**Bangla-তে বোঝা:** এক code, চার platform। মূল শেখা: responsive UI,
state management, localStorage persistence, PWA offline, CI/CD automation,
আর সৎ design — demo reply-কে demo বলা, fake "connected" না দেখানো।

Teacher জিজ্ঞেস করলে: "কেন localStorage?" → server ছাড়া offline + private,
v2-তে cloud sync আসবে। "কেন copy-paste flow?" → অন্য account-এ login করা
নিরাপদ/সম্ভব না, তাই human-in-the-loop design।

নোট: "Agentverse" নামটা অন্য open-source project-ও ব্যবহার করে (যেমন OpenBMB/AgentVerse)। এটা Moho-র নিজের independent project, ওদের সঙ্গে সম্পর্ক নেই, কিছু copy করা হয়নি।
