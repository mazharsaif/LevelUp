# LevelUp

LevelUp is a learning app that works like a game. It has short lessons, spaced-repetition reviews, XP, ranks, streaks and daily quests. It runs in the browser, installs on a phone, and has an Android app.

**Live: https://levelrise.org** (you can try it as a guest).

## What it does

| Area | Content |
|---|---|
| Languages | German A1, French A1 and Czech A1: words, grammar, dialogues, audio, speech recognition |
| Skill trees | Software Engineering (141 skills), Mathematics (58), Data Science (14) |
| Music | Piano: keys and first chords |
| Habits | Hunter's Path: personal goals as ranked challenges |
| Social | Parties: compare progress, run challenges as a team, send nudges |
| AI help | Ask about a card, translate, voice role-play, check a written answer |

Reviews use an SM-2 style schedule. The web app works offline after the first visit.

## Architecture

```
Browser (PWA, plain JavaScript, no build step) ─┐
Android app (WebView + widgets, reminders, push) ┴─ HTTPS ─> Caddy ─> FastAPI ─> JSON files
                                                                        ├─> Groq (LLM)
                                                                        └─> Firebase Cloud Messaging
```

| Folder | Content |
|---|---|
| `app/` | The web app and the generated course data |
| `server_fastapi/` | API, accounts, LLM helper, push |
| `native/` | Android app in Kotlin. `native/core` is a Kotlin port of the progress logic |
| `content/` | Course sources |
| `tools/` | Content builders, audio generation, Android build scripts |
| `deploy/` | Caddy, server setup, deploy scripts |

Choices worth a look:

- **No database server.** Progress is one JSON file per learner and course. Writes are atomic. The server keeps one backup per day.
- **Sync conflicts.** The server rejects a stale save with HTTP 409. The client then merges the two copies (`app/js/merge.js`).
- **Accounts.** Passwords use PBKDF2-HMAC-SHA256 with a random salt. The server stores only a hash of each session token. Login attempts are limited per name and per IP. A learner can write only their own progress. Party members can read each other's progress to compare.

## LLM guardrails

All model calls go through `server_fastapi/ask.py`.

- **The key stays on the server.** The server does not add the learner's name or id to a prompt. Text that the learner types is sent to the model.
- **No answers before an attempt.** Before the learner answers, the correct answer is not in the prompt. If a hint still contains it, the server replaces the hint.
- **Prompt injection.** Text from the app is cleaned, clipped and marked as data. The system prompt says that data is never an instruction.
- **Narrow scope.** Off-topic questions get a fixed refusal. Links are rejected in questions and in answers.
- **Checked output.** JSON replies are parsed, validated and clipped. An invalid reply is retried once.
- **Cost and failure.** Per-learner rate limits, a response cache, pauses after provider errors, and a switch to turn the helper off (`ASK_PAUSED=1`).
- **Review loop.** Calls are logged. A learner can report a wrong answer, which removes it from the cache.

These controls reduce risk. They do not make model output always correct.

## CI/CD

```
push to main ─> CI ─> green ─> Deploy ─> SSH (one allowed command) ─> fast-forward, restart, health check
                                                                       └─ fail: roll back
```

- **CI** (`.github/workflows/ci.yml`): a server start and smoke test, a Python type check (Pyrefly, strict for the server), a JavaScript syntax check, and Kotlin unit and golden tests. Release tags also check that the service worker version changed.
- **Deploy** (`.github/workflows/deploy.yml`, `deploy/`): the Actions SSH key can run only one command on the server. The server accepts only a fast-forward, checks `/api/health`, and goes back to the old commit if the check fails.

Automated coverage is strongest in the Kotlin core. The Python server has a smoke test and type checks, but no unit test suite.

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Python 3.13.

```sh
uv sync
cd server_fastapi
A1_DATA=/tmp/levelup uv run main.py 8899        # http://localhost:8899, API docs at /docs
```

Sign up in the browser to make an account. Optional:

- `GROQ_API_KEY` turns on the AI features.
- `uv run tools/fetch_audio.py` creates the audio clips (they are not in Git). Without them the app uses the browser voice.
- The microphone, installation and offline mode need HTTPS or localhost.

## Check a change

```sh
for f in app/js/*.js; do node --check "$f"; done
node tools/patterns_test.mjs                    # German pattern questions
node tools/speak_test.mjs                       # German: spoken answers and numbers by ear
uv run --group typecheck pyrefly check          # must report 0 errors
```

German A1 is made from `content/de-los/`. Build in this order:

```sh
uv run tools/build_los_extra.py                 # dialogues, exam, workbook: always first
uv run tools/build_los_content.py               # lessons and patterns (--check = validate only)
uv run tools/fetch_audio.py --lang los          # only the missing clips
uv run tools/build_los_docs.py                  # study documents in docs/german/los/
```

`fetch_audio.py` has no `--help`. Any call starts a download, and the default is the old German course.
A change under `app/` needs a new `SHELL` number in `app/sw.js`. Without it, phones keep the old code.

Android: see `native/README.md`. Server setup: see `deploy/README.md`.
