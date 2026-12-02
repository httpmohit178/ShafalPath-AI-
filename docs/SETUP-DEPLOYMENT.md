# SafalPath setup, Git, and deployment guide

This guide is for the current MVP in this repository. It covers a local Windows setup, where each environment variable belongs, a safe Git push workflow, and a typical split deployment (static React frontend + Node API + MongoDB). Provider dashboards change over time, so use the named dashboard settings rather than copying provider-specific screenshots.

## 1. Requirements

- Git and Node.js with npm installed.
- MongoDB running locally or a reachable MongoDB Atlas database.
- Optional provider accounts/keys: Google Identity Services, Resend (reset email), Groq (AI and transcription), and a Piston-compatible code runner.
- Two terminals in the repository folder.

## 2. Configure environment variables

Environment files are local secrets/configuration. Never commit `.env`, `.env.local`, API keys, OAuth client secrets, or database credentials.

### Backend: `backend/.env`

Copy `backend/.env.example` to `backend/.env`. In PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
notepad backend/.env
```

Set these values:

| Variable | Required? | Meaning |
| --- | --- | --- |
| `PORT` | No | API port; defaults to 5000. |
| `MONGO_URI` | Yes | MongoDB connection string. For local MongoDB use the example value; Atlas uses its application connection string. |
| `JWT_SECRET` | Yes | Long, random signing key. Use a different key in every environment. |
| `FRONTEND_URL` | Yes | Exact browser app origin used to build reset links, e.g. `http://localhost:5173`. |
| `GOOGLE_CLIENT_ID` | Optional | Google web OAuth client ID; must match the frontend ID. |
| `RESEND_API_KEY` | Optional | Private Resend key used to send reset messages. |
| `MAIL_FROM` | Optional | Sender address verified by the email provider. |
| `GROQ_API_KEY` | Optional | Private key for AI and transcription. Keep backend-only. |
| `GROQ_MODEL` | Optional | Main chat model. |
| `GROQ_FALLBACK_MODEL` | Optional | Model used if the main model is unavailable. |
| `GROQ_TRANSCRIPTION_MODEL` | Optional | Speech-to-text model. |
| `CODE_RUNNER_URL` | Optional | Piston-compatible execute endpoint. |
| `CODE_RUNNER_API_KEY` | Optional | Private code runner key. Keep backend-only. |

Use a long random JWT secret. For example, generate one locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`; do not reuse that command's example output or commit the resulting secret.

### Frontend: `frontend/.env.local`

Copy `frontend/.env.example` to `frontend/.env.local`:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
notepad frontend/.env.local
```

Set:

```dotenv
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
```

`VITE_` values are bundled into browser code. Only use public values such as the API base URL and Google client ID. Never put database passwords, JWT secrets, Groq keys, email keys, or runner keys in frontend variables.

### Google sign-in setup

Create a Google OAuth client for a Web application. Add the exact local frontend origin (`http://localhost:5173`) and deployed frontend origin to its authorized JavaScript origins. Put the same client ID in backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID`. Restart both processes after changing values. OAuth client IDs are public identifiers; OAuth client secrets are not used in the frontend.

### Forgot-password email setup

Configure `RESEND_API_KEY` and `MAIL_FROM` on the backend. Verify the sender/domain with the email provider, then set `FRONTEND_URL` to the exact deployed frontend origin. Without a working mail configuration, password reset requests cannot deliver an email; the app should show a useful error.

### AI and coding setup

Set `GROQ_API_KEY`, model names, `CODE_RUNNER_URL`, and `CODE_RUNNER_API_KEY` only on the backend. After deploying, restart/redeploy the API and inspect `/api/health` for configuration indicators. A configured flag only means a value exists; it does not prove the provider key or quota works. The Arena's JS local fallback and the app's local mentor fallbacks have narrower capabilities than live providers.

## 3. Install and run locally

From the repository root, install each project:

```powershell
cd backend
npm install
cd ..\frontend
npm install
```

Ensure MongoDB is running and the backend `.env` is complete. Start the API in terminal one:

```powershell
cd backend
npm run dev
```

Start the frontend in terminal two:

```powershell
cd frontend
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`). Check `http://localhost:5000/api/health` for API/database status. Authentication and saved progress require the backend and database; provider-powered features also require their respective provider credentials.

## 4. Build and review before publishing

From the repository root:

```powershell
git status
git diff --check
cd frontend
npm run build
cd ..\backend
node --check server.js
```

Review the diff and verify that no `.env` file, credentials, uploaded resumes, or personal data are staged. The current code runner executes user-supplied source on a third-party runner and checks visible sample output; it is not a hidden-test judge or a sandbox operated by this project. Assessment focus controls are practice aids, not secure proctoring.

## 5. Git commit and push

The repository remote currently uses the branch checked out by your local clone. Inspect it first; do not push secrets or unrelated changes:

```powershell
git status
git branch --show-current
git remote -v
git diff --stat
git diff -- .gitignore
```

Stage only the reviewed files. To stage all intended project changes after confirming the status:

```powershell
git add -A
git status
git diff --cached --check
git diff --cached --stat
```

Commit and push the current branch:

```powershell
git commit -m "Improve SafalPath learning and interview experience"
git push -u origin (git branch --show-current)
```

If the remote branch is protected, push a feature branch and open a pull request instead. If Git asks for credentials, sign in using your configured Git credential manager or SSH key. Never paste a personal access token into a command that may be saved in shell history.

## 6. Deployment outline

Deploy the API and frontend separately. Choose providers that support Node.js services, static Vite output, HTTPS, environment variables, and outbound connections to MongoDB and your AI/code providers.

### MongoDB

1. Create a production database and a least-privilege application user.
2. Allow network access only from your deployment provider when feasible.
3. Save the connection string as backend `MONGO_URI`.
4. Keep production and local databases separate; do not point a public app at a development database.

### Backend API service

1. Connect the repository and set the backend service's root directory to `backend`.
2. Install command: `npm install` (or the provider's clean install command).
3. Start command: `npm start`.
4. Add the backend variables from `backend/.env.example` in the provider's service environment settings. Use production MongoDB and strong unique JWT secrets.
5. Set `FRONTEND_URL` to the final HTTPS frontend origin.
6. Deploy and open `https://YOUR-API-HOST/api/health`. Confirm the database is connected and optional provider configuration is present.

### Frontend static site

1. Connect the repository and set the frontend root directory to `frontend`.
2. Build command: `npm install && npm run build`.
3. Publish/output directory: `dist`.
4. Add `VITE_API_URL=https://YOUR-API-HOST/api` and `VITE_GOOGLE_CLIENT_ID=...` in the static host's build environment settings.
5. Trigger a fresh build after adding/changing a `VITE_` variable; these values are compiled into the static bundle.
6. Add SPA rewrite/fallback to `index.html` if the host does not provide it automatically, so refreshes on routes such as `/assessment` continue to work.

### Connect production origins

After the frontend URL is final, update backend `FRONTEND_URL`, Google authorized JavaScript origins, and any backend CORS allowlist if one is introduced. Redeploy the backend and rebuild the frontend. Use HTTPS for both services. Test sign-up, login, Google login, reset email, a saved note, semester GPA save, AI fallback/live calls, code run, assessment completion, and interview completion using a non-sensitive test account.

## 7. Rollback and operational checks

- Keep the previous successful deployment available for rollback.
- Check API health and service logs after each release; never print environment values or tokens in logs.
- If only the frontend is broken, roll back the static build and verify the API URL. If the API is broken, roll back the service and verify MongoDB reachability and required env keys.
- Rotate any credential that was accidentally committed or shared; deleting a value from the latest commit does not remove it from Git history.

## 8. Current MVP boundaries

Some screens call live services when configured and otherwise use local heuristics or local question banks. Resume and AI scores are coaching estimates. Coding execution depends on an external runner. Proctoring controls cannot detect external devices. Review the README's feature/API and fallback sections before presenting provider-dependent functionality as always available.
