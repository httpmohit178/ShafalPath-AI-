# SafalPath — Full Project Manual, Code Architecture & Interview Guide

**Repository:** `Safalpath-mern` (MERN Stack + Groq AI + Dual-Campaign Skill Up Arena RPG)  
**Target Platforms:** Desktop Web & Zero-Rotation Portrait Mobile Browsers (`320px+`)  
**Snapshot Date:** 03 December 2026

---

## 1. What SafalPath Is & Complete Feature Inventory

**SafalPath** is a full-stack student academic-to-career platform built on **MongoDB, Express 4, React 18, Node.js, Vite 7, and Tailwind CSS v4**. Every learning, coding, mock-interview, resume, and gamified Arena feature adapts dynamically to the student's saved `targetRole` and `degree`.

| Module Group | Core Features Implemented | Key Technologies |
| --- | --- | --- |
| **Authentication & Session Safety** | Email/password Sign Up & Login, Google OAuth verification, Forgot/Reset Password via Resend email, JWT Bearer auth, automatic `401` logout, cached-session refresh survival | `bcryptjs`, `jsonwebtoken`, Resend, Axios interceptors, `safalpath:unauthorized` |
| **Academic & Study Suite** | `SemesterTracker` (10/4 GPA scales, exam countdowns, auto revision schedules), `Notes` (CRUD + curated CS catalog `STUDY_NOTES`), `Dashboard` (CGPA gauge, 140-day activity heatmap, Recharts trend) | Mongoose subdocuments, Recharts |
| **Portfolio & Resume Pipeline** | `ProjectStudio` (milestone tracker syncing directly to resume drafts), `ResumeAnalyzer` (Multer PDF upload + `pdf-parse` + `auditResume` ATS scorer), `ResumeBuilder` (print/PDF builder), `JdMatcher`, `JobBoards` | Multer, `pdf-parse`, Groq AI + `resumeReview.js` |
| **Coding, Roadmaps & Assessments** | `Roadmap` (AI weekly plan, Aria lessons, daily side-quest, Final Boss reflection), `DsaRecommender`, `LiveCoding` (JS/Python/C++/Java Piston proxy + JS Web Worker fallback), `MockInterview` (Aria + Groq Whisper STT), `Assessment` (proctored tab/focus warning tracker) | Groq Whisper, Piston runner, Web Worker Blob sandbox |
| **Skill Up Arena (Dual Campaigns)** | **Quest I (*Save the Queen*)** + **Quest II (*Eclipse of the Sun Crown*)**; interactive 60fps `ArenaMapCanvas` & `ArenaDuelCanvas`; full-screen Canvas cutscenes (`intro`, `travel`, `summon`, `rescue`); Creature-Summon-Only single-use powerups (`Vanya`, `Garuda`, `Nila`, `Surya`); volumetric SVGs & Kala-Surya Emperor; orchestral/Taiko/beast-roar Web Audio; 6 modes, 22 badges, 6 Warrior Ranks, Daily Bounties & Mystery Chests | HTML5 `<canvas>` (`requestAnimationFrame` + `ResizeObserver`), Web Audio (`ConvolverNode` + `DynamicsCompressorNode`), SVG gradients |
| **Rewards & Exclusive Vault** | XP levels (`50 XP/level`), Daily Spin Wheel, Badges, Community & Arena Leaderboards, plus **Skill Up Arena Exclusives** vault (8 unlockable Premium Avatars + 4 Royal Honors enforced server-side & offline) | Express validation (`403` guard) + `AuthContext.localFallback` |
| **Deployment & Mobile Portrait** | Deep-link browser refresh without 404 on Vercel/Netlify/GitHub Pages; zero-rotation portrait usability across `320px–430px` phone screens | `vercel.json`, `netlify.toml`, `404.html` + `history.replaceState`, `100svh`/`100dvh`, `overflow-x: clip` |

---

## 2. Backend Code Reference (`backend/`)

### 2.1 Server, Auth Middleware & User Schema
- **`backend/server.js`**: Loads `dotenv`, configures CORS and `express.json({ limit: '1mb' })`, connects MongoDB via `MONGO_URI`, exposes `GET /api/health` (DB + Groq status), and mounts `/api/auth`, `/api/ai`, and `/api/user` on `PORT` (`5000`).
- **`backend/middleware/auth.js`**: Verifies `Authorization: Bearer <token>` with `JWT_SECRET`, fetches `User` omitting `password`, `passwordResetTokenHash`, and `passwordResetExpires`, resets `dailyQuests` automatically on UTC date rollover, and sets `req.user`.
- **`backend/models/User.js`**: Consolidated `userSchema` storing profile fields, `xp`, `streak`, `badges[]`, `semesters[]`, `notes[]`, `projectStudio[]`, `roadmap`, `resumeText`, `atsScore`, `resumeRewrite`, `resumeDraft`, `dsaSolved[]`, `interviewHistory[]`, `assessmentHistory[]`, `activityLog[]`, and `skillArena{ bestScore, totalScore, wins, winStreak, bestWinStreak, lastScore, favoriteMode, lastPlayedAt }`. Exports `getLevelInfo(xp)` (`50 XP` per level).

### 2.2 Route Handlers & Domain Utilities
- **`backend/routes/auth.js`**: `/register`, `/login`, `/google` (Google `tokeninfo`), `/forgot-password` (32-byte SHA-256 reset hash stored with expiry + Resend email), `/reset-password`, and `/me`.
- **`backend/routes/user.js`**:
  - Academic & Career Mutations: `PUT /semesters`, `GET/POST/PUT/DELETE /notes`, `/project-studio` CRUD + milestone toggles, `PUT /resume-draft`, `PUT /profile/preferences`, `POST /roadmap/toggle`, `/roadmap/side-quest`, `/roadmap/final-boss`, `POST /dsa/solve`, `POST /interview/complete`, `POST /coding/complete`, `POST /assessment/complete`, `POST /rewards/spin`.
  - **Skill Up Arena**: `POST /skill-arena/record` (all 6 modes: `classic`, `blitz`, `boss`, `daily`, `treasure`, `survival`; updates `totalScore`, `bestScore`, `wins`, `winStreak`, `bestWinStreak`; grants `+25/+10/+5` XP), `POST /skill-arena/bonus` (`1–500` pts + `+15` XP), `GET /skill-arena/leaderboard`, and `GET /leaderboard`.
  - **Arena-Exclusive Avatar Gate (`PUT /profile/avatar`)**: Defines `PREMIUM_ARENA_AVATARS` (`⚔️`, `🐺`, `🦅`, `🌊`, `🔥`, `👑`, `🐉`, `☀️`) checked against `req.user.skillArena`; rejects locked equips with HTTP `403`.
- **`backend/routes/ai.js`**: Groq endpoints with local backups: `/chat` (Saarthi), `/interview` (Aria with repeat filtering), `/transcribe` (Multer + Whisper), `/analyze-resume` (Multer + `pdf-parse` + `auditResume`), `/roadmap`, `/roadmap-lesson`, `/match-jd`, `/dsa-recommend`, `/arena-questions` (dedup up to 80 recent strings), `/coding-challenge`, and `/run-code`.
- **`backend/utils/*.js`**: `streak.js` (`recordDailyActivity`), `weeklyChallenge.js` (`completeWeeklyChallenge`, `+60 XP/week`), `resumeReview.js` (`auditResume`, `localResumeAnalysis`), `localAi.js`, `islandSideQuest.js`.

---

## 3. Frontend Architecture, All 19 Pages & Helper Libraries (`frontend/src/`)

### 3.1 Entry, Routing & Auth Fallback
- **`frontend/index.html` + `frontend/src/main.jsx`**: Configures `viewport-fit=cover`, runs inline `sessionStorage.safalpath_spa_redirect` + `window.history.replaceState` before React mounts, and renders root `<App />`.
- **`frontend/src/App.jsx`**: Configures `AuthProvider`, `BrowserRouter`, `ProtectedRoute`, `PublicRoute`, `ProtectedLayout` (`Sidebar`, `Topbar`, `SaarthiChat`; suppresses navigation chrome on `/assessment`), and catch-all `<Route path="*" element={<Navigate to="/" replace />} />`.
- **`frontend/src/context/AuthContext.jsx`**: Injects Bearer token in Axios requests, hydrates via `GET /auth/me` (`10s` timeout keeping `safalpath_demo_user` on non-401 errors), emits `safalpath:unauthorized` on HTTP `401`, executes JS code safely inside a Web Worker Blob sandbox when offline, and mirrors `PREMIUM_ARENA_AVATARS` & Arena mutations in `localFallback`.
- **Shared Components**: `Sidebar.jsx` (hides `/dsa` & `/coding` for non-technical target roles), `Topbar.jsx` (XP level pill, avatar badge, Log out, `ThemeToggle`), `SaarthiChat.jsx`, `AriaAvatar.jsx`, `BrandLogo.jsx`, `Celebration.jsx`.

### 3.2 Complete Page & Offline Library Map
- **Auth & Dashboards**: `Landing.jsx`, `AuthPage.jsx`, `ForgotPassword.jsx`, `Dashboard.jsx`, `ReadinessCenter.jsx` (6-pillar readiness gauge & weakest-pillar priority).
- **Academics & Projects**: `SemesterTracker.jsx` (`makeRevisionPlan`), `Notes.jsx` (CRUD + `STUDY_NOTES`), `ProjectStudio.jsx` (syncs projects to `resumeDraft`), `Roadmap.jsx`.
- **Career & Coding**: `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `JdMatcher.jsx`, `JobBoards.jsx`, `DsaRecommender.jsx`, `LiveCoding.jsx`.
- **Evaluation & Rewards**: `MockInterview.jsx`, `Assessment.jsx`, `Rewards.jsx` (**Skill Up Arena Exclusives** vault with 8 Premium Avatars + 4 Royal Honors, Daily Spin Wheel, badges, leaderboard), `Arena.jsx`.
- **Offline Libraries (`frontend/src/lib/`)**: `arenaAudio.js`, `islandSideQuest.js`, `localChallenges.js`, `localDsa.js`, `localInterview.js`, `localMentor.js`, `studyNotes.js`.

---

## 4. Skill Up Arena — Deep System & Code Breakdown

### 4.1 Dual Storylines, Quest Maps & Creature-Summon-Only Power-Ups (`Arena.jsx`)
- **Quest Campaigns (`QUEST_CAMPAIGNS`)**:
  - **Quest I (`queen-rescue` / `JUNGLE_ROUTE`)**: *Save the Queen* across *Banraksh*, *Shilak Raksh*, *Megh-Kapi*, *Makara*, *Jal-Sarp*, *Agninaag*, and *Mahashesh* (`Rajkumari Durg`).
  - **Quest II (`sun-crown` / `CROWN_ROUTE`)**: *Eclipse of the Sun Crown* — during the Great Solar Eclipse, Chrono-Phoenix **Kala-Surya** fractures the Celestial Crown into 7 memory seals across *Kalidrishti*, *Pralaya-Vriksha*, *Meghaduta Garud*, *Sindhu-Ketu*, *Maya-Mandap*, *Agni-Ratha*, and *Kala-Surya* (`Surya Shikhara`).
- **Interactive Adventure Map & Scout Card**: `ArenaMapCanvas` paints cartography/ocean waves (Quest I) or astral constellations & shooting embers (Quest II). Tapping any node or quick-dot selector updates `.adventure-scout-panel` to preview path videos or enter battle. Each quest isolates progress (`questProgressKey`) and summons (`usedCompanionsKey`) per `currentUserId`.
- **Creature-Summon-Only Single-Use Power-Ups**: Legacy generic power-ups (`Hint`, `+10s`, `Shield`, `Fury 2×`) were removed. Only **4 Companion Summons (`COMPANIONS`)** exist: **Vanya** (`-20 HP + 100 pts`), **Garuda** (`-15 HP + Eliminate 2 options`), **Nila** (`+1 ❤️ + Tidal Shield`), and **Surya** (`Fury 2× + -15 HP + +10s`). Once used, the card locks permanently for that expedition with a carved `USED` seal and hatched grayscale finish.

### 4.2 Full-Screen Cutscenes, Volumetric SVGs, Boss Lunges & Realistic Web Audio
- **`ArenaCutscenes.jsx`**:
  - **`ArenaVideoCutscene`**: ALL scenes (`intro`, `travel`, `summon`, `rescue`) render full screen (`is-fullscreen-card`: `100vw × 100vh/100svh/100dvh`) transitioning smoothly into live questions (`beginBattle()` scrolls `.arena-battle` into view). Draws **Total Solar Eclipse** (`drawSolarEclipse`) + shattering crown shards (Quest II) or sweeping **Dragon Fire Breath** (Quest I), wind rush streaks + blade confrontation slash (synced with `'hit'` foley at `68%`), spinning elemental summon mandalas + shockwave rings (`drawSummonClash`), and `ResizeObserver` portrait scaling.
  - **`ArenaDuelCanvas` & `ArenaMapCanvas`**: Maintain mutable `useRef` particle/beacon states in `requestAnimationFrame` loops (zero per-frame React re-renders; stops cleanly under `prefers-reduced-motion: reduce`).
- **`ArenaArt.jsx`**: Volumetric radial-shaded `KingHeroSvg`, `QueenSvg`, `CompanionSvg`, `BossMonsterSvg` (with animated `.svg-boss-halo`, `.svg-boss-jaw`, `.svg-boss-core`, and dedicated **Kala-Surya Chrono-Phoenix Emperor** boss anatomy for Quest II finale), plus custom `ArenaIconSvg` (`sun-crown`, `queen-quest`, `chest`, `compass`, `sword`).
- **`arenaAudio.js`**: Real-time master audio graph (`DynamicsCompressorNode` + `ConvolverNode` hall reverb) synthesizing detuned sawtooth orchestral pads (`playOrchestralPad`), air-breath bansuri (`playFluteNote`), resonant Taiko war drums (`playTaikoDrum`), crack-and-roll thunder (`playThunderCrack`), inharmonic steel clashes (`playMetalClash`), formant beast roars (`playBeastRoar`), sub-bass thuds (`playSubImpact`), and 9 looping biome themes + ambient noise beds.
- **`ArenaEnhanced.css` & `ArenaMobile.css`**: Implements `bossAttackLunge`, `bossDefeatCollapse`, trailing `.hp-ghost` bar, `.low-lives` danger pulse, `.adventure-quest-switcher`, `.quest-map-sun-crown`, `overflow-x: clip` duel stages, stacked `<= 480px` portrait hero clusters, `touch-action: pan-x` map swiping, and `env(safe-area-inset-*)` notch safety.

---

## 5. Architecture, Integration & Cross-Questions (Viva Prep)

- **Q1: How do Academic, Career, and Arena modules share data cleanly without redundant data entry?**
  - **Answer:** A unified Mongoose `User` document connects modules: `SemesterTracker` populates grades/credits for `Dashboard` & `Roadmap`; `ProjectStudio` syncs completed builds into `ResumeDraft`; `ResumeAnalyzer` extracts `resumeText`, `skills`, and `atsScore` consumed by `ResumeBuilder`, `JdMatcher`, and `MockInterview`; every activity awards `xp`, triggers `recordDailyActivity`, and feeds shared leaderboards & `Rewards` Avatar unlocks.
- **Q2: How do full-screen cutscenes auto-flow straight into battle questions cleanly on portrait phones?**
  - **Answer:** Starting any stage > 0 opens that biome's full-screen `travel` cutscene directly (Stage 0 shows `intro` -> `travel`); at `p >= 1` (or on `Skip to Questions`), `beginBattle()` mounts `.arena-battle` and runs `scrollIntoView({ behavior: 'smooth', block: 'start' })`. `.is-fullscreen-card` uses `100vh; 100svh; 100dvh;` with `44svh` (`40svh` short) canvas framing so portrait Safari/Chrome toolbars never hide Skip/Continue buttons.
- **Q3: How is cheating prevented on Premium Arena Avatars and Single-Use Creature Summons?**
  - **Answer:** `PUT /api/user/profile/avatar` enforces `PREMIUM_ARENA_AVATARS` thresholds against `req.user.skillArena` on the server (HTTP `403` when locked, mirrored in `AuthContext.localFallback`). Single-use creature summons persist per-account, per-campaign `usedCompanions` in `localStorage`, pause the round timer during `summonCutscene`, and block duplicate triggers on UI + handler level.
- **Q4: Why do Web Audio synthesis and ref-driven Canvas particles scale smoothly across mobile browsers?**
  - **Answer:** Zero external MP3/video network fetches eliminate load stalls; `ArenaDuelCanvas` and `ArenaMapCanvas` update particle velocities/coordinates in `useRef` arrays inside `requestAnimationFrame` without React re-renders, adapt cleanly via `ResizeObserver`, and pause motion loops when `prefers-reduced-motion: reduce` is set.
- **Q5: Why won't refreshing `/arena` or `/roadmap` return 404 on static/cloud hosts?**
  - **Answer:** `vercel.json`, `frontend/vercel.json`, `frontend/netlify.toml`, and `_redirects` rewrite server requests to `/index.html`, while `frontend/public/404.html` + `frontend/index.html` restore redirected deep URLs via `sessionStorage.safalpath_spa_redirect` + `window.history.replaceState` before React Router mounts.
