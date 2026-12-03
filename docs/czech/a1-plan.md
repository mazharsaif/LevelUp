# Czech A1 plan

Course id `cs-a1`. Language profile `cs` in `app/js/lang.js`. Target text is stored in field `de`.

## Source
- Booklet: AFS "Czech vocabulary and grammar" (20 pages). We used it for topics, word lists, the gender colours and the aspect pairs.
- The own A1 material (units, example sentences, phrases, 22 grammar chapters) is new text. It includes the basic cases (accusative, locative, genitive after prepositions). The booklet has none of these.

## Build
- Source: `content/cs-a1/` (`units.md`, `words/NN-*.md`, `phrases.md`, `grammar/NN.md`).
- Check: `uv run --no-sync python tools/build_cs_content.py --check`.
- Build: `uv run --no-sync python tools/build_cs_content.py`. It writes `app/data/cs-a1.json` and `tools/audio_manifest_cs.json`.
- Audio: `uv run tools/fetch_audio.py --lang cs` (voice `cs-CZ-VlastaNeural`). Then `rsync -az app/audio/ levelup-droplet:LevelUp/app/audio/`.

## Shape
5 stages, 27 situation units, 806 words (642 core), 296 phrases, 36 chapters (26 grammar, 10 dialogue/reading), a checkpoint after every third unit.
Plan start date: 2026-12-03.

## Genders
No articles. Whole nouns get a colour: living masculine (dark blue), masculine thing (light blue), feminine, neuter, plural. The gender question has 4 buttons (`genderQ` in the profile).

## Rules
- After the first deploy, add words only at the end of a unit. Word ids are `u<N>v` plus position. Other changes move learner progress.
- Pronunciation hints (`cz_hint`) and Devanagari come from rules. They are a guide, not a proof.

## Caveat
A native Czech speaker has not checked the text. Check the example sentences, the grammar chapters (cases, aspect pairs) and the phrases.

## Chapters (12-03 revision)
The first release had 22 chapters. We added the instrumental (22), reflexive verbs (18), imperative (29), dative (31) and 10 dialogue or reading chapters (3, 6, 13, 16, 24, 26, 27, 30, 33, 36), then renumbered all chapters in teaching order. Cases and the accusative moved to unit 18 (food is the object of verbs). The old chapter numbers 3 to 22 changed. Learner progress on the first release would move, so we did this only because the course was new.
Not in A1 yet: the genitive (only after prepositions), plural cases, the vocative as a rule, and compound sentences. These belong to A2.
