# Piano track: plan (version 3)

Status (12-07): version 1 is built (Stages 1 and 2, free play, play along). The staff drawing, Stage 3 and later are not built.

## 0. Decisions so far (owner, 12-06)

| Question | Decision |
|---|---|
| Engine | **B: a new course type with its own lesson path**, like the language courses |
| Goal piece | **"River Flows in You"** (Yiruma). Pop songs with chords on the way. |
| Keyboard | **No keyboard planned. Learn completely on the phone.** |
| Reading music | **Yes. It is part of the main path now.** |
| Default note names | **Do Re Mi** (fixed Do: Do = C) |
| Time | **15 to 20 minutes a day** |
| Learners | Only the owner now. Others later, so build it for many learners from the start. |

Assumption to confirm: single notes show as Do Re Mi. **Chord names always show as letters** (C, G, Am, F), because every chord chart uses letters. The app teaches the link early: Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = B. The staff and the keyboard can show Do Re Mi, letters, Sa Re Ga, or no labels.

## 1. Goal

A total beginner, with no keyboard, learns on a phone to read simple music, play chords in time, and play both hands of one real piece: "River Flows in You".
The phone has a small playable keyboard. Every exercise is graded by the app, because every answer is a tap.
The plan has two goals in order: first pop songs from chord charts (early wins), then the goal piece (a longer road).

## 2. What a phone can and cannot teach

| Can teach (touch only) | Cannot teach well on glass |
|---|---|
| Key names, layout, sharps and flats | Finger technique and hand shape |
| Reading the staff and rhythm | Touch and volume control (no key weight) |
| Chords: shapes, names, sound | The pedal |
| Changing chords in time | Posture |
| Ear: pitch, major or minor, intervals | Fast, even runs of notes |
| Playing a melody and a left-hand pattern, one hand at a time | |
| Both hands together, slowly, on a stacked keyboard (section 3) | |

Honest limits for "River Flows in You":
- Sources call it intermediate. The original has a flowing right-hand melody over a repeating left-hand pattern. On a phone, the notes are reachable, but speed and smooth, soft playing are not like a piano.
- A phone is small. A tablet or a larger screen helps a lot. A keyboard is **not needed to start**. The plan does not depend on one. If the owner later wants the piece to sound and feel right, a real keyboard will help more than any app. Do not buy one because of this plan.
- A laptop's letter keys can work as a free two-row keyboard (an optional extra, not the main path).
- The app says all this in plain words, so the owner is never surprised.

## 3. The playable keyboard and the sound (`app/js/piano.js`)

**Layout.** 8 white keys fit a 392 px portrait phone (about 49 px each). Two octaves by sideways scroll and octave buttons. Landscape shows two octaves at once.
**Input.** Pointer events with multi-touch, so a three-key chord sounds together. Sound starts on `pointerdown`. A PC keyboard mapping for testing.
**Labels (a switch).** Do Re Mi (default), letters, Sa Re Ga, none. Finger numbers 1 to 5 as an option.
**Two hands on one phone.** In landscape the app can stack two strips: the left-hand strip below, the right-hand strip above. Each strip shows about 1.5 octaves, with its own labels and highlights. This gives each hand its own space on a small screen. Portrait shows one strip. Multi-touch must handle two thumbs or fingers at once.
**Guide modes.** Highlight a key. Step mode (the next key glows and waits). Free play (nothing graded).

**Sound.**

| Option | Gain | Cost |
|---|---|---|
| A. Web Audio synth | No download, offline, tiny, easy to shift pitch | Electronic tone |
| B. Recorded piano samples | Real piano sound | 1 to 3 MB, licence to check, more work |

Version 1 uses A behind one function `playNote(midi, dur)`, so B can replace it later.
**Backing beat.** The same synth also makes a simple drum and bass loop at a set tempo. This is what the learner plays along with. No audio files are needed.

**Risks.**
- Audio delay on Android is often 40 to 100 ms. Pre-create the audio nodes, use the low-latency setting, and test on the owner's phone before writing any lessons (Phase 1).
- Browsers start audio only after a tap. The first touch must start it.
- Silent or battery-saver mode may play quietly. Show a "No sound?" hint, like the German clips do.

## 4. Exercise types (all graded by the app)

| Type | The learner does | Graded by |
|---|---|---|
| Find the key | Taps "Sol" on the keyboard | the key |
| Name the key | A key glows, picks its name | the choice |
| Hear it | Hears a note, taps it | the key |
| Major or minor | Hears a chord, picks | the choice |
| Build the chord | Taps the three keys of Am | the set of keys |
| Chord switch | Changes C to G to Am to F on time | the chord at each beat, within a time window |
| Echo | Hears 3 to 5 notes, plays them back | the sequence |
| Tap the rhythm | Taps along with the beat | timing windows |
| Play along | Plays a progression over the backing beat | chord at each bar |

Staff reading is **core** (the owner wants it, and the goal piece needs it). Extra types: *Read the staff* (a note on the lines, tap the key), *Read the rhythm* (tap what is written), *Play from the staff* (a short line, step mode), *Hands together* (two strips, step mode, slow).
This needs a staff drawing function, `app/js/staff.js`: clef, lines, ledger lines, note heads and stems, rests, ties, key signature, time signature. It must be tested well, because a wrong note on a staff teaches the wrong thing. It is built in Phase 2 with the engine.

## 5. How it fits the app (option B)

The app already has three course types: language, skill tree, and Hunter's Path. Hunter's Path was built as a separate module with its own route (`life.js` and `lifeRoute`). The piano course follows that pattern: a new type, `music`.

**Files**
- `app/js/piano.js`: keyboard widget (one and two strips), synth, backing beat.
- `app/js/staff.js`: the staff drawing (SVG).
- `app/js/music.js`: state, review scheduling, path logic (like `life.js`).
- `app/js/musicui.js`: the screens (home, path, lesson, review, keyboard, progress). Do not add them to `app.js`, which already has 3,800 lines.
- `tools/build_music_content.py`: builds `app/data/piano.json` from `content/piano/*.md` and checks it, like the language builders.
- `app/data/courses.json`: add `{id: "piano", type: "music", group: "Music", content: "data/piano.json"}`.
- `app/js/app.js`: one line in `route()`: if the course type is `music`, call `musicRoute(h)`.
- `app/sw.js`: add the new files, bump the version.

**State** (in the existing per-learner, per-course progress file, so the server needs no change):
`S.music = {items, done, bits, songs, practice, settings}`
- `items`: every note, chord and rhythm the learner has met, each with its own review schedule.
- `done`: finished lessons and their dates.
- `practice`: seconds of active practice per day (the time tracker already exists).
- `settings`: label style, hasKeyboard, tempo.
- `merge.js` needs rules for these fields: the last grade wins for an item, finished lessons are joined, practice takes the higher value. This is required for a second device.

**Review.** Reuse the existing spaced-repetition maths (`nextIvl` in `store.js`) on `S.music.items`, with the same four grades. Do not put music items into `S.words`: the language code counts everything in there.

**Level and rank.** Show a "Piano level" from the share of the curriculum learned, weighted by memory health, like the A1 percent. Reuse the ranks E to S.

**Not built at first:** the Kotlin port (widgets and reminders), Party comparison, Games. Daily reminders can reuse the existing generic reminder.

**Cost, honestly.** B needs a new engine: about the size of Hunter's Path plus a keyboard component plus lesson content. Plan for several sessions of work. The first usable lesson arrives in Phase 3, not Phase 1. The plan below builds one full lesson end to end first, so problems show early.

## 6. The daily session (15 to 20 minutes)

| Min | Part | What happens |
|---|---|---|
| 0 to 4 | Warm-up review | 6 to 10 due items: notes, chords, a chord switch. The app picks them. |
| 4 to 12 | New lesson | One part: a short card, a try on the keyboard, 4 to 6 exercises. |
| 12 to 18 | Play along | A progression over the backing beat. Slow first. |
| 18+ | Done | Practice minutes added to the streak. A short "what you can play now" line. |

The daily goal is **minutes of active practice** (15 by default), not XP. The streak counts days that reach it.

## 7. Curriculum (from zero)

About 55 lessons, each 3 to 4 short parts. Pop chords come first for early wins. Reading music starts early, because the goal piece needs it.

**Stage 1. Meet the keyboard** (touch only)
1. Sound: high, low, loud, quiet
2. Black-key groups of two and three; find Do (C)
3. The white keys: Do Re Mi Fa Sol La Si, and the letters C D E F G A B
4. Octaves
5. Black keys: sharps, flats, half steps
6. Beat and tempo: tap along
7. Check: find and name any key

**Stage 2. Your first chords**
1. What a chord is
2. Major chords: C, F, G
3. Minor chords: Am, Dm, Em
4. Major or minor by ear
5. Changing chords: C to G, G to Am, Am to F
6. Check: build and switch four chords

**Stage 3. Read music** (starts here, runs next to the chord stages)
1. The staff, the treble clef, and Do on the staff
2. Notes up the staff: Do to Sol, then the full treble range
3. Note lengths: whole, half, quarter, eighth; rests
4. Bars and 4/4 time
5. Ties, dots, and the bass clef
6. Sharps and flats on the staff; key signatures (A major first)
7. Reading a short line at sight
8. Check: read and play a 4-bar line

**Stage 4. Four-chord songs**
1. The loop C, G, Am, F (I, V, vi, IV)
2. Playing it over a backing beat, slow to medium
3. Chord rhythms: whole, half and quarter beats
4. Other keys: G and D, then A major and its chords
5. Other common loops
6. Check: play a loop for one minute without mistakes

**Stage 5. Chord charts and "My songs"**
1. Reading a chord chart: names, bars, repeats
2. Slash chords and simple sevenths
3. **My songs:** the learner types a chord chart and a tempo. The app plays the backing beat and highlights each chord.
4. Song shapes: intro, verse, chorus

**Stage 6. Two hands on a screen**
1. Broken chords (arpeggios): one chord, played note by note
2. A left-hand pattern alone, slow, then at tempo
3. A melody alone in the right hand
4. Putting two hands together, 2 beats at a time, on the stacked keyboard
5. Hands together, a whole bar, then four bars
6. Playing in time with a metronome, and slowing down on purpose

**Stage 7. Road to "River Flows in You"**
The piece is cut into small sections. For each section: read it, play the left hand alone, play the right hand alone, then both hands, at 50 percent speed, then faster.
The keys, chords and time signature are **to be verified** from a legal score before any lesson is written (see below).
1. The key and the chords of the piece (the lesson uses what the score says)
2. Section 1, left hand
3. Section 1, right hand
4. Section 1, hands together
5. and on, section by section
6. Playing the whole piece slowly, then at tempo
Each section unlocks the next. There is no promise how long this takes. It depends on practice, and a simplified arrangement can come earlier than the full piece.

**Stage 8. Ear and more theory**
Intervals, scales, major or minor by ear, echo exercises, more chords.

First release (version 1): Stages 1 and 2, plus free play and one play-along. About 13 lessons. It tests the keyboard on the owner's phone and shows whether the idea works. Stage 3 (reading) follows at once, because it is on the road to the goal.

**What the sources say about the goal piece (checked 12-06, not enough to teach from).**
- Time signature: 4/4 in the sources found.
- Key: **the sources disagree**. The original is most often given as A major, with the progression I, vi, IV, V (A, F#m, D, E). Some published editions are in F# minor, E minor or A minor, so an edition's key is not the original's.
- Difficulty: usually called intermediate. A simplified arrangement is available commercially.
- Before Stage 7 is written: choose one specific edition (for example a simplified one), check its key, chords and notes against that score, and write the lessons from it. Never teach from memory.

**Songs and copyright.** The app ships **no copyrighted melodies, scores or lyrics**.
- "River Flows in You" is a copyrighted work. The app cannot include its score. The learner gets a legal edition (bought or licensed) and uses it.
- The app teaches the skills: reading, chords, hands separate and together, the key. The owner follows their own copy of the score.
- Idea, to decide later: a private notes entry tool, where a learner types a short section from their own score for personal practice. It would hold the learner's own data only, not shipped content. Decide before building, and check the licence of the edition.
- Chord progressions are teachable. Example song names may be added only after a person checks each one.
- Built-in practice tunes come only from the public domain.

## 8. Work plan

| Phase | Work | Size |
|---|---|---|
| 0 | Owner confirms section 10. Music facts, editions and licences to check. | small |
| 1 | **Prototype:** keyboard (one strip and two strips), synth, free play, a three-key chord, a backing beat. Measure the delay and the two-thumb feel on the owner's phone. Stop and decide if it feels right. | medium |
| 2 | Engine core: course type `music`, state and merge rules, review scheduling, the daily session shell, **the staff drawing** | large |
| 3 | **One full lesson end to end** (Stage 1, lesson 2): card, keyboard try, exercises, review. Test with headless Chrome. | medium |
| 4 | Stages 1 and 2 content and builder checks. Version 1 ends here. | large |
| 5 | Stage 3: reading music (staff exercises, rhythm reading) | large |
| 6 | Stage 4: backing beat, chord switch and play-along scoring | large |
| 7 | Stage 5: chord charts and "My songs" | medium |
| 8 | Stage 6: two-hand exercises and scoring | large |
| 9 | Stage 7: the goal piece, written from a checked edition | large |
| 10 | Stage 8 and polish | medium |

Test rules (same as the rest of the app): scratch server on port 8899, headless Chrome, a developer account on live, never real learners' progress. Unit-test the scoring of every exercise, especially the timing windows, and the staff drawing (every pitch and length). A person checks the music facts: chord names, notes, keys. Never invent a fact.

## 9. If a keyboard arrives later

- It is **not planned**. Nothing in the plan needs one.
- If the owner gets one, a keyboard can send notes to the phone over USB or Bluetooth (MIDI). The browser feature is Web MIDI. It should work in Chrome on Android. It may not work in the native app's WebView without extra code. **Check before promising it.**
- The same lessons would then take input from the real keys. The on-screen keyboard stays.
- Technique lessons (posture, hand shape, the pedal) could be added then.

## 10. Still open

1. **Do Re Mi and chords:** do you agree that single notes show as Do Re Mi and chord names as letters?
2. **The score:** which edition of "River Flows in You" will you use? A simplified one is easier and legal to buy. Tell me the edition or the key it is in. I teach from that score, not from memory.
3. **Your phone:** what is its model and screen size? Two-hand play on a small screen needs a test. A tablet changes the plan for the better.
4. **Daily goal:** is 15 minutes of active practice, counted by the app, the right default?
5. **Other songs:** do you want other pop songs on the way, or only this one? (Titles only. I check each for copyright.)

## 11. Risks

- **Expectation:** a screen does not feel like a piano. Say so in the app.
- **Delay:** late sound spoils play. Phase 1 tests this before any lesson is written.
- **Timing scores:** a play-along score that is too strict or too loose feels unfair. Tune it with real use, with a "forgiving" setting.
- **Cost of option B:** a new engine is a large build. The plan stops for review after Phase 3 and after version 1.
- **Wrong music facts:** a wrong chord name teaches the wrong thing. A person checks the content.
- **Copyright:** see section 7.
- **Two hands on glass:** the piece asks for steady, soft arpeggios. A phone cannot give that feel. Phase 1 tests two-thumb play before the path depends on it.
- **The goal is far:** Stage 7 comes after about 40 lessons. Pop songs and chord charts give wins on the way.
