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
- **German A1 extras (12-08):** live. Try on the phone. Later: more exam tasks, speaking exam part, Android core port.
- **Piano course (12-07):** try version 1 on the phone (sound delay, key size, landscape, chord timing). Then Stage 3 (reading music).
- **Short reading stories (12-07):** 1-3 minute stories with known words and grammar. Plan and samples: `docs/german/short-stories.md`. Waits for choices on story types, story source and XP.
- **Android widget aura per rank (12-05, later):** the widget emblem aura is still violet (`Look.kt` `emblem()`); the web app now fills the aura per rank in the rank's colour. Draw it in `rankColor(rank)` instead, then rebuild the APK. The widget gets `aura` = progress inside the rank (0 to 1).
- **Push notifications when the app is closed (taha 8f9e):** needs the Web Push / native reminder work below; not a quick fix.
- **Exercise variety (12-03):** mixed review + Practice tile are built (try on live). Designs for C (word mastery levels) and D1-D7 (new exercise types) are at https://claude.ai/artifact/7ZnXmWJJp4LYbTTFBN2Scq. D1-D7 are all built (12-03; D2, D4, D5, D6, D7 not deployed yet). The Practice page (types, focus, size; design A) is built, not deployed. Left: D3 "Show a hint" link, irregular verbs for D7, Settings switches for D4/D7 (hide English, hide pattern), then C. Each new type also needs a Kotlin port + golden tests.
- **Voice translate button (12-01, think about it first):** tap an always-visible 🎤 button, say "how do I say …", get the German. `POST /api/translate` and speech recognition already exist. Plan: (1) a 🎤 button next to 🐞 and a voice sheet that removes "how do I say"; (2) optional Android floating bubble over all apps that opens the same sheet. Other choices: Quick Settings tile or widget; Groq Whisper if phone transcription is poor. Open questions: only inside LevelUp or over all apps? Android or iPhone? German only or the course language?
- Welcome tour should show up on the first login of a new account (feedback 7f8b, 11-29; the report was deleted with the account).
- **CI follow-ups (11-29):** Gradle 8.11.1 is out of date (CI warning, not urgent). CD was decided on 12-02: see the next item.
- **Reminders APK (11-29):** build the signed release on the Lenovo (`tools/android/build_native.sh`, key in `~/.levelup-android`), then deploy so `native.json` offers it. The web part is live; the ⏰ Reminders button shows only in the new APK.
- **Finish the server move (11-26)**: old droplets are powered off; delete 168.144.78.71, 167.71.237.48, 206.189.136.229, 206.189.138.165 once sure; decide sfo2 vs Bangalore. Details: PROJECT_LOG Pending
- Add a second way into the droplet (second SSH key from another device, or a tested Droplet Console login), so losing one laptop can't lock us out again
- German plan remap (0bf8): **built as the situation-first A1 roadmap** (`docs/german/a1-situation-roadmap.md`, 34 units, all words scheduled, everyone restarts; see PROJECT_LOG State 11-24). **Not deployed yet: ship = rsync audio + deploy.** Follow-ups: checkpoint days, revisit cards, unit-35 mock exams, load is about the same as before with all words (peak ~54 vs ~59 cards/day), so consider a longer default date. Old diagnosis: `docs/decisions/feedback-decisions-2026-11-24.md` §3
- Lesson quick wins from the Duolingo review (independent of the roadmap): combo colour on the progress bar, labelled free mistakes round, listening skip that substitutes a text item + Undo, distractors from the previous lesson (roadmap §3, §10 P1)
- Gate board emblems (82bb): pick layout + variant from `docs/designs/gate-board-82bb-v2.html`, then build
- Push notifications / reminders (11-15): Web Push for PWA; native app already has local notifications for nudges and Hunter reminders
- Alpha test 2 remaining items (11-19): audible Ch 1 drills, content error table (see `docs/reviews/alpha2-2026-11-19.md`; 0% grammar pass gate, mid-lesson reload resume, and `/api/bugs` admin restriction fixed 2026-12-09)
- Alpha test 1 medium items (11-15): onboarding leads with "Create profile" + Playful/Plain theme + light theme; hero/aura visible on Today; diamonds purpose/shop + gift rarity; real review-summary screen; honest weekly gates; tune SR; reconcile ETA/pace math; rebalance early path; even card density + mobile code/table + search/bookmarks
- SE path exercises: build the exercise types per node, then fill the other 7 branches; gate "Learned" on them
- Concept checks for other SE branches (`prd` added 12-09; `math` already has them); maybe a branch-level "Foundation check"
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
- 2026-12-09: UX & UI polish pass (SW v183, tracked in [docs/design/ux-ui-audit-comparison.html](docs/design/ux-ui-audit-comparison.html)) — WCAG AA theme contrast fixes, unlocked pinch-zoom, top safe-area insets, `>= 40–44px` touch targets, `3px :focus-visible` rings, `prefers-reduced-motion` support, responsive 2-col mobile tiles + gradient `.home-cta`, desktop `860px` width & bounded Piano keyboard, `.tablewrap` Party compare tables, progressive `wordCard` details & slim feedback drawer, keyboard-accessible `.gw` glosses, `100dvh` Voice Partner layout + active pulsing mic, `#/path` Unit jumper, compact SE header + `#fb` auto-scroll, above-fold Setup, tappable locked items, and `sheet()` dialog ARIA/Escape handling.
- 2026-12-09: Follow-up edge-case cleanup (SW v182) — reversed weekly bonus XP on unit decrement, guarded `toggleStep()` deduction by `today()`, ran `dailyAll()` before `settle()` (`life.js`), credited `R.gramRight` on `#ov` override + unique `sd:` keys in `startSoundDrill` (`lesson.js`), added Piano-specific `guideView()` copy (`app.js`), called `cleanup()` before `#vlogin` (`voice.js`), and checked `L.code` in `speakable()` (`audio.js`).
- 2026-12-09: Cross-track audit fixes (SW v181) — fixed Voice Partner `#vlogin` modal trigger, async fetch/mic-abort race guards (`closed`/`reqTok`), `justWon` `+5 XP earned!` banner, `audio.js` `!speakable()` event, and `#/talk` route guard (`voice.js`, `audio.js`, `app.js`); fixed `pluralCards()` German-only `"die "` guard, `PRACTICE_TYPES` label, `slisten`/`listen` Skip `_orig`/`ph`, grammar retries & mixed-review XP, and `saveRun` `retryIntro`/`past` (`lesson.js`); scoped `ROW_TIP` verb tips, excluded remaining English grammar columns from TTS/quiz, wired `clipForText` in `mountSyntaxCard`, aligned `questStatus` & `progressView` counts, fixed SE `wr` self-check Skip + Concept Check CTA (`app.js`); fixed Hunter `total` target instant settle, reversible `logUnits`/`toggleStep` XP, user-scoped `learnHits()`, `lifeBuilder` draft guard (`life.js`, `app.js`); fixed Piano `#/guide`, `backTo`, dynamic `hear` prompt, `echo` retry race, `freePlay` resize, `musicCompare` XP row, and hidden Welcome tour button (`musicui.js`, `app.js`).
- 2026-12-09: Post-v2 audit fixes (SW v180) — fixed dialogue `lessonUnlocked()` mapping & Unit Check `#/story/:id/uN` routing (`app.js`); upgraded `voice.js` (Day-1 A1 scenes, shared Android/Web `SpeechRec`/`MIC_ERRORS`, draft/hint preservation on failure, 401 sign-in shortcut, XP/banner sync); refined `enhanceGrammarTables()` column filtering, `< 6`-row default visibility, `Test me` state/CSS specificity, `clipForText()` cache, and `g7`/`g11`/`g14` syntax cards (`app.js`, `styles.css`); fixed `wordSheet` `wireGloss`, `langSteps` extra/talk steps, `editTrackSheet`, `R.mainTotal` on dictation skip/recall relearn, `soundTip` dedup, `preview()` TTS seek guard (`lesson.js`), and `workbook.js` hidden-row `#chk` guard; cleaned `°` Hindi hints, rhotic English hints, and `Ciao` button label (`content/de-los/lessons/` + `app/data/de-los.json`).
- 2026-12-09: German A1 v2 zero-beginner upgrade ([docs/plans/german-v2-upgrade.md](docs/plans/german-v2-upgrade.md), SW v179) — kept `hindi: true` ON + cleaned English phonetic hints (`content/de-los/lessons/01-09,12.md`); upgraded `wordCard()` & `note()` (`glossLine` + `wireGloss`, register/region `cardBadges`, inline `soundTip` for `ü`/`ö`/`ß`), `preview()` (`👀 Peek line` + `🐢 Slow`), honest progress bar (`R.mainTotal`), dynamic `blank()` dates (`today()`..`+90d`), book SVG `GLYPH.vocab`, tour/`.aa-tip` guard; added `enhanceGrammarTables()` (progressive 2-row reveal, `+ Next row`, `▶ Build`, `👁 Test me`, row tips, audio) & `mountSyntaxCard()` (`g1` timeline, `g9` V2 slot swap, `g67`/`g68` modal bracket, `g26` case swap) + `workbook.js` multi-row stepper; built AI Voice partner (`POST /api/talk` + `app/js/voice.js` `#/talk`, 6 scenes, SpeechRecognition/SpeechSynthesis, gentle coach recast, `+5 XP`); added progressive dialogue unlocks + `Preview all` + `+3 XP` in `storiesView()`/`storyView()`.
- 2026-12-09: Full audit fixes — restricted `GET /api/bugs` to `BUG_ADMINS`; fixed SW `/data/ds/` cache & precache (v175); fixed `merge.js` (`checks`/`exam`), `store.js` (`pace` denominator, `blank`, `addChecks` guard), `lesson.js` (mid-lesson reload resume, `nounGenders` course reset, `#unskip`, `#ov` revert, `preview`, grammar-review XP, `PASS_ACC` gate, `g66` mock), `app.js` (Unit checks bar/filter, `itemWeights`, slow audio prefetch, `musicCompare`, `.filter` `setAfterHook`, course-prefixed backups, `topRow`/`introView`); fixed German A1 (`grammarLos`, `S.exam` tracking, `workbook.js` `blanks`/`order`/`scene`/`mock`, 80 regular verbs, ellipsis `type_ans`, 17 strict giveaways, 2nd ads/signs, `sie/Sie` tables, splits `40/46/61/63`); overhauled `prd` branch (blockquote & list-answer builder fix, mobile tables, uniform intros, worked Echo examples, SE cross-links, `_tree.json` exercises/`mins`, `tree_check.mjs` selectors, balanced `MF`/`MC`, 57 concept checks with `WR`/`ASN`/`STEP`).
- 2026-12-06: CD setup finished: a push to `main` deploys after green CI (steps in `deploy/README.md`).
- 2026-11-29: CI green: setup-uv pinned to v10.4.0; Kotlin core caught up with the web (golden data regenerated; roadmap path order, `checks`, `resetAt`, pace counts today and parts, manual-mode goalDay, German word forms), 16/16 core tests pass.
- 2026-11-29: ⏰ Reminders on the Android app (study, streak, review, own; exact / about on time / full alarm), tested in the emulator.
- 2026-11-29: account `taha` deleted completely at the user's request (twice: the phone's local copy re-uploaded into the re-created account). Login, progress, backups, activity, study-helper lines and all 24 feedback reports removed; no archive kept. Sign-up now drops old local data under the same name (sw v105).
- 2026-11-26: dev tools on the Lenovo laptop (uv, Node via nvm, Chrome); steps in `~/Documents/NewSystemSetup.txt`. StayLit dropped.
- 2026-11-24: Translator (41ab, option A): Translate card on Words, local lookup first, AI for the rest via `/api/translate` (built, tested on the scratch server, not deployed)
- 2026-11-23: single live environment (dropped the dev/main two-instance idea); `_` developer accounts + `devaccounts.py`; test notifications to mazhar
