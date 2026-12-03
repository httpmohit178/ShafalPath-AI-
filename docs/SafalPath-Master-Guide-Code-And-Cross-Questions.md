# SafalPath — Full Project Manual, Code Architecture & Detailed Cross-Questions

**Repository:** `Safalpath-mern` (MERN Stack + Groq AI + Skill Up Arena)  
**Target Devices:** Desktop, Tablet & Portrait Mobile Browsers (Zero Rotation Required)  
**Date:** 03 December 2026

---

## 1. Executive Summary & All Platform Features

**SafalPath** unifies a college student's entire semester-to-placement lifecycle into one personalized MERN web platform driven by `targetRole` and `degree`:

1. **Authentication & Session Resilience**: Email/password Sign Up & Login, Google OAuth verification (`tokeninfo`), Forgot/Reset Password via Resend email, JWT Bearer protection, automatic `401` logout (`safalpath:unauthorized`), and offline-safe session caching (`safalpath_demo_user`).
2. **Academic Command Center**: `SemesterTracker.jsx` (10-point & 4-point GPA scales, exam countdowns, auto-generated revision schedules), `Notes.jsx` (CRUD notes + curated CS catalog `STUDY_NOTES`), and `Dashboard.jsx` (CGPA preview, 140-day activity heatmap, interview trend chart).
3. **Portfolio & Application Pipeline**: `ProjectStudio.jsx` (milestone tracker that syncs directly into resume drafts), `ResumeAnalyzer.jsx` (PDF upload via Multer + `pdf-parse` + deterministic ATS grader `auditResume` + AI rewrite), `ResumeBuilder.jsx` (print/PDF-ready multi-section builder), `JdMatcher.jsx`, and `JobBoards.jsx`.
4. **Technical & Behavioral Prep**: `Roadmap.jsx` (AI weekly study plans, mini-lessons, daily side-quest, Final Boss reflection), `DsaRecommender.jsx`, `LiveCoding.jsx` (JS/Python/C++/Java Piston runner + in-browser JS Web Worker fallback), `MockInterview.jsx` (Aria SVG avatar + webcam/mic + Groq Whisper transcription + anti-repeat question filter), and `Assessment.jsx` (proctored full-screen quiz + live code test tracking tab-switch warnings).
5. **Skill Up Arena ("Safal Yatra") RPG**:
   - **7-Stage Bharat Frontier Campaign (`JUNGLE_ROUTE`)**: *Vanaraksha* (`forest`), *Guha-Asura* (`cave`), *Jalaprapat Yaksha* (`falls`), *Sagara Makara* (`ocean`), *Neer-Guha Naga* (`cave-water`), *Lanka-Dweep Rakshasa* (`island`), and final dragon *Mahashesh* (`citadel`).
   - **6 Battle Modes**: `classic`, `boss`, `blitz`, `daily` (rotating daily modifiers), `treasure` (6 waves, 4 hearts), and `survival` (1 heart, 2× multiplier).
   - **Creature-Summon-Only Power-Ups (Single-Use per Expedition)**: Legacy generic power-ups were removed; players command 4 spirit allies (**Vanya**, **Garuda**, **Nila**, **Surya**). Once summoned, an ally triggers a **full-screen 60fps Canvas cutscene** against the monster, locks into a carved `USED` (`Expended · Resting`) state persisted in `localStorage` (`safalpath-arena-used-companions-${currentUserId}`), and cannot be reused across battles or page refreshes until a new Safal Yatra starts.
   - **Real-Time Weather, Sparks & Procedural Audio**: `ArenaDuelCanvas` renders 60fps biome weather and spark physics inside the duel stage; `ArenaArt.jsx` renders volumetric SVGs with contact shadows; `arenaAudio.js` synthesizes flute, pluck, drums, dragon roar, sub-bass impacts, metallic clanks, reverb, and 9 biome soundscapes with zero external MP3s.
   - **Gamification & Shared Leaderboards**: XP (`50 XP` per level), daily streaks, 21 badges, 6 Warrior Ranks, Daily Arena Bounties, Mystery Relic Chests, Daily Spin Wheel (`Rewards.jsx`), and live global/track leaderboards.
6. **Zero-Rotation Mobile Portrait & Zero-404 Refresh**: Works natively in portrait phone browsers (`320px–430px`) without rotating, and handles deep-link refreshes on Vercel, Netlify, and GitHub Pages without 404 errors.

---

## 2. How Every Part of the Code Works

### 2.1 Backend (`backend/`)
| File | Key Symbols & Internal Working | Integration |
| --- | --- | --- |
| `backend/server.js` | Loads `dotenv`, configures CORS & `express.json({ limit: '1mb' })`, connects MongoDB (`MONGO_URI`), exposes `/api/health`, mounts `/api/auth`, `/api/ai`, `/api/user`. | Entry server on `PORT` (`5000`) |
| `backend/middleware/auth.js` | Verifies Bearer JWT with `JWT_SECRET`, loads `User` omitting `password`, `passwordResetTokenHash`, `passwordResetExpires`, resets `dailyQuests` on UTC date change, sets `req.user`. | Protects `/user` & `/ai` |
| `backend/models/User.js` | Consolidated `userSchema` (`semesters[]`, `notes[]`, `projectStudio[]`, `roadmap`, `skillArena{ bestScore, totalScore, wins, winStreak, bestWinStreak, lastScore }`, `dsaSolved[]`, `interviewHistory[]`, `assessmentHistory[]`, `xp`, `streak`, `badges[]`, `activityLog[]`) + `getLevelInfo(xp)` (`50 XP/level`). | Single-doc Mongo store |
| `backend/routes/auth.js` | `/register`, `/login`, `/google` (`tokeninfo`), `/forgot-password` (32-byte SHA-256 reset hash + Resend), `/reset-password`, `/me`. | Issues JWT & user snapshot |
| `backend/routes/user.js` | Handles roadmap toggles/quests, Project Studio CRUD, DSA solve, interview/coding/assessment completions, notes CRUD, semesters/resume-draft/preferences/avatar updates, daily spin, `/skill-arena/record` (+25/+10/+5 XP), `/skill-arena/bonus` (`1–500` pts + `+15 XP`), `/skill-arena/leaderboard`, and `/leaderboard`. | Mutates Mongo & awards XP |
| `backend/routes/ai.js` | Groq Chat & Whisper endpoints: `/chat`, `/interview`, `/transcribe` (Multer), `/analyze-resume` (Multer + `pdf-parse`), `/roadmap`, `/roadmap-lesson`, `/match-jd`, `/dsa-recommend`, `/arena-questions` (dedup 80 recent), `/coding-challenge`, `/run-code` (Piston proxy). | Calls Groq AI with offline fallbacks |
| `backend/utils/*.js` | `streak.js` (`recordDailyActivity`), `weeklyChallenge.js` (`completeWeeklyChallenge`, `+60 XP/week`), `resumeReview.js` (`auditResume`, `localResumeAnalysis`), `localAi.js`, `islandSideQuest.js`. | Shared domain helpers |

### 2.2 Frontend Core & UI (`frontend/src/`)
- **`main.jsx` & `index.html`**: Mounts React app, includes `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`, and executes inline `sessionStorage.safalpath_spa_redirect` + `window.history.replaceState` restore script before Vite bundle runs.
- **`App.jsx`**: Configures `AuthProvider`, `BrowserRouter`, `ProtectedRoute`, `PublicRoute`, `ProtectedLayout` (renders `Sidebar`, `Topbar`, `SaarthiChat`; suppresses chrome on `/assessment`), and `<Route path="*" element={<Navigate to="/" replace />} />`.
- **`context/AuthContext.jsx`**: Sets Axios request Bearer header, runs `GET /auth/me` (`10s` timeout) preserving cached session on transient errors and clearing only on `401` (`safalpath:unauthorized`), syncs account state via `syncUser()`/`logout()`, and implements `localFallback` for offline parity + JS Web Worker sandbox.
- **`components/`**: `Sidebar.jsx` (role-aware hiding `/dsa` & `/coding` for non-tech tracks), `Topbar.jsx` (XP chip, avatar, logout, `ThemeToggle`), `SaarthiChat.jsx`, `AriaAvatar.jsx`, `BrandLogo.jsx`, `Celebration.jsx`.

### 2.3 Skill Up Arena Engine (`Arena.jsx`, `ArenaArt.jsx`, `ArenaCutscenes.jsx`, `arenaAudio.js`)
- **`Arena.jsx`**: Orchestrates mode selection, `JUNGLE_ROUTE`, Groq + local question fetching, `choose()` wave combat logic, `hp-ghost` trailing bar, `low-lives` heartbeat border, `summonCompanion()` + `completeSummonCutscene()` (pausing wave timer during cutscene, persisting `usedCompanions` per `currentUserId`), Daily Bounties, Mystery Relic Chests, Bestiary, Victory (3-star), and Defeat flows.
- **`ArenaArt.jsx`**: `KingHeroSvg`, `QueenSvg`, `CompanionSvg`, `BossMonsterSvg` with multi-stop radial shading, armor pauldrons, glowing eyes, and grounded elliptical contact shadows.
- **`ArenaCutscenes.jsx`**:
  - `ArenaVideoCutscene`: `requestAnimationFrame` + `ResizeObserver` canvas player for `intro` (`8.4s`), `travel` (`3.9s`), full-screen `summon` (`3.6s` with `drawSummonClash` mandala, speedlines, shockwave, hit recoil, screen shake), and `rescue` (`7.4s`), with Play/Pause, Replay, Skip, and HUD Audio controls.
  - `ArenaDuelCanvas`: Live atmospheric biome weather & impact spark physics (velocity drag + gravity) inside `.arena-duel-stage`.
- **`arenaAudio.js`**: Master Web Audio graph (`DynamicsCompressorNode` + `BiquadFilterNode` + `ConvolverNode` reverb) synthesizing flute, pluck, drums, sword slashes, sub-bass impacts (`92Hz -> 28Hz`), metallic blade clinks, dragon roar, ambient noise beds, and 9 biome themes.

### 2.4 All 19 Frontend Pages & Offline `lib/` Modules
- **Auth & Dashboards**: `Landing.jsx`, `AuthPage.jsx`, `ForgotPassword.jsx`, `Dashboard.jsx`, `ReadinessCenter.jsx` (6-pillar score & weakest-area priority).
- **Academics & Projects**: `SemesterTracker.jsx`, `Notes.jsx`, `ProjectStudio.jsx`, `Roadmap.jsx`.
- **Career & Coding**: `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `JdMatcher.jsx`, `JobBoards.jsx`, `DsaRecommender.jsx`, `LiveCoding.jsx`.
- **Evaluation & Arena**: `MockInterview.jsx`, `Assessment.jsx`, `Rewards.jsx`, `Arena.jsx`.
- **Offline Libraries (`frontend/src/lib/`)**: `arenaAudio.js`, `islandSideQuest.js`, `localChallenges.js`, `localDsa.js`, `localInterview.js`, `localMentor.js`, `studyNotes.js`.

### 2.5 Zero-Rotation Mobile Portrait & SPA Rewrite Engineering
- **No Rotation Needed**: `@media (max-width: 720px)` in `index.css` overrides desktop `height: 100vh` rules on `.workspace-sidebar`/`.workspace-content` for natural vertical portrait scroll. `ArenaMobile.css` & `ArenaEnhanced.css` stack duel clusters vertically (`<= 480px`), apply `overflow-x: clip !important; overflow-y: visible !important;`, wrap `.arena-rank-banner` & leaderboard rows, give `.jungle-route-scroll` smooth touch pan (`touch-action: pan-x`), position `.companion-used-seal` cleanly without squeezing card text, and scale full-screen `type-summon` cutscenes using `100vh / 100svh / 100dvh` + `env(safe-area-inset-*)`.
- **Refresh 404 Fixes**: `vercel.json`, `frontend/vercel.json`, `frontend/netlify.toml`, `frontend/public/_redirects`, `frontend/public/404.html`, and `frontend/index.html` ensure deep routes restore cleanly on every major static/cloud host.

---

## 3. Detailed Cross-Questions & Model Answers (Viva / Interview Prep)

### Round A — MERN Backend, Schema & Auth Security
- **Q1: Why store semesters, notes, roadmap, projects, and Arena stats in one `User` Mongoose document instead of separate collections?**
  - **Answer:** A student's profile has bounded personal records (tens of notes/semesters/projects, capped activity logs). Keeping them inside `User.js` turns Dashboard, ReadinessCenter, Roadmap, and Leaderboard reads into a single `O(1)` document lookup without multi-collection joins. Trade-off: MongoDB's `16MB` BSON limit means high-volume logs or multi-user global Arena match history would be split into separate collections if scale grows to thousands of entries per user.
- **Q2: How do you prevent stale sessions or unintended logouts on page refresh?**
  - **Answer:** In `AuthContext.jsx`, Axios intercepts responses: only HTTP `401 Unauthorized` emits `safalpath:unauthorized` to wipe `safalpath_token` and log the user out. If `GET /auth/me` times out after `10s` (e.g., cold backend boot) or fails with a network/5xx error, the cached `safalpath_demo_user` remains intact so a browser refresh never logs the user out unnecessarily. Conversely, `logout()` clears both keys and resets `levelInfo` immediately.
- **Q3: How are password resets secured in `backend/routes/auth.js`?**
  - **Answer:** A cryptographically random 32-byte token is generated, mailed via Resend, and only its **SHA-256 hash** (`passwordResetTokenHash`) plus expiration timestamp (`passwordResetExpires`) are stored in MongoDB (`select: false` / omitted from `middleware/auth.js` queries). Even if DB backups leak, raw reset tokens cannot be recovered.
- **Q4: Why does `Arena.jsx` reload local stats and `usedCompanions` keyed by `currentUserId`?**
  - **Answer:** When Account A logs out and Account B logs in on the same mobile device/browser, sharing un-scoped `localStorage` keys would leak A's Arena streak or expended creature summons into B's session. Watching `currentUserId` inside `useEffect` and prefixing keys (`safalpath-arena-used-companions-${currentUserId}`) enforces clean per-account isolation.

### Round B — Full-Stack Integration, AI & Offline Fallbacks
- **Q5: Why does `POST /api/ai/arena-questions` receive `previousQuestions` (up to 80 items) and why isn't deduplication kept only on the server?**
  - **Answer:** Passing recent question stems makes the Groq endpoint stateless (no extra DB query per round) and also lets the client reuse the exact same `recent` list if Groq is down and `localFallback` runs offline.
- **Q6: How does `ResumeBuilder` stay in sync with `ResumeAnalyzer` and `ProjectStudio`?**
  - **Answer:** `ResumeAnalyzer` persists parsed `resumeText`, `skills`, `atsScore`, and `resumeRewrite` onto `User`. `ProjectStudio` provides a one-click sync calling `PUT /user/resume-draft` with finished projects. `ResumeBuilder` hydrates missing sections automatically from `resumeSection(user.resumeText)` and `user.projectStudio` on first load.
- **Q7: How does `LiveCoding.jsx` execute code safely when no remote Piston service is running?**
  - **Answer:** Requests first go to `POST /api/ai/run-code`. If offline or Piston is unreachable, `AuthContext.localFallback` executes JavaScript inside an isolated **Web Worker** (`Blob` URL + timeout guard) so infinite loops cannot freeze the main React UI thread.

### Round C — Skill Up Arena Game Mechanics, Canvas & Web Audio
- **Q8: Why did you build audio with Web Audio API oscillators/filters instead of bundling MP3 files?**
  - **Answer:** Zero network fetch latency, instant startup even offline, tiny bundle size, dynamic tempo/scale switching across 9 biomes, and procedural layering (e.g., passing `ConvolverNode` reverb + pink/brown noise LFO wind/surf + dynamic SFX combinations like `playSubImpact` and `playMetalRing` without audio asset clipping).
- **Q9: How does `ArenaDuelCanvas` run 60fps physics sparks without causing React re-render lag?**
  - **Answer:** Spark coordinates (`x, y, vx, vy, life`) live in a mutable `sparksRef` array updated inside a `requestAnimationFrame` loop drawing directly onto `<canvas>` 2D context. React only triggers a tiny `useEffect([fx, koState])` to push sparks into the array — zero per-frame `setState` calls! And when `prefers-reduced-motion: reduce` is enabled, it renders a single calm frame and stops the loop.
- **Q10: Explain how Creature Summons are enforced as the ONLY power-ups and strictly single-use once triggered.**
  - **Answer:** All legacy `.arena-powerups` UI and `usePowerup` state were deleted; utility effects (option elimination -> **Garuda**, healing & shield -> **Nila**, 2× fury & +10s -> **Surya**, burst damage -> **Vanya**) live exclusively inside `COMPANIONS`. When `summonCompanion(comp)` runs, it adds `comp.id` to `usedCompanions` immediately (persisted to `localStorage`), disables the button via `used || Boolean(summonCutscene)`, pauses the wave countdown while `ArenaVideoCutscene` (`type="summon"`) plays, applies effects cleanly in `completeSummonCutscene()`, and keeps the ally locked (`USED` seal) across stages/refreshes until a completed Safal Yatra restarts from stage 0.

### Round D — Deployment 404 Fixes & Zero-Rotation Mobile Portrait Engineering
- **Q11: Why does refreshing `/arena` or `/roadmap` return HTTP 404 on static hosts even when `React Router` has `<Route path="*">`?**
  - **Answer:** Before React or `<Route path="*">` ever executes, the CDN/server checks the disk for `/arena/index.html` and returns 404 if missing. That is why server-level rewrites (`vercel.json`, `frontend/vercel.json`, `netlify.toml`, `_redirects`) must rewrite unknown paths to `/index.html` with `200`, and for pure static hosts like GitHub Pages, `404.html` saves `location.pathname + search + hash` in `sessionStorage` and redirects to `/`, where `index.html` restores the URL via `history.replaceState` before React mounts.
- **Q12: What broke scrolling on mobile portrait browsers initially, and why did `100svh`/`100dvh` + `overflow-x: clip` matter?**
  - **Answer:** Desktop CSS placed `height: 100vh; overflow: hidden` on `.workspace-sidebar`/`.workspace-content`, which came *after* or matched specificity with mobile rules and trapped scroll inside fixed boxes. Overriding height cleanly at `@media (max-width: 720px)` restored natural document scrolling. For full-screen cutscenes (`type-summon`), using progressive `100vh; 100svh; 100dvh` plus `env(safe-area-inset-*)` prevents iOS/Android dynamic browser bars and notches from hiding the Skip button, while `overflow-x: clip !important; overflow-y: visible !important;` stops attack animations from creating horizontal scrollbars while keeping overhead damage popups visible in portrait mode without rotating.
