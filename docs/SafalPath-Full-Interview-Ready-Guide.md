# SafalPath — Full Interview-Ready Project & Technical Guide

**Project:** SafalPath — AI Career, Semester Prep & Gamified Learning Platform (MERN Stack)  
**Date:** 03 December 2026  
**Audience:** Technical interviews, placement panels, project viva, and portfolio walkthroughs

---

## 1. 30-Second Elevator Pitch

SafalPath is a full-stack MERN learning and placement-readiness platform built for students and early-career job seekers across technical and non-technical degree programs. It unifies semester exam planning and CGPA tracking, study notes, ATS resume analysis and A4 resume building, JD matching, personalized roadmaps, AI mock interviews with Aria, a multi-language live coding sandbox, timed assessments, and a gamified **Skill Up Arena (Safal Yatra)** with live Hero-vs-Guardian duels, power-ups, daily bounties, mystery relic chests, and cumulative + best-run leaderboards. Progress persists in MongoDB via Express REST APIs with JWT authentication, while Groq AI and a Piston-compatible code runner power live intelligence with graceful local fallbacks.

---

## 2. Architecture & Technology Stack

```text
Browser (React 18 + Vite + React Router v7 + Tailwind CSS + Recharts + Lucide)
  ├── Pages, AuthContext, Axios Request/Response Interceptors
  ├── Web Audio API (Arena SFX) + Browser SpeechSynthesis / MediaRecorder
  ├── SPA Refresh Recovery (vercel.json, netlify.toml, _redirects, 404.html)
  │
  │  HTTPS JSON / Multipart (Authorization: Bearer <7-day JWT>)
  ▼
Node.js + Express REST API (backend/server.js)
  ├── /api/health  (readiness & config status)
  ├── /api/auth    (register, login, google, forgot/reset password, /me)
  ├── /api/user    (roadmap, dsa, coding, interview, assessment, semesters, notes,
  │                 project-studio, rewards/spin, skill-arena/record|bonus|leaderboard)
  └── /api/ai      (chat, interview, transcribe, analyze-resume, roadmap, roadmap-lesson,
                    match-jd, dsa-recommend, arena-questions, coding-challenge, run-code)
        │                          │                        │
        ▼                          ▼                        ▼
MongoDB + Mongoose         Groq API (optional)      Piston-compatible Runner
(User profile, XP,         Chat & Whisper audio     JS / Python / C++ / Java
 skillArena, semesters)    with local fallbacks     with JS Worker fallback
```

### Why These Choices Fit the MVP
- **React 18 + Vite + React Router v7**: Fast client builds, protected layouts via `<Outlet />`, and clean route isolation (`/assessment` runs distraction-free without sidebar/topbar).
- **Node.js + Express + MongoDB/Mongoose**: Flexible document schema stores nested `semesters`, `notes`, `projectStudio`, `roadmap.plan`, `assessmentHistory`, `interviewHistory`, and `skillArena` stats in one atomic user profile.
- **Groq + Deterministic Local Fallbacks**: Keeps AI features responsive when `GROQ_API_KEY` is configured while preventing dead-end failures offline or during demo/practice mode.
- **Browser Print CSS + Web Audio API**: Zero-dependency A4 PDF resume export and synthesized arcade SFX without external media assets.

---

## 3. Complete Feature & Gamification Tour

| Feature Area | Key Capabilities | Files |
| --- | --- | --- |
| **Skill Up Arena (Safal Yatra)** | 7-guardian Bharat expedition (*Banraksh* to *Mahashesh*), custom illustrated SVG bosses/King/Queen/companions, 60fps Canvas video intro, biome travel mini-videos (caves/waterfalls/oceans), and Queen Rescue celebration video, 4 summonable Companion Creatures (*Vanya, Garuda, Nila, Surya*), 6 modes, 4 *Safal Shakti* power-ups, KO finishers, defeat & victory overlays, 3-star rating, Mystery Relic Chests, Daily Bounties, 6 Warrior Rank tiers, Guardian Bestiary, Web Audio SFX, Total & Best-Run leaderboards | `frontend/src/pages/Arena.jsx`, `ArenaArt.jsx`, `ArenaCutscenes.jsx`, `ArenaEnhanced.css`, `arenaAudio.js`, `backend/routes/user.js` |
| **Authentication & Session Resilience** | Username/email + password auth, bcrypt hashing, 7-day JWT, Resend password reset, Google tokeninfo sign-in, 401 auto-logout event, network/cold-start refresh persistence | `backend/routes/auth.js`, `backend/middleware/auth.js`, `frontend/src/context/AuthContext.jsx` |
| **Mobile & SPA Refresh** | Single-scroll mobile workspace, scrollable nav pills, compact Topbar, aligned horizontal quest map, plus `vercel.json`, `netlify.toml`, `_redirects`, and `404.html` SPA restore | `frontend/src/index.css`, `ArenaMobile.css`, `Topbar.jsx`, `frontend/public/404.html` |
| **Role & Degree Dashboard** | Personalized readiness gauge, streak & XP stats, 140-day activity grid, interview score trend chart, quick profile tuning | `frontend/src/pages/Dashboard.jsx`, `ReadinessCenter.jsx` |
| **Resume Analyzer & Builder** | In-memory Multer upload + `pdf-parse` text extraction, ATS checklist + AI review, 4 printable A4 resume templates (*Classic, Modern, Compact, Executive*) | `ResumeAnalyzer.jsx`, `ResumeBuilder.jsx`, `backend/utils/resumeReview.js` |
| **Semester Exam Prep & Notes** | Exam dates, 4-step prep checklist, weighted GPA (4- or 10-point), CSV export, curated study library + personal CRUD notes/snippets | `SemesterTracker.jsx`, `Notes.jsx`, `frontend/src/lib/studyNotes.js` |
| **Aria Mock Interview & Saarthi** | 5-question timed interview with TTS/STT/Whisper transcription + debrief; floating Saarthi wellbeing/study chat widget | `MockInterview.jsx`, `SaarthiChat.jsx`, `backend/routes/ai.js` |
| **Live Coding, DSA & Assessment** | Topic/company DSA recommender, 4-language coding sandbox with JS Web Worker fallback, timed protected assessment with focus warnings | `DsaRecommender.jsx`, `LiveCoding.jsx`, `Assessment.jsx` |
| **Rewards & Progression** | Daily XP spin wheel, daily/weekly quests, 19+ platform badges, 20 Arena badges, global XP & Arena leaderboards | `Rewards.jsx`, `backend/routes/user.js`, `backend/utils/weeklyChallenge.js` |

---

## 4. Deep-Dive: Engineering Highlights for Interviews

### A. Authentication, Logout & Refresh Persistence
- **Token Lifecycle**: On login/register, Express signs a 7-day JWT (`jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' })`). Axios request interceptor injects `Authorization: Bearer <token>` on every call.
- **Refresh Bug Solved**: Previously, any network error or backend cold-start timeout on `/auth/me` wiped `localStorage` and kicked the user out on refresh. Now, `AuthProvider` only clears tokens on an explicit `401 Unauthorized` response; transient network/5xx errors fall back gracefully to the cached user snapshot, while a global `safalpath:unauthorized` event logs out stale sessions cleanly.
- **Multi-User Safety on Logout**: Clicking Log out clears `safalpath_token` and `safalpath_demo_user`, resets `levelInfo`, and navigates to `/login` with `{ replace: true }`. `Arena.jsx` syncs `best`, `totalArenaPts`, and `wins` on `currentUserId` changes so switching accounts on the same phone never leaks prior local stats.

### B. Fixing SPA Refresh 404 Errors Across Hosts
- Single-page apps using `BrowserRouter` fail with HTTP 404 when a user refreshes deep routes like `/arena` or `/dashboard` on static hosts unless every path rewrites to `index.html`.
- Implemented universal coverage:
  1. `vercel.json` & `frontend/vercel.json` (`rewrites` to `/index.html`).
  2. `frontend/public/_redirects` & `frontend/netlify.toml` (`/* /index.html 200`).
  3. `frontend/public/404.html` stores the requested `pathname + search + hash` in `sessionStorage` and redirects to `/`, where an inline script in `frontend/index.html` restores the exact URL via `window.history.replaceState` before React mounts.
  4. Catch-all `<Route path="*" element={<Navigate to="/" replace />} />` in `App.jsx`.

### C. Arena Leaderboard & Gamification Engine
- **Backend Schema (`User.skillArena`)**: Tracks `bestScore`, `totalScore`, `wins`, `attempts`, `winStreak`, `bestWinStreak`, `lastScore`, `trackKey`, `lastMode`, and `lastCategory`.
- **Scoring & XP Sync**: `POST /api/user/skill-arena/record` validates all 6 modes (`classic`, `blitz`, `boss`, `daily`, `treasure`, `survival`), accumulates `totalScore`, awards SafalPath profile XP (`+25` win / `+10` battle), and returns `{ leaderboard, user, levelInfo, xpAwarded }`. `POST /api/user/skill-arena/bonus` records verified bounty & chest rewards (`1-500` pts + `15 XP`).

### D. Mobile-First Responsive Layout
- Fixed a CSS cascade conflict where desktop `height: 100vh` rules on `.workspace-sidebar` and `.workspace-content` caused double vertical scrollbars on mobile phones.
- Added horizontal touch-scrollable navigation pills, compact Topbar (`<= 480px` icon-only logout & theme toggles, visible XP chip), wrapping flex headers in Dashboard/DSA, and a `.jungle-route-scroll` container so the King and Queen markers align accurately with all 7 stops on small screens.

---

## 5. High-Probability Interview Q&A (Technical & Behavioral)

1. **Q: Walk me through how authentication works end-to-end, including page refreshes.**  
   *A:* Passwords are salted and hashed with `bcryptjs` (cost 10) on registration. Login returns a 7-day JWT stored in `localStorage` and attached via an Axios request interceptor. On refresh, `AuthProvider` calls `GET /api/auth/me` with a 10s timeout. Only a `401` response logs the user out; transient network errors preserve the session from cached profile state so slow mobile connections don't drop the user.

2. **Q: Why did refreshing `/arena` or `/dashboard` give a 404 in production, and how did you fix it?**  
   *A:* `BrowserRouter` updates the URL via the History API without requesting the server. When the user refreshes `/arena`, the static host looks for an `/arena` file and returns 404. I added rewrite rules (`vercel.json`, `netlify.toml`, `_redirects`) plus a `404.html` + `index.html` `history.replaceState` fallback and a React catch-all route.

3. **Q: How did you design the Skill Up Arena leaderboard so points always feel rewarding?**  
   *A:* Originally only `bestScore` was stored and `treasure` mode wasn't in the backend allowlist, so Treasure Hunt runs returned 400 and repeat runs below a personal best didn't move rankings. I added `treasure` and `survival` to the backend allowlist, introduced cumulative `totalScore` alongside `bestScore`, added `winStreak` tracking, synced profile XP on every battle/bounty/chest, and added Total vs. Best Run sort tabs.

4. **Q: How do you handle AI and code-execution failures gracefully?**  
   *A:* Every AI endpoint (`arena-questions`, `interview`, `chat`, `coding-challenge`, `analyze-resume`) is wrapped with deterministic local fallbacks—curated role/degree question banks, heuristic resume audits, local mentor rules, and an in-browser Web Worker JavaScript runner with a 2-second timeout—while clearly labeling `source: 'local'` vs `'groq'`.

5. **Q: How did you implement battle sound effects without external MP3 assets?**  
   *A:* Using the browser's native Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`) in `arenaAudio.js` to synthesize lightweight waveforms for hits, critical strikes, shield blocks, power-ups, victory fanfare, and defeat chords, controlled by a persisted mute toggle.

6. **Q: What security and privacy practices did you follow?**  
   *A:* All provider secrets (`JWT_SECRET`, `MONGO_URI`, `GROQ_API_KEY`, `RESEND_API_KEY`, `CODE_RUNNER_API_KEY`) live strictly on the backend. Auth routes hash passwords with `bcryptjs`, hash password reset tokens with SHA-256 before storing, strip sensitive fields with `.select('-password -passwordResetTokenHash -passwordResetExpires')`, validate inputs/enums on mutations, and keep Multer file uploads in memory only.

7. **Q: What are the known MVP boundaries you would improve next?**  
   *A:* Assessment focus controls use `visibilitychange` and fullscreen prompts (browser-level coaching deterrents, not secure proctoring); coding execution validates visible sample output rather than hidden test suites; and Arena badges/bounties could be migrated from `localStorage` into MongoDB for cross-device sync.

8. **Q: Tell me about a tricky UI/CSS bug you fixed.**  
   *A:* On mobile viewports, `.workspace-sidebar` and `.workspace-content` inherited `height: 100vh` later in the stylesheet cascade, trapping the page in nested scroll containers. Additionally, the Safal Yatra King/Queen markers used `%` positioning inside an overflowing grid, drifting off-alignment on phones. Moving mobile overrides into a clean cascade block and wrapping the 7-stop track in a `.jungle-route-scroll` container resolved both issues.

---

## 6. 3-Minute Live Demo Script

1. **Landing & Auth (30s)**: Show Landing page, log in (or register with role + degree), refresh `/dashboard` to prove SPA routing and session persistence.
2. **Dashboard & Readiness (30s)**: Show personalized Readiness Score, Semester Exam Prep / CGPA link, and mobile responsive view.
3. **Skill Up Arena — Safal Yatra (60s)**: Open Arena, show Warrior Rank & Daily Bounties, open Bestiary, enter a battle, use *Fury 2×* / *Shield*, trigger hero-to-guardian projectiles, KO finisher, 3-star victory modal, Mystery Relic Chest, and verify updated Total Points & XP in the Leaderboard + Topbar.
4. **Aria Mock Interview & Live Coding (30s)**: Highlight Aria's role-specific questions + feedback and the multi-language compiler.
5. **Logout & Mobile Check (30s)**: Click Log out in the Topbar, confirm redirect to `/login` and protected route guard on `/arena`.
