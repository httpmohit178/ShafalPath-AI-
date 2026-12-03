# SafalPath MERN — Full-Fledged Complete Project, Code & Technology Guide

**Academic Readiness, Multi-Degree Career Copilot & _Eclipse: Rise of the Last Summoner_ RPG Arena**  
**Prepared:** December 3, 2026 | **Stack:** MongoDB · Express 4.19 · React 18.3 · Vite 7.3 · Node.js

---

## 1. Executive Summary

**SafalPath** is an end-to-end MERN workspace uniting semester academics (GPA/CGPA calculator, exam date countdowns, study notes/flashcards) with career readiness studios (ATS Resume Analyzer, Resume Builder, Job Boards, JD Matcher, Career Roadmap, Aria Mock Interviews, Integrity-Tracked Assessments, DSA Recommender, Live Coding Arena, Readiness Center, Project Studio, Saarthi Mentor Chat, and **Skill Up Arena — _Eclipse: Rise of the Last Summoner_**).

### Key Engineering Capabilities
- **Degree- & Profile-Driven Personalization (`roleProfile.js`):** Adapts the Dashboard presets, Assessment topics, Notes categories, Aria interview questions, and Arena MCQs directly to the logged-in user's `user.targetRole` & `user.degree` across Medical (`MBBS`, `B.Pharm`, `B.Sc. Nursing`, `BDS`), Legal (`LLB`), Business (`MBA`, `B.Com`), Core Engineering, and Software tracks — with **zero** manual degree switching inside combat.
- **Resilient Offline & Demo Continuity:** When `MONGO_URI` or `GROQ_API_KEY` is unavailable, `backend/middleware/auth.js` returns an immediate structured HTTP `503` (avoiding 10s Mongoose timeout hangs) and clients seamlessly use local AI heuristics (`localAi.js`, `localInterview.js`, `localDsa.js`, `localChallenges.js`) and local leaderboard/campaign persistence.
- **Cross-Device Responsive Performance:** Tuned across Desktop (`1280×800`), Mobile Portrait (`390×844`), and Mobile Landscape (`844×390`) viewports, featuring LAN `/api` proxying in `vite.config.js`, disabled `backdrop-filter: blur()` below `980px`, capped Canvas DPR, and `IntersectionObserver` pause hooks in `ArenaCutscenes.jsx`.

---

## 2. Technology Stack — Which Technology Does What

| Technology | Version | Where Used | Specific Role & Responsibility |
| --- | --- | --- | --- |
| **React** | `18.3.1` | `frontend/src/**` | Component state, hooks, `React.memo` optimization on Arena canvas views, `ErrorBoundary` fault isolation. |
| **Vite** | `7.3.1` | `frontend/vite.config.js` | Instant HMR dev server (`--host` LAN access), Tailwind v4 plugin, `/api` proxy to `:5000`, production Rollup chunking. |
| **React Router DOM** | `7.18.5` | `frontend/src/App.jsx` | Client-side routing across 19 routes with `ProtectedLayout` (JWT gate) and `TechTrackOnly` (coding route guard). |
| **Tailwind CSS** | `4.0.0` | `frontend/src/index.css`, Pages | Utility-first styling (`@tailwindcss/vite`) paired with custom dark-fantasy RPG stylesheets (`ArenaEnhanced.css`, etc.). |
| **Axios** | `1.7.2` | `frontend/src/context/AuthContext.jsx` | Centralized HTTP client attaching Bearer JWT headers and triggering `503` demo/offline fallback hydration. |
| **Recharts** | `2.12.7` | `Dashboard.jsx`, `ReadinessCenter.jsx` | Renders interview trend lines and placement readiness analytics charts. |
| **Lucide React** | `0.395.0` | Navigation & Pages | Consistent vector UI iconography across sidebar, readiness widgets, and studio cards. |
| **HTML5 Canvas 2D + SVG** | Browser API | `ArenaCutscenes.jsx`, `ArenaArt.jsx` | 2.5D parallax biome stages, twin flickering braziers, seasonal weather particles, animated cutscenes & boss SVGs. |
| **Web Audio API** | Browser API | `frontend/src/lib/arenaAudio.js` | Zero-asset procedural synthesizer (`AudioContext`, `ConvolverNode`, `DynamicsCompressorNode`, filtered pink/brown noise, flute/plucked/pad/taiko music themes + combat SFX). |
| **Node.js & Express** | `4.19.2` | `backend/server.js`, `routes/*` | Stateless REST API server on port `5000` with `1mb` JSON limit, CORS, and modular routers (`/auth`, `/user`, `/ai`). |
| **MongoDB & Mongoose** | `8.4.0` | `backend/models/User.js` | Unified `User` schema + instance method `getLevelInfo()` eliminating multi-collection joins on `/api/auth/me`. |
| **jsonwebtoken & bcryptjs** | `9.0.2` / `2.4.3` | `routes/auth.js`, `middleware/auth.js` | Salted password hashing, signed Bearer JWT issuance/verification, and password-reset token validation. |
| **Multer & pdf-parse** | `1.4.5` / `1.1.1` | `backend/routes/ai.js` | Multipart resume PDF upload handling and raw text extraction for ATS scoring. |
| **Groq AI & Piston** | External REST | `backend/routes/ai.js` | Primary LLM question/chat/interview/whisper audio inference + multi-language code execution (with local JS/heuristic fallback). |

---

## 3. Complete Code Explanation — Frontend Architecture (`frontend/src/`)

### 3.1 Core Entry, Context & Routing
- **`main.jsx` & `index.css`**: Mounts the React app into `#root` and loads global CSS/Tailwind base tokens.
- **`App.jsx`**: Declares `<ErrorBoundary>`, `<AuthProvider>`, `<BrowserRouter>`, public routes (`/`, `/login`, `/register`, `/forgot-password`), and authenticated app shell routes inside `<ProtectedLayout>`. Uses `<TechTrackOnly>` to guard `/dsa` and `/coding` so non-tech degrees (e.g. MBBS, LLB, B.Com) stay focused on relevant assessments and notes.
- **`context/AuthContext.jsx`**: Manages `user`, `token`, login/register/Google sign-in, instant demo hydration when backend/DB returns `503`, `refreshUser()`, and profile preference updates.

### 3.2 Domain & Game Engines (`frontend/src/lib/`)
- **`eclipseCampaign.js`**: Stores the complete narrative & mechanical definition for **Eclipse: Rise of the Last Summoner** (`ECLIPSE_PROLOGUE`, `ECLIPSE_REALMS` Maps 1–7, `ECLIPSE_COMPANIONS`, `SUMMON_EVOLUTION_RANKS`, and `LEGENDARY_RELIC_ITEMS`).
- **`arenaAudio.js`**: Procedural Web Audio synthesis engine providing `playArenaSound()` (button ticks, hits, crits, staggers, heals, shields, hero abilities, relic activation, story choice chimes, victory fanfare), continuous biome soundscapes (`startAmbientSoundscape` across river/desert/frost/dwarf/city/eclipse), and adaptive loop themes (`MUSIC_THEMES`).
- **`roleProfile.js`**: Exports `TARGET_ROLES`, `DEGREES`, `DEGREE_PRESETS`, and `getRoleProfile(user)` categorizing tracks (Medical, Legal, Business, Finance, Core Engineering, Software) to lock Arena questions, Assessments, Notes, and Roadmaps to the learner's profile.
- **`studyNotes.js` & `localInterview.js` & `localDsa.js` & `localChallenges.js` & `localMentor.js` & `islandSideQuest.js`**: Offline/local domain banks supplying categorized flashcards/notes (including MBBS Cardiology/Triage), mock interview prompts/scoring, DSA recommendations, coding prompts, Saarthi mentor guidance, and Island side quests.

### 3.3 Arena Components & Pages (`frontend/src/components/` & `pages/`)
- **`ArenaCutscenes.jsx`**:
  - `ArenaVideoCutscene`: Multi-act scripted cinematic engine (`overview`, `intro`, `victory`) synchronized with biome weather (`spring`, `summer`, `winter`, `mountains`, `storm`, `eclipse`).
  - `ArenaDuelCanvas`: Memoized 2.5D Canvas backdrop rendering layered mountains, ancient silhouettes, weather particles, and flickering battle braziers during combat.
  - `RealmMiniMap` & `ArenaMapCanvas`: Interactive 7-node campaign route progress bar and animated travel stage.
- **`ArenaArt.jsx`**: Multi-layered SVG illustrations for Playable Heroes (`arav`, `aria`, `rudra`, `kavach`), Summons (`shadow-wolf`, `sand-dragon`, `ice-phoenix`, `infernal-dragon`, `leviathan`, `vajra`), companions, and realm bosses.
- **`Arena.jsx`** & modular stylesheets (`Arena.css`, `ArenaEnhanced.css`, `ArenaMobile.css`, `ArenaModes.css`, `ArenaStory.css`, `ArenaVictory.css`, etc.):
  - Connects `eclipseCampaign.js`, `arenaAudio.js`, `roleProfile.js`, `/api/ai/arena-questions`, and `/api/user/skill-arena/*`.
  - Runs the 3-tab hub (`Campaign & Battle`, `Realms, Allies & Sheet`, `Rankings`), Playable Hero selector, 6 battle modes, 5 Legendary Relics belt, Summon Evolution (`Rank 1–5`), Secret Quests, Post-Boss Story Choices & Three Endings, and **Stage 7 Final Boss Surge**.
- **Dashboard & Career Modules**:
  - `Dashboard.jsx`: Readiness score, 140-day single-cell-per-date streak heatmap (`Map<YYYY-MM-DD, count>`), 1-click degree presets, GPA summary, Recharts interview trend graph.
  - `SemesterTracker.jsx`, `Notes.jsx`, `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `JobBoards.jsx`, `JdMatcher.jsx`, `Roadmap.jsx`, `ProjectStudio.jsx`, `MockInterview.jsx`, `Assessment.jsx`, `DsaRecommender.jsx`, `LiveCoding.jsx`, `ReadinessCenter.jsx`, `Rewards.jsx`.
  - Navigation & chrome: `Sidebar.jsx`, `Topbar.jsx`, `GlobalWeatherOverlay.jsx` (`WeatherToggle` & canvas atmosphere across all routes + Dark/Light themes), `SaarthiChat.jsx`, `BrandLogo.jsx`, `AriaAvatar.jsx`, `Celebration.jsx`.

---

## 4. Complete Code Explanation — Backend Architecture (`backend/`)

- **`server.js`**: Initializes Express (`1mb` JSON limit, CORS), connects Mongoose when `MONGO_URI` is set, exposes `/api/health`, and mounts `/api/auth`, `/api/ai`, and `/api/user`.
- **`middleware/auth.js`**: Immediately returns HTTP `503` when `mongoose.connection.readyState !== 1` (preventing timeout buffering), verifies Bearer JWT, loads `User` minus secrets (`-password -passwordResetTokenHash -passwordResetExpires`), and resets daily quests if a new day started.
- **`models/User.js`**: Defines identity, degree/targetRole, `semesters[]`, `notes[]`, `resumeDraft`, `xp`, `getLevelInfo()` (`50 XP/level`), `streak`, `activityLog[]`, `roadmap`, `projectStudio[]`, `interviewHistory[]`, `assessmentHistory[]`, `dailyQuests`, `weeklyChallenges`, and `skillArena`.
- **`routes/auth.js`**: Registration, login, Google OAuth, forgot/reset password, and `/me` user hydration.
- **`routes/ai.js`**: JWT-protected AI routes (`/chat`, `/interview`, `/transcribe`, `/analyze-resume` via Multer+pdf-parse, `/roadmap`, `/roadmap-lesson`, `/match-jd`, `/dsa-recommend`, `/arena-questions` up to `12` MCQs, `/coding-challenge`, `/run-code`).
- **`routes/user.js`**: 23+ progress endpoints for preferences, avatar, resume draft, semesters, notes, project studio milestones, roadmap quests, DSA/interview/coding/assessment completions, daily spin, and Skill Arena leaderboard/records.
- **`utils/` (`localAi.js`, `resumeReview.js`, `streak.js`, `weeklyChallenge.js`, `islandSideQuest.js`)**: Deterministic backend fallbacks for AI generation, ATS keyword checking, consecutive-day streak calculations, weekly quests, and Island Side Quests.

---

## 5. Skill Up Arena: _Eclipse: Rise of the Last Summoner_

### 5.1 Seven-Realm Storyline (`ECLIPSE_REALMS`)
| Map | Story Act | Realm & Weather | Stage 7 Asur Boss & Mechanic | 7-Stage Flow, Story & Major Rewards |
| --- | --- | --- | --- | --- |
| **1** | `Act I (7 Stages)` | **The Forgotten Forest** (`🌸 Whispering Woods`) | **Vrikshasur (वृक्षासुर)** · Break 3 Root Seals (`×1.5` dmg) | Stages 1–6 (*Van-Pishach* to *Rakt-Shwan*) → Secret Quest *The Old Wedding Tree* · Unlocks Spirit *Vanya*, *Forest Guardian Charm*, *1st Divine Clue*. |
| **2** | `Act II (7 Stages)` | **Lost Desert Kingdom (Qasira)** (`☀️ Mirage`) | **Pretasur (प्रेतासुर)** · Break 4 Sun Seals | Stages 1–6 (*Maru-Skandh* to *Swarna-Sarp*) protecting *Princess Evelyne* · Spirit *Garuda*, *Sunblade*, Royal Throne Choice. |
| **3** | `Act III (7 Stages)` | **Frostfall Kingdom** (`❄️ Glacial Blizzard`) | **Himasur (हिमासुर)** · Break Frozen Pillars | Stages 1–6 (*Sheeta-Bhediya* to *Kaal-Dwarpal*) + Ashen Citadel rescuing **King Aldric** · Spirit *Nila*, *Frost Armor*, *Royal Signet*. |
| **4** | `Act IV (7 Stages)` | **Inferno Abyss** (`🔥 Volcanic Abyss`) | **Bhasmasur (भस्मासुर)** · Overload volcanic armor | Stages 1–6 (*Vedi-Pishach* to *Varkhul-Senapati*) + Moonless Tower rescuing **Queen Seraphina** · Spirit *Agni*, *Flame Sword*, *Royal Reunion*. |
| **5** | `Act V (7 Stages)` | **Sunken Atlantis** (`🌊 Abyssal Maelstrom`) | **Samudrasur (समुद्रासुर)** · Calm 3 Ocean Runes | Stages 1–6 (*Tarang-Pishach* to *Sindhu-Dwarpal*) + *Oracle's Truth* · Spirit *Sagara*, *Memory Crystal*, Council-Led Valoria vow. |
| **6** | `Act VI (7 Stages)` | **Celestial Empire** (`✨ Celestial Dawn`) | **Narakasur (नरकासुर)** · Three-Form Asur | Stages 1–6 (*Chhaya-Pankh* to *Tri-Roop Senapati*) + **Royal Wedding Vow Renewal** · Spirit *Vajra*, *Heart of Valoria*, Guardian Choice. |
| **7** | `Act VII (7 Stages)` | **The Void Dimension** (`🌑 Void Shattering`) | **Shunyasur (शून्यासुर)** · 3 Phases Void War | Stages 1–6 (*Dwar-Asur I* to *Antim-Prahari*) + *Origin Memory* · **Three Final Endings**: *Eclipse*, *Guardian*, or *Sacrifice Ending*. |

### 5.2 Playable Heroes, Companions, Evolution & Relics
- **4 Playable Heroes (`PLAYABLE_HEROES`):** *Arav* (`Royal Decree Strike`: `30 DMG`, `-1 Armor`, `+10s`), *Aria* (`Chrono-Nova Pulse`: eliminates `2` wrong options, `+12s`, `20 DMG`), *Rudra* (`Shadow Twin-Slash`: `2× Fury`, `+15` next strike, `25 DMG`), *Kavach* (`Immortal Bulwark`: `+1 Heart`, Aegis Shield, `15 DMG`).
- **4 Companions (`ECLIPSE_COMPANIONS`):** *Elara* (Forest Archer/Healer), *Drakon* (Exiled Knight/Tank), *Lyra* (Void Mage/DPS), *Kael* (Shadow Guild/Assassin).
- **Summon Evolution (`SUMMON_EVOLUTION_RANKS`):** Rank 1 `Basic` (`0+ wins`), Rank 2 `Awakened` (`2+`, `+6 DMG`), Rank 3 `Elite` (`4+`, `+12 DMG`), Rank 4 `Legendary` (`7+`, `+18 DMG` & `+100 pts`), Rank 5 `Divine` (`10+`, `+26 DMG`).
- **5 Legendary Relics (`LEGENDARY_RELIC_ITEMS`):** *Dragon Heart* (`+20 DMG`), *Divine Eye* (`-2 Options`), *Time Fragment* (`+14s`), *Heart of Valoria* (`Shield + Heal`), *Godslayer Rune* (`35 Pure DMG`).

### 5.3 Stage 7 Final Boss Surge Math (`getStageBattleStats`)
For Stage 7 (`stage === activeRoute.length - 1`), encounter scaling guarantees both intensity and fairness:
- `rounds = Math.min(11, Math.max(8, rules.rounds + 4))` (`8–11` questions)
- `hp = Math.max(rules.hp + 90, (rounds - 1) * rules.damage)` (`175–280 HP`)
- `lives = Math.min(5, rules.lives + 1)` (`+1` extra Heart)
Because `(rounds - 1) * damage` hits 100% of boss HP before `3×` crits, `1.5×` Stagger, Relics, Summons, or Hero Skills, Stage 7 stays reliably beatable even after mistakes.

---

## 6. Verification & QA Results
- **Frontend Production Build:** `npm --prefix frontend run build` (`vite build`) exited `0` (2,036 modules).
- **JSX Reference Audit & Git Hygiene:** `check_jsx_refs.cjs` returned `[]` (0 unresolved symbols); `git diff --check` exited `0`.
- **Headless Chromium E2E (`probe_headless.mjs`):** `ERRORS: 0`, `CONSOLE: []` across `/`, `/login`, `/dashboard` (`1 active day (5 total activities)`), Desktop PC (`1280×800`), Mobile Portrait (`390×844`, `portraitBattleOk: true`, `overflowX: false`), Mobile Landscape (`844×390`, `landscapeBattleOk: true`, `overflowX: false`), MBBS profile-locked Arena Stage 7 (`280 / 280 HP`, `ROUND 1/9`, `4` hearts, `5` relics, *Shunyasur (शून्यासुर)*), MBBS `/notes`, and MBBS `/assessment`.
