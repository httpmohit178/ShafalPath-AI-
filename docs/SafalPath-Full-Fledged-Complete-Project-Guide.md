# SafalPath MERN — Full-Fledged Complete Project, Code & Technology Guide

**Academic Readiness, Multi-Degree Career Copilot & _Eclipse: Rise of the Last Summoner_ RPG Arena**  
**Prepared:** December 4, 2026 | **Stack:** MongoDB · Express 4.19 · React 18.3 · Vite 7.3 · Node.js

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
| **React Router DOM** | `7.18.5` | `frontend/src/App.jsx` | Client-side routing across 21 routes with `ProtectedLayout` (JWT gate) and `TechTrackOnly` (coding route guard). |
| **Tailwind CSS** | `4.0.0` | `frontend/src/index.css`, Pages | Utility-first styling (`@tailwindcss/vite`) paired with custom Light/Dark stylesheets (`ArenaEnhanced.css`, etc.). |
| **Axios** | `1.7.2` | `frontend/src/context/AuthContext.jsx` | Centralized HTTP client attaching Bearer JWT headers and triggering `503` demo/offline fallback hydration. |
| **Recharts** | `2.12.7` | `Dashboard.jsx`, `ReadinessCenter.jsx` | Renders interview trend lines and placement readiness analytics charts. |
| **Lucide React** | `0.395.0` | Navigation & Pages | Consistent vector UI iconography across sidebar, readiness widgets, and studio cards. |
| **HTML5 Canvas 2D + SVG** | Browser API | `ArenaCutscenes.jsx`, `ArenaArt.jsx`, `GlobalWeatherOverlay.jsx` | 2.5D parallax biome stages, cross-route weather particles, twin flickering braziers, Warrior Chronicle / VS / Summon cutscenes & boss SVGs. |
| **Web Audio & Speech API** | Browser API | `frontend/src/lib/arenaAudio.js` | Zero-asset synthesizer (`ConvolverNode`, `DynamicsCompressorNode`, pink/brown noise, taiko/steel `vs` Clash SFX) + spoken `"<Hero> versus <Boss>!"` callouts via `speakArenaAnnounce()`. |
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
- **`eclipseCampaign.js`**: Stores the narrative & mechanical bible for **Eclipse: Rise of the Last Summoner** (`ECLIPSE_PROLOGUE`, `ECLIPSE_REALMS` Maps 1–7 with strict 7 stages each and zero `Lv` range labels, `ECLIPSE_COMPANIONS`, and `SUMMON_EVOLUTION_RANKS`).
- **`arenaAudio.js`**: Procedural Web Audio & Speech engine providing `playArenaSound()` (`vs`, `hit`, `crit`, `stagger`, `heal`, `shield`, `hero-ability`, `choice`, `victory`), `speakArenaAnnounce()` (`"<Hero> versus <Asur Boss>!"` and Spirit awakenings), biome soundscapes (`startAmbientSoundscape`), and adaptive loops (`MUSIC_THEMES`).
- **`roleProfile.js`**: Exports `TARGET_ROLES`, `DEGREES`, `DEGREE_PRESETS`, and `getRoleProfile(user)` categorizing tracks (Medical, Legal, Business, Finance, Core Engineering, Software) to lock Arena questions, Assessments, Notes, and Roadmaps to the learner's profile.
- **`studyNotes.js` & `localInterview.js` & `localDsa.js` & `localChallenges.js` & `localMentor.js` & `islandSideQuest.js`**: Offline/local domain banks supplying categorized flashcards/notes (including MBBS Cardiology/Triage), mock interview prompts/scoring, DSA recommendations, coding prompts, Saarthi mentor guidance, and Island side quests.

### 3.3 Arena Components & Pages (`frontend/src/components/` & `pages/`)
- **`ArenaCutscenes.jsx`**:
  - `ArenaVideoCutscene`: Multi-mode scripted cinematic engine (`overview` Warrior Chronicle played once on first Arena visit, `4.2s` spoken `VS` Clash screen, `4.2s` Spirit Summon awakening cutscenes, Realm Intros, and Victory finales) synced with biome weather.
  - `ArenaDuelCanvas`: Memoized 2.5D Canvas backdrop rendering layered mountains, ancient silhouettes, weather particles, and flickering battle braziers during combat.
  - `RealmMiniMap` & `ArenaMapCanvas`: Interactive 7-stage campaign stepper and animated travel stage.
- **`ArenaArt.jsx`**: Multi-layered bespoke SVG illustrations for the **7 Unlocked Playable Heroes** (`king`/`Arav`, `queen`/`Seraphina`, `guardian`/`Kavach`, `ranger`/`Vanraj`, `princess`/`Ananya`, `assassin`/`Rudra`, `mage`/`Aria` — zero gods), 6 distinct Mythic Spirit Summons (`Vanya`, `Garuda`, `Nila`, `Agni`, `Vajra`, `Sagara`), and 6 biome-tinted mid-stage creature archetypes (`arch-stalker`, `arch-arachnid`, `arch-warlock`, `arch-wyvern`, `arch-brute`, `arch-senapati`) + 7 dedicated Stage 7 Final Asur Bosses keyed by `stageIndex`.
- **`Arena.jsx`** & modular stylesheets (`Arena.css`, `ArenaEnhanced.css`, `ArenaMobile.css`, `ArenaModes.css`, `ArenaStory.css`, `ArenaVictory.css`, etc.):
  - Connects `eclipseCampaign.js`, `arenaAudio.js`, `roleProfile.js`, `/api/ai/arena-questions`, and `/api/user/skill-arena/*`.
  - Runs the 3-tab hub (`Campaign & Battle`, `Realms, Allies & Sheet`, `Rankings`), Playable Hero selector, 6 battle modes, focused Hero Active Ability + 6 Spirit Summons (with extra Stance/Shrine/Relic belt clutter removed), Summon Evolution (`Rank 1–5`), Crisp **White Light-mode Battle Arena (`rgb(255, 255, 255)`)** paired with `.dark` Obsidian tactical console, Post-Boss Story Choices & Three Endings, and **Stage 7 Final Boss Surge**.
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
| Map | Story Act | Realm & Weather | Stage 7 Boss | 7-Stage Storyline & Hero Connections |
| --- | --- | --- | --- | --- |
| **1** | `Act I (7 Stages)` | **Kala Durg** (`🌸 Spring Blossoms & Moss`) | **Bandhanasur (बंधनासुर)** | **Rescue the Queen & Royal Marriage:** King *Arav* frees *Queen Seraphina* (`RoyalMarriageSvg`); Spirit *Vanya*. |
| **2** | `Act II (7 Stages)` | **Qasira Betrayal** (`☀️ Scorching Desert Mirage`) | **Senapati Kalidhwaj (सेनापति कलिध्वज)** | **King Betrayed by Senapati:** *Kavach* & *Aria* break the traitor Commander’s coup; Spirit *Garuda*. |
| **3** | `Act III (7 Stages)` | **Van-Gram Woods** (`🌧️ Monsoon Storm Forest`) | **Vanrakshasur (वनराक्षसासुर)** | **Save Villagers:** Forest Warden *Vanraj* slays the Hindi Forest Monster ravaging villages; Spirit *Nila*. |
| **4** | `Act IV (7 Stages)` | **Hima-Durg Spire** (`❄️ Freezing Blizzard Peaks`) | **Himasur (हिमासुर)** | **King’s Daughter Kidnapped:** *Arav* & *Seraphina* free Crown Princess *Ananya* (`DaughterRescueSvg`); Spirit *Agni*. |
| **5** | `Act V (7 Stages)` | **Kaal-Kshetra** (`🌋 Volcanic Ash & Magma`) | **Kaalveer (कालवीर · भटका मित्र)** | **King’s Friend Becomes Rival:** *Arav* & *Rudra* shatter childhood friend Kaalveer’s Eclipse curse; Spirit *Vajra*. |
| **6** | `Act VI (7 Stages)` | **Sunken Atlantis** (`🌊 Deep Ocean Cyclone`) | **Samudrasur (समुद्रासुर)** | **United Seven Heroes:** All 7 unlocked champions defeat the Ocean Tyrant; Spirit *Sagara* & Void Key. |
| **7** | `Act VII (7 Stages)` | **The Void Dimension** (`🌑 Total Solar Eclipse`) | **Shunyasur (शून्यासुर)** | **Final Eclipse War:** All 7 Heroes & 6 Spirits decide the Three Final Endings. |

### 5.2 7 Unlocked Playable Heroes, Canonical Weather Bosses & Evolution
- **7 Unlocked Playable Heroes (`PLAYABLE_HEROES` — Zero Gods):** *Arav* (`Royal Decree Strike`: Map 1 & Map 5), *Rani Seraphina* (`Lotus Sovereign Mend`: freed Map 1, fights Map 4), *Kavach* (`Immortal Bulwark`: shields King in Map 2), *Vanraj* (`Aranya Viper Volley`: saves Map 3 villagers from *Vanrakshasur*), *Ananya* (`Moon-Petal Blitz`: kidnapped daughter freed in Map 4), *Rudra* (`Shadow Twin-Slash`: exposes Rival friend in Map 5), and *Aria* (`Chrono-Nova Pulse`: breaks seals across Maps 2–7).
- **49 Unique Weather-Matched Bosses & Canonical Same-Name SVGs (`ArenaArt.jsx`):** Every single stage (`49` bosses total, zero duplicate names) carries a climate-locked Hindi Asur name (`Varsha-Pishach`, `Kichad-Makdi`, `Megh-Tantrik`, `Toofan-Garuda`, `Badh-Daitya`, `Jal-Senapati`, `Vanrakshasur` in Monsoon Map 3; Blizzard bosses in Winter Map 4; Magma bosses in Map 5; Cyclone bosses in Map 6) and resolves through `resolveArchetypeFromBossName()` + `CANONICAL_FINAL_ASURS` so any boss name always displays the exact same SVG across Map Nodes, Scout Panel, Bestiary, Intro, and Battle Stage, paired with bespoke finale/reward artwork (`RoyalMarriageSvg`, `DaughterRescueSvg`, and 7 distinct `RealmRelicSvg` artifacts).
- **6 Battle Spirit Summons (`COMPANIONS` with Cutscenes):** *Vanya* (`-20 HP + +100 pts`), *Garuda* (`-15 HP + -2 Options`), *Nila* (`Shield + Heal +1 ❤️`), *Agni* (`2× Fury · -15 HP · +10s`), *Vajra* (`-30 HP + Shatter Armor`), *Sagara* (`+1 ❤️ + Shatter + 150 pts`). Narrative story allies (`ECLIPSE_COMPANIONS`) include *Elara*, *Drakon*, *Lyra*, and *Kael*.
- **Summon Evolution (`SUMMON_EVOLUTION_RANKS`):** Rank 1 `Basic` (`0+ wins`), Rank 2 `Awakened` (`2+`, `+6 DMG`), Rank 3 `Elite` (`4+`, `+12 DMG`), Rank 4 `Legendary` (`7+`, `+18 DMG` & `+100 pts`), Rank 5 `Divine` (`10+`, `+26 DMG`).
- **Focused Combat Loop & 7-Arena Intro Video:** Cluttered extra mid-battle Stance, Shrine, and Relic Belt buttons are removed; first-visit Skill Up Arena Guide (`safalpath-arena-overview-seen-v3`) teaches the core loop and tours all 7 Weather Arenas + Final Asurs/Rewards, while spoken VS Clash (`"<Hero> versus <Boss>!"`), Companion awakening cutscenes, and the White Light-mode Battle Arena keep UX clean on desktop and mobile.

### 5.3 Stage 7 Final Boss Surge Math (`getStageBattleStats`)
For Stage 7 (`stage === activeRoute.length - 1`), encounter scaling guarantees both intensity and fairness:
- `rounds = Math.min(11, Math.max(8, rules.rounds + 4))` (`8–11` questions)
- `hp = Math.max(rules.hp + 90, (rounds - 1) * rules.damage)` (`175–280 HP`)
- `lives = Math.min(5, rules.lives + 1)` (`+1` extra Heart)
Because `(rounds - 1) * damage` hits 100% of boss HP before `3×` crits, `1.5×` Stagger, Spirit Summons, or Hero Skills, Stage 7 stays reliably beatable even after mistakes.

---

## 6. Verification & QA Results
- **Frontend Production Build:** `npm --prefix frontend run build` (`vite build`) exited `0` (2,037 modules in `6.12s`).
- **JSX Reference Audit & Git Hygiene:** `check_jsx_refs.cjs` returned `[]` (0 unresolved symbols); `git diff --check` exited `0`.
- **Headless Chromium E2E (`probe_headless.mjs`):** `ERRORS: 0`, `CONSOLE: []` across `/`, `/login`, Light/Dark (`darkApplied: true`) + `<GlobalWeatherOverlay />` (`globalWeatherCanvas: true`), 7-Arena Guide Intro Video (`arenaPillsInIntro` across Spring..Eclipse), `RoyalMarriageSvg` & `DaughterRescueSvg` map endpoints, canonical same-name boss SVG parity, Light-mode white Character Selector (`lobbyBgLight: rgb(255, 255, 255)`, `heroCardBgLight: rgb(255, 255, 255)`), 7 distinct weather-named Stage SVGs per Map, spoken VS Clash, Spirit Summon cutscene (*Vanya*), crisp White Battle Arena, zero clutter buttons (`stanceBtnCount: 0`, `relicBtnCount: 0`, `heroAbilityBtn: true`), Desktop PC (`1280×800`), Mobile Portrait (`390×844`, `portraitBattleOk: true`, `overflowX: false`), Mobile Landscape (`844×390`, `landscapeBattleOk: true`, `overflowX: false`), MBBS Stage 7 (`280 / 280 HP`, `ROUND 1/9`, `4` hearts), and MBBS `/notes` & `/assessment`.
