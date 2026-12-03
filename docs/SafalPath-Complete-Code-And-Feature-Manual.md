# SafalPath — Complete Codebase & Feature Manual (Every File, Component & Integration)

**Project:** `Safalpath-mern` (MERN Stack Career, Academic & Gamified Prep Platform)  
**Date:** 03 December 2026

---

## 1. Architecture Overview & Technology Stack

SafalPath is a full-stack MERN web application combining **academic tracking**, **AI placement preparation**, **resume & coding tooling**, and a **full-screen gamified RPG arena (Skill Up Arena / Safal Yatra)** driven by the learner's `targetRole` and `degree`.

| Layer | Technologies Used | Purpose |
| --- | --- | --- |
| **Frontend Client** | React 18, Vite 7 (`@tailwindcss/vite`), React Router v7, Axios, Lucide React, Recharts | Single-page responsive app with protected workspace routes, animated SVGs, HTML5 Canvas cutscenes, and Web Audio synthesis |
| **Auth & Offline Layer** | JWT (`localStorage` key `safalpath_token`), cached profile (`safalpath_demo_user`), Axios interceptors | Attaches Bearer tokens, catches `401` via `safalpath:unauthorized`, retains cached session on network timeouts, and runs local fallbacks if offline |
| **Backend API** | Node.js, Express 4, CORS, Multer, `pdf-parse`, `bcryptjs`, `jsonwebtoken`, Resend | Exposes `/api/health`, `/api/auth`, `/api/user`, and `/api/ai` |
| **Database** | MongoDB + Mongoose (`backend/models/User.js`) | Stores user identity, semesters, notes, projects, roadmap, interviews, assessments, DSA solved list, XP/streak/badges, and `skillArena` stats |
| **AI & Execution** | Groq Chat Completions + Groq Whisper (`/transcribe`), Piston-compatible runner + Web Worker JS fallback | Role/degree-personalized quizzes, AI interviews, resume audits, study roadmaps, Saarthi mentor chat, and sandboxed multi-language code execution |
| **Hosting & SPA** | Vercel (`vercel.json`, `frontend/vercel.json`), Netlify (`frontend/netlify.toml`, `_redirects`), Static `404.html` | Prevents 404 errors on deep-link browser refreshes across desktop and mobile |

---

## 2. Backend Code Map (`backend/`)

### 2.1 Entry & Middleware
- **`backend/server.js`**: Loads `dotenv`, configures CORS and `express.json({ limit: '1mb' })`, connects to MongoDB via `MONGO_URI`, exposes `GET /api/health` (reporting DB connection state and Groq AI readiness), and mounts `/api/auth`, `/api/ai`, and `/api/user` on `PORT` (default `5000`).
- **`backend/middleware/auth.js`**: Extracts `Authorization: Bearer <token>`, verifies with `JWT_SECRET`, loads the Mongoose user excluding `password`, `passwordResetTokenHash`, and `passwordResetExpires`. Automatically resets `dailyQuests` when the UTC day rolls over (`new Date().toISOString().slice(0, 10)`) before assigning `req.user`.

### 2.2 Database Schema (`backend/models/User.js`)
Single consolidated document schema `userSchema` containing:
- **Profile & Auth**: `name`, `email`, `password` (bcrypt hashed), `role`, `googleId`, `avatar`, `targetRole`, `degree`, `streak`, `longestStreak`, `lastActiveDate`, `lastSpinDate`, `passwordResetTokenHash`, `passwordResetExpires`.
- **Progress & Gamification**: `xp`, `badges[]`, `activityLog[{ title, xp, date }]`, `dailyQuests{ date, items[] }`, `weeklyChallenges[{ id, title, xp, weekKey, completedAt }]`, `dsaSolved[]`.
- **Skill Up Arena (`skillArena`)**: `{ bestScore, totalScore, wins, winStreak, bestWinStreak, lastScore, favoriteMode, lastPlayedAt }`.
- **Academic & Career Data**:
  - `semesters[]`: `term`, `scale` (`10` or `4`), `courses[{ name, credits, gradePoint, examDate, syllabus, notesSummary, prepCompleted[], revisionPlan[] }]`.
  - `notes[]`: `title`, `subject`, `type` (`note`, `snippet`, `code`, `formula`), `content`, `code`, `language`, `tags[]`, `pinned`, timestamps.
  - `projectStudio[]`: `title`, `tagline`, `status`, `stack[]`, `repoUrl`, `liveUrl`, `outcome`, `milestones[{ title, done }]`.
  - `roadmap`: `{ targetRole, focus, summary, plan[{ week, title, tasks[] }], sideQuestsCompleted[], finalBoss{ completed, reflection, completedAt } }`.
  - `resumeText`, `atsScore`, `resumeRewrite`, `resumeDraft` (`fullName`, `headline`, `email`, `phone`, `location`, `linkedin`, `github`, `summary`, `skills[]`, `projects[]`, `experience[]`, `education[]`).
  - `interviewHistory[]` & `assessmentHistory[]` (includes integrity telemetry `warnings`, `integrityStatus`, `focusEvents[]`).
- **Helper Export `getLevelInfo(xp)`**: Computes `{ level, currentLevelXp, nextLevelXp, xpToNext }` using `50 XP` per level.

### 2.3 API Route Files
- **`backend/routes/auth.js`**:
  - `POST /api/auth/register`: Hashes password (`bcryptjs`), initializes starter fields, returns signed JWT + user + `levelInfo`.
  - `POST /api/auth/login`: Validates email/password and returns JWT + sanitized user + `levelInfo`.
  - `POST /api/auth/google`: Verifies Google OAuth access token via Google `tokeninfo` for existing registered users.
  - `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`: Generates 32-byte crypto reset token stored as SHA-256 hash (`passwordResetTokenHash`) with expiry and dispatches email via Resend.
  - `GET /api/auth/me`: Authenticated route returning fresh `user` and `levelInfo`.
- **`backend/routes/user.js`**:
  - `GET /api/user/roadmap/side-quest`, `POST /roadmap/side-quest/complete`, `POST /roadmap/toggle`, `POST /roadmap/final-boss`.
  - `GET/POST/PUT/DELETE /api/user/project-studio` + `POST /project-studio/:id/milestones/:index/toggle`.
  - `POST /api/user/dsa/solve`, `POST /interview/complete`, `POST /coding/complete`, `POST /assessment/complete`.
  - `GET/POST/PUT/DELETE /api/user/notes`, `PUT /semesters`, `PUT /resume-draft`, `PUT /preferences`, `PUT /avatar`, `POST /spin` (daily XP wheel).
  - `POST /api/user/skill-arena/record`: Accepts `classic`, `blitz`, `boss`, `daily`, `treasure`, `survival`; updates `totalScore`, `bestScore`, `lastScore`, `wins`, `winStreak`, `bestWinStreak`, awards `+25` XP (`+10` if `0` win, `+5` consolation), logs activity, returns `{ user, levelInfo, leaderboard, xpAwarded }`.
  - `POST /api/user/skill-arena/bonus`: Validates `1–500` pts (Daily Bounties / Mystery Relic Chests), increments `totalScore`, awards `+15` XP, syncs rankings.
  - `GET /api/user/skill-arena/leaderboard` (filters `all`/`track`, sorts `total`/`best`) and `GET /api/user/leaderboard` (community rankings with avatars, role, streak, and Arena stats).
- **`backend/routes/ai.js`**:
  - `POST /api/ai/chat`: Saarthi AI study/career/wellbeing assistant (falls back to `localMentorReply`).
  - `POST /api/ai/interview`: Aria AI mock interviewer filtering repeat questions via token similarity (falls back to `localInterviewReply`).
  - `POST /api/ai/transcribe`: Multer upload -> Groq Whisper speech-to-text transcription.
  - `POST /api/ai/analyze-resume`: Accepts text or uploaded PDF (`pdf-parse`), scores ATS compatibility via `auditResume` + AI rewrite (`localResumeAnalysis` fallback), persists `resumeText`, `atsScore`, `skills`, and `resumeRewrite`.
  - `POST /api/ai/roadmap` & `POST /api/ai/roadmap-lesson`: Generates customized weekly plans using saved semesters and resume gaps, plus interactive lesson explanations.
  - `POST /api/ai/match-jd`, `POST /api/ai/dsa-recommend`, `POST /api/ai/arena-questions` (deduplicating up to 80 recent questions), `POST /api/ai/coding-challenge`.
  - `POST /api/ai/run-code`: Executes JS, Python, C++, or Java code on a Piston-compatible endpoint or evaluates fallback hints cleanly.
- **`backend/utils/`**:
  - `streak.js` (`recordDailyActivity`): Increments or resets consecutive daily study streaks.
  - `weeklyChallenge.js` (`completeWeeklyChallenge`): Awards `+60 XP` once per ISO week per challenge ID.
  - `resumeReview.js` (`auditResume`, `localResumeAnalysis`): Deterministic keyword/section ATS grader.
  - `localAi.js` (`localInterviewReply`, `localMentorReply`): Offline backup responses by role/degree.
  - `islandSideQuest.js` (`createIslandSideQuest`): Deterministic daily quest generator.

---

## 3. Frontend Architecture, Auth & Shared UI (`frontend/src/`)

- **`frontend/src/main.jsx`**: Bootstraps React 18 root and loads global stylesheet `index.css`.
- **`frontend/src/App.jsx`**: Wraps app in `<AuthProvider>` and `<BrowserRouter>`. Defines `ProtectedRoute`, `PublicRoute`, `ProtectedLayout` (renders `Sidebar`, `Topbar`, `SaarthiChat`; hides navigation chrome during `/assessment`), and `<Route path="*" element={<Navigate to="/" replace />} />` so unrecognized paths never dead-end on 404.
- **`frontend/src/context/AuthContext.jsx`**:
  - Configures Axios base URL (`VITE_API_URL` or `http://localhost:5000/api`) and request interceptor injecting `safalpath_token`.
  - Hydrates session via `GET /auth/me` (`10s` timeout): only clears tokens on HTTP `401` (preserving cached `safalpath_demo_user` during server wakeups/offline states).
  - Emits/listens to `safalpath:unauthorized`, exposes `syncUser(nextUser, nextLevelInfo)` and `logout()`, and embeds `localFallback` handlers (including Skill Up Arena recording/bonuses, roadmap toggles, semesters, notes, and in-browser JS Web Worker execution).
- **`frontend/src/components/Sidebar.jsx`**: Responsive collapsible navigation drawer; hides `/dsa` and `/coding` automatically for non-technical target roles/degrees; displays live `user.streak` badge.
- **`frontend/src/components/Topbar.jsx`**: Sticky top header with mobile drawer toggle, active page title, clickable XP level chip, user avatar badge, `Log out` trigger, and dark/light `ThemeToggle`.
- **`frontend/src/components/SaarthiChat.jsx`**: Floating expandable mentor widget posting to `/api/ai/chat`.
- **`frontend/src/components/AriaAvatar.jsx`**, **`BrandLogo.jsx`**, **`Celebration.jsx`**: Animated Aria mentor portrait (with `.speaking` state), SafalPath SVG monogram (`BrandLogo`), and milestone confetti modal (`Celebration`).

---

## 4. Skill Up Arena ("Safal Yatra") — Deep Technical Breakdown

### 4.1 Core Game Engine (`frontend/src/pages/Arena.jsx`)
- **7-Stop Safal Yatra Campaign (`JUNGLE_ROUTE`)**: `Vanaraksha` (`forest`), `Guha-Asura` (`cave`), `Jalaprapat Yaksha` (`falls`), `Sagara Makara` (`ocean`), `Neer-Guha Naga` (`cave-water`), `Lanka-Dweep Rakshasa` (`island`), and final boss `Mahashesh` (`citadel`).
- **Personalized Quiz Pipeline**: Maps `targetRole` + `degree` via `categoryFor(user)` to Groq AI (`/api/ai/arena-questions` avoiding 80 recent questions) or rich local role/degree banks (`BANKS`, `ROLE_QUESTIONS`, `DEGREE_QUESTIONS`, `EXPLANATIONS`).
- **6 Game Modes (`MODES`)**: `classic` (Trail Duel), `boss` (Mahashesh Boss), `blitz` (12s fast timer), `daily` (rotating `Swift Current` / `Glass Heart` / `Second Wind` modifiers), `treasure` (Relic Hunt · 6 waves + 4 hearts), and `survival` (1 heart · high stakes · 2× score).
- **Progression Systems**: 21 achievements (`ARENA_BADGES`), 6 Warrior Ranks (`ARENA_RANKS`, 0 to 4000+ pts), 3 reset-daily Bounties (`DAILY_BOUNTIES`), and random **Mystery Relic Chest** drops (`50/75/100` pts + `+15 XP`).
- **4 Summonable Guardian Companions (`COMPANIONS`)**:
  - `Vanya` (`wolf`): `-20 HP` pounce + `100` bonus pts (`crit` FX).
  - `Garuda` (`garuda`): `-15 HP` talon strike + eliminates 2 wrong options.
  - `Nila` (`dolphin`): `+1` Heart heal + activates Shield against next mistake.
  - `Surya` (`phoenix`): `-15 HP` solar flare + activates Fury `2×` next attack.

### 4.2 Custom SVG Art (`frontend/src/components/ArenaArt.jsx`)
Exports 4 animated, layered SVG components:
- `KingHeroSvg` (golden crown, swaying `.svg-cape`, poised `.svg-weapon` blade)
- `QueenSvg` (emerald/gold sari portrait with royal crown and lotus motifs)
- `CompanionSvg` (`wolf`, `garuda` with flapping wings `.svg-wing-l`/`.svg-wing-r`, `dolphin`, `phoenix`)
- `BossMonsterSvg` (distinct illustrated bosses for `forest`, `cave`, `falls`, `ocean`, `cave-water`, `island`, and `citadel` dragon)

### 4.3 60fps HTML5 Canvas Cutscene Engine (`frontend/src/components/ArenaCutscenes.jsx`)
Uses `requestAnimationFrame` + `ResizeObserver` so `<canvas>` stays pixel-crisp across desktop widescreen and mobile portrait:
- **`type="intro"` (8.4s)**: 3 scenes — *Mahashesh* swoops down on the palace, captures the Queen in sky-fire rings, then the King summons Vanya, Garuda, Nila, and Surya around a spinning golden mandala before marching to the next frontier.
- **`type="travel"` (3.9s)**: Scrolls parallax mountain ridges, cave glowing crystals, cascading waterfall streams with mist pools, sunlit ocean waves, jagged citadel lightning, and biome particles.
- **`type="summon"` (3.6s · Full-Screen vs. Monster)**: Pauses the wave timer (`summonCutscene` state in `Arena.jsx`) and expands edge-to-edge (`100vw × 100svh/100dvh`). Renders dual counter-rotating elemental mandalas (`drawSummonClash`), speedlines, signature creature strike effects, flash frames, expanding shockwave rings, triple claw slashes, boss hit recoil (`.hit-recoil`), screen shake (`.summon-impact`), and a floating impact badge.
- **`type="rescue"` (7.4s)**: 3 acts showing *Mahashesh*’s shield shattering, the Queen freed in royal reunion, and *Vijay Utsav* celebration fireworks over the palace.

### 4.4 Procedural Web Audio Synthesizer (`frontend/src/lib/arenaAudio.js`)
Builds zero-asset real-time audio through a master graph: `DynamicsCompressorNode` + `BiquadFilterNode` + `ConvolverNode` impulse reverb (`createImpulseResponse`) + `masterGain`:
- **Instrument Voices**: Vibrato triangle+overtone flute (`playFluteNote`), dual-oscillator filtered pluck/sitar (`playPluckNote`), pitch-dropping drum + noise snap (`playDrumHit`), filtered sword slash noise (`playSwordSlash`), and FM sawtooth dragon roar (`playArenaSound('dragon')`).
- **Companion & Combat Cues**: `hit`, `crit`, `wrong`, `blocked`, `powerup`, `summon`, `summon-wolf`, `summon-garuda`, `summon-dolphin`, `summon-phoenix`, `victory`, `defeat`.
- **Ambient Biome Soundscapes (`startAmbientSoundscape` + `startArenaMusic`)**: Layered pink/brown LFO-modulated noise beds (waterfall rush, ocean surf waves, cave echoes, stormy citadel winds) paired with 9 distinct looping musical scales (`forest`, `cave`, `falls`, `ocean`, `cave-water`, `island`, `citadel`, `intro`, `rescue`).

### 4.5 Modular Arena Stylesheets (`frontend/src/pages/Arena*.css`)
Split cleanly across 11 stylesheets: `Arena.css`, `ArenaJungle.css`, `ArenaStory.css`, `ArenaPowerups.css`, `ArenaModes.css`, `ArenaDaily.css`, `ArenaReview.css`, `ArenaAchievements.css`, `ArenaVictory.css`, `ArenaMobile.css`, and `ArenaEnhanced.css` (housing SVG animations, `.arena-video-overlay.is-fullscreen`, `.arena-video-vignette`, trailing `.hp-ghost` bar, `.low-lives` heartbeat pulse, `.fx-crit` burst flash, safe-area inset rules, `@media (max-width: 680px)` / `(max-width: 480px)` portrait adaptations, and `prefers-reduced-motion: reduce` guards).

---

## 5. Complete Reference of Remaining Frontend Pages & Libraries

### 5.1 Pages (`frontend/src/pages/`)
| File | What the Code Does | Key Integrations |
| --- | --- | --- |
| `Landing.jsx` | Public marketing hero with interactive feature tabs (`ats`, etc.) and `BrandLogo` / `ThemeToggle` links to `/login` and `/register`. | Public entry |
| `AuthPage.jsx` | Unified Login / Sign Up UI calling `POST /api/auth/login` or `/register` and invoking `AuthContext.login()`. | `AuthContext` -> MongoDB |
| `ForgotPassword.jsx` | Handles password reset email requests (`/auth/forgot-password`) and token-based reset submission (`/auth/reset-password`). | `auth.js` + Resend |
| `Dashboard.jsx` | Career snapshot showing profile edit form (`PUT /user/preferences`), readiness score, CGPA gauge, 140-day activity heatmap, badges, and Recharts interview history chart. | Aggregated user doc |
| `ReadinessCenter.jsx` | Evaluates 6 launch pillars (`Semester foundation`, `Resume strength`, `Role skills check`, `Interview practice`, `Hands-on`/`Project evidence`, `Learning roadmap`) and prioritizes weakest area. | Reads `user` state |
| `SemesterTracker.jsx` | Manages semesters/courses (`10` or `4` GPA scale), exam dates, syllabus topics, auto-generated revision agendas (`makeRevisionPlan`), and study note links (`PUT /user/semesters`). | Feeds `Dashboard`, `Notes`, `Roadmap` |
| `Notes.jsx` | Full CRUD notebook (`GET/POST/PUT/DELETE /user/notes`), downloadable notes, code/formula snippets, plus built-in curated library (`STUDY_NOTES` from `lib/studyNotes.js`). | `user.notes` |
| `ProjectStudio.jsx` | Portfolio project builder (`GET/POST/PUT/DELETE /user/project-studio`), toggleable milestones (+XP), and one-click sync of completed projects into `PUT /user/resume-draft`. | Syncs to `ResumeBuilder` |
| `Roadmap.jsx` | AI weekly plan builder (`POST /ai/roadmap`), interactive week/task toggles (`/user/roadmap/toggle`), AI mini-lessons (`/ai/roadmap-lesson`), daily island side-quest, and Final Boss reflection. | Links `Semesters` + `Resume` |
| `ResumeAnalyzer.jsx` | Uploads PDF or pastes text to `POST /api/ai/analyze-resume`, displays ATS score, missing skills, keyword gaps, and rewrite suggestions. | Feeds `ResumeBuilder`, `MockInterview`, `JdMatcher` |
| `ResumeBuilder.jsx` | Multi-template structured resume editor auto-hydrated from analyzed `resumeText` / `ProjectStudio`, persisted via `PUT /api/user/resume-draft` with print/PDF export. | Reads `ProjectStudio` + `ResumeAnalyzer` |
| `JdMatcher.jsx` | Compares target job description against user's saved resume (`POST /api/ai/match-jd`) to surface match %, missing keywords, and tailoring checklist. | Uses saved `resumeText` |
| `JobBoards.jsx` | Dynamically builds deep-link searches across LinkedIn, Indeed, Naukri, Wellfound, Glassdoor, and Microsoft Careers based on `targetRole` & location, plus pre-apply checklist. | Links to `ResumeBuilder` & `JdMatcher` |
| `DsaRecommender.jsx` | Recommends DSA problems by topic/company (`POST /ai/dsa-recommend`) with local bank (`lib/localDsa.js`), marks solved problems (`/user/dsa/solve`), and launches challenges. | Connects to `LiveCoding` |
| `LiveCoding.jsx` | Code editor supporting JS/Python/C++/Java: fetches challenges (`/ai/coding-challenge` or `lib/localChallenges.js`), executes via `/api/ai/run-code` (or Worker fallback), saves completion (`/user/coding/complete`). | Updates XP & Streak |
| `MockInterview.jsx` | Multi-round AI interviewer (Aria SVG avatar) with webcam/microphone capture, Groq Whisper transcription (`/ai/transcribe`), repeat-question prevention, and scoring (`/user/interview/complete`). | Feeds `Dashboard` trend & `ReadinessCenter` |
| `Assessment.jsx` | Full-screen proctored skills test (MCQ + live code task via `/ai/run-code`) tracking tab-switch/focus `warnings` and integrity status into `/user/assessment/complete`. | Hides workspace chrome |
| `Rewards.jsx` | XP progress bar, daily lucky wheel spin (`POST /user/spin`), unlockable avatar selector (`PUT /user/avatar`), badge showcase, and Community Leaderboard (`GET /user/leaderboard`) with Arena points. | Syncs with Topbar & Arena |

### 5.2 Frontend Libraries (`frontend/src/lib/`)
- `arenaAudio.js`: Web Audio synthesis engine for Arena SFX & biome themes.
- `islandSideQuest.js`: Deterministic offline daily side-quest generator (`createLocalIslandSideQuest`).
- `localChallenges.js`: Multi-language offline coding challenge problem bank (`makeLocalChallenge`).
- `localDsa.js`: Offline topic/company DSA recommender (`localDsaRecommendations`).
- `localInterview.js`: Anti-repetition token detector (`isRepeatedInterviewQuestion`) + offline interview engine (`localInterviewReply`).
- `localMentor.js`: Offline Saarthi career/study responder (`localMentorReply`).
- `studyNotes.js`: Curated CS/placement notes catalog (`STUDY_NOTES`, `STUDY_CATEGORIES`).

---

## 6. Deployment, Refresh 404 Fixes & Mobile Portrait Engineering

- **Zero-404 Deep Route Refresh**:
  - `vercel.json` & `frontend/vercel.json`: Rewrites non-asset requests to `/index.html`.
  - `frontend/netlify.toml` & `frontend/public/_redirects`: Serves `/* -> /index.html 200`.
  - `frontend/public/404.html` + `frontend/index.html`: Stores requested deep path in `sessionStorage.safalpath_spa_redirect` and restores it cleanly using `window.history.replaceState` before React Router mounts.
- **Mobile Phone & Portrait Browser Support**:
  - `frontend/index.html` sets `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`.
  - `frontend/src/index.css` overrides fixed desktop `height: 100vh` rules inside `@media (max-width: 720px)`, turning `.workspace-sidebar` into horizontally scrollable touch nav pills and compacting `Topbar.jsx` (`<= 480px`) with visible XP pills and safe-area padding.
  - `ArenaMobile.css` & `ArenaEnhanced.css` (`@media (max-width: 680px)`, `480px`, `max-height: 700px and orientation: portrait`) use `100svh`/`100dvh` height fallbacks, `overflow-x: clip`, stacked `.duel-hero-cluster`, wrapped `.arena-rank-banner`, `36px–48px` touch targets, `env(safe-area-inset-*)` padding, and automatic `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 7. Cross-Feature Integration Summary

1. **Unified Learner Personalization**: `targetRole` and `degree` drive AI prompts and local banks across `Arena`, `Assessment`, `Roadmap`, `DsaRecommender`, `MockInterview`, `ReadinessCenter`, and `Sidebar` navigation visibility.
2. **Continuous XP & Leaderboard Loop**: Nearly every completed action (coding, DSA, roadmap steps, assessments, interviews, Skill Up Arena battles, daily Arena bounties, mystery relic chests, and daily wheel spins) updates `user.xp`, triggers `recordDailyActivity` streaks, and reflects live in `Topbar`, `Dashboard`, `Arena`, and `Rewards`.
3. **Portfolio & Application Pipeline**: `SemesterTracker` -> `Notes` -> `ProjectStudio` -> `ResumeAnalyzer` -> `ResumeBuilder` -> `JdMatcher` -> `JobBoards` share state through MongoDB fields so students never re-enter skills, grades, or projects manually.
