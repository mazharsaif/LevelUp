# LevelUp todos

Two lists. **Mine** = Mazhar's own todos and feedback (accounts `mazhar` / `taha`). **Others** = suggestions from other people, each with the suggester's name. Seeded from `PROJECT_LOG.md` Pending on 2026-11-23; the log keeps the technical notes, this file is the list. Move finished items to **Done** with a date.

## Mine (Mazhar)

### Czech A1
- Ask a native Czech speaker to check `content/cs-a1/` (examples, phrases, cases, aspect pairs)
- After deploy: `rsync -az app/audio/ levelup-droplet:LevelUp/app/audio/`

### Feedback, later
- iOS app next to the download button (11-20) — ON HOLD indefinitely (12-03, feedback 94e9)
- Chatbot for doubts (brainstorm with the user first)
- Typo / alternate-answer grading
- Story listening exercises (optional, zero reward; design in `docs/reviews/alpha2-2026-11-19.md`)
- Party join system: list parties, request to join, any member accepts, max 10, party tab

### Todos
- **Android widget aura per rank (12-05, later):** the widget emblem aura is still violet (`Look.kt` `emblem()`); the web app now fills the aura per rank in the rank's colour. Draw it in `rankColor(rank)` instead, then rebuild the APK. The widget gets `aura` = progress inside the rank (0 to 1).
- **Level-up animation (taha 9b54, 12-05):** owner chose design C (12-05). Pick one of 4 variations in `docs/design/levelup-anim/mockup-c.html` (C1 rings, C2 letter flip, C3 slam, C4 squeeze and expand; rank change and level change look different, text on 3 lines), then build it in `lesson.js` `finish()`.
- **Push notifications when the app is closed (taha 8f9e):** needs the Web Push / native reminder work below; not a quick fix.
- **Exercise variety (12-03):** mixed review + Practice tile are built (try on live). Designs for C (word mastery levels) and D1-D7 (new exercise types) are at https://claude.ai/artifact/7ZnXmWJJp4LYbTTFBN2Scq. D1-D7 are all built (12-03; D2, D4, D5, D6, D7 not deployed yet). The Practice page (types, focus, size; design A) is built, not deployed. Left: D3 "Show a hint" link, irregular verbs for D7, Settings switches for D4/D7 (hide English, hide pattern), then C. Each new type also needs a Kotlin port + golden tests.
- **Voice translate button (12-01, think about it first):** tap an always-visible 🎤 button, say "how do I say …", get the German. `POST /api/translate` and speech recognition already exist. Plan: (1) a 🎤 button next to 🐞 and a voice sheet that removes "how do I say"; (2) optional Android floating bubble over all apps that opens the same sheet. Other choices: Quick Settings tile or widget; Groq Whisper if phone transcription is poor. Open questions: only inside LevelUp or over all apps? Android or iPhone? German only or the course language?
- Welcome tour should show up on the first login of a new account (feedback 7f8b, 11-29; the report was deleted with the account).
- **CI follow-ups (11-29):** Gradle 8.11.1 is out of date (CI warning, not urgent). CD was decided on 12-02: see the next item.
- **Finish CD setup (12-02, code is in the repo, not live yet):** a push to `main` deploys after green CI: GitHub Actions sends the commit over SSH with a key that can run only `levelup-deploy`; the server restarts the app, checks `/api/health` for 30 s, and rolls back if it fails. Full steps with commands: `deploy/README.md`. Short list:
  1. Laptop: `ssh-keygen -t ed25519 -N '' -C levelup-actions-deploy -f ~/.ssh/levelup_actions`
  2. Droplet: make a read-only GitHub deploy key (`~/.ssh/github_deploy`), add the `.pub` under the repo's Settings > Deploy keys (write access OFF), add `IdentityFile ~/.ssh/github_deploy` to the `Host github.com` block in the droplet's `~/.ssh/config`.
  3. Droplet: `ssh -A levelup-droplet 'cd LevelUp && git pull --ff-only && sudo install -m 755 deploy/levelup-deploy /usr/local/bin/levelup-deploy'`
  4. Droplet: add one line to `~/.ssh/authorized_keys`: `restrict,command="/usr/local/bin/levelup-deploy" <contents of levelup_actions.pub>`
  5. GitHub secrets: `DEPLOY_SSH_KEY` (private key), `DEPLOY_HOST` (206.189.213.12), `DEPLOY_KNOWN_HOSTS` (`ssh-keyscan -t ed25519 206.189.213.12`; compare with the fingerprint in `PROJECT_LOG.md`).
  6. Run Actions > Deploy > Run workflow once by hand, then `curl https://levelrise.org/api/health`.
  Notes: the scripts were only syntax-checked, never run end to end; audio is still synced by hand with `rsync`; the CI release check (SW `SHELL` bump) runs only on tag pushes, not on `main` pushes.
- **Reminders APK (11-29):** build the signed release on the Lenovo (`tools/android/build_native.sh`, key in `~/.levelup-android`), then deploy so `native.json` offers it. The web part is live; the ⏰ Reminders button shows only in the new APK.
- **Finish the server move (11-26)**: old droplets are powered off; delete 168.144.78.71, 167.71.237.48, 206.189.136.229, 206.189.138.165 once sure; decide sfo2 vs Bangalore. Details: PROJECT_LOG Pending
- Add a second way into the droplet (second SSH key from another device, or a tested Droplet Console login), so losing one laptop can't lock us out again
- German plan remap (0bf8): **built as the situation-first A1 roadmap** (`docs/german/a1-situation-roadmap.md`, 34 units, all words scheduled, everyone restarts; see PROJECT_LOG State 11-24). **Not deployed yet: ship = rsync audio + deploy.** Follow-ups: checkpoint days, revisit cards, unit-35 mock exams, load is about the same as before with all words (peak ~54 vs ~59 cards/day), so consider a longer default date. Old diagnosis: `docs/decisions/feedback-decisions-2026-11-24.md` §3
- Lesson quick wins from the Duolingo review (independent of the roadmap): combo colour on the progress bar, labelled free mistakes round, listening skip that substitutes a text item + Undo, distractors from the previous lesson (roadmap §3, §10 P1)
- Gate board emblems (82bb): pick layout + variant from `docs/designs/gate-board-82bb-v2.html`, then build
- Push notifications / reminders (11-15): Web Push for PWA; native app already has local notifications for nudges and Hunter reminders
- Alpha test 2 bugs B1–B6 (11-19), nothing fixed yet: grammar part passes at 0%, mid-lesson reload loses the lesson, Party table shows all users to any sign-up, … (see `docs/reviews/alpha2-2026-11-19.md`); also audible Ch 1 drills, progress-number fixes, content error table
- Alpha test 1 medium items (11-15): onboarding leads with "Create profile" + Playful/Plain theme + light theme; hero/aura visible on Today; diamonds purpose/shop + gift rarity; real review-summary screen; honest weekly gates; tune SR; reconcile ETA/pace math; rebalance early path; even card density + mobile code/table + search/bookmarks
- SE path exercises: build the exercise types per node, then fill the other 7 branches; gate "Learned" on them
- Concept checks for SE branches (only maths has them); maybe a branch-level "Foundation check"
- More practice types (order the flow, match the terms, fill the code); maths next branches (differential equations, econometrics)
- Decide whether XP / streak / diamonds should be global per learner (now per course)
- Confirm domain auto-renew (`levelrise.org`, `level-up.com.de`)
- Re-add the no-porn gate to Hunter's Path when wanted (taken off 11-23)
- Review droplet feedback: `tools/feedback.sh` works again from the laptop (11-26: 6 open reports)
- Update the deck screenshots (new hero forms, Settings tab, auto goal, icon)
- Possible extra branches: VPNs / WireGuard / Tailscale, mkcert and local names
- Extend 🎤 Speak it to vocab
- Before going public/selling: regenerate audio with Azure; ask the Goethe-Institut about the A1 word list
- Native app not built yet: inline quick review in widgets, widget config screen, Hunter corner brackets, background sync
- Not deployed yet (11-21): Monte Carlo branch, native beta APK, Ranks page (check whether later deploys already carried them)

## Others (with the suggester)

| From | Suggestion | Status |
|---|---|---|
| batul | Flip cards without "Still learning / I knew it", meaning shown directly | needs approval (phrase flip cards done 11-21) |
| batul | "Wrong when right": Check is enabled after one tile (Say-it with only "Wie geht" placed) | needs approval (Check unlock fixed 11-21, re-verify) |
| batul | Translator: German ↔ English lookup for words and sentences | done 11-24 (not deployed) |
| batul | Remove the Lessons tab | done 11-24 (not deployed) |

Rule: reports from `taha` / `mazhar` are implemented directly; others wait for Mazhar's approval.

## Done
- (move finished items here with the date)
- 2026-11-29: CI green: setup-uv pinned to v10.4.0; Kotlin core caught up with the web (golden data regenerated; roadmap path order, `checks`, `resetAt`, pace counts today and parts, manual-mode goalDay, German word forms), 16/16 core tests pass.
- 2026-11-29: ⏰ Reminders on the Android app (study, streak, review, own; exact / about on time / full alarm), tested in the emulator.
- 2026-11-29: account `taha` deleted completely at the user's request (twice: the phone's local copy re-uploaded into the re-created account). Login, progress, backups, activity, study-helper lines and all 24 feedback reports removed; no archive kept. Sign-up now drops old local data under the same name (sw v105).
- 2026-11-26: dev tools on the Lenovo laptop (uv, Node via nvm, Chrome); steps in `~/Documents/NewSystemSetup.txt`. StayLit dropped.
- 2026-11-24: Translator (41ab, option A): Translate card on Words, local lookup first, AI for the rest via `/api/translate` (built, tested on the scratch server, not deployed)
- 2026-11-23: single live environment (dropped the dev/main two-instance idea); `_` developer accounts + `devaccounts.py`; test notifications to mazhar
