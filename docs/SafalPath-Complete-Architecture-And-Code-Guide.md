# SafalPath — Detailed Project Architecture, Code Walkthrough & Feature Integration Guide

**Repository:** `Safalpath-mern` (MERN Stack + Groq AI + Gamified Skill Up Arena)  
**Snapshot Date:** 03 December 2026  

---

## 1. What SafalPath Actually Is & How It Works End-to-End

**SafalPath** is an integrated student academic-planning and career-readiness web application built on the **MERN stack** (MongoDB, Express, React 18, Node.js). Instead of separating semester exam preparation, study notes, project tracking, resume building, coding practice, mock interviews, and gamified skill quizzes into separate apps, SafalPath ties them into a single user profile personalized by the learner's `targetRole` and `degree`.

### End-to-End Request & State Lifecycle
1. **Browser Client (`frontend/src/`)**: Built with React 18, Vite 7, React Router v7 (`BrowserRouter`), Axios, Tailwind CSS v4, Lucide icons, and Recharts.
2. **Global Auth & Fallback Layer (`frontend/src/context/AuthContext.jsx`)**:
   - Holds `user`, `levelInfo`, and `loading`.
   - Axios **request interceptor** reads `localStorage.getItem('safalpath_token')` and attaches `Authorization: Bearer <token>`.
   - Axios **response interceptor** catches `401 Unauthorized` (dispatching `safalpath:unauthorized` to log out expired sessions) and provides deterministic `localStorage`-backed fallbacks (`localFallback`) when the backend is unreachable or offline.
3. **Express API (`backend/server.js`)**: Mounts `/api/health`, `/api/auth`, `/api/ai`, and `/api/user` with CORS and JSON parsing (`1mb`).
4. **Database & External Services**:
   - **MongoDB / Mongoose (`backend/models/User.js`)**: Stores the entire learner record in one document per user.
   - **Groq API (`backend/routes/ai.js`)**: Generates interviews, Whisper audio transcriptions, resume audits, roadmaps, lessons, DSA recommendations, Arena quizzes, and coding challenges (each with local fallbacks).
   - **Piston-Compatible Code Runner (`backend/routes/ai.js`)**: Compiles/runs JavaScript, Python, C++, and Java samples remotely, with an in-browser JavaScript Web Worker fallback in `AuthContext.jsx`.

---

## 2. File-by-File Code Map (What Every Part of the Code Does)

### Backend (`backend/`)
| File | Responsibility |
| --- | --- |
| `backend/server.js` | Loads `dotenv`, connects to MongoDB (`MONGO_URI`), exposes `/api/health` diagnostics, mounts `/api/auth`, `/api/ai`, and `/api/user` on `PORT` (default `5000`). |
| `backend/middleware/auth.js` | Extracts Bearer JWT, verifies signature with `JWT_SECRET`, loads `User` excluding `password`, `passwordResetTokenHash`, and `passwordResetExpires`, resets `dailyQuests` when UTC date changes, and sets `req.user`. |
| `backend/models/User.js` | Defines `userSchema` (`semesters`, `notes`, `projectStudio`, `roadmap`, `skillArena`, `dsaSolved`, `interviewHistory`, `assessmentHistory`, `badges`, `dailyQuests`, `weeklyChallenges`, `activityLog`) and `getLevelInfo()` (`50 XP` per level). |
| `backend/routes/auth.js` | Handles `/register`, `/login`, `/google` (Google `tokeninfo` verification for existing users), `/forgot-password` (SHA-256 hashed 32-byte token + Resend email), `/reset-password`, and `/me`. |
| `backend/routes/user.js` | Handles all authenticated user mutations: roadmap tasks/side-quest/final-boss, Project Studio CRUD, DSA solve, interview/coding/assessment completion, notes CRUD, semesters save, avatar/preferences update, daily XP spin, and Skill Up Arena (`/skill-arena/record`, `/skill-arena/bonus`, `/skill-arena/leaderboard`, `/leaderboard`). |
| `backend/routes/ai.js` | Handles `/chat` (Saarthi), `/interview` (Aria with repeat filtering), `/transcribe` (Groq Whisper), `/analyze-resume` (Multer + `pdf-parse` + `auditResume`), `/roadmap`, `/roadmap-lesson`, `/match-jd`, `/dsa-recommend`, `/arena-questions`, `/coding-challenge`, and `/run-code`. |
| `backend/utils/*.js` | `streak.js` (`recordDailyActivity`), `weeklyChallenge.js` (`completeWeeklyChallenge` awarding +60 XP), `resumeReview.js` (`auditResume`, `localResumeAnalysis`), `localAi.js` (`localInterviewReply`, `localMentorReply`), `islandSideQuest.js` (`createIslandSideQuest`). |

### Frontend Core & Components (`frontend/src/`)
| File | Responsibility |
| --- | --- |
| `frontend/src/App.jsx` | Configures `AuthProvider` and `BrowserRouter` routes, wraps workspace pages in `ProtectedLayout` (Sidebar + Topbar + SaarthiChat; hides chrome on `/assessment`), and catches unknown paths via `<Route path="*" />`. |
| `frontend/src/context/AuthContext.jsx` | Manages JWT session hydration via `/auth/me` (preserving cached sessions on transient non-401 errors), `syncUser`, `logout`, `401` auto-logout listener, and offline fallback interceptors. |
| `frontend/src/components/Sidebar.jsx` | Renders role-aware navigation (hides `/dsa` and `/coding` for non-technical target roles) and displays the user's daily streak card. |
| `frontend/src/components/Topbar.jsx` | Sticky header with menu toggle, route title, live XP pill, avatar link, Log out button, and dark/light `ThemeToggle`. |
| `frontend/src/components/SaarthiChat.jsx` | Floating bottom-right AI study/career/wellbeing chat widget calling `POST /api/ai/chat`. |
| `frontend/src/components/ArenaArt.jsx` | Custom multi-layered animated SVG components: `KingHeroSvg`, `QueenSvg`, `CompanionSvg` (4 creatures), and `BossMonsterSvg` (7 biome guardians). |
| `frontend/src/components/ArenaCutscenes.jsx` | 60fps HTML5 `<canvas>` + SVG cutscene video player (`ArenaVideoCutscene`) supporting `intro` (Dragon taking Queen), `travel` (caves/waterfalls/forests/oceans), and `rescue` (Vijay Utsav fireworks) with `ResizeObserver`, Play/Pause, Replay, and HUD music toggle. |
| `frontend/src/lib/arenaAudio.js` | Web Audio API procedural music and SFX synthesizer (`startArenaMusic`, `stopArenaMusic`, `playArenaSound`, `unlockArenaAudio`) with 9 distinct themes. |
| `frontend/src/components/AriaAvatar.jsx` & `Celebration.jsx` | Animated SVG tutor avatar for Aria and confetti celebration toast for completed coding/interview milestones. |

### Frontend Pages (`frontend/src/pages/`)
- **Entry & Auth**: `Landing.jsx`, `AuthPage.jsx`, `ForgotPassword.jsx`.
- **Overview**: `Dashboard.jsx` (readiness score, CGPA preview, 140-day activity grid, Recharts interview trend), `ReadinessCenter.jsx` (6-pillar career launch gauge & pre-flight checklist).
- **Skill Up Arena**: `Arena.jsx` + 11 modular CSS files (`Arena.css`, `ArenaJungle.css`, `ArenaStory.css`, `ArenaPowerups.css`, `ArenaModes.css`, `ArenaDaily.css`, `ArenaReview.css`, `ArenaAchievements.css`, `ArenaVictory.css`, `ArenaMobile.css`, `ArenaEnhanced.css`).
- **Academics & Career**: `SemesterTracker.jsx`, `Notes.jsx`, `ProjectStudio.jsx`, `Roadmap.jsx`, `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `JdMatcher.jsx`, `JobBoards.jsx`, `DsaRecommender.jsx`, `LiveCoding.jsx`, `MockInterview.jsx`, `Assessment.jsx`, `Rewards.jsx`.

---

## 3. How Major Features Integrate Together

### A. Skill Up Arena (Safal Yatra) Integration Loop
1. **Question Generation**: `Arena.jsx` combines `user.targetRole` and `user.degree` into `categoryFor(user)` and calls `POST /api/ai/arena-questions` (passing up to 80 recent question strings to avoid repeats). On offline/failure, it falls back to `BANKS` + `ROLE_QUESTIONS` + `DEGREE_QUESTIONS`.
2. **Cutscene & Music Flow**:
   - Opening Arena triggers the **Dragon Taking Queen** animated video (`type="intro"`).
   - Entering a path plays the biome's **Travel Cutscene** (`type="travel"`) and loops biome music via `startArenaMusic(biome)`.
3. **Combat, Companions & Power-Ups**:
   - Answering updates wave HP, combo meter, and triggers hero-to-guardian projectiles, floating damage popups, and SFX.
   - Players can spend 4 **Safal Shakti** power-ups (`Hint`, `+10s`, `Shield`, `Fury 2×`) and summon up to 2 **Companion Creatures** (`Vanya`, `Garuda`, `Nila`, `Surya`) onto the Duel Stage.
4. **Victory / Defeat & Leaderboard Sync**:
   - Final blow plays a KO shatter animation; defeating final boss *Mahashesh* launches the 3-act **Queen Rescue Video** (`type="rescue"`).
   - `finish()` calls `POST /api/user/skill-arena/record` (supporting all 6 modes: `classic`, `blitz`, `boss`, `daily`, `treasure`, `survival`). Backend updates `totalScore`, `bestScore`, `wins`, `winStreak`, adds `+25` or `+10` XP to `user.xp`, logs `activityLog`, and returns updated leaderboard + `user` + `levelInfo`.
   - Daily Bounties and Mystery Relic Chests call `POST /api/user/skill-arena/bonus` (`1–500` Arena pts + `+15 XP`), syncing immediately to Topbar XP, Arena Leaderboard, and Rewards Community Leaderboard.

### B. Authentication, Refresh & SPA 404 Engineering
- **Auth Resilience**: `AuthProvider` only removes `safalpath_token` on HTTP `401`. If `/auth/me` times out (`10s`) or encounters a 5xx/network error, it restores the cached `safalpath_demo_user` so page refreshes never log out users prematurely.
- **Account Switching**: Logging out triggers `logout()` -> clears `safalpath_token` & `safalpath_demo_user` -> resets `levelInfo` -> redirects to `/login`. `Arena.jsx` re-syncs local Arena stats whenever `currentUserId` changes.
- **SPA Refresh 404 Fix**: `vercel.json`, `frontend/vercel.json`, `frontend/netlify.toml`, `frontend/public/_redirects`, and `frontend/public/404.html` + `frontend/index.html` (`history.replaceState`) guarantee deep-route refreshes work on Vercel, Netlify, Render, Cloudflare Pages, and GitHub Pages.

### C. Academic & Career Ecosystem Integration
- **Semester Tracker -> Dashboard -> Notes -> Roadmap**: `SemesterTracker.jsx` saves courses, exam dates, and grades (`PUT /api/user/semesters`); `Dashboard.jsx` computes normalized CGPA; `Notes.jsx` links subject notes; `Roadmap.jsx` uses saved semesters and `missingSkills` when generating weekly plans and Aria lessons.
- **Resume Analyzer -> JD Matcher -> Resume Builder**: `ResumeAnalyzer.jsx` saves extracted `resumeText`, `resumeRewrite`, `skills`, and `atsScore` to MongoDB, which pre-populates `ResumeBuilder.jsx` templates and feeds `JdMatcher.jsx` and `MockInterview.jsx`.
- **DSA -> Live Coding -> Rewards**: Solving recommended DSA problems in `DsaRecommender.jsx` or passing sample outputs in `LiveCoding.jsx` updates `dailyQuests`, `weeklyChallenges`, `xp`, `streak`, and `badges`.

---

## 4. Mobile Portrait & Accessibility Engineering
- Overcame CSS cascade conflicts in `index.css` (`@media (max-width: 720px)`) by overriding desktop `100vh` heights on `.workspace-sidebar` and `.workspace-content`, enabling single-page vertical scrolling and horizontally scrollable nav pills.
- Compacted `Topbar.jsx` (`<= 480px`) with visible XP chips, truncating titles, and icon-only controls.
- Wrapped the 7-stop Safal Yatra map in `.jungle-route-scroll` so King and Queen positions align accurately across horizontal scroll.
- Added `ResizeObserver` canvas sizing in `ArenaCutscenes.jsx` and scaled all SVG actors in `ArenaEnhanced.css` so intro, travel, rescue, and duel animations work cleanly on `360px–430px` portrait screens while respecting `prefers-reduced-motion`.
