# Publishing StudyTracker for Free on Vercel Hobby

This guide walks you through hosting StudyTracker live on a free `*.vercel.app` address with **no credit card required** and automatic updates every time you push to GitHub.

---

## Why This Costs $0

- **Vercel Hobby** is free for personal projects and does not ask for billing information.
- StudyTracker compiles to pure static files (`dist/`) with no paid server backend.
- Your personal study data (tasks, sessions, streaks, daily thoughts, and countdown preference) is stored locally in each visitor's browser (`localStorage`), so there are no database hosting fees.
- **No environment variables are needed** in Vercel — do not add any `GEMINI_API_KEY` or server secrets.

---

## Step 1: Push Your Project to GitHub

1. Export/download this project folder from AI Studio (or copy it to your computer).
2. Create a new repository on [github.com/new](https://github.com/new) (Public or Private — both work with Vercel Hobby).
3. Inside the exported project folder, run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```

> **Note:** The included `.gitignore` automatically skips `node_modules/`, `dist/`, `.env*`, and `.vercel/` so only clean source files are pushed.

---

## Step 2: Import and Deploy on Vercel Hobby

1. Go to [vercel.com/signup](https://vercel.com/signup) and choose **Hobby (Personal)** — no credit card is needed.
2. Sign in with **Continue with GitHub**.
3. Click **Add New… → Project**, then click **Import** next to your StudyTracker repository.
4. Vercel will automatically detect the settings from `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:** *(leave completely empty)*
5. Click **Deploy**.
6. Wait about 30–60 seconds. Vercel will give you your free live HTTPS link, such as:
   `https://<your-project-name>.vercel.app`

---

## Step 3: Allow Your Live Domain in Firebase Auth (One-Time Setup)

If you want **Google Sign-In** and Firebase authentication to work on your live Vercel link, whitelist your new domain once:

1. Open the [Firebase Console](https://console.firebase.google.com/) and select your project (`gen-lang-client-0177952550`).
2. Go to **Authentication → Settings → Authorized domains**.
3. Click **Add domain**.
4. Paste **only the hostname** of your live site (no `https://` and no trailing `/`), for example:
   `your-project-name.vercel.app`
5. Click **Add**.

*(If you also want sign-in to work on Vercel pull-request preview URLs, add each preview hostname as needed, or test sign-in on your main production `*.vercel.app` URL.)*

---

## Step 4: Verify Everything Live

Open your `https://<your-project-name>.vercel.app` link and confirm:

- The Dashboard, NSE 2027 countdown, Daily Action Roadmap, and Daily Thoughts widgets load properly.
- Refreshing the browser never shows a `404` page.
- Launching the standalone floating Picture-in-Picture timer (`?pip_window=true`) opens and syncs smoothly.
- Google Sign-In popup opens and completes without an `auth/unauthorized-domain` error (after Step 3).

---

## Updating Your Website Later

Whenever you make changes on your computer, push them to GitHub:

```bash
git add .
git commit -m "Describe your update"
git push
```

Vercel automatically detects the push, rebuilds the site, and publishes the updated version to your `*.vercel.app` link within a minute.

---

## Troubleshooting

- **Google Sign-In fails with `auth/unauthorized-domain`**: Make sure you added your exact `*.vercel.app` domain (without `https://`) under Firebase Console → Authentication → Settings → Authorized domains.
- **Old version still showing after push**: Hard-refresh your browser (`Ctrl+Shift+R` on Windows/Linux or `Cmd+Shift+R` on Mac). `vercel.json` already sets fresh caching for `index.html` and long-term caching only for versioned `/assets/*` bundles.
- **Build fails with dependency issues**: Ensure you did not remove `package.json`, and verify `npm run build` succeeds locally before pushing.
- **Popup blocked when opening Google Sign-In or standalone PiP timer**: Allow popups for your `*.vercel.app` site in your browser address bar. `vercel.json` sets `Cross-Origin-Opener-Policy: same-origin-allow-popups` so auth popups remain connected properly.
