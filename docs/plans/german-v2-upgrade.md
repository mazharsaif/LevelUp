# German Track Upgrade Plan & Resume Log (2026-12-09)

> **Purpose:** Durable execution checklist & status log so work resumes cleanly from any checkpoint.
> **Rule:** Hindi pronunciation hints (`hindi: true` default in `store.js`, `hi=` in lessons) MUST remain ON for both Hindi and English zero-beginners.

## Status Summary
- Current phase: **M3 done -> starting M4**
- Last tested commit on `main`: `841078d` (`SW v178`)

---

## Milestones

### M1. Create durable plan & tracker
- [x] Create `docs/plans/german-v2-upgrade.md`
- [x] Link this plan in `TODOS.md`

### M2. Zero-Beginner Cards, Phonetics, Tour & Lesson Pacing
- [x] Replace untransliterated `Ü/ö/ä` and ambiguous `hy` in early English `hint` strings in `content/de-los/lessons/01.md`–`12.md` (`hi=` left intact!) — ready for M6 `build_los_content.py` rebuild.
- [x] Upgrade `wordCard()` & `note()` (`app/js/lesson.js`): Hindi hints preserved (`hindi: true`), tappable word glosses (`glossLine` + `wireGloss(lb)`), beginner register/region badges (`cardBadges`), inline umlaut/ß mouth tips (`soundTip`).
- [x] Improve `preview()` (`Listen first` in `app/js/lesson.js`): active line display, `"👀 Peek line"` toggle, and `🐢 Slow` speed toggle.
- [x] Honest lesson progress bar (`R.mainTotal`, `next()` increments `R.done` only on `!cur?.retry`).
- [x] Fix `blank()` (`app/js/store.js`): dynamic `today()` / `addDays(today(), 90)` defaults, `hindi: true` preserved.
- [x] Fix UI paper cuts (`app/js/app.js`): distinct book/flashcard SVG in `GLYPH.vocab` (keeping `Aa` exclusively for Text Size), and suppress `.aa-tip` / auto-tour during `in-lesson` / `tourRunning()`.

### M3. Animated, Pattern-Revealing Tables & Syntax Lego Cards (`app.js`, `styles.css`, `workbook.js`)
- [x] Add `enhanceGrammarTables(root)` in `app/js/app.js` + CSS animations in `app/styles.css`: progressive 2-row reveal (`+ Next row` / `▶ Build` / `Show all` / `↺ Reset`), pattern insight banner (`ROW_TIP`), tap-to-hear audio on table cells, and `👁 Test me` tap-to-reveal mode.
- [x] Add `mountSyntaxCard(root, g)` in `app/js/app.js`: interactive timeline (`g1`), animated Verb-Second `[Slot 1][Slot 2·VERB][Slot 3]` swap (`g9`), Modal bracket (`g67`/`g68`), and Accusative focus swap (`g26`).
- [x] Upgrade Workbook `table()` (`app/js/workbook.js`): step-by-step single-row switcher (`← Prev` / `Next ›` / `Full table`) for 4+ row tables (`table-14-1`) without breaking `#chk` grading.

### M4. Conversational AI Voice Talking Agent (`server_fastapi/ask.py`, `main.py`, `app/js/voice.js`, `extra.js`, `app.js`)
- [x] Backend (`server_fastapi/ask.py` + `main.py`): add `talk()` + `POST /api/talk` endpoint powered by Groq (`gpt-oss-120b`), returning structured JSON (`reply_de`, `reply_en`, `gentle_fix`, `hint_de`, `hit_goals`, `done`) constrained to A1 vocabulary & active scenario.
- [x] Frontend (`app/js/voice.js` + route `#/talk` + link in `app/js/extra.js` & `app/js/app.js` & `app/sw.js` precache):
  - Scenario picker (`Bakery`, `Café`, `Greeting a neighbour`, `Train station`, `In the shop`, `Free A1 chat`) with 3 checklist objectives per scene.
  - **🎤 Tap to speak** (`SpeechRecognition` `de-DE`) + type fallback, spoken AI reply (`SpeechSynthesis` `de-DE` + slow toggle), clickable word-by-word gloss on every reply, inline `"💬 Coach"` recast, offline/unconfigured graceful fallback message, and `+5 XP` reward on scenario clear (`S.voice` synced via `store.js` & `merge.js`).

### M5. Dialogues Pacing & Reward (`app/js/app.js`, `tools/build_los_extra.py`)
- [x] Progressive dialogue unlocks in `storiesView()` (first 2 unlocked from day 1, higher lessons unlock by `S.words["l" + x.lesson + "w1"]`, plus `"🔓 Preview all"` unlock toggle) and small XP (`+3 XP` first finish) instead of `"no XP"`.

### M6. Final Build, Verification, Log & Deploy
- [x] Rebuild `tools/build_los_content.py` (`app/data/de-los.json` + `tools/audio_manifest_los.json`).
- [x] Bump `app/sw.js` `SHELL` version (`a1-shell-v179`) and verify `js/voice.js` is in `FILES`.
- [x] Run `pyrefly check` (0 errors), `test_api.py` (with `POST /api/talk` check), `node --check app/js/*.js app/sw.js`, `piano_test.mjs` (13/13), headless Chrome E2E `german_v2_test.mjs`, and `browser_audit_test.mjs`.
- [x] Update `PROJECT_LOG.md`, `TODOS.md`, and mark all checkboxes `[x]` here, then commit & push cleanly.
