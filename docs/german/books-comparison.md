# Textbooks vs LevelUp German A1: comparison and plan (2026-12-08)

**Status (2026-12-08):** all four phases and the small ideas are built and live. See `PROJECT_LOG.md`. Exception: Words by topic exists already. The counts below are from before the work.

## What was read

| Book | Pages read |
|---|---|
| Netzwerk neu A1.1 (Klett) | Front pages, contents, chapters 1-2, part of chapter 3, workbook chapter 1, alphabetical word list |
| Grammatik aktiv A1-B1 (Cornelsen) | Contents, question index, units 1-4, verb tables at the end |
| Netzwerk neu A1.2 | Not read |

Compared with **German A1** (`de-a1-core`): 66 lessons, 1245 words, 66 grammar chapters.

**Rights.** German words, everyday sentences and teaching methods are free to use. The books' own texts, dialogues, exercises, pictures and audio are protected. Do not copy those into the app. All app content is our own.

## How they differ

| | Netzwerk neu | Grammatik aktiv | LevelUp |
|---|---|---|---|
| Unit | A situation with "I can" goals | One grammar point | A video-lesson topic |
| Order | Grammar comes when the situation needs it | Reference order, any entry | Grammar topics and situations in turn |
| Grammar | Small boxes, then use | Picture and table, then many exercises | Reading text, then 3-choice questions |
| Input | Dialogues, short texts, video story | Example dialogues | Single words and single sentences |
| Listening | Audio dialogues with tasks | Short clips | Word and sentence clips, dictation |
| Speaking | Partner tasks | Partner pages | Speak-it |
| Writing | Short texts about yourself | Gap texts | One sentence |
| Pronunciation | One focus per chapter | Verb rhythm list | Hints per word, alphabet lesson |
| Review | "I can" check, review chapter, exam training | None | Spaced repetition (words only), games, practice |
| Feedback | Teacher or answer key | Answer key | Immediate |

## Which helps the learner more

This is a judgement. We have no test data.

- **For memory and daily habit, the app is better.** It schedules reviews, gives immediate feedback and has audio for each word. A book does none of this.
- **For using the language, Netzwerk is better.** The learner reads and hears whole conversations. The learner then says and writes things about their own life.
- **For grammar, Grammatik aktiv is better.** The learner must produce the form. In our app, 422 of 423 grammar questions are a choice of 3.
- **A book alone is slow for a solo learner.** Many Netzwerk tasks need a class or a partner.

The fastest path is our app engine with the books' method.

## Gaps found in our course

These are facts from the data.

1. **Plurals.** 17 of 504 nouns show a plural, and only as a note. Netzwerk gives the plural with every noun from chapter 2.
2. **Basic word sets are not complete.** Months: 2 of 12. Seasons: 2 of 4. Colours: 4 of 6. A sample of 9 basic foods: 1 of 9. The hidden classic course has all months, seasons and colours.
3. **Word list.** The A1.1 list has about 1000 entries. About 430 are words in our course. About 110 more show only in example sentences. These counts are approximate. Many missing entries are classroom words or names, which we do not need.
4. **Grammar production.** The learner almost never types a grammar form.
5. **Grammar review.** Only words come back on a schedule. Grammar does not.
6. **No connected text.** No dialogues and no stories.

## Plan

Each phase can ship alone.

### Phase 1: fill content gaps (small)
- Add a `pl=` field to nouns. Show it on the card. Ask for it in review after the word is known.
- Add the missing basic sets. Use our classic course and the Goethe A1 list as sources. Add words only at the end of a lesson, because of word ids.

### Phase 2: make grammar active (medium, the largest learning gain)
- Add typed questions: complete the ending, complete the verb form, build the table.
- Write 8-12 new questions per core grammar chapter. Write them ourselves.
- Put missed grammar questions into spaced review.
- Colour the verb ending and the gender in tables.

### Phase 3: dialogues and goals (medium to large)
- Add one short dialogue per situation lesson: listen first, answer 2-3 questions, then read. This joins the short-stories plan (`short-stories.md`).
- Add role play: the app says one side, the learner says or types the other.
- Show an "I can" check at the end of a lesson, with a link to weak items.

### Phase 4: exam and sound (later)
- A review block every 8-10 lessons that mixes old material.
- Goethe A1 style tasks: listening, reading, form, short message. The study helper can grade the message.
- Pronunciation drills: umlauts, long and short vowels, `ei / eu / au`, `r`, question melody.

### Smaller ideas
- A "Why ...?" list that links a learner's question to a lesson.
- "Write about you": 3 sentences, graded by the study helper.
- Word groups by topic in the Words page.

## Not recommended

- To change the lesson order now. Learners have progress, and the order is a smaller problem than the gaps.
- Picture or video stories like the books. The cost is high.
- Partner tasks in the Party feature. There are too few active learners.

## Open choices

1. Order: Phase 2 first (best learning gain) or Phase 1 first (fast, low risk)?
2. Grammar questions: write all 66 chapters, or pilot 3 (verbs, articles, accusative) first?
3. Dialogues: our own text with TTS audio in two voices. Is TTS quality enough?
