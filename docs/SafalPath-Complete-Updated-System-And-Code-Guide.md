# SafalPath — Complete System Guide, Code Internals & Cross-Questions

**Repository:** `Safalpath-mern` (MERN + Groq AI + Multi-Quest RPG Skill Up Arena)  
**Platforms:** Desktop Web & Zero-Rotation Portrait Mobile Browsers (`320px+`)  
**Snapshot:** 03 December 2026

---

## 1. Platform Overview & What Changed

**SafalPath** integrates academic semester management, study notes, project building, resume analysis/building, DSA & live coding, AI mock interviews, proctored assessments, rewards, and an interactive **2-Campaign Adventure RPG (Skill Up Arena)** driven dynamically by each student's `targetRole` and `degree`.

| System Layer | Technologies | Role in the Application |
| --- | --- | --- |
| **Frontend App** | React 18, Vite 7 (`@tailwindcss/vite`), React Router v7, Axios, Lucide React, Recharts | Single-page workspace, interactive 60fps HTML5 `<canvas>` realms/cutscenes, animated gradient SVGs, and Web Audio synthesis |
| **Auth & Offline Fallback** | JWT (`safalpath_token`), Cached Profile (`safalpath_demo_user`), Axios Interceptors | Injects Bearer tokens, dispatches `safalpath:unauthorized` on HTTP `401`, keeps cached session on backend timeout, and runs offline fallbacks |
| **Backend Server** | Node.js, Express 4, CORS, Multer, `pdf-parse`, `bcryptjs`, `jsonwebtoken`, Resend | Exposes `/api/health`, `/api/auth`, `/api/user`, and `/api/ai` on `PORT` (`5000`) |
| **Database** | MongoDB + Mongoose (`backend/models/User.js`) | Stores unified user profile, academics, career artifacts, Arena scores, streaks, badges, and unlockable avatar identity |
| **AI & Code Sandbox** | Groq Chat + Groq Whisper (`/transcribe`), Piston Runner + JS Web Worker | Personalized quizzes, interview rounds, speech transcription, resume scoring, study roadmaps, and code execution |
| **SPA & Portrait Support** | Vercel/Netlify rewrites, `404.html` + `history.replaceState`, `100svh`/`100dvh` CSS | Prevents refresh 404 errors and supports full mobile gameplay without rotating |

---

## 2. Backend Files: What Each Part Does (`backend/`)

- **`backend/server.js`**: Boots Express, applies CORS and `express.json({ limit: '1mb' })`, connects MongoDB via `MONGO_URI`, serves `/api/health`, and mounts `/api/auth`, `/api/ai`, and `/api/user`.
- **`backend/middleware/auth.js`**: Parses `Authorization: Bearer <token>`, verifies via `JWT_SECRET`, loads the user excluding `password`, `passwordResetTokenHash`, and `passwordResetExpires`, resets `dailyQuests` when UTC date rolls over, and attaches `req.user`.
- **`backend/models/User.js`**: Defines `userSchema` (`name`, `email`, `password`, `avatar`, `targetRole`, `degree`, `xp`, `streak`, `badges[]`, `semesters[]`, `notes[]`, `projectStudio[]`, `roadmap`, `resumeText`, `atsScore`, `resumeDraft`, `dsaSolved[]`, `interviewHistory[]`, `assessmentHistory[]`, `activityLog[]`, `skillArena{ bestScore, totalScore, wins, winStreak, bestWinStreak, lastScore, favoriteMode }`) and exports `getLevelInfo(xp)` (`50 XP` per level).
- **`backend/routes/auth.js`**:
  - `/register` & `/login`: Bcrypt authentication issuing signed JWT + `user` + `levelInfo`.
  - `/google`: Verifies Google OAuth access tokens via Google `tokeninfo` for existing users.
  - `/forgot-password` & `/reset-password`: Stores SHA-256 hash (`passwordResetTokenHash`) of a 32-byte random token with expiration and sends reset mail via Resend.
  - `/me`: Returns authenticated user state and computed level metadata.
- **`backend/routes/user.js`**:
  - Academics & Projects: `/semesters`, `/notes` CRUD, `/project-studio` CRUD + milestone toggles, `/resume-draft`, `/profile/preferences`.
  - Learning Milestones: `/roadmap/toggle`, `/roadmap/side-quest`, `/roadmap/final-boss`, `/dsa/solve`, `/interview/complete`, `/coding/complete`, `/assessment/complete`, `/rewards/spin`.
  - **Skill Up Arena**: `/skill-arena/record` (accepts `classic`, `blitz`, `boss`, `daily`, `treasure`, `survival`; updates `totalScore`, `bestScore`, `wins`, `winStreak`, `bestWinStreak`; grants `+25/+10/+5` XP), `/skill-arena/bonus` (`1–500` pts + `+15` XP), `/skill-arena/leaderboard`, and `/leaderboard`.
  - **Exclusive Avatar Guard (`PUT /profile/avatar`)**: Validates standard avatars (`10`) plus `PREMIUM_ARENA_AVATARS` (`⚔️`, `🐺`, `🦅`, `🌊`, `🔥`, `👑`, `🐉`, `☀️`), returning HTTP `403` if Arena unlock thresholds are unmet.
- **`backend/routes/ai.js`**: Implements `/chat` (Saarthi), `/interview` (Aria with anti-repeat prompt filtering), `/transcribe` (Multer + Groq Whisper), `/analyze-resume` (Multer + `pdf-parse` + `auditResume`), `/roadmap`, `/roadmap-lesson`, `/match-jd`, `/dsa-recommend`, `/arena-questions` (dedup up to 80 history strings), `/coding-challenge`, and `/run-code`.
- **`backend/utils/*.js`**: `streak.js` (`recordDailyActivity`), `weeklyChallenge.js` (`completeWeeklyChallenge`, `+60 XP/week`), `resumeReview.js` (`auditResume`, `localResumeAnalysis`), `localAi.js`, `islandSideQuest.js`.

---

## 3. Frontend Core, Routing & All 19 Pages (`frontend/src/`)

### 3.1 Core Plumbing & Shared Components
- **`frontend/index.html` + `frontend/src/main.jsx`**: Sets `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`, restores redirected deep paths via `sessionStorage.safalpath_spa_redirect` + `window.history.replaceState`, and mounts React.
- **`frontend/src/App.jsx`**: Declares `AuthProvider`, `BrowserRouter`, `ProtectedRoute`, `PublicRoute`, `ProtectedLayout` (`Sidebar`, `Topbar`, `SaarthiChat`; chrome suppressed on `/assessment`), and `<Route path="*" element={<Navigate to="/" replace />} />`.
- **`frontend/src/context/AuthContext.jsx`**: Configures Axios base URL + Bearer interceptor, hydrates via `GET /auth/me` (`10s` timeout retaining cached sessions unless HTTP `401` fires `safalpath:unauthorized`), runs JS code safely in a Web Worker sandbox when offline, and mirrors backend Arena avatar unlock validation & Skill Up Arena stats in `localFallback`.
- **Shared Components**: `Sidebar.jsx` (hides `/dsa` & `/coding` for non-technical target roles), `Topbar.jsx` (XP badge, avatar emblem, Log out button, `ThemeToggle`), `SaarthiChat.jsx`, `AriaAvatar.jsx`, `BrandLogo.jsx`, `Celebration.jsx`.

### 3.2 Academic, Career & Rewards Pages
| Page File | Primary Function | Integrations |
| --- | --- | --- |
| `Landing.jsx`, `AuthPage.jsx`, `ForgotPassword.jsx` | Public showcase, Login/Register, password reset flow | `AuthContext` -> `/api/auth/*` |
| `Dashboard.jsx`, `ReadinessCenter.jsx` | Profile preferences, CGPA gauge, 140-day heatmap, Recharts interview graph, 6-pillar career launch score | Aggregates full `User` document |
| `SemesterTracker.jsx`, `Notes.jsx` | Course/GPA tracker (`makeRevisionPlan`), CRUD study notes + curated `STUDY_NOTES` | Feeds `Dashboard` & `Roadmap` |
| `ProjectStudio.jsx`, `Roadmap.jsx` | Project milestone tracker syncing into resume drafts; AI weekly plans + Aria mini-lessons + side-quests | Syncs to `ResumeBuilder` |
| `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `JdMatcher.jsx`, `JobBoards.jsx` | PDF/text ATS audit -> multi-template resume builder -> JD keyword matcher -> dynamic job board search links | Shares `resumeText` & `resumeDraft` |
| `DsaRecommender.jsx`, `LiveCoding.jsx` | Topic/company DSA matcher (`/dsa/solve`) + multi-language code editor (`/ai/run-code` / Web Worker) | Updates XP, streak & `weeklyChallenges` |
| `MockInterview.jsx`, `Assessment.jsx` | Aria voice/camera mock interview (Groq Whisper) & proctored test tracking focus `warnings` | Logs history & XP |
| `Rewards.jsx` | XP level orbit, Daily Spin Wheel, standard + **Skill Up Arena Exclusives Vault** (8 Premium Avatars + 4 Royal Honors), badges & leaderboard | Enforced by `/user/profile/avatar` |

---

## 4. Skill Up Arena ("Safal Yatra" & "Shattered Sun Crown") — Detailed Internals

### 4.1 Multi-Story Campaigns & Interactive Adventure Map (`Arena.jsx`)
- **2 Distinct 7-Stage Storylines (`QUEST_CAMPAIGNS`)**:
  - **Quest I (`queen-rescue` / `JUNGLE_ROUTE`)**: *Save the Queen* across *Vanaraksha*, *Guha-Asura*, *Jalaprapat Yaksha*, *Sagara Makara*, *Neer-Guha Naga*, *Lanka-Dweep Rakshasa*, and *Mahashesh* (`Rajkumari Durg`).
  - **Quest II (`sun-crown` / `CROWN_ROUTE`)**: *Shattered Sun Crown* across *Kalidrishti*, *Pralaya-Vriksha*, *Meghaduta Garud*, *Sindhu-Ketu*, *Maya-Mandap*, *Agni-Ratha*, and *Kala-Surya* (`Surya Shikhara`).
- **Interactive Adventure Map + Scout Panel**: Switching quests updates `activeRoute`, cosmic/forest wildlife icons, per-quest progress (`questProgressKey`), and per-quest used companions. Clicking any map marker or quick-select realm pill (`1`–`7`) updates `.adventure-scout-panel` to inspect guardian lore, attack, rewards, **Path Video** preview, or **Battle Here** action.
- **6 Game Modes (`MODES`)**: `classic`, `blitz`, `boss`, `daily` (rotating daily modifiers), `treasure`, and `survival`.
- **22 Badges & 6 Warrior Ranks**: Includes `companion-caller`, `crown-forger` (*Surya Samrat*), Daily Bounties, and Mystery Relic Chests.

### 4.2 Creature-Summon-Only Single-Use Power-Ups
- Legacy generic power-ups (`Hint`, `+10 sec`, `Shield`, `Fury 2×` buttons) were removed completely. Only **4 Legendary Companion Summons (`COMPANIONS`)** act as tactical power-ups:
  - **Vanya (`wolf`)**: `-20 HP Pounce + 100 pts` (`crit` FX).
  - **Garuda (`garuda`)**: `-15 HP + Remove 2 wrong options`.
  - **Nila (`dolphin`)**: `+1 ❤️ Heal + Tidal Shield`.
  - **Surya (`phoenix`)**: `Fury 2× + -15 HP + +10s time`.
- Once summoned, `comp.id` is saved immediately to `usedCompanions` (`localStorage` key `safalpath-arena-used-companions-${currentUserId}-${activeQuest}`), disabling the card permanently with grayscale striping and a carved `USED` stamp until the expedition finishes and resets cleanly from stage 0.

### 4.3 Full-Screen Cutscenes, Physics Canvas, SVGs & Audio
- **`ArenaCutscenes.jsx`**:
  - **`ArenaVideoCutscene`**: ALL cutscene types (`intro`, `travel`, `summon`, `rescue`) render full-screen (`is-fullscreen-card`: `100vw` × `100vh / 100svh / 100dvh`) with `ResizeObserver` sizing, subtle camera zoom, and bottom cinema subtitles. Launching any battle plays the full-screen cutscene (`intro` on Stage 0 -> `travel`; directly `travel` on Stages 1–6) and transitions directly into the live battle questions (`beginBattle()` scrolls `.arena-battle` cleanly into view). Summoning a creature pauses the wave countdown (`summonCutscene`), plays the `3.6s` elemental clash animation (`drawSummonClash`), and resumes the question cleanly.
  - **`ArenaMapCanvas`**: Paints 60fps cartographic/ocean waves or Quest II astral constellations, gliding birds, embers, and moving frontier beacon light.
  - **`ArenaDuelCanvas`**: Paints biome weather + zero-lag velocity/gravity physics spark bursts inside `.arena-duel-stage`.
- **`ArenaArt.jsx`**: Volumetric radial-shaded `KingHeroSvg`, `QueenSvg`, `CompanionSvg`, `BossMonsterSvg` (with contact shadows), plus custom `ArenaIconSvg` emblems (`sun-crown`, `queen-quest`, `chest`, `compass`, `sword`).
- **`arenaAudio.js`**: Procedural Web Audio graph (`DynamicsCompressorNode` + `ConvolverNode` reverb) synthesizing flute, pluck, drums, sword slash, sub-bass impacts (`92Hz -> 28Hz`), metallic blade clinks, dragon roar, pink/brown LFO noise soundscapes, and 9 biome themes.

---

## 5. Portrait Mobile (Zero Rotation) & SPA 404 Architecture

- **Zero-Rotation Mobile Support**: `@media (max-width: 720px)` in `index.css` overrides desktop `height: 100vh` rules so workspace pages scroll vertically. `ArenaEnhanced.css` & `ArenaMobile.css` enforce `overflow-x: clip !important; overflow-y: visible !important;`, stacked duel clusters (`<= 480px`), `touch-action: pan-x` on the quest map, `.adventure-scout-panel` quick-dot selectors, top-right `.companion-used-seal` positioning, `100svh`/`100dvh` full-screen cutscenes with `env(safe-area-inset-*)` notch padding, and 1-column vault/campaign cards on narrow portrait phones (`<= 680px`).
- **Refresh 404 Prevention**: `vercel.json`, `frontend/vercel.json`, `frontend/netlify.toml`, `frontend/public/_redirects`, `frontend/public/404.html`, and `frontend/index.html` ensure refreshing any route restores cleanly without HTTP 404.

---

## 6. Key Cross-Questions & Concise Interview Answers

- **Q1: How do you ensure full-screen cutscenes don't get cut off on mobile portrait browsers without rotating?**
  - **Answer:** Progressive heights (`height: 100vh; height: 100svh; height: 100dvh;`) with `env(safe-area-inset-*)` padding handle Safari/Android toolbars and notches, while `.is-fullscreen-card .arena-video-stage` relaxes `min-height` to `44svh` (`40svh` on short viewports) and scales SVG actors to `0.84` so Skip/Continue-to-Questions buttons are always visible.
- **Q2: How are Premium Arena Avatars protected against unauthorized equipping?**
  - **Answer:** Both `PUT /api/user/profile/avatar` in `backend/routes/user.js` (`PREMIUM_ARENA_AVATARS` map) and `AuthContext.localFallback` evaluate `user.skillArena` (`wins`, `totalScore`, `bestWinStreak`) before saving `user.avatar`, returning HTTP `403` if locked.
- **Q3: How do you separate progress and single-use summons between Quest I, Quest II, and multiple accounts?**
  - **Answer:** Quest II (`sun-crown`) and Quest I (`queen-rescue`) maintain distinct `questProgressKey` and `usedCompanionsKey` storage keys scoped by `currentUserId` and `activeQuest`, synced inside a `useEffect` whenever user identity or selected quest changes.
- **Q4: How does Arena stay smooth at 60fps during weather, map lights, and hit sparks?**
  - **Answer:** `ArenaMapCanvas` and `ArenaDuelCanvas` mutate coordinates inside `useRef` arrays rendered directly onto `<canvas>` in a `requestAnimationFrame` loop (zero per-frame React `setState`), automatically stopping animation loops when `prefers-reduced-motion: reduce` is enabled.
