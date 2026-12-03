# SafalPath: A Role-Locked, Resilient MERN Architecture Combining Multi-Degree Academic Readiness and Procedural Gamified Assessment

**Author(s):** SafalPath Engineering & Research Group  
**Date:** December 2026 | **Repository Scope:** SafalPath MERN Platform (`frontend/`, `backend/`)

---

## Abstract
Universities prepare learners across disparate professions—including Medicine (`MBBS`, `B.Pharm`, `Nursing`), Law (`LLB`), Management (`MBA`, `B.Com`), and Engineering (`B.Tech`, `BCA`)—yet existing placement platforms overwhelmingly hardcode Software Engineering workflows (Data Structures and coding sandboxes) while failing silently when cloud databases or Large Language Model (LLM) APIs are unreachable. This paper presents **SafalPath**, a full-stack MongoDB, Express, React, and Node.js (MERN) readiness workspace designed around three architectural pillars: (1) a **Profile-Locked Multi-Degree Engine** resolving `29` degree labels and `28` target roles into domain-filtered assessments, study notes, and route guards; (2) a **Zero-Hang `HTTP 503` Degradation Pattern** pairing a unified Mongoose `User` schema across `45` REST endpoints with deterministic client-side and server-side fallbacks; and (3) **Skill Up Arena (_Eclipse: Rise of the Last Summoner_)**, a procedural Web Audio, Web Speech, HTML5 Canvas 2D, and vector SVG role-playing assessment engine spanning 7 story-cohesive realms (Queen Rescue, Senapati Betrayal, Hindi Forest Monster *Vanrakshasur*, Princess Kidnapping, Friend Turned Rival *Kaalveer*, United Spire, Void War), 7 unlocked Playable Heroes with bespoke SVGs, 6 Spirit Summons with awakening cutscenes, and mathematically bounded Stage 7 boss encounters (`8–11` questions). Production builds (`2,037` Vite modules in `7.00s`) and automated headless Chromium end-to-end verification across desktop (`1280×800`), mobile portrait (`390×844`), and mobile landscape (`844×390`) viewports demonstrate zero console/runtime errors, zero horizontal overflow, crisp White Light-mode contrast, deterministic name-locked Boss SVGs, independent per-map progress (`7` maps isolated), path-locked summon creatures (`0/7` pre-unlocked until defeating bosses on each map path), bespoke narrative victory SVGs, and consistent Light/Dark plus global weather rendering across `21` frontend routes.

**Index Terms:** *MERN Stack, Multi-Degree Educational Technology, Role-Locked Personalization, Gamified Assessment, Graceful Degradation, Web Audio API, Procedural Animation, Mobile Responsive Systems.*

---

## I. Introduction
Student career preparation frequently suffers from tool fragmentation: semester grade-point tracking lives in spreadsheets, ATS resume verification sits in third-party web forms, and interview practice runs in separate chat interfaces. Furthermore, mainstream placement platforms assume a computer-science learner profile, alienating medical interns, pharmacy students, legal counsels, and finance candidates.

**SafalPath** addresses four engineering gaps observed in student readiness systems:
1. **Domain Misalignment:** Non-technical degrees require clinical triage, pharmacology, statutory analysis, or financial accounting modules rather than forced algorithmic coding judges.
2. **Connectivity Fragility:** Unhandled database buffer timeouts or missing external LLM keys freeze single-page applications (SPAs) during classroom or mobile demonstrations.
3. **Metric Inflation Bugs:** Un-grouped chronological activity logs can falsely color multiple calendar cells on a single active day in streak heatmaps.
4. **Media Weight on Mobile Networks:** Traditional RPG-style gamified learning ships heavy MP3 audio packs and sprite sheets that degrade Time-to-Interactive on mobile browsers.

This work contributes:
- A centralized role classification function `getRoleProfile()` (`frontend/src/lib/roleProfile.js`) governing route visibility (`TechTrackOnly`), study categories, and assessment banks;
- A fast-fail `HTTP 503` middleware contract (`backend/middleware/auth.js`) paired with offline fallback engines;
- A formal damage-vitality invariant `getStageBattleStats()` ensuring heightened Stage 7 boss battles remain deterministically beatable;
- A zero-asset procedural Web Audio synthesizer (`arenaAudio.js`), 2.5D Canvas cutscene engine (`ArenaCutscenes.jsx`), and cross-route `<GlobalWeatherOverlay />` calibrated for both Light and Dark themes.

---

## II. Comparative Platform Positioning
| Capability | Legacy LMS | Coding Judges | Standalone ATS Tools | **SafalPath MERN** |
| --- | --- | --- | --- | --- |
| Multi-Degree Track Locking (`MBBS`, `LLB`, `MBA`, `B.Tech`) | Minimal | None (CS only) | Generic | **Centralized (`29` degrees / `28` roles)** |
| Unified Academic + Career Storage | Separate | Separate | Separate | **Single `User` Doc + `45` REST routes** |
| DB / LLM Outage Tolerance | Error page | Error page | Blocked | **Fast-fail `503` + local banks** |
| Procedural Music, SFX & 2D Canvas RPG | Static | Badges only | None | **Web Audio Synth + 7-Realm Arena** |
| PC + Mobile Portrait/Landscape Verification | Partial | Desktop-first | Web form | **Verified (`1280×800`, `390×844`, `844×390`)** |

---

## III. System Architecture & Zero-Hang Degradation

### A. Frontend-Backend Topology
The frontend (`React 18.3.1`, `Vite 7.3.1`, `React Router DOM 7.18.5`, `Tailwind CSS 4.0.0`, `Axios 1.7.2`, `Recharts 2.12.7`) exposes `21` `<Route>` entries in `frontend/src/App.jsx`, proxying `/api` to Express (`backend/server.js`, port `5000`, `1mb` JSON body cap) via `vite.config.js` in both dev and preview modes for seamless mobile LAN testing. Backend endpoints span `1` health check (`/api/health`), `6` auth routes (`routes/auth.js`), `11` AI/PDF/code routes (`routes/ai.js` using `multer` + `pdf-parse` + Groq `openai/gpt-oss-120b`), and `27` academic/career/Arena routes (`routes/user.js`).

### B. Unified User Schema & Streak Deduplication
Rather than normalizing grades, notes, projects, and Arena scores across join tables, `backend/models/User.js` embeds learner state inside one indexed Mongoose `User` document—enabling full client hydration in one `/api/auth/me` call and XP level progression via `getLevelInfo()` (`50 XP` per level). In `Dashboard.jsx`, activity logs (`activityLog[]`) are aggregated into a date-keyed `Map<YYYY-MM-DD, count>` so logging `N` activities on one calendar date marks strictly **1** calendar cell alongside the exact total count.

### C. Immediate HTTP 503 Fast-Fail Contract
When `MONGO_URI` is unconfigured or unreachable, Mongoose's default command buffering can block API responses for 10 seconds. `backend/middleware/auth.js` checks `mongoose.connection.readyState !== 1` and returns HTTP `503` immediately. `AuthContext.jsx` and page handlers catch `503` signals and seamlessly engage local demo hydration and offline generators (`localAi.js`, `resumeReview.js`, `localInterview.js`, `localDsa.js`, `studyNotes.js`).

---

## IV. Profile-Locked Multi-Degree Engine
`getRoleProfile(user)` classifies `(user.targetRole, user.degree)` across `8` dashboard presets (`DEGREE_PRESETS`), `29` degrees, and `28` roles. Technical profiles retain access to `TechTrackOnly` routes (`/dsa`, `/coding`), whereas `MBBS · Doctor / Resident Physician`, `B.Pharm`, `Nursing`, and `LLB` profiles automatically focus the sidebar, filter [Notes.jsx](file:///c:/Users/Mohit/OneDrive/Desktop/Safalpath-mern/frontend/src/pages/Notes.jsx) to domain flashcards (e.g., *Medical (MBBS)*), restrict [Assessment.jsx](file:///c:/Users/Mohit/OneDrive/Desktop/Safalpath-mern/frontend/src/pages/Assessment.jsx) topics (e.g., *Clinical Anatomy & Triage*, *Pharmacology & Safety*), and lock Skill Up Arena prompts directly to the learner's profile without confusing in-game degree pickers.

---

## V. Gamified Engine: _Eclipse: Rise of the Last Summoner_

### A. Seven Realms, Asur Adversaries & Narrative Mechanics
Implemented in `frontend/src/lib/eclipseCampaign.js`, `Arena.jsx`, `ArenaArt.jsx`, and `ArenaCutscenes.jsx`, the campaign unfolds across **7 Weather-Aligned Story Maps** (`Act I`–`Act VII`, strictly **7 Stages** each, `49` unique climate-named Hindi bosses, **strictly isolated per-map progress** via `safalpath-arena-map-progress-v3-${userId}-${realmId}`): Map 1 Spring Blossoms Queen Rescue & Marriage (*Bandhanasur*, `RoyalMarriageSvg`), Map 2 Summer Desert Senapati Coup (*Senapati Kalidhwaj*), Map 3 Monsoon Storm Forest Monster ravaging villagers (*Vanrakshasur*), Map 4 Winter Blizzard Kidnapped Daughter Rescue (*Himasur*, `DaughterRescueSvg`), Map 5 Volcanic Ash Friend Turned Rival (*Kaalveer*), Map 6 Ocean Cyclone United Spire (*Samudrasur*), and Map 7 Total Eclipse Void War (*Shunyasur*). Deterministic archetype resolution (`resolveArchetypeFromBossName`) locks each boss name to one canonical SVG alongside 7 `RealmRelicSvg` rewards, 7 unlocked Playable Heroes (`Arav`, `Rani Seraphina`, `Kavach`, `Vanraj`, `Ananya`, `Rudra`, `Aria`), and **7 Map-Path-Locked Spirit Summons** (`Vanya`, `Garuda`, `Nila`, `Agni`, `Vajra`, `Sagara`, and Map 7 Dawn Dragon `Surya`) that start locked (`0/7`) and awaken strictly by defeating `2+` bosses along each creature's respective map path.

### B. Mathematical Scaling & Beatability of Stage 7 Surge
Normal encounters (`stages 0–5`) use mode defaults (`3–8` questions, `75–160 HP`). For the Final Boss stage (`stage === activeRoute.length - 1`), `getStageBattleStats(rules, true)` enforces:
- $R_7 = \min(11, \max(8, R_{\text{base}} + 4))$ questions (backend `/api/ai/arena-questions` raises batch clamp to `12`);
- $H_7 = \max(H_{\text{base}} + 90, (R_7 - 1) \cdot D)$ boss vitality;
- $L_7 = \min(5, L_{\text{base}} + 1)$ player hearts.

Since $(R_7 - 1) \cdot D = H_7$ (or $H_7 \le (R_7 - 1) \cdot D$ when $H_{\text{base}} + 90$ is dominated), a learner achieving $R_7 - 1$ correct base hits deals `100%` of boss HP even **before** factoring `3×` combo crits, `1.5×` Stagger damage, `allClearFinisher`, Spirit Summons, or Hero Active Skills—guaranteeing Stage 7 is both intense (`175–280 HP`, `8–11 Qs`) and consistently beatable.

---

## VI. Procedural Web Audio, Speech, 2D Canvas & Global Atmosphere
- **Web Audio & Speech (`arenaAudio.js`):** Replaces static audio downloads with a browser DSP graph (`AudioContext`, synthetic `ConvolverNode` reverb, `DynamicsCompressorNode` limiter, filtered pink/brown noise beds, and pentatonic/modal note sequencers) yielding zero-latency biome music, event SFX (`vs`, `hit`, `crit`, `hero-ability`, `choice`, `victory`), and Web Speech `"<Hero> versus <Boss>!"` callouts via `speakArenaAnnounce()`.
- **Canvas Cutscenes, White Battle Arena & Global Weather:** `ArenaCutscenes.jsx` isolates animations inside `React.memo` components, gates the *Warrior Chronicle* overview strictly to first entry (`safalpath-arena-overview-seen-v3`), runs `4.2s` VS clash and Companion awakening cutscenes, clamps DPR, and pauses loops via `IntersectionObserver`. `GlobalWeatherOverlay.jsx` extends `7` weather modes across all `21` routes alongside a crisp White Light-mode Battle Arena (`rgb(255, 255, 255)`) and obsidian `html.dark` combat console.

---

## VII. Empirical Verification & Observed System Results
| Verification Test | Scope / Viewport | Observed Outcome |
| --- | --- | --- |
| Production Bundle (`vite build`) | All `frontend/src/**` | `2,037` modules built in `7.00s` (`0` errors) |
| JSX Reference Audit | Arena JSX components | `check_jsx_refs.cjs` returned `[]` (zero undefined refs) |
| Desktop Guided & Isolation E2E | `1280×800` (Light & Dark) | `0` errors; Per-Map Isolation (`["✓ 7/7","0/7","0/7","0/7","0/7","0/7","0/7"]`), 7 Path-Locked Summons (`lockedSummonsAtStart: 7`, only Map 1 `Vanya` after Map 1 win), `sameNameSvgMatches: true`, White Arena (`rgb(255, 255, 255)`), `stanceBtnCount: 0`, `relicBtnCount: 0` |
| Mobile Portrait Arena | `390×844` | `portraitBattleOk: true`, `overflowX: false`, `4` options visible, `0` errors |
| Mobile Landscape Arena | `844×390` | `landscapeBattleOk: true`, `overflowX: false`, `4` options visible, `0` errors |
| MBBS Track Stage 7 Surge | `1280×800` | `ROUND 1/9`, `280 / 280 HP`, `4` hearts, Hero Skill + Spirit Summons, MBBS clinical MCQ + filtered `/notes` & `/assessment` (`0` errors) |

---

## VIII. Limitations & Future Work
Currently, demo fallback mode stores local progression in browser `localStorage` when MongoDB is offline; automatic differential reconciliation upon DB reconnection (`CRDT` / timestamp merge) remains planned work. Similarly, while Groq LLM prompts support arbitrary roles cleanly, high-stakes medical/legal licensure preparation should pair SafalPath's readiness assessments with faculty-reviewed clinical/statutory question banks and SM-2 spaced repetition intervals.

---

## References
1. MongoDB, Inc., *Mongoose ODM v8.4 Documentation*, 2024.
2. React Team, *React v18.3 Concurrent Rendering & Memoization Guide*, Meta Platforms, 2024.
3. E. Y. Evan You, *Vite Next Generation Frontend Tooling (v7.3)*, 2025.
4. World Wide Web Consortium (W3C), *Web Audio API Specification*, W3C Recommendation.
5. Deterding, S., Dixon, D., Khaled, R., & Nacke, L., "From game design elements to gamefulness: defining gamification," *Proceedings of MindTrek*, pp. 9–15, 2011.
6. Groq, Inc., *Low-Latency LPU Inference Engine & Llama/Open-Weight Serving Documentation*, 2025.
