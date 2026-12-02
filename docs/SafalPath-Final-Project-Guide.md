# SafalPath - Final Project Guide

**Semester learning and career preparation in one workspace**  
Project handoff, feature walkthrough, architecture, setup, deployment, and verification status  
Prepared: 3 December 2026

## 1. Project overview

SafalPath is an MVP learning and career preparation platform for students across degree programs. It combines semester exam planning and notes with placement preparation, resume tools, interviews, coding practice, and progress rewards. The application uses a React single-page client, an Express REST API, MongoDB persistence, and optional third-party AI and code execution providers.

### Main feature areas

- **Semester prep:** manage subjects, exam dates, syllabus topics and revision checklists. Grade and credit inputs support optional GPA/CGPA tracking. Subject notes can be searched, saved, and downloaded.
- **Notes and snippets:** browse subject revision material, keep personal notes and code/formula snippets, and export items for offline use.
- **Resume studio:** analyze pasted text or selectable PDF/TXT content, review role matches, edit a resume draft, and print/save a designed one-page resume. Review every generated claim before use.
- **Career roadmap:** build a role-focused weekly learning plan from skill gaps and available study time.
- **Aria mock interview:** practice role-based questions with typed or microphone answers, spoken prompts, feedback, a timed response window, and browser focus/full-screen safeguards.
- **Assessment:** take timed assessments with question navigation and integrity event tracking. Focus monitoring is a practice aid; it cannot guarantee exam security.
- **Coding Arena:** generate coding challenges, edit language-specific starters, run sample code through the configured compatible runner, and track practice progress. Challenge creation may use a local fallback when AI is unavailable.
- **Island quest and rewards:** follow a learning route through levels and monsters, practice daily challenges, use powerups, review missed questions, and earn XP/badges with a victory celebration.
- **Readiness Center:** collect readiness signals into a summary and suggested next steps.
- **Saarthi assistant:** get study, career, placement, and supportive wellbeing guidance, using a configured AI provider or supported local responses.
- **Authentication:** register and sign in with email or username and password. Password reset email requires backend mail configuration. The current UI does not provide Google sign-in.

## 2. Technology and architecture

| Area | Implementation |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Recharts, Lucide, CSS |
| Backend | Node.js, Express, JWT authentication, bcryptjs, Multer |
| Persistence | MongoDB with Mongoose user documents |
| AI | Groq API for configured chat, interview, resume, and transcription features; local fallbacks in supported flows |
| Code execution | Piston-compatible external runner; JavaScript local fallback for supported cases |
| Resume parsing | pdf-parse for selectable PDF text; image/scanned pages need OCR first |

```text
React pages and AuthContext
        | JSON / multipart HTTP with Bearer JWT
        v
Express routes -- auth middleware -- validation and feature logic
        |                         |                    |
        v                         v                    v
MongoDB/Mongoose          Groq API (optional)    Code runner (optional)
```

The browser owns interface state, print layout, browser speech features, and practice controls. The API verifies the signed JWT and handles profile and progress reads/writes, uploads, AI calls, and code runner calls. Provider secrets belong only in `backend/.env`; `VITE_` values are public and compiled into the browser bundle.

## 3. Typical user workflows

### Sign-up and sign-in

1. Create an account with a valid email, unique username, and password that meets the strength rule shown in the UI.
2. The API validates inputs, hashes the password with bcrypt, stores the profile and returns a JWT with a sanitized user profile.
3. On reload, the client uses the token to load `/api/auth/me`. Protected routes send the token in the Authorization header.
4. Forgot-password requests send a time-limited reset link through the configured mail provider. Without mail configuration, the API returns a setup error.

### Semester exam preparation

1. Add subjects even before grades or credits are known.
2. Record exam dates, syllabus topics, and revision checklist progress.
3. Open related notes, save a useful note or snippet, and download it for offline study.
4. Optionally add credit and grade data for semester/cumulative GPA calculations and CSV export.

### Coding practice and Arena

1. Open Coding Arena and request a challenge; select a mode/language where offered.
2. A generated or fallback challenge populates the prompt, sample, and language starter.
3. Run code to inspect visible sample output through the configured external runner or a supported local path.
4. Passing the sample updates practice progress. The current implementation is not a hidden-test judge; sample matching does not prove a solution is fully correct.
5. Use the quest map, daily mode, powerups, review/rematch, achievements, and final dragon celebration to make repeated practice engaging.

### Assessment and mock interview

Assessment and interview routes use timed interactions and browser focus/full-screen event safeguards. Depending on browser permissions, microphone and speech features may be unavailable; typed responses remain the fallback. Focus events are recorded as practice integrity signals. They do not prevent a participant from using another device, and must not be represented as secure proctoring.

### Resume to placement

Paste a resume or upload a selectable PDF/TXT within the UI's size limit. Review structured findings and role gaps, edit the draft, then print/save the designed resume as PDF. Resume scoring is an estimate, and AI-generated content must be checked for factual accuracy. Job board links open external sites.

## 4. Environment and local setup

Use Node.js/npm, Git, and a reachable MongoDB database. Optional providers enable email reset, live AI/transcription, and remote code execution.

### Backend

```powershell
Copy-Item backend/.env.example backend/.env
```

Set `MONGO_URI`, a unique random `JWT_SECRET`, and `FRONTEND_URL`. Optional values include `RESEND_API_KEY` and `MAIL_FROM` for password reset; `GROQ_API_KEY` and model names for AI/transcription; and `CODE_RUNNER_URL` plus `CODE_RUNNER_API_KEY` for remote execution. Keep these values in the backend environment only.

### Frontend

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

Set `VITE_API_URL=http://localhost:5000/api` if the default API URL differs. Do not add private keys to frontend variables.

### Install and run

```powershell
cd backend
npm install
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`. Check `http://localhost:5000/api/health` for server and database status. Authenticated and saved features require MongoDB.

## 5. Build, Git push, and deployment

### Local review

```powershell
git status
git diff --check
cd frontend
npm run build
cd ../backend
node --check server.js
```

Review the staged diff and ensure `.env`, credentials, user data, and uploaded resume content are not included.

### Commit and push

```powershell
git status
git branch --show-current
git remote -v
git add -A
git diff --cached --check
git diff --cached --stat
git commit -m "Finalize SafalPath learning and career platform"
git push -u origin (git branch --show-current)
```

Stage only reviewed changes. Use your configured Git credential manager or SSH key; do not paste tokens into shell commands.

### Deployment outline

1. Provision MongoDB and create a least-privilege application user. Allow network access from the API host as narrowly as feasible.
2. Deploy `backend` as a Node service with `npm install` and `npm start`. Set backend environment variables in the host dashboard, including production `MONGO_URI`, unique `JWT_SECRET`, and the final frontend origin in `FRONTEND_URL`.
3. Deploy `frontend` as a static Vite site from `frontend`, using `npm install && npm run build`, output folder `dist`, and build variable `VITE_API_URL=https://YOUR-API-HOST/api`.
4. Configure SPA rewrites to `index.html` if needed. Use HTTPS on both services.
5. Redeploy after changing environment variables. Confirm `/api/health`, then exercise sign-up, login, password reset, notes, semester subjects, AI fallback/live responses, code run, assessment, and interview using a non-sensitive test account.

## 6. Verification report

### Checks completed on 3 December 2026

- Frontend production build: **passed** with Vite; the build reports a large main JavaScript chunk warning (approximately 959 KB), which is a performance optimization opportunity.
- Backend JavaScript syntax checks: **passed** for the inspected route/server files.
- `git diff --check`: **passed**; Git emitted line-ending conversion warnings for edited files.
- Authentication source review: register/login responses use a public user DTO that strips password and password-reset fields.
- Documentation consistency: setup references were updated to match the email/username authentication UI; Google sign-in is not offered.

### Checks blocked or not established

- MongoDB connection: **not available** during this audit. The backend reported `ECONNREFUSED` while resolving the configured MongoDB Atlas SRV record. Therefore database-backed sign-up, login, persistence, and saved workflows could not be exercised end to end.
- Local HTTP smoke checks: the frontend/backend processes did not respond to local HTTP requests during the final check. A remote browser preview also could not reach the local development server. Visual interaction checks were therefore not completed.
- Third-party providers: live Groq, reset email delivery, and remote code runner behavior were not verified; they depend on valid credentials, network access, and provider availability.
- No automated test suite is configured/run as part of this audit. A successful build and syntax check do not prove every interaction works.

**Audit conclusion:** the code compiles and inspected backend files parse, but it would be inaccurate to claim that every application feature is fully verified. Restore database/network access and run the manual smoke checklist above before presenting a full end-to-end pass.

## 7. Known MVP limits and next steps

- Coding evaluation checks visible sample output, not hidden tests or complete constraints.
- Assessment and interview focus/full-screen monitoring is deterrence and practice feedback, not tamper-proof proctoring.
- AI-generated resume, career, study, and wellbeing responses are guidance and need human review.
- Production hardening should add CORS origin allowlisting, API rate limits, robust request validation, error telemetry, backup/restore procedures, and a privacy review for resumes and audio.
- Split the large frontend bundle and lazy-load feature routes to improve initial load time.
- Configure and verify MongoDB and provider credentials, then exercise the full checklist using a test account.

## 8. Judge presentation summary

SafalPath addresses the gap between semester performance and career readiness by connecting study planning, reusable subject notes, resume improvement, interview practice, coding practice, and motivating progression in one student workspace. Its distinctive island quest turns a skill roadmap into a level-based learning journey, while Readiness Center surfaces next actions across academic and placement goals. The project demonstrates a full-stack architecture and honest provider fallbacks; the audit also identifies the environment setup required for complete live-service validation.
