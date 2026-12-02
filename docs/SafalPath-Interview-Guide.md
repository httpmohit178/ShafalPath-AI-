# SafalPath - project interview guide

## Elevator pitch

SafalPath is a student and early-career platform that helps people improve academic progress and placement readiness in one workspace. It combines a degree-aware dashboard, resume analysis and builder, a semester GPA tracker, downloadable study notes, learning roadmaps, a coding arena, timed coding assessments, mock interviews with Aria, and a supportive study/career assistant called Saarthi. A Node/Express API and MongoDB persist user progress; AI and code execution are optional external integrations with local fallbacks for selected features.

## Product problem and users

Students often manage grades, notes, projects, interview preparation, and job readiness in separate tools. SafalPath groups these workflows and adapts recommendations to degree and target role. The MVP supports multiple degree paths and role families, rather than assuming one engineering curriculum. It is a coaching and practice product, not a credentialing or secure exam system.

## Feature tour: what a user can do

| Area | User-facing behavior | Main implementation |
| --- | --- | --- |
| Identity and profile | Register/sign in with email and password or Google; reset password; set degree and target role. | React auth context and route guards; Express auth routes; bcrypt password hashes; JWT Bearer tokens; Google token verification; reset email provider integration. |
| Role-aware dashboard | See progress, readiness, next steps, and role/degree specific pathways. | Dashboard selects relevant recommendations from user profile and progress returned by the API. |
| Resume analyzer | Upload selectable-text PDF/TXT or paste content; receive structured feedback, missing skills, and a draft. | Multer in-memory upload; `pdf-parse`; AI review when configured plus deterministic local checks; user profile persistence. |
| Resume builder | Edit profile, summary, skills, education, projects, and experience; choose a layout; print/save an A4 PDF. | React form state and saved resume draft; print CSS/browser PDF export. User checks factual accuracy before sharing. |
| Resume/job matching | Compare resume text with a job description and identify matched/missing terms. | Protected AI route with generated or heuristic match feedback. |
| Roadmap and study tracker | Create weekly role-aware tasks and mark completed activities. | AI/local generation and protected task mutations that update XP and activity. |
| Semester exam preparation and CGPA | Plan each subject's exam date and syllabus topics; check off a four-step revision list; optionally track credits/grades and calculate GPA on 4- or 10-point scales; export a CSV record. | `SemesterTracker` stores exam plan and course data through `/user/semesters`; Mongoose persists the fields; GPA is derived only for courses with grades and credits. |
| Subject notes and snippets | Browse concise, exam-focused notes across computing, business, science, quantitative subjects, and research; download or save into personal notes; create/edit/search/tag custom notes and snippets. | `frontend/src/lib/studyNotes.js` provides the local subject-note library; Notes page filters by subject, connects course links, saves via notes CRUD, and downloads in browser. |
| Saarthi assistant | Ask about subject doubts, study plans, career choices, placements, or a stressful moment. | `/api/ai/chat`; provider generation when configured and local guidance fallback for common questions. |
| Aria mock interviews | Run a five-question role/round-focused practice session; type or dictate answers; get timed prompts and feedback. | `/api/ai/interview`, local question/feedback fallback, browser speech synthesis/recognition, optional short recording transcription, client timer, progress route. |
| DSA and coding arena | Request a random/topic/difficulty challenge, edit in JavaScript/Python/C++/Java, run visible sample, and record accepted progress. | AI challenge route with varied local challenge fallback; Piston-compatible remote runner; JavaScript local fallback; expected-output comparison; completion API. |
| Coding assessment | Take a timed protected assessment that can include a coding task and sample test. | Category bank tailored to degree/role, one-question screen, timer/fullscreen/focus warnings, clipboard/context-menu discouragement, runner-backed coding question, result and review. |
| Rewards | View XP, level, badges, streak, daily/weekly challenges, avatar and leaderboard. | User progress fields and protected routes; XP awards are calculated on API mutations. Streak is based on distinct active dates, not the count of actions. |

## Architecture

```text
React + Vite browser app
  pages, auth context, route guards, accessible UI, print styles
          | JSON / multipart requests with Bearer JWT
          v
Express API
  auth middleware | auth routes | AI routes | progress routes
       |                   |                    |
       v                   v                    v
MongoDB/Mongoose       Groq API             Piston-compatible runner
user profile and       generation and       sample code execution
progress               transcription
```

### Stack and why it fits the MVP

- React, Vite, React Router, Axios, Recharts, Lucide, and CSS power a fast single-page app.
- Node.js and Express provide REST endpoints and middleware.
- MongoDB and Mongoose store user profiles, progress, notes, resume drafts, semester data, and activity.
- JWT protects API routes; bcryptjs stores password hashes.
- Groq supplies text/audio AI when keys are configured. Local rules and question banks keep selected practice flows available without the provider.
- `pdf-parse` extracts selectable text from uploaded PDFs. The builder uses browser print-to-PDF for export.
- A Piston-compatible service executes sample code. Runner keys stay on the API server.

## Key workflows to explain live

### Sign-in and saved progress

1. The client submits email/password or a Google credential to a public auth route.
2. The backend validates the input, checks the account, and signs a JWT.
3. The auth context stores the session token and loads `/auth/me` after refresh.
4. An Axios interceptor attaches the token to protected API requests; server middleware verifies it and loads the user.
5. Progress endpoints update the user document and return refreshed profile/level data so the UI can stay in sync.

### Resume to job readiness

1. The user selects a target role and uploads/pastes a resume.
2. The server extracts PDF text in memory, runs local structure checks, and asks the configured model for role-specific feedback when available.
3. The user reviews findings, edits their resume draft, then prints the selected layout to an A4 PDF.
4. A job description can be matched against saved resume content to produce skill overlap and gaps.

### Study and CGPA

1. The profile's degree/role shapes dashboard suggestions and roadmaps.
2. The student adds semester subjects, even if grades and credits are not yet known.
3. For each subject, they record an exam date, syllabus topics, and progress through syllabus mapping, note review, past-paper practice, and a timed revision round.
4. They open matching starter notes from that subject or browse the subject library. A note can be downloaded or saved to their personal library.
5. When grades and credits become available, weighted GPA is derived from grade points times course credits divided by total credits. The semester plan and GPA data save together; the user can export a CSV snapshot.

### Coding challenge and coding assessment

1. The learner chooses random or specific topic/difficulty and requests a challenge.
2. The server returns a generated challenge; on provider failure, the UI loads a varied local bank item rather than a blank screen.
3. The learner edits starter code and runs it. The API submits code to the configured external runner and returns stdout/stderr and sample comparison.
4. Passing a sample can be recorded as practice progress. This is sample validation, not hidden-test judging.
5. A coding assessment includes a JavaScript palindrome task in addition to topic questions; the user must pass its sample to submit the assessment.

### Interview practice

1. The user chooses a target role and interview round; a resume is optional.
2. Aria asks five questions and gives up to five minutes per answer.
3. Answers can be typed or entered using browser dictation; configured audio transcription is sent through the backend.
4. Aria returns a score and feedback, then advances to a follow-up. Local question/feedback rules are used when AI is offline.
5. Completion records interview progress and XP.

## Reliability, privacy, and MVP boundaries

- Optional external integrations need valid server-side credentials and provider quota. A health endpoint can report configuration, not guarantee provider health.
- Local AI fallbacks are heuristics and should be labeled as such; they are not equivalent to a live model.
- Resume analysis scores are estimates, not an employer ATS result. Scanned PDFs need OCR before upload.
- The coding runner is external and only visible samples are checked; do not describe it as a production sandbox or hidden-test judge.
- Focus mode uses browser fullscreen/focus/clipboard controls as a practice aid. Browsers cannot prevent outside-device help or guarantee proctoring.
- Interview recordings are sent for transcription when configured; the camera preview is local in the interview flow. Disclose provider processing and retain only data the product needs.
- Before a public launch, audit safe user DTOs, CORS allowlists, validation, rate limits, token/XSS defenses, retention, and provider terms.

## Suggested project presentation (5 minutes)

1. **0:00-0:40 - Problem:** explain the split between academic tracking and placement preparation.
2. **0:40-1:15 - Product:** show the degree/role profile and dashboard recommendations.
3. **1:15-2:00 - Study journey:** add a course, show GPA math, save a note, and download a snippet.
4. **2:00-2:50 - Placement journey:** show resume feedback, builder layouts, role roadmap, then a coding challenge.
5. **2:50-3:40 - Assessment/interview:** demonstrate one timed question and Aria's question timer/feedback.
6. **3:40-4:25 - Architecture:** trace a protected API request from React/Axios to Express/JWT/Mongoose and optional AI/runner.
7. **4:25-5:00 - Honest tradeoffs:** explain local fallbacks, external runner/sample limits, and the next reliability/security improvements.

## Interview questions and answer outlines

### Why build this instead of separate study and placement tools?

The two goals reinforce each other: course performance, projects, and interview readiness share skills and time. A unified profile can personalize the next study action and placement task while keeping progress visible in one place.

### How do you personalize the product?

The profile stores degree and target role. Dashboard, roadmaps, and assessment topic families use those values; generic options remain for unknown or custom profiles. The next improvement is to model curriculum requirements explicitly by institution and let users edit mappings.

### How does authentication work?

Passwords are checked with bcryptjs and sessions use signed JWTs. The frontend attaches the token through an Axios interceptor, and protected server routes verify it before user data is accessed. Google Identity credentials are verified by the server. Production hardening should use safe user DTOs, rate limits, strict origins, and a reviewed refresh/session strategy.

### What happens when AI is unavailable?

The feature reports local mode and selected paths use deterministic checks or role/course question banks. That gives the user a useful smaller capability, but it should not be presented as the same quality as a live model. Other unavailable generation paths should show actionable errors.

### How is a code answer evaluated?

The API sends language, source, input, and expected sample output to a Piston-compatible runner and compares the visible sample output. This confirms a small example only; it does not prove correctness for hidden edge cases. A robust next step is a versioned test case suite, isolated execution limits, and server-side hidden-test results.

### How is CGPA calculated?

For each included course, multiply its grade-point value by its credits, sum those weighted points, then divide by total included credits. Semester GPA uses that term's courses; cumulative GPA uses the selected completed course set. The scale is explicit (4 or 10) and should match the institution's policy.

### What would you improve next?

First, add integration coverage for auth, user progress, runner timeouts, and persistence; then harden validation/rate limits and safe profile responses. Next, add curriculum templates, real hidden-test evaluation in an isolated runner, richer note sync/export, and accessible end-to-end browser checks.

## Demo readiness checklist

- Seed a demo user with a degree and target role; use synthetic resume content only.
- Confirm MongoDB, API health, frontend API URL, and provider keys/quota before presenting live AI or code execution.
- Prepare a local fallback demo in case a provider is offline.
- Test one saved note, semester update, resume print preview, coding sample, assessment review, and interview completion.
- Explain exactly which scores are heuristics and which actions invoke external services.
- Do not show secrets, real student records, or unredacted email/audio data on screen.
