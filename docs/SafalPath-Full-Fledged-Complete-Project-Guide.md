# SafalPath MERN — Full-Fledged Complete Project Guide

**Academic Readiness, Placement Preparation & Gamified Career Copilot**  
**Prepared:** December 3, 2026 | **Stack:** MongoDB · Express 4 · React 18 · Vite 7 · Node.js

---

## 1. Executive Summary

**SafalPath** is an end-to-end MERN platform designed for university students and job-seekers across technical and non-technical degree programs. It unifies semester academics (GPA/CGPA calculation, exam date tracking, notes/snippets) with career readiness tools (ATS Resume Analyzer, Resume Builder, Job Boards, JD Matcher, Career Roadmap, Aria Mock Interviews, Integrity-Tracked Assessments, DSA Recommender, Live Coding Arena, Readiness Center, Project Studio, Saarthi Assistant, and **Skill Up Arena**).

Key engineering characteristics:
- **Role-Aware Personalization:** `TechTrackOnly` routing and `getRoleProfile()` adapt dashboard quick actions, interview questions, roadmaps, and Skill Up Arena prompts to the learner's `targetRole` and `degree`.
- **Graceful Offline / Demo Continuity:** When `MONGO_URI` or `GROQ_API_KEY` is unavailable, backend auth middleware returns structured `503` signals and clients seamlessly fall back to demo sessions, local AI heuristics (`localAi.js`, `localInterview.js`, `localDsa.js`), and local leaderboard storage.
- **Responsive Desktop & Mobile UX:** Tuned across PC widescreen, mobile portrait (`390×844`), and mobile landscape (`844×390`) viewports, including LAN `/api` proxying in Vite (`vite.config.js`) and GPU/Canvas frame caps (`IntersectionObserver`, capped DPR).

---

## 2. System Architecture & Technology Stack

### 2.1 Core Stack
| Layer | Technologies Used |
| --- | --- |
| **Frontend** | React 18.3, Vite 7.3, React Router v7, Tailwind CSS v4 (`@tailwindcss/vite`), Axios 1.7, Recharts 2.12, Lucide React |
| **Backend** | Node.js, Express 4.19, Mongoose 8.4, JSON Web Tokens (`jsonwebtoken` 9.0), `bcryptjs` 2.4, `multer` 1.4, `pdf-parse` 1.1 |
| **Database** | MongoDB with unified `User` document schema (`backend/models/User.js`) |
| **AI & Execution** | Groq API (`openai/gpt-oss-120b` default), Piston-compatible external code runner (with local JS fallback) |
| **Styling & Visuals** | Modular CSS + Tailwind utilities, custom multi-layered SVG artwork (`ArenaArt.jsx`), HTML5 2D Canvas particles (`ArenaCutscenes.jsx`), Web Audio synth (`arenaAudio.js`) |

### 2.2 High-Level Request Flow
```text
React Pages & AuthContext (Browser / Mobile LAN via Vite /api proxy)
        │  JSON / multipart HTTP + Bearer JWT
        ▼
Express Server (backend/server.js :5000)
  ├── /api/auth/*  ──► Registration, Login, Google OAuth, Password Reset, /me
  ├── /api/user/*  ──► Auth Middleware (503 fast-fail if DB disconnected) ──► MongoDB User Doc
  └── /api/ai/*    ──► Groq Chat / Interview / Resume / Arena Qs / Coding (with local fallbacks)
```

---

## 3. Complete Application Routes (Frontend)

| Route | Page Component | Purpose |
| --- | --- | --- |
| `/` | `Landing.jsx` | Public marketing/intro landing page with light/dark theme toggle |
| `/login`, `/register`, `/forgot-password` | `AuthPage.jsx`, `ForgotPassword.jsx` | Credential & demo/reset entry points |
| `/dashboard` | `Dashboard.jsx` | Career readiness index, 140-day single-cell-per-date streak heatmap, GPA summary, interview trend chart, role preferences |
| `/resume`, `/resume-builder` | `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx` | PDF/text ATS analysis & printable one-page resume editor |
| `/jobs`, `/jd-matcher` | `JobBoards.jsx`, `JdMatcher.jsx` | Job discovery links and role JD skill-gap matching |
| `/roadmap`, `/project-studio` | `Roadmap.jsx`, `ProjectStudio.jsx` | Weekly skill plan with Island Quest & milestone project tracker |
| `/interview`, `/assessment` | `MockInterview.jsx`, `Assessment.jsx` | Voice/text Aria interview simulation & proctored timed tests |
| `/dsa`, `/coding` | `DsaRecommender.jsx`, `LiveCoding.jsx` | Technical-track (`TechTrackOnly`) DSA recommender & live code sandbox |
| `/notes`, `/semester` | `Notes.jsx`, `SemesterTracker.jsx` | Subject notes/snippets & semester credits/GPA calculator |
| `/readiness`, `/rewards` | `ReadinessCenter.jsx`, `Rewards.jsx` | Holistic placement readiness report, XP levels, daily spin & badges |
| `/arena` | `Arena.jsx` | **Skill Up Arena**: 6 Fantasy Atlas realms, 4 Playable Heroes, cutscenes, Final Boss Surge, rankings |

---

## 4. Skill Up Arena — Deep Architecture

### 4.1 Guided Entry & Cutscene Flow
1. **First-Time Arena Overview (`type="overview"`):** Introduces the 6 Fantasy Realms, Playable Hero roster, and Arena Master rankings (`13.5s` paced cinematic with `Select World Map` action).
2. **Fantasy Atlas Modal (`FANTASY_ATLAS_MAPS`):** Interactive map picker + carousel allowing selection across 6 completely distinct storylines and weather simulations.
3. **Story Intro & Map March (`type="intro"`, `mapMarch`, `type="travel"`):** Each stage fight marches the chosen hero across the 7-stop route, plays a slower eased-stride duel intro (`12s` / `6.4s`, skippable anytime), and launches the battle HUD.
4. **Live Weather Engine (`ArenaCutscenes.jsx`):** Renders real-time canvas/CSS atmospheres:
   - `spring` (Cherry Blossoms) · `summer` (Heatwave Shimmer) · `winter` (Subzero Snowfall)
   - `mountains` (Alpine Wind & Spars) · `storm` (Monsoon Rain & Lightning) · `eclipse` (Solar Eclipse Corona)

### 4.2 The Six Fantasy Atlas Realms
| Realm | Season / Weather | Storyline & Mission | Final Boss | Relic / Objective |
| --- | --- | --- | --- | --- |
| **Big River Kingdom** | Spring Blossoms | Royal Spring Crusade — Save & Marry the Queen | Mahashesh | Queen Rescue (`Shahi Vivah`) |
| **Desert Crossing** | Summer Heatwave | Heist of the Oasis Sun-Prism | Sand-Emperor Vritra | Sun-Prism Crystal |
| **Rangers of the North** | Winter Snowfall | Light the Seven Extinguished Aurora Beacons | Glacial Wraith Him-Yaksh | Aurora Beacon Flame |
| **Dwarvish Iron Roads** | High Mountains | Restart the Chained Heart-Forge of Kazad-Peak | Forgelord Loha-Asura | Runic Heart-Anvil |
| **Kimble Imperial City** | Monsoon Siege | Break the Monsoon Mutiny at Kimble Harbour | Rogue Admiral Kaelen | Harbour Warning Bell |
| **Eclipse Wastelands** | Solar Eclipse | Repair the Shattered Sundial of Dawn | Void Titan Emperor Vaitar | Cosmic Sundial |

### 4.3 Playable Character Roster & Active Abilities (`PLAYABLE_HEROES`)
- **Arav (Sovereign Blade):** *Royal Decree Strike* — `30 DMG`, `-1 Boss Armor`, `+10s` round clock.
- **Aria (Astral Sage):** *Chrono-Nova Pulse* — Removes `2` wrong options, `+12s` clock, `20 DMG`.
- **Rudra (Crimson Striker):** *Shadow Twin-Slash* — Grants `2× Fury`, `+15` next strike bonus, `25 DMG`.
- **Kavach (Iron Sentinel):** *Immortal Bulwark* — Restores `+1 ❤️` Heart, activates Aegis Shield, `15 DMG`.

### 4.4 Stage 7 Final Boss Surge Scaling (`getStageBattleStats`)
Normal stages (`0–5`) follow standard mode rules (`3–8` questions, `75–160 HP`). Stage 7 (`stage === activeRoute.length - 1`) activates **Final Boss Surge** while guaranteeing beatability:
- **Scaled Question Count:** `rounds = Math.min(11, Math.max(8, rules.rounds + 4))` (`8` Arcade · `9` Scenarios/Rivalry · `10` Speed · `11` Gauntlet/Endless), matched by backend `/api/ai/arena-questions` upper clamp raised to `12`.
- **Scaled Boss HP:** `hp = Math.max(rules.hp + 90, (rounds - 1) * rules.damage)` (`175 HP` Arcade · `280 HP` Scenarios · `225 HP` Speed · `250 HP` Gauntlet).
- **Survivability & Guaranteed Beatable Math:** Grants `+1` bonus Heart (`Math.min(5, rules.lives + 1)`), and sets raw non-bonus lethal damage to `(rounds - 1) * damage`. Combined with `allClearFinisher`, `3×` combo crits, `1.5×` Stagger vulnerability, Spirit Summons, and Hero Abilities, players can defeat Stage 7 cleanly even after `1–2` mistakes.

---

## 5. Backend REST API Reference

### 5.1 Health & Authentication (`/api/health`, `/api/auth/*`)
- `GET /api/health` — Reports DB connectivity, Groq model config, code runner, and mail/OAuth flags.
- `POST /api/auth/register` | `POST /api/auth/login` | `POST /api/auth/google` — Auth & JWT issuance.
- `POST /api/auth/forgot-password` | `POST /api/auth/reset-password` | `GET /api/auth/me` — Recovery & profile hydration.

### 5.2 AI Endpoints (`/api/ai/*`, JWT Protected)
- `POST /api/ai/chat`, `/interview`, `/transcribe` — Saarthi mentor, Aria interviews & Whisper audio transcription.
- `POST /api/ai/analyze-resume` (Multer PDF upload), `/match-jd`, `/roadmap`, `/roadmap-lesson`, `/dsa-recommend`.
- `POST /api/ai/arena-questions` — Generates `3–12` role/mode-tailored MCQs via Groq with local question-bank fallback.
- `POST /api/ai/coding-challenge`, `/run-code` — Challenge synthesizer & sandbox execution.

### 5.3 User Progress & Arena Endpoints (`/api/user/*`, JWT Protected)
- `PUT /api/user/profile/preferences`, `/profile/avatar`, `/resume-draft`
- `GET|PUT /api/user/semesters`, `GET|POST|PUT|DELETE /api/user/notes`
- `GET|POST|PUT|DELETE /api/user/project-studio` (+ milestone toggles), `/roadmap/toggle`, `/roadmap/final-boss`, `/roadmap/side-quest`
- `POST /api/user/dsa/solve`, `/interview/complete`, `/coding/complete`, `/assessment/complete`, `/rewards/spin`
- `POST /api/user/skill-arena/record`, `/skill-arena/bonus`, `GET /api/user/skill-arena/leaderboard`, `GET /api/user/leaderboard`

---

## 6. MongoDB Data Model (`backend/models/User.js`)
The single rich `User` schema minimizes cross-collection joins and stores:
- **Identity & Career:** `name`, `username`, `email`, hashed `password`, `targetRole`, `degree`, `avatar`.
- **Academics & Prep:** `semesters` (terms, credits, grade points, exam dates, topics, revision plans), `notes`, `resumeText`, `resumeDraft`, `atsScore`, `skills`, `missingSkills`.
- **Gamification & Streaks:** `xp`, `getLevelInfo()` (`Fresher` → `Placement Ready` at 50 XP/level), `streak` (`current`, `best`, `lastActiveDate`), `badges`, `activityLog` (deduplicated per `YYYY-MM-DD` on Dashboard heatmap), `dailyQuests`, `weeklyChallenges`.
- **Skill Arena Stats:** `skillArena` (`bestScore`, `totalScore`, `wins`, `attempts`, `winStreak`, `bestWinStreak`, `trackKey`, `lastMode`, `lastCategory`).

---

## 7. Security, Performance & Verification Summary
1. **Authentication & Secrets:** Passwords hashed with `bcryptjs`; routes guarded by JWT middleware (`backend/middleware/auth.js`) stripping `password` and reset token fields from projections. Secrets live only in `backend/.env`.
2. **Dashboard Streak Heatmap Fix:** Replaced per-activity filtering with a date-keyed `Map` (`YYYY-MM-DD`) so multiple logged activities on the same date light up strictly **1 calendar cell** while displaying total activity count.
3. **Mobile & Canvas Performance:** Disabled expensive `backdrop-filter: blur()` below `980px`, capped pixel density on mobile `ArenaCutscenes` canvases, paused off-screen canvas RAF loops via `IntersectionObserver`, and configured `/api` Vite dev/preview proxy for mobile LAN access.
4. **Verified Checks:** Production Vite build (`vite build`), `node --check` backend syntax verification, JSX reference audit, `git diff --check`, and headless Chromium E2E checks across Desktop (`1280×800`), Mobile Portrait (`390×844`), Mobile Landscape (`844×390`), and Stage 7 Final Boss encounters (`0` runtime/console errors).
