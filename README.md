# CCAT Prep Hub

A study website for the C-DAC **CCAT** entrance exam. It ships as **one file: `dist/index.html`**.
Open it by double-click, or upload that single file to any static host.

## Logins

| Who | Username | Password |
| --- | --- | --- |
| Admin | set in Netlify as `ADMIN_USER` | set in Netlify as `ADMIN_PASSWORD` |
| Student | created by the admin in **Admin → Add student** | set by the admin |

Online: admin credentials come from Netlify environment variables. Offline build only: `config.json`, then run `node tools/build.mjs`.
The admin password is stored in the page only as a salted hash, never as plain text.

## What students get

- **Plan from dates.** On first login the student gives a start date and the CCAT exam date. The site builds a day-by-day plan:
  learning days, revision days, full mocks, a "fix your weak topics" day and a light final day. If the time is too short, the plan says so and shows the hours per day that would be needed.
  "Re-plan from today" rebuilds the plan if the student falls behind. Finished topics stay finished.
- **Detailed notes for all 59 topics.** Each topic has 6–9 numbered sections and 5–29 diagrams (memory cells, pointer arrows, stacks, trees, graphs,
  Gantt charts, bit patterns, sequence diagrams, and more). Each topic also has real-life analogies, worked examples, "exam trap" boxes,
  a "how CCAT asks this" box, in-page quick checks and a recap. Contents of the institute PPTs are covered and extended.
  Every C/C++ output shown in the notes was compiled and run.
- **Videos and PPT/PDF** from the course Drive folder, on the same topic page.
- **1,000+ questions** and **8 full mocks** (2 × 50 questions, 60 min each, +3 / −1, 15-minute break), plus Section-only tests,
  the 100 questions of the institute's PDF mock, and practice sets (smart mix, by subject, by topic, "my mistakes").
- **Analysis.** Score trend, accuracy by subject, skill radar, topic map, speed per question, study time, weak and strong topics.
- **Every wrong or skipped question** gets a "Fix it here" box. It says *why* the marks were lost (trap / concept gap / too slow / too fast / skipped),
  tells the student whether they have opened the topic's notes, video and PPT, shows how many times, and links to each one.
- **Mistake book** collects every wrong answer for later retry.
- **Security behaviour:** log-out button, automatic logout after **2 minutes** without mouse / keyboard / touch (a warning bar appears 30 seconds before),
  one active session per login.

## Admin panel

Students list with online status, topic progress, mocks, best score and accuracy · add student (with a password generator and a copy-ready credential card) ·
reset password · end a session · disable / enable · delete · per-student detail page (plan, score trend, subject accuracy, weak topics, test history, topics done) · export JSON.

## Running it

**Offline:** `node tools/build.mjs` builds `dist/index.html`; accounts and progress stay in that browser.

**Online (real classes):** use the Netlify + Turso setup below.

## Deploy: Netlify (frontend) + Turso (database)

Students register themselves on the sign-in page ("Create an account"). Passwords are hashed and checked **on the server** (Netlify Function `netlify/functions/db.mjs`); the browser never receives hashes. Data is stored in Turso (SQLite).

1. **Turso:** `turso db create ccat-hub`, then `turso db show ccat-hub --url` and `turso db tokens create ccat-hub`.
2. **Create tables (once):**
   `TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npm run init-db` (schema is in `db/schema.sql`).
3. **Netlify:** connect the repo. Build command and functions are already set in `netlify.toml`. Add these environment variables:
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_SECRET` (see `.env.example`).
4. Deploy. Admin signs in with `ADMIN_USER` / `ADMIN_PASSWORD`; students use **Create an account**.
5. **Test locally with a plain SQLite file:** `npm run init-db && npm run build && ADMIN_USER=admin ADMIN_PASSWORD=x npm run dev:api` → http://localhost:8888 (database file `local.db`).

Limits: progress and session documents are still written by the page itself, so a determined user could read or edit another student's progress if they know the id. Password checks and admin actions (reset password) are enforced on the server.

**Security note (honest).** The page checks passwords in the browser against salted, iterated SHA-256 hashes. That is fine for a study site, but a determined
person who can read the page and database could bypass it, because there is no server-side check. For stricter control, put real authentication in front of the database.

## Build and test

```
cd tools && npm install            # esbuild + puppeteer-core (build / tests only; the site itself has no dependencies)
node tools/build.mjs               # -> dist/index.html  (add --dev for an unminified build)
node tools/validate-notes.mjs      # structure checks on every notes file
node tools/verify-code.mjs         # compiles and runs every C / C++ snippet in the notes   (needs: pip install ziglang)
node tools/validate-questions.mjs content/questions/*.json
node tools/verify-questions.mjs  content/questions/*.json     # compiles and runs the code questions
```

## Project layout

```
netlify.toml, package.json   Netlify build settings and dependencies
netlify/functions/db.mjs     API (login, register, data) -> Turso
db/schema.sql                database tables
src/                         app, notes renderer, styles, service worker, icons
content/                     notes and question banks (+ specs)
build/ppt-text/              text extracted from institute PDFs (source for notes)
tools/                       build, init-db, dev-api, validators and verifiers
config.json                  idle time (admin login comes from Netlify env vars)
```

## Adding or editing content

- **A topic:** edit `content/notes/<id>.js` (format in `content/NOTES_SPEC.md`), run `node tools/validate-notes.mjs <id>`, then rebuild.
- **Questions:** add a JSON file to `content/questions/` (format in `content/QUESTIONS_SPEC.md`), validate, rebuild. A question's `topic` decides which notes / video / PPT are linked when a student gets it wrong.
- **Videos / PPT:** `src/courses.js` lists the Drive file IDs. Students need access to that Drive folder.

## Sources and honesty about content

- The notes were written from the institute's lecture slides plus general knowledge. **Big Data** and **AI** have no slides, so those two are supplementary theory written for CCAT level.
- Questions are original or adapted in the style of the official C-DAC sample paper and the institute's own PDFs. Where an institute answer key was wrong or assumed a 32-bit machine, the correct answer is used and the explanation says so.
  Mock-test websites were not copied. The exam pattern in the app (2 sections, 50 questions, 60 minutes, +3 / −1) follows the institute material; always confirm dates and pattern on the official C-DAC site.
- All numbers in aptitude, OS, networking and data-structure questions were produced by scripts, and every C/C++ output was produced by compiling and running the program.
