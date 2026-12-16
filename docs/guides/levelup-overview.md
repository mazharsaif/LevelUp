# LevelUp: how it works (reading guide)

Read time: about 25 minutes. Use it to prepare the 15-minute talk.
The deck: https://claude.ai/artifact/SHQmmMxfeHeupont17W7Rd

## 1. The 30-second pitch

LevelUp is a phone-first learning app. It has language courses (German, French, Czech), skill-tree courses (software, maths, data science) and a habit tracker (Hunter's Path). It is one plain-JavaScript web app. A small FastAPI server stores progress. There is no database and no build step.

Say this first. Then show one screen.

## 2. The learner's view

1. **Learn.** A lesson is cut into short parts: about 4 words or 3 phrases. Each part teaches, then tests.
2. **Review.** Spaced repetition brings each word back just before the learner forgets it.
3. **Earn.** XP, a level from 1 to 100 and a rank from E to S.
4. **Return.** Daily quests, streaks, reminders and mini games.

The game layer exists to make people come back. The learning science sits in the review step.

### Three kinds of course

| Kind | Unit | Movement | Data |
|---|---|---|---|
| Language | words, grammar, phrases | path of lessons, reviews | one JSON file per course, plus audio |
| Skill tree | reading cards (60-150 words) and questions | skills unlock by prerequisite | tree file plus one file per chapter, loaded on demand |
| Hunter's Path | a "gate" (goal) with check-ins | lives; a miss costs one | `life.json` |

The language engine came first. French and Czech reuse it through a **language profile** (`app/js/lang.js`). The skill-tree engine came later.

## 3. Architecture

```
Phone (PWA, service worker, localStorage)
   |  HTTPS
Caddy  (certificates, gzip)
   |  127.0.0.1:8000
FastAPI (Python 3.13, uvicorn, systemd)
   |-- JSON files in ~/levelup-data
   '-- Groq API (optional study helper)
```

Key points:

- The phone does most of the work. The server stores progress and checks logins.
- FastAPI listens on localhost only. Caddy is the only public door.
- The Android app is a thin Kotlin WebView shell around the same web app. It adds widgets, reminders and self-update.
- The server has three jobs: store state, run accounts, call the AI helper.

## 4. The tech stack and the reasons

| Layer | Choice | Reason |
|---|---|---|
| Front end | plain JS modules, no framework, no build | edit a file, refresh, ship |
| Offline | service worker, localStorage | learners have weak signal |
| Server | FastAPI, uvicorn | typed, small, free API docs at `/docs` |
| Storage | JSON files, daily backups | simple for about 15 learners |
| Audio | edge-tts neural voices, made ahead | free, fast, cached on the phone |
| Hosting | DigitalOcean droplet (1 GB), Caddy, Cloudflare DNS | about 6 USD a month |
| Tooling | uv, Pyrefly type checker, GitHub Actions | same checks on the laptop and in CI |
| Android | Kotlin WebView shell | notifications, widget, one-tap update |

## 5. Components

### Web app (`app/js/`)

| File | Role | Size |
|---|---|---|
| `store.js` | state, sync, spaced repetition, XP, level, rank | ~1,000 lines |
| `lesson.js` | exercise engine, reviews, finish screen | ~1,800 |
| `app.js` | router and every view | ~3,800 |
| `lang.js` | per-language profile (articles, accents, speech) | ~200 |
| `games.js` | Article Rush, Sound Match, Speed Match | ~320 |
| `audio.js` | plays mp3; falls back to speech synthesis | ~100 |
| `merge.js` | merges progress from two devices | ~135 |
| `ask.js`, `translate.js` | study helper, translator | ~190, ~280 |
| `remind.js`, `cardtime.js`, `bugreport.js` | reminders, time per card, bug button | small |

`sw.js` is the service worker. It lists the files to cache and a version name (`a1-shell-v147` at the time of writing).

### Server (`server_fastapi/`)

| File | Role |
|---|---|
| `main.py` | routes: progress, accounts, bugs, backups, health (~1,200 lines) |
| `auth.py` | PBKDF2 password hashes; sessions stored as SHA-256 of the token |
| `ask.py` | study helper, translator, answer grading (Groq) |
| `cardtime.py` | time per card, to find hard cards |
| `devaccounts.py` | creates test accounts that start with `_` |

Data folder (outside git): `users.json`, `auth.json`, `sessions.json`, `progress/<user>@<course>.json`, `backups/`, `bugs/`, `ask/`, `cardtime/`.

### Content tools (`tools/`)

Content is code. Scripts build it from sources and check it.

- `export_data.py` builds the first German course from books.
- `build_los_content.py` builds German A1 from lesson Markdown.
- `build_fr_content.py` builds French. It checks genders, two examples per word, answers, and that every item is on the path.
- `build_se_content.py` builds reading chapters for the skill trees.
- `fetch_audio.py` makes mp3 files with edge-tts. File names are hashes of voice and text. It fetches only missing clips.

**Rule to remember:** after the first deploy, word ids are fixed. Learner progress points to them. Add new words at the end of a lesson only.

## 6. The learning engine

- **Two schedules per word.** Recall (English to German, typed) and recognition (German to English). Each follows SM-2 with four grades: Again, Hard, Good, Easy.
- **The app grades typed answers.** Clean = Good. A typo or wrong article = Hard. Wrong = Again.
- **Memory fades.** An overdue word loses 1/14 of its health each day, down to 25%. The level can drop.
- **A1 percent** = vocabulary 55 + grammar 30 + phrases 15, weighted by memory health.
- **Level** 1 to 100 follows A1 percent. Ranks E, D, C, B, A, S start at levels 1, 10, 25, 45, 70, 95.
- **Pass mark.** A lesson part counts only at 60% first-try accuracy.

Why this is good: the level shows what the learner really knows, not how long they played.

## 7. Offline and sync

- The service worker caches the app and course data when it installs. Audio is cached when it first plays. Reading chapters download only when opened.
- The phone keeps state in localStorage and sends it to the server.
- The server rejects stale writes with HTTP 409. The phone then merges (`merge.js`): for most fields the higher value wins; for review grades the one graded last wins.
- A new release bumps the cache name. The web app reloads quietly. The Android app downloads the new APK, checks its SHA-256 and shows "Update now".

## 8. Deploy and operations

1. Push to `main`.
2. CI runs three jobs: a server smoke test (start with empty data, check `/api/health`), Pyrefly type check, JavaScript syntax check.
3. The Deploy workflow starts when CI passes.
4. It connects over SSH with a key that may run only `levelup-deploy` (forced command).
5. `levelup-deploy` pulls the commit, runs `uv sync`, installs the Caddyfile if it changed and restarts the systemd service.
6. Releases are tagged `vYYYY.MM.DD.NN`. `/api/health` reports the version.

Manual step: new audio goes up with `rsync`.

**One environment.** There is no staging copy. Test on live with `_test_user` accounts. Reason: `docs/guides/single-environment.md`.

## 9. The AI helper

- Runs on the server. Calls Groq (`openai/gpt-oss-120b`).
- Before the learner answers, it gives only a hint. The correct answer never goes into the prompt.
- Nothing that identifies the learner is sent.
- Limits: 1 request per 2 seconds, 30 per hour. Answers are cached. Every call is logged. A kill switch exists.
- The app works with no key. The chips just do not show.

## 10. The feedback loop

A bug button sits on every screen. It sends a snapshot: screen, lesson step, device, recent JavaScript errors. Reports land in `~/levelup-data/bugs`. Most recent features started as learner reports (for example, the two review schedules).

## 11. Trade-offs (be honest in the talk)

| Choice | Gain | Cost |
|---|---|---|
| No framework, no build | fast edits, easy hosting | `app.js` has 3,800 lines; no JS type check |
| JSON files | easy backup, nothing to run | fine for 15 learners, not thousands |
| One live environment | no drift | tests run on live |
| Kotlin copy of `store.js` | widgets work offline | two copies to keep equal (golden tests) |
| Audio made ahead | fast, free, offline | clips not in git |

Story: the first Android signing key lived on one laptop and was lost. No update could install over the old app. Lesson: back up keys in two places.

## 12. Questions to expect

- **Why no database?** Few users, one writer per file, easy backup. Move to SQLite or Postgres when users or write conflicts grow.
- **Why not React?** One developer, no build wanted. The cost is a big `app.js`.
- **How do you test?** CI smoke test, type check, scratch server, headless Chrome scripts, test accounts on live. There is no full automated UI test suite.
- **What does it cost?** About 6 USD a month. The AI helper uses a free tier.
- **Is learner data safe?** Passwords are hashed. Sessions store only a hash of the token. Daily backups. Nothing identifying goes to the AI.
- **How does it scale?** It does not yet. One small server and JSON files. See trade-offs.

## 13. Where to read more

- `PROJECT_LOG.md`: state, pending work, changelog.
- `docs/guides/database-structure.html`: data layout.
- `docs/guides/single-environment.md`: why one environment.
- `deploy/README.md`: server setup.
- `native/README.md`: Android app.
- `server_fastapi/README.md`: API.

## Talk timing

| Min | Slide |
|---|---|
| 0:00 | Cover |
| 0:30 | What it is |
| 1:30 | The learner's loop |
| 2:30 | Three kinds of course |
| 3:30 | Architecture |
| 5:00 | Tech stack |
| 6:00 | Web app files |
| 7:00 | Server |
| 8:00 | Content pipeline |
| 9:00 | Spaced repetition |
| 10:00 | Offline and sync |
| 11:00 | Deploy |
| 12:00 | AI helper and feedback |
| 13:00 | Trade-offs |
| 14:00 | Open questions, Q and A |
