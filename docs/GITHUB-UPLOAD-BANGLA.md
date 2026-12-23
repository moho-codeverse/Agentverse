# GitHub-এ Agentverse upload (Bangla, step-by-step)

তোমার GitHub username: **moho-codeverse**। Repo-র নাম হবে **agentverse**।
Public repo — এটা তোমার open project, portfolio-র জন্য।

## Step 1: Repo তৈরি (একবার, তুমি নিজে — ২ মিনিট)
Muse-এর GitHub integration দিয়ে repo তৈরি করতে গিয়ে 403 এসেছে, তাই এই
একটা step তোমাকে নিজে করতে হবে:
1. github.com-এ login → উপরে ডানদিকে **+** → **New repository**
2. Repository name: `agentverse`
3. **Public** বেছে নাও
4. "Add a README" / .gitignore / license — **কিছুই tick দিও না** (সব তৈরি আছে)
5. **Create repository**

## Step 2: Muse-কে repo-র access দাও (auto-update-এর জন্য)
GitHub → Settings → Applications → Muse app → Repository access →
**Only select repositories** → `agentverse` select → Save।
এরপর থেকে Muse নিজে update push করতে পারবে, তুমি শুধু বললেই হবে।
বিস্তারিত: `AUTO-UPDATE-BANGLA.md`।

## Step 3A: Web দিয়ে upload (সহজ, git ছাড়া)
1. নতুন repo পেজে **uploading an existing file** link-এ click
2. `project` ফোল্ডারের **ভেতরের সব ফাইল/folder** drag করে ছেড়ে দাও
   (project ফোল্ডারটা নিজে না, তার ভেতরের জিনিস)
3. Commit message লেখো: `feat: Pixel Office v1.0 — virtual AI office`
4. **Commit changes**
খেয়াল: `.github` folder web upload-এ মাঝে মাঝে বাদ পড়ে — upload-এর পর
repo-তে `.github/workflows` আছে কিনা দেখো। না থাকলে Step 3B ব্যবহার করো।

## Step 3B: Git command দিয়ে upload (ভালো উপায়)
Windows laptop-এ Git install থাকলে, `project` ফোল্ডারে terminal খুলে:
```bash
git init
git add .
git commit -m "feat: Pixel Office v1.0 — virtual AI office"
git branch -M main
git remote add origin https://github.com/moho-codeverse/agentverse.git
git push -u origin main
```

## Step 4: GitHub Pages চালু (iPhone/iPad install link)
Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**।
এরপর প্রতিবার push-এ web version নিজে update হবে:
https://moho-codeverse.github.io/agentverse/

## Step 5: প্রথম Release (4 app download)
```bash
git tag v1.0.0
git push origin v1.0.0
```
GitHub Actions নিজে Android APK, iOS build, Mac DMG, Windows EXE বানিয়ে
Release-এ attach করে দেবে। Repo-র **Actions** tab-এ progress দেখা যাবে।

## ভালো commit message-এর উদাহরণ
- `feat: add seasonal decoration toggle`
- `fix: office bubble overflow on small phones`
- `docs: update Bangla install guide`
- `feat: v1.1 — worker colour picker`
নিয়ম: ছোট, পরিষ্কার, কী বদলালো সেটা লেখা।

## সাবধান
- API key, password, personal file কখনো commit করবে না।
- `.gitignore` ইতিমধ্যে `node_modules/` আর `dist/` বাদ রাখে।
