# SafalPath - Technical Interview and Project Guide

**Project:** SafalPath - one learning workspace for semester preparation and career readiness  
**Guide snapshot:** 03 December 2026  
**Audience:** project viva, internship interview, portfolio review, and developer handoff

> This guide describes the implementation found in this repository snapshot. “Available in the UI” does not mean every optional provider is configured. A successful frontend build and source inspection cannot guarantee a zero-error production deployment; use the readiness checklist and validate against a configured backend before presenting a live demo.

## Quick contents

1. Elevator pitch and problem
2. Architecture and technology choices
3. Repository map and request lifecycle
4. Authentication, sessions, and profile data
5. Role and degree-aware dashboard
6. Resume analysis, resume builder, and job matching
7. Semester exam prep, GPA, revision calendar, and notes
8. Roadmap, skill tree, island quest, and rewards
9. Project Studio
10. Live coding and DSA practice
11. Timed assessment and focus controls
12. Aria mock interviews and Saarthi assistant
13. API route catalog
14. Error handling, fallbacks, security, and known limits
15. Local setup, environment variables, Git, and deployment
16. Demo script, interview questions, and release checklist

## 1. Elevator pitch

SafalPath is a MERN-style student and early-career learning platform. It connects semester preparation, subject notes, projects, coding practice, interview preparation, and job-readiness tools in one account. A learner chooses a degree path and a target role; the dashboard, roadmap, assessment categories, lesson examples, and suggested work use that profile.

### The problem

Students often track exam dates in one place, grades in another, and placement preparation in separate tools. This can make the next useful action unclear. SafalPath puts those activities in a shared progression: plan a course revision session, learn a role skill, practise it, record project evidence, and present that evidence in a resume or interview.

### Users and product boundaries

- Undergraduate and postgraduate learners across technical, business, science, design, research, teaching, and humanities paths.
- Early-career applicants who need a resume, practice plan, coding exercise, or interview rehearsal.
- Educators or reviewers who want a walkthrough of the learning and persistence flow.

SafalPath is a coaching and practice MVP. Its assessment focus controls are browser-level deterrents, not secure remote proctoring. Resume scores and AI feedback are guidance, not employer decisions or guaranteed results.

## 2. Architecture and technology choices

```text
React single-page application (Vite)
  React Router pages | AuthContext | Axios client | local helper libraries
                  |
                  | JSON or multipart HTTP; Authorization: Bearer <JWT>
                  v
Node.js + Express REST API
  auth routes | AI routes | user/progress routes | JWT middleware
       |                     |                    |
       v                     v                    v
MongoDB + Mongoose     Groq API (optional)   Piston-compatible runner
profiles and progress  chat / generation /   remote code execution
                       transcription
```

### Technologies in this codebase

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18, Vite 7, JavaScript, CSS | Component UI, development server, production bundling, theme and responsive presentation |
| Navigation | React Router 7 | Public and protected page routes, route navigation, assessment route shell |
| HTTP | Axios 1 | API requests, JWT request interceptor, selected local fallback responses |
| UI helpers | lucide-react, Recharts | Icons and dashboard charts |
| Backend | Node.js, Express 4 | REST API, request handling, auth and feature routes |
| Persistence | MongoDB, Mongoose 8 | User model and nested feature records |
| Authentication | bcryptjs, jsonwebtoken | Password hashing and seven-day signed bearer tokens |
| Upload parsing | Multer memory storage, pdf-parse | In-memory PDF/text and interview-audio uploads |
| AI | Groq-compatible Chat Completions and transcription HTTP APIs | Saarthi, Aria, resume analysis, roadmap lessons and generation when configured |
| Compiler | Configurable Piston-compatible HTTP runner | Run JavaScript, Python, C++, or Java sample programs when configured |
| Export | Browser Blob downloads and print styles | Notes, CSV, project summaries, and print-to-PDF resumes |

Versions above are from `frontend/package.json` and `backend/package.json`; there is no root script orchestrating both applications. The backend uses CommonJS modules; the Vite frontend uses ES modules and JSX.

### Why this split works for the MVP

- React keeps interactive form, editor, progress, and timer state close to each feature page.
- Express groups application operations behind `/api/auth`, `/api/ai`, and `/api/user` routes.
- MongoDB's document model maps naturally to a learner's profile, semesters, roadmap, notes, projects, rewards, and activity history.
- Optional provider calls stay on the server, which keeps Groq and code-runner credentials out of the browser bundle.
- Local helper content can keep selected practice screens usable when a model is not configured, while the app labels or reports those limits.

## 3. Repository map and code responsibilities

```text
backend/
  server.js                  Express app, JSON body size, CORS, MongoDB, health and route mounts
  middleware/auth.js         Bearer JWT verification, user lookup, daily quest rollover
  models/User.js             Profile, resume, semester, roadmap, project, note, and reward schema
  routes/auth.js             Register, password login, optional Google login, reset, current user
  routes/ai.js               Mentor, interview, transcript, resume, roadmap, DSA, compiler routes
  routes/user.js             Protected profile, semester, note, project, roadmap, and reward updates
  utils/localAi.js           Local interview and study/career mentor replies
  utils/resumeReview.js      Deterministic resume audit and local analysis
  utils/streak.js            Distinct-day activity streak calculation
  utils/weeklyChallenge.js   Weekly challenge idempotency and XP
  utils/islandSideQuest.js   Deterministic role/degree-specific daily side quest

frontend/src/
  App.jsx                    Router, auth provider, workspace shell, assessment shell handling
  context/AuthContext.jsx    Shared user/session state, Axios, local practice fallback handlers
  components/                Sidebar, top bar, Aria avatar, Saarthi assistant, celebration
  pages/                     Dashboard, semester, notes, roadmap, project, resume, coding, etc.
  lib/                       Local challenges, interview helpers, study note library, side-quest helper
  index.css                  Theme tokens, responsive layout, animations, reduced-motion overrides
```

### Request and persistence lifecycle

1. A page calls the exported `API` Axios instance with a relative path such as `/user/semesters`.
2. The request interceptor reads `safalpath_token` from local storage and adds an `Authorization: Bearer ...` header when available.
3. Express mounts the route group under `/api`. Protected handlers use the `auth` middleware.
4. Middleware verifies the JWT with `JWT_SECRET`, fetches the Mongo user while excluding password and reset-token fields, applies daily quest rollover, then attaches `req.user`.
5. A mutation validates input, updates a Mongoose user document, calls `save()`, and returns the updated user and derived level data when the UI needs to synchronize.
6. `AuthContext.syncUser(...)` updates React's shared user state; a subsequent refresh obtains the account from `/auth/me`.

Example request handling pattern:

```js
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(decoded.id)
  .select('-password -passwordResetTokenHash -passwordResetExpires');
req.user = user;
next();
```

## 4. Authentication, sessions, and profile data

### Registration and login

- Email is trimmed, lowercased, and validated for a local part, `@`, and a domain.
- Username must be 3-20 characters, begin and end with a letter or number, and use only letters, numbers, dots, or underscores.
- Password policy is 8-128 characters and requires uppercase, lowercase, a digit, and a symbol.
- Passwords are stored as bcrypt hashes, using 10 salt rounds.
- Login accepts an email address or username and compares the submitted password to the hash.
- The backend signs a JWT containing the user id with a seven-day expiry. The frontend stores it and loads the profile after refresh.

```js
const validPassword = (value) => typeof value === 'string'
  && value.length >= 8 && value.length <= 128
  && /[a-z]/.test(value) && /[A-Z]/.test(value)
  && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET,
  { expiresIn: '7d' });
```

### Password reset and optional Google sign-in

- Forgot-password requires a syntactically valid email and backend settings `RESEND_API_KEY`, `MAIL_FROM`, and `FRONTEND_URL`.
- Reset tokens are random, stored as SHA-256 hashes, and expire after 30 minutes. The reset route validates the same password policy and clears token fields after success.
- Google is an optional sign-in method for an existing SafalPath account. The server verifies the credential's audience, issuer, verified email, and expiration. It does not create a new account from Google.

### Identity and failure limits

- Protected pages redirect to `/login` when no authenticated user is available.
- Assessment uses a focused shell without the workspace sidebar; it still requires the same protected account.
- Offline demo/local storage is a selected practice fallback when requests fail; it is not a real account, database sync, or substitute for backend auth.
- `localStorage` bearer-token storage has XSS exposure risk. A production hardening pass should assess HttpOnly secure cookies or another session design, CSRF strategy, rate limiting, and safe DTO consistency.

## 5. Profile-aware dashboard and learning paths

The user profile stores `degree` and `targetRole`. Those values are passed into roadmap generation, lesson generation, assistant prompts, assessment category filtering, and skill-tree labels/actions. The navigation hides technical-only DSA/coding links for nontechnical target roles, while the assessment supports broader category banks.

The profile is a personalization input, not an academic catalog: learners enter their actual subjects and exam dates themselves. The system should not be described as knowing an institution's official curriculum unless the user provides that content.

## 6. Resume and job-readiness workflow

### Resume analyzer

1. The signed-in learner pastes resume text or uploads a PDF/TXT within the upload size limit.
2. Multer holds uploaded bytes in memory. `pdf-parse` extracts selectable text from PDF. Empty/scanned PDF text is rejected with a request to use OCR or paste text.
3. With Groq, the route asks for structured role-specific findings and a rewrite that preserves facts rather than inventing details.
4. If generation fails, `localResumeAnalysis(...)` and `auditResume(...)` provide deterministic checks. The response returns `aiMode` so the UI can distinguish the mode.
5. Resume text, rewrite, target role, skills, gaps, and score are saved to the user record.

### Resume builder

The builder edits full name, email, location, target title, summary, multiple skills, experience entries, projects, and education. Fields are saved in `resumeDraft`. Multiple entries are entered one per line. Template selection updates the preview; download/print uses browser-generated HTML and print CSS for an A4 resume. Long content may be scaled to fit one page, so the user should inspect the downloaded/printed result and keep details concise. Review every generated sentence for factual accuracy.

### Job-description matcher and job boards

The matcher compares role-description terms with saved resume content, then presents overlaps and missing keywords. Job board results open external job sites; this app does not scrape their inventory or submit applications. A job match is a heuristic or AI suggestion, not a hiring prediction.

## 7. Semester exams, GPA, revision calendar, and notes

### Semester records

The learner can add multiple semesters, each with a 4-point or 10-point scale and multiple subjects. A subject may have a course name, credits, grade points, exam date, syllabus topics, a four-step preparation checklist, and a revision plan. Grades and credits can remain blank while exam preparation is underway.

### GPA calculation

For courses with both a valid positive credit count and a grade point:

```text
weighted GPA = sum(course credits * course grade points) / sum(course credits)
```

When mixing scales, the interface converts records to a 10-point display scale before calculating the cumulative estimate. This is not an official transcript conversion; follow the institution's policy.

### Revision calendar

The course-level study-plan generator splits listed topics into review and recall tasks, schedules them between today and the exam date, and adds a final practice-paper task. The revision agenda aggregates unfinished items across semesters, sorts them by date, highlights overdue work, and lets the learner mark a task complete from the shared view. The learner then saves the semester plan to persist that change.

### Subject and personal notes

- `frontend/src/lib/studyNotes.js` contains starter study-note records and categories.
- Search filters starter notes and personal notes/snippets by subject, title, content, and tag.
- Starter notes can be downloaded or copied into the signed-in user's saved notes.
- Personal notes support create, read, update, delete, tags, and types: full note, snippet, code, and formula/flashcard.
- Markdown/text downloads are produced in the browser; note content is persisted through the protected notes API.
- Semester subject links prefill the notes search, connecting exam planning to reference material.

## 8. Roadmap, skill tree, island quest, and rewards

### Weekly roadmap

Roadmap generation accepts target role, degree, focus, semester context, week count, and study time. The AI route asks for structured week/task JSON; a local plan is used if provider generation is unavailable. Each task opens an Aria mini-lesson with an objective, explanation, steps, example, practice prompt, and check question. Task completion updates roadmap state, awards XP once per task, adds badges at thresholds, and saves activity.

### Skill tree

The visual Learn / Practise / Create / Launch branches route to semester prep, assessment or coding, Project Studio, and resume building. Their completion indicators are derived from current user progress fields; there is no separate skill-tree database object. Use this distinction in a project interview.

### Island adventure

- Roadmap weeks are rendered as islands on the animated ocean map. Completing prior weeks unlocks later islands.
- Monster names, island names, and the final boss vary by Semester, Placement, or Balanced focus.
- The final island shows the dragon and queen. Once roadmap tasks are done, the learner submits a reflection to complete the rescue challenge and claim available XP/badge rewards.
- Chapter text progresses with roadmap completion. Boat appearance upgrades at quest-level thresholds.
- A daily role/degree-specific side quest is deterministically selected from a small set for the UTC date and user id. It awards 20 XP once per day after a 20-1,000 character reflection; the Side Quest Hero badge is awarded after five completions.
- “Continue your journey” scrolls to the first incomplete lesson, or the final rescue when all roadmap tasks are complete.

### XP and streak rules

The backend `recordDailyActivity(user)` updates a streak only when the UTC date differs from the user's last active date. Several actions in one day still count as one active day. Weekly challenge completion stores a week key and challenge id to prevent repeat XP for that challenge within the same week. Level is derived from XP (50 XP per level), while the title list is capped at the last title.

Representative milestone code:

```js
if (milestone.done && !milestone.xpAwarded) {
  milestone.xpAwarded = true;
  req.user.xp += 10;
  recordDailyActivity(req.user);
}
```

## 9. Project Studio

Project Studio turns a course assignment, portfolio idea, business case, research question, or practical into a plan with milestones.

1. Create a title and problem statement; add skills/tools and a target role.
2. Edit starter milestones for problem definition, solution planning, first build, and testing/evidence.
3. Toggle milestones; each first completion awards 10 XP, and five completed milestones unlock the Project Builder badge.
4. Record an outcome, learning, measure, or finished-work link as project evidence.
5. Add a generated project summary to the resume builder or download a text summary.
6. Project records, milestones, and evidence are saved under the authenticated user; local demo mode has its own fallback response path.

Core routes: `GET /api/user/project-studio`, `POST /api/user/project-studio`, `PUT /api/user/project-studio/:projectId`, `POST /api/user/project-studio/:projectId/milestones/:milestoneIdx/toggle`, and `DELETE /api/user/project-studio/:projectId`.

## 10. DSA practice and live coding

### Challenge generation

The Arena accepts topic and difficulty. The AI challenge route requests one original LeetCode-style problem and starter programs for JavaScript, Python, C++, and Java. It sends recent titles and a variation seed to reduce repeats. Local fallback uses `frontend/src/lib/localChallenges.js` when the API cannot generate a problem. The user can regenerate, choose language, edit starter code, add stdin, and run the sample.

### Compiler and output check

The backend validates the selected language and nonempty code, then forwards source to the configured Piston-compatible service. It returns stdout, stderr, exit code, an optional coach review, and whether the last nonempty output line exactly matches the visible expected output.

```js
const runtimes = {
  javascript: ['javascript', '18.15.0'],
  python: ['python', '3.10.0'],
  cpp: ['c++', '10.2.0'],
  java: ['java', '15.0.2']
};
```

If the API is unreachable, local browser execution is JavaScript-only, uses a Web Worker and a two-second timeout, and should be considered a practice fallback. Remote multi-language execution requires a backend runner key. A passing visible sample is not hidden-test correctness and the external runner is not a sandbox owned by SafalPath.

The user can submit a passing sample to record completion. The server awards coding XP once for the daily coding quest reset. Submission records practice progress; it is not proof of an optimal or fully correct algorithm.

## 11. Assessment and focus mode

- Assessment categories include technical and nontechnical learning paths; category selection is filtered using degree/target role.
- Standard category banks contain five multiple-choice questions. The coding category includes a compiler-backed palindrome task in its five-question set.
- A ten-minute countdown submits the score when time expires.
- The page runs as a focused screen without the normal sidebar. Fullscreen is requested at start; the page counts tab visibility/fullscreen exits and blocks some clipboard/context-menu actions.
- Three focus warnings end the attempt. Coding question must pass the sample before final submission.
- Results show score, XP if awarded, and an answer review. Completion is saved through `/api/user/assessment/complete`.
- Browser restrictions are best-effort, not secure proctoring. Users can use another device, browser behavior varies, and no camera monitoring is presented as guaranteed surveillance.

## 12. Aria mock interview and Saarthi assistant

### Aria interview workflow

1. Choose a role and one of the supported round types (role skills, experience/projects, behavioral, situational, technical problem solving, or core systems).
2. Aria asks a focused question. There are five questions per round and up to five minutes per answer.
3. The learner types an answer, uses browser dictation, or records audio for backend transcription if configured.
4. The interview endpoint uses the recent conversation and, only for the experience/projects round, may use saved resume text. It rejects repeated/unsuitable question candidates by using a local fallback question.
5. Feedback includes a bounded score and specific improvement. On completion, the client records the interview result and eligible XP.

Speech synthesis is browser-side. Camera preview in the interview flow is local UI; it is not an online proctor. Audio recording is uploaded to the transcription endpoint when that option is used and Groq is configured. Inform demo users about external provider processing.

### Saarthi

Saarthi's `/api/ai/chat` prompt receives a limited profile/semester context and asks for practical academic, study, career, and calm wellbeing support. If Groq is unavailable, local rules in `localMentorReply(...)` respond to supported common queries. It should not diagnose or prescribe mental-health treatment; serious/persistent distress should be directed to trusted or qualified support, and immediate danger needs emergency help.

## 13. API route catalog

All paths below are under `/api`; auth routes for register, login, Google, forgot password, and reset password are public. Other routes shown require a bearer token unless otherwise marked.

| Group | Method and path | Purpose |
|---|---|---|
| Health | `GET /health` (public) | API status, Mongo connection, presence of provider configuration |
| Auth | `POST /auth/register` (public) | Create email/password account; return token and public user data |
| Auth | `POST /auth/login` (public) | Login by email or username |
| Auth | `POST /auth/google` (public, optional) | Sign in to an existing account after Google credential verification |
| Auth | `POST /auth/forgot-password`, `POST /auth/reset-password` (public) | Email a reset link; validate one-time expiring reset token |
| Auth | `GET /auth/me` | Load current user profile |
| AI | `POST /ai/chat` | Saarthi response |
| AI | `POST /ai/interview`, `POST /ai/transcribe` | Aria interview question/evaluation and audio transcription |
| AI | `POST /ai/analyze-resume`, `POST /ai/match-jd` | Resume analysis and job-description matching |
| AI | `POST /ai/roadmap`, `POST /ai/roadmap-lesson` | Build a weekly path and mini-lesson |
| AI | `POST /ai/dsa-recommend`, `POST /ai/coding-challenge` | DSA recommendations and generated challenge |
| AI | `POST /ai/run-code` | Run one program through configured runner; compare sample output |
| User | `POST /user/roadmap/toggle`, `POST /user/roadmap/final-boss` | Complete a roadmap lesson or final rescue reflection |
| User | `GET /user/roadmap/side-quest`, `POST /user/roadmap/side-quest/complete` | Retrieve and complete the daily island challenge |
| User | `GET/POST /user/project-studio` | List/create projects |
| User | `PUT/DELETE /user/project-studio/:projectId` | Update evidence or remove a project |
| User | `POST /user/project-studio/:projectId/milestones/:milestoneIdx/toggle` | Toggle milestone and award first-completion XP |
| User | `POST /user/dsa/solve`, `/user/coding/complete`, `/user/interview/complete`, `/user/assessment/complete` | Record learning outcomes and eligible XP/badges |
| User | `GET/PUT /user/semesters` | Read/write semester, course, exam, plan, credit, and grade records |
| User | `GET/POST /user/notes`, `PUT/DELETE /user/notes/:noteId` | Notes and snippet CRUD |
| User | `PUT /user/profile/preferences`, `PUT /user/profile/avatar` | Update role/degree or avatar |
| User | `PUT /user/resume-draft` | Persist resume builder fields |
| User | `POST /user/rewards/spin`, `GET /user/leaderboard` | Daily spin reward and leaderboard |

## 14. Error handling, fallbacks, security, and MVP limits

### Fallback behavior

- Local Saarthi and Aria helpers cover a subset of situations when AI generation fails.
- Resume analysis can fall back to deterministic checks and labels the mode.
- Roadmap generation and lessons have local fallback implementations.
- Challenge generation has a local challenge bank.
- JavaScript can run in a browser worker for selected offline cases. Python/C++/Java need the configured server-side runner.
- A configured value in `/api/health` means a key exists, not that the provider accepts it, has quota, or is reachable.

### Security and trust boundaries

- Passwords are bcrypt hashes. Reset tokens are stored hashed and expire.
- Auth middleware excludes secret fields from the loaded document; auth responses use a `publicUser` helper that removes password and reset token values.
- AI and compiler secrets are backend-only. `VITE_` variables are bundled into public frontend JavaScript and must not contain secrets.
- CORS currently uses Express's broad `cors()` default. Production should restrict allowed origins.
- Uploaded files use memory storage and size limits; check provider data terms and avoid unnecessary retention.
- Code is sent to an external code runner. Do not describe it as an internal hardened sandbox.
- Browser fullscreen, tab-focus, and clipboard restrictions can be bypassed and are not exam security guarantees.
- Add rate limits, stricter schema validation, safe data serialization review, XSS/session protections, privacy retention rules, and abuse handling before a public production launch.

### What “working” means in this guide

The frontend production bundle and Node syntax can be checked locally; those checks do not prove Mongo credentials, OAuth origins, mail delivery, provider quota, deployed CORS, runner health, browser microphone support, or every UI interaction. Use the manual release checklist in section 16. No guide should claim those environment-dependent paths are error-free without exercising them in the target deployment.

## 15. Local setup, environment variables, Git, and deployment

### Run locally

Prerequisites: Node.js/npm, MongoDB local or hosted, and provider accounts only for provider-backed features.

```powershell
# Terminal 1 - backend
cd backend
npm install
Copy-Item .env.example .env
# Edit backend/.env, then:
npm run dev

# Terminal 2 - frontend
cd frontend
npm install
Copy-Item .env.example .env.local
# Edit frontend/.env.local, then:
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`. Check `http://localhost:5000/api/health`. The API defaults to port 5000.

### Backend environment (`backend/.env`)

| Variable | Purpose |
|---|---|
| `PORT` | API listener port; defaults to 5000 |
| `MONGO_URI` | MongoDB connection string; required for accounts and persistence |
| `JWT_SECRET` | Long random token-signing secret; required for account auth |
| `FRONTEND_URL` | Frontend origin used in password reset URLs |
| `GOOGLE_CLIENT_ID` | Optional public OAuth client id expected by backend verification |
| `RESEND_API_KEY` | Optional private reset-email provider key |
| `MAIL_FROM` | Verified sender for password reset mail |
| `GROQ_API_KEY` | Optional private AI and transcription key |
| `GROQ_MODEL`, `GROQ_FALLBACK_MODEL` | Main and fallback chat model ids |
| `GROQ_TRANSCRIPTION_MODEL` | Optional speech transcription model id |
| `CODE_RUNNER_URL` | Piston-compatible execution endpoint; default in AI route |
| `CODE_RUNNER_API_KEY` | Optional private runner credential |

### Frontend environment (`frontend/.env.local`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Public API base URL, including `/api` |
| `VITE_GOOGLE_CLIENT_ID` | Optional public Google web client id for browser sign-in |

Never place Mongo passwords, JWT secret, Groq key, Resend key, or runner key in a `VITE_` variable. Frontend environment changes require a new Vite build/deploy.

### Git and deployment outline

1. Review `git status`, current branch, remotes, and `git diff --check`.
2. Stage only intended project files. Confirm no `.env`, credentials, learner data, or uploaded resumes are staged.
3. Commit and push the current branch; use a feature branch/PR if the remote protects the default branch.
4. Deploy MongoDB with a least-privilege user and network access configured for the API host.
5. Deploy the backend with root `backend`, install dependencies, start via `npm start`, set backend environment values, and verify `/api/health`.
6. Deploy the frontend with root `frontend`, build `npm install && npm run build`, publish `dist`, and set `VITE_API_URL` to the deployed backend's `/api` URL.
7. Configure SPA rewrites to `index.html` for React Router if required by the static host.
8. Set final frontend origin in `FRONTEND_URL`, restrict CORS, configure OAuth allowed origins and verified email sender, then redeploy/rebuild as needed.

## 16. Interview demo script and readiness checklist

### Five-minute demo

| Time | Show | Explain |
|---|---|---|
| 0:00-0:35 | Dashboard and profile | One product connects grades, exam prep, and placements; profile guides suggestions |
| 0:35-1:15 | Semester page | Enter course/exam data, generate plan, see weighted GPA and revision agenda |
| 1:15-1:50 | Notes | Search subject notes, save to personal library, download a short snippet |
| 1:50-2:30 | Roadmap | Generate plan, open a lesson, check progression, show island quest/skill tree |
| 2:30-3:10 | Project Studio | Create project, mark milestone, add evidence, add summary to resume builder |
| 3:10-4:00 | Coding arena | Generate/select a challenge, choose language, run sample, explain visible-sample limit |
| 4:00-4:35 | Assessment or Aria | Show one-question focus screen or interview question timer and feedback |
| 4:35-5:00 | Architecture and limits | Explain JWT, API, Mongo persistence, optional providers, and practice-only protection |

### Before a live demo

- `npm run build` succeeds for the frontend; run `node --check server.js` and route syntax checks for backend source.
- MongoDB connects and test account login persists through refresh.
- `/api/health` reports the expected database and optional feature configuration.
- Exercise forgot password with a verified test inbox; test Google only if configured and the account already exists.
- Save and reload a semester, notes item, project, milestone, resume draft, and reward record.
- Verify the revision agenda and completion save behavior.
- Run one coding sample in each language intended for the demo; inspect compile and runtime errors.
- Complete one assessment and one interview using a non-sensitive test account; check results and XP.
- Check responsive layout, keyboard navigation, reduced-motion preferences, and both themes.
- Never use private personal data, API keys, or an applicant's real resume in a public demo.

## 17. Interview questions with model answers

### Product and architecture

**1. What is SafalPath?**  
It is a student-to-career workspace combining semester planning, notes, resume tools, projects, coding practice, interviews, and rewards. The core idea is to give learners a next step that supports both academic progress and employability.

**2. Why did you choose a MERN-style architecture?**  
React fits the interactive learning UI, Express provides a compact REST API, and MongoDB documents fit the user-centric records. Mongoose provides schema and validation boundaries over those documents. We would re-evaluate database design if shared relational reporting or complex transactions became central.

**3. How does a frontend action reach persistent storage?**  
The page sends an Axios request. Its interceptor attaches the bearer token. Express auth middleware verifies the JWT and loads the current user. The protected route validates and mutates the Mongoose document, saves it, and returns updated user data for `AuthContext` to synchronize.

**4. What does the auth middleware do?**  
It reads the Authorization header, verifies the token signature and expiry with `JWT_SECRET`, loads the corresponding user while excluding password and reset token fields, performs a daily quest reset when needed, and attaches `req.user` before calling the route.

**5. How are passwords and password resets handled?**  
Passwords are bcrypt hashes. A reset token is generated randomly, only its SHA-256 hash is stored, and its expiry is 30 minutes. Successful reset hashes the new password and clears token fields. Reset email requires a configured provider and verified sender.

**6. Is Google OAuth open registration?**  
No. The optional Google route verifies the ID token's audience, issuer, verified-email claim, and expiry, then signs into an existing account matching that email. It does not provision a new account.

### AI and data

**7. What happens when Groq is unavailable?**  
Several flows have local fallbacks: mentor replies, interview question/feedback, resume checks, roadmaps/lessons, and coding challenge selection. These local paths are narrower heuristics and should be labeled. Other provider-dependent calls can still show an error.

**8. How do you prevent the AI from inventing resume details?**  
The resume prompt explicitly instructs the model to preserve facts, avoid invented metrics/employers/education, and use placeholders for missing information. The user must still verify every result; AI output is not guaranteed factual.

**9. How does GPA calculation work?**  
For courses with grades and positive credits, it computes the credit-weighted mean: sum of credits times grade points divided by total credits. Mixed 4/10 scales are normalized for a 10-point cumulative display; institution-specific policies may differ.

**10. Does the skill tree have its own backend model?**  
No. The branch UI is derived from existing semester, assessment/coding, project, resume, and interview progress. Persistent progress remains in those feature records.

### Coding and assessment

**11. How are code challenges executed?**  
The backend validates language/code, sends source to a configured Piston-compatible runner, and returns output, errors, and exit status. For a visible sample it compares the final nonempty output line against expected output. This is not hidden-test judging.

**12. Is the runner a secure sandbox owned by SafalPath?**  
No. It is an external service. The product does not claim hidden tests or production isolation. A future version should use a hardened execution boundary, resource limits, hidden tests, and abuse controls.

**13. How does the coding assessment work?**  
The assessment presents one question at a time for ten minutes. The coding category includes a palindrome task, language-specific starter code, and a compiler sample. The task must pass its visible sample to submit. Results and warnings are saved.

**14. What does protected mode protect against?**  
It requests fullscreen, counts browser tab/fullscreen exits, and blocks some clipboard/context menu interactions. It discourages accidental switching but cannot prevent outside-device assistance or guarantee secure proctoring.

### Product and engineering judgement

**15. Why have both a roadmap and island map?**  
The week-wise roadmap is the actionable learning checklist. The island map is a motivating visual for the same progress. Both use the same roadmap task data so presentation does not create a second source of completion truth.

**16. How is the streak different from an activity counter?**  
`recordDailyActivity` compares the UTC date to the last active date and increments at most once per date. Completing multiple activities on one day does not artificially multiply the streak.

**17. What is saved offline?**  
Selected practice actions have `localStorage` fallbacks in `AuthContext`. That data is browser-local and separate from MongoDB; reconnecting does not automatically merge it into an account unless a specific sync path is implemented.

**18. What would you improve before production?**  
Restrict CORS, introduce stronger session/XSS protections, rate-limit auth and AI endpoints, add broad integration/UI tests, audit provider privacy and retention, validate schemas, add observability, and replace visible-sample evaluation with a secure runner and hidden tests.

**19. How do you know every feature works?**  
A build verifies bundling and source-level checks catch syntax errors, but neither proves external services or every browser interaction. I would exercise the checklist against a deployed test environment and record environment-specific results before claiming end-to-end verification.

**20. What is the most important trade-off?**  
The MVP chooses a broad, integrated set of learning workflows with optional AI and local fallbacks. That improves reach, but creates a need to label heuristic results, manage external-service limits, and strengthen security and automated coverage before large-scale use.

## 18. Key code patterns to remember

### API client

```js
export const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('safalpath_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

### Weighted GPA

```js
const credits = graded.reduce((sum, course) => sum + course.credits, 0);
const points = graded.reduce(
  (sum, course) => sum + course.credits * course.gradePoint, 0
);
const gpa = credits ? points / credits : 0;
```

### Daily activity streak

```js
if (user.streak.lastActiveDate !== today) {
  user.streak.current = user.streak.lastActiveDate === yesterday
    ? user.streak.current + 1 : 1;
  user.streak.best = Math.max(user.streak.best, user.streak.current);
  user.streak.lastActiveDate = today;
}
```

### AI-to-local fallback concept

```text
Try provider call
  success -> parse/validate structured result -> return mode=provider
  failure -> call bounded local helper when one exists -> return mode=local
  no local helper -> return an actionable API error
```

## Closing summary

SafalPath's strongest project story is the connected learning loop: learner profile -> semester or role goal -> weekly task -> practice/project evidence -> assessment/interview feedback -> saved progress and next step. Explain the concrete files and routes, distinguish backend persistence from browser-local demo state, and be transparent about AI, compiler, and focus-mode boundaries.
