# Agentverse — Pixel Office

![Build](https://github.com/moho-codeverse/agentverse/actions/workflows/build-all.yml/badge.svg)
![CI](https://github.com/moho-codeverse/agentverse/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS%20(iPhone)%20%7C%20iPadOS%20(iPad)%20%7C%20macOS%20%7C%20Windows-blue)

**Use multiple AI agents together — in one virtual pixel-art office.**

Agentverse is a free, open-source app by **Moho (Muid Hossain Asif)**.
Your AI workers (Muse, Gemini, ChatGPT, Claude…) live in a pixel office:
broadcast one task to the whole team, discuss in Agent Talk, collect each
agent's report, and monitor progress — on **Android, iOS (iPhone), iPadOS (iPad), macOS and Windows**: five targets, one codebase.

> **Name note:** "Agentverse" is also used by other open-source projects
> (for example OpenBMB/AgentVerse). This is Moho's own independent project
> and is not affiliated with them; nothing here is copied from those repos.

<!-- Screenshots: add your own here, e.g. docs/screenshots/office.png -->
<!-- ![Agentverse — Pixel Office](docs/screenshots/office.png) -->

## Features

- 🏢 **Pixel Office** — animated top-down office (boss office, work area, lounge,
  kitchen, meeting room), tap a worker, speech bubbles show latest reports,
  weather (morning/afternoon/evening/rainy/night), meetings, seasonal decoration.
- 👥 **Accounts** — up to 10 AI workers, rename, role, provider, search, tabs.
- 📣 **Broadcast** — one task to the whole team; copy a ready task packet for
  each agent, paste the real report back; status pending → working → done.
- 💬 **Muse Talk** — group chat with all workers (demo replies + paste real replies).
- 🤖 **Agent Talk** — Muse + Gemini + ChatGPT + Claude discussion planner:
  members, rounds, leader summary, copy full prompt, paste real answers.
- 📈 **Monitor** — real counts from your data, 7-day activity, all-slots progress.
- 🗂 **Sessions** — full broadcast/discussion history.
- 💾 **Offline + private** — data stays on your device (localStorage),
  Export/Import JSON backup to move between devices. No account, no tracking.

> **Honest note:** Agentverse cannot log into your Muse / Gemini / ChatGPT /
> Claude accounts for you. The real flow is: copy task → paste into that AI →
> copy its answer → paste the report back. In-app "Demo replies" are planning
> aids, clearly labelled. Never type an API key into the app.

## Download / Install

Get builds from **[Releases](https://github.com/moho-codeverse/agentverse/releases)**
(auto-built by GitHub Actions on every version tag):

| Platform | File | Install |
|---|---|---|
| Android | `agentverse-android.apk` | Open the APK, allow install |
| iOS (iPhone) | PWA (recommended) or `agentverse-ios-unsigned.zip` | Safari → GitHub Pages link → Share → **Add to Home Screen** (works today, no signing). Installing the native build on your own iPhone needs an Apple Developer account / TestFlight, or sideload signing. |
| iPadOS (iPad) | PWA (recommended) or same universal iOS build | Same as iPhone: Safari → Share → **Add to Home Screen**. The Capacitor build is a universal iOS+iPadOS app. |
| macOS | `Agentverse-mac.dmg` | Open DMG, drag to Applications. Unsigned: right-click → Open first time. |
| Windows | `Agentverse-Setup.exe` | Run installer. Unsigned: SmartScreen → More info → Run anyway. |
| Any browser | `Agentverse.html` | One offline file — just open it. |

Web version (PWA, installable): https://moho-codeverse.github.io/agentverse/

## Run from source

```bash
git clone https://github.com/moho-codeverse/agentverse.git
cd agentverse
npm start          # http://localhost:8080  (no dependencies)
npm run build      # builds dist/Agentverse.html (single offline file)
```

## Build the five apps

One codebase (`src/`) → five targets: Android, iOS (iPhone), iPadOS (iPad), macOS, Windows. GitHub Actions builds all of them
automatically (`.github/workflows/build-all.yml`); a `v*` tag publishes a
Release with all four files (`release.yml`).

- **Android (Capacitor):** `npm i -D @capacitor/core @capacitor/cli @capacitor/android`
  → `npx cap add android && npx cap sync && cd android && ./gradlew assembleDebug`
- **iOS (iPhone) + iPadOS (iPad) (Capacitor, needs Mac + Xcode):** `npx cap add ios && npx cap open ios`
  → one universal app for iPhone and iPad; build in Xcode. Installing on a real
  iPhone/iPad needs Apple Developer signing / TestFlight (or sideload signing);
  the PWA install needs none of that.
- **macOS + Windows (Electron):** `npm i -D electron electron-builder`
  → `npm run dist:mac` / `npm run dist:win`

## Project structure

```
src/            the app (index.html + styles.css + app.js, PWA files, icons)
electron/       desktop wrapper (Windows + macOS)
capacitor.config.json   Android + iOS/iPadOS wrapper config
.github/workflows/      CI, auto-build all 4 apps, auto-release, GitHub Pages
docs/           Bangla guides (project guide, GitHub upload, auto-update)
```

## Roadmap

- **v1 (now):** office, workers, broadcast copy/paste flow, talks, monitor, PWA + 4 platform builds.
- **v2:** real API connectors with your own keys (secure storage), cloud sync.
- **v3:** signed store builds (Play Store, App Store), notifications.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and ideas are welcome.

## License

[MIT](LICENSE) © 2026 Muid Hossain Asif (Moho)
