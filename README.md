# Bottomline Content Lab (Pilot)

A Hebrew (RTL) web app that helps one business plan and write social media content. You fill in a business profile and get a monthly content plan. You then turn approved ideas into drafts (post, carousel, story, reel script) that you review and edit.

The app does **not** publish to social networks, connect to social accounts, or promise marketing results. `Bottomline_Codex_MVP_Prompt.md` is the source of truth for scope.

## Requirements

- Node.js 22.13 or newer (tested on Windows with Node 24.16.0)
- npm
- No API key needed to run the demo

## Quick start (localhost)

These steps run the app from source in your browser. The `.exe` in `release/` is a separate desktop build and is not used here.

**Windows (PowerShell)**

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run db:migrate
npm.cmd run demo:seed
npm.cmd run dev
```

**macOS / Linux**

```bash
npm ci
cp .env.example .env
npm run db:migrate
npm run demo:seed
npm run dev
```

Open <http://127.0.0.1:3000>. Stop with `Ctrl+C`.

- After the first time, you only need `npm run dev`.
- Port 3000 busy? Run `npm run dev -- --port 3001` and open <http://127.0.0.1:3001>.
- On Windows, use `npm.cmd` / `npx.cmd` if PowerShell blocks `.ps1` scripts.

## Demo templates vs. real AI

- **Without `OPENAI_API_KEY`:** generation uses fixed templates. The output is labelled **"דוגמת הדגמה — לא נוצרה באמצעות AI"** (demo sample, not created with AI). It does not reflect real model quality.
- **With `OPENAI_API_KEY`:** generation uses the OpenAI Responses API. Business details and feedback history are sent to OpenAI, so enter real data only with the business owner's consent.

To enable AI, add your key to `.env.local` (not tracked by Git) and restart the app. Never put the key in a `NEXT_PUBLIC_*` variable.

The live AI path was not verified in the build environment, because no key was available there.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | Database location (`file:` or `libsql://`) | `file:./data/pilot.db` |
| `DATABASE_AUTH_TOKEN` | Token for a remote libSQL database | none |
| `OPENAI_API_KEY` | Enables real AI generation (server only) | none |
| `OPENAI_MODEL` | OpenAI model name | `gpt-4.1-mini` |
| `DAILY_GENERATION_LIMIT` | Max generation attempts per day (Asia/Jerusalem); failed attempts count | `30` |
| `PILOT_ACCESS_CODE` | Shared access code (hosted only) | none |
| `PILOT_COOKIE_SECRET` | Cookie signing secret, 32+ characters (hosted only) | none |
| `APP_ORIGIN` | Exact HTTPS URL of the host, no trailing slash (hosted only) | none |

Next.js loads env files automatically. The database scripts read `.env.local`, then `.env`.

## Where data is saved

| How you run the app | Database file |
| --- | --- |
| Localhost | `data/pilot.db` (set by `DATABASE_URL`) |
| Desktop `.exe` | `%APPDATA%\Bottomline Content Agent\bottomline.db` (or `BOTTOMLINE_DATA_DIR`) |

- The `workspaces` table has exactly two rows: `demo` (fictional example business) and `own` (your real business).
- Each row stores the whole business as one JSON document: profile, plans, ideas, drafts, versions, reviews, preferences and feedback.
- Editing or registering your business again updates the same `own` row. It does not add a new one.
- `generation_usage` counts AI generation attempts per day.
- The browser's localStorage only remembers which business you last selected.
- `data/e2e.db`, `data/access-test.db` and `data/unit-test.db` are used only by tests.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at 127.0.0.1:3000 |
| `npm run build` / `npm start` | Build and run the production version locally |
| `npm run db:migrate` | Create the database tables (safe to re-run) |
| `npm run demo:seed` | Load the fictional demo business |
| `npm run demo:reset` | Reset only the demo business; your business is kept |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Build, then run Playwright browser tests (port 3100, `data/e2e.db`) |
| `npm run test:access` | Access and persistence checks; needs an existing build (port 3201) |

Don't run `dev` and `start` on the same port at the same time. Before the first e2e run, install the browser with `npx playwright install chromium`.

## Backup and full reset

1. Export your data as JSON from the feedback screen, and keep a private backup.
2. Stop all app servers.
3. Delete `data/pilot.db`, plus `data/pilot.db-wal` and `data/pilot.db-shm` if they exist.
4. Clear the app's localStorage in your browser.
5. Run `npm run db:migrate` and `npm run demo:seed`.

## Hosting (not deployed)

1. Create a private libSQL/Turso database. Do not use local SQLite on a host's temporary file system.
2. Deploy to a Node host that supports Next.js (for example, Vercel). The build command is `npm run build`.
3. Set these secrets on the host: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `PILOT_ACCESS_CODE`, `PILOT_COOKIE_SECRET`, `APP_ORIGIN`, `DAILY_GENERATION_LIMIT`. To generate a secret, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. Check that a visit without the access cookie shows the code screen, and that the API returns 401.

Access is a shared code plus a signed, HttpOnly cookie. It is not a user account system: anyone with the code can read and edit the pilot. Changing `PILOT_COOKIE_SECRET` signs everyone out.

## Project structure

```
src/app         Next.js pages, API routes, RTL styles
src/components  App shell, profile, plan, studio, feedback
src/lib         Zod contracts, Drizzle schema, demo data, AI context, access
scripts         Database setup and access checks
tests           Unit and Playwright tests
```

See also `VERIFICATION.md` (test results) and `PILOT_SCRIPT_HE.md` (pilot meeting script).

## Limitations

- Live AI output and its Hebrew quality are unverified.
- No image or video upload or generation, no performance data, no posting to social networks.
- No model training or fine-tuning. Saved feedback is only sent as context in later AI requests.
- macOS/Linux and remote database hosting have not been tested.
- All content, especially professional claims, needs human review.
