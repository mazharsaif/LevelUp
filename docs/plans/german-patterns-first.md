# German A1: patterns first

Status: built on 2026-12-15, not deployed. The text below is the plan. These points are different in the build:

- **Words:** every course word becomes a speaking word. 1,380 words are "say" words at once. 277 words start with "understand", and the app asks for them in German after 14 days. Only 51 words are off the path.
- **New words:** about 120 official A1 words were missing. Lessons 78 to 83 add them.
- **Speaking:** new "Say it aloud" session. One spoken task in each word part. Counter "Words I can say".
- **No pilot:** the whole course changed at once.
- **Length:** the word parts still have about 7,900 steps, not 5,500. More words and more speaking use the saved time.
- **Own production:** about 45% of the answers in a word part (the goal was 50%).
- **Transfer:** the app now counts right answers on new words (Patterns page). No learner data exists yet.
All counts come from `app/data/de-los.json`, `content/de-los/` and `app/js/lesson.js`, unless the text says "estimate".

## 1. The main idea

Today the unit of learning is **one word card**. Change it to **one pattern, used on many words**.

The proof of learning also changes. Today: "Do you remember this card?" New: "Can you do this with a word you never saw?"
A learner can pass the first by rote. A learner can pass the second only with the rule.

Flash cards stay, but in a smaller role. Nobody can derive "Tisch" from a rule.

## 2. Why the course feels like rote

| # | Finding | Evidence |
|---|---|---|
| 1 | Too many cards | 1,614 cards. The Goethe A1 list has about 650 entries, and the learner must actively use only about half of them |
| 2 | Too much card work | 401 lesson parts × about 20 steps = about 8,000 steps. At 0.45 min per step (the app's own figure) this is about 60 hours, or 40 min a day for 90 days, before review |
| 3 | Lessons train words only | One part = 4 words. About 12 of its 16 questions ask the learner to recognise something. The pattern gets one old grammar question at the end |
| 4 | The rule comes after the words | The learner meets 144 nouns before the lesson on der / die / das, and 155 before the gender clues |
| 5 | Useful patterns come late | können is lesson 34. gern is lesson 63. und / aber / oder is lesson 64, after 1,312 words |
| 6 | Grammar review repeats the same question | `S.rev` stores a hash of one fixed question. The learner can memorise the answer and not the rule |
| 7 | Wrong options are random words | `clozeFor` picks random words of the same type. The learner never compares two forms that are easy to confuse |
| 8 | Discovery is almost absent | 1 of 31 workbook exercises is "Find the rule". It is outside the lesson path |
| 9 | Some words serve the lesson, not the learner | The alphabet lesson teaches Xylophon, Yacht and Zebra. Grammar terms have cards |

The app already has good rules, tables and tips. The problem is their place: after the words, as text to read.

## 3. The fastest ways to learn, and what we do now

| Rank | Method | Why it is fast | Now |
|---|---|---|---|
| 1 | High-value patterns early | One rule gives hundreds of sentences | Late |
| 2 | Useful words only | Less to learn and less to review | Weak |
| 3 | Notice → guess → rule → use on new words | The learner owns the rule | Almost absent |
| 4 | Sentence frames ("Ich möchte …") | The learner can speak from day 1 | Not a system |
| 5 | Compare confusing pairs | It prevents the usual A1 errors | Weak |
| 6 | English and Hindi as a bridge | Many words and structures are free | One Hindi note |
| 7 | Recall with spaced review | Best tool for true facts | Strong. Keep |
| 8 | Easy connected text and audio | The learner sees patterns in real use | Dialogues exist, but mostly outside the path |
| 9 | Speak and write early | It shows the gaps | Voice partner and writing exist. No link to a pattern |
| 10 | Mnemonics | Good for facts that have no rule | Almost absent |

What research says, with its limits:
- **Teach rules openly.** Reviews of many studies favour explicit teaching over implicit teaching. Their tests may favour it too.
- **Mix practice types.** One study of 129 learners found that blocked plus mixed practice beat either one alone. Other studies found no difference. So: first one pattern alone, then mixed.
- **Mnemonics plus recall** gave better memory after one week than mnemonics alone. I found no study on German gender.
- **Word lists by category** (all colours, all family words) gave slower learning in the early studies. Later results are mixed. Words from one *situation* are the safer choice.

## 4. Patterns that our own word list contains

| Pattern | Coverage in our course | Accuracy |
|---|---|---|
| Gender: -ung, -heit, -keit, -schaft, -ion, -tät, -ik, -enz, -ur → **die** | 49 nouns | 48 right (not Friseur) |
| Gender: -chen, -lein, -um, -ment → **das** | 14 nouns | 14 right |
| Gender: days, months, seasons, weather, compass → **der** | 39 nouns | 39 right |
| Gender: woman with -in → **die** | 12 nouns | 12 right |
| Gender: long word = gender of its last part | 94 nouns | 91 right |
| **These five together** | **208 of 682 nouns** | **98%** |
| Gender: ends in -e → **die** (a good guess) | 97 more nouns | 82% |
| Plural: the 5-line rule below | 610 nouns | 79% if we ignore the umlaut, 68% exact |
| Past: regular ge-…-t or …-t | 136 of 230 verbs with forms | – |
| Past: ends in -en | 76 verbs, about 50 base verbs | 6 sound families |
| Spelling almost the same as English | about 200 words | counted by script, some errors |
| Related to English by a sound change, or close to it | about 95 words | my own selection |

**Do not teach "-er → der" as a rule.** In our list it is right for only 48 of 79 nouns (die Mutter, das Wasser, das Zimmer).
Use it only for people who do a job: der Lehrer, der Bäcker.

About 55% of nouns have no safe clue. For these, use memory aids: a colour, the article in every audio clip, and an image.

**Plural in 5 lines**
1. Ends in a, i, o, u, y → **-s** (Autos).
2. **die** words → **-n / -en** (Lampen, Wohnungen). -in → -innen.
3. der / das words on -er, -el, -en, -chen → **no change** (Lehrer).
4. der / das words on -e → **-n** (Namen).
5. Other der / das words → **-e** (Tische). Learn short das words with -er as a group: Kinder, Bücher, Häuser.

## 5. The pattern map (24 patterns)

Each pattern gets one card, one hook, one set of examples and its own review date.

### A. Sounds and free words
| # | Pattern | Shortcut or hook |
|---|---|---|
| P1 | Spelling → sound | ei and ie: say the **second** letter in English. ei = "eye", ie = "ee" (Wein / Wien). w = v, v = f, z = ts |
| P2 | Sound changes from English | d→t: door/Tür, drink/trinken. t→z/ss: ten/zehn, water/Wasser. p→f/pf: ship/Schiff, apple/Apfel. k→ch: make/machen, milk/Milch. th→d: three/drei, brother/Bruder. v/f→b: have/haben, half/halb. gh→ch: night/Nacht, eight/acht |
| P3 | Long words are Lego | Read from the end. Haus + Tür = **die** Haustür |
| P4 | Numbers | 3–9 + zehn; 21 = "one-and-twenty". Odd: sechzehn, siebzehn, zwanzig, dreißig. Order: 2nd–19th **-te**, from 20th **-ste**. Odd: erste, dritte, siebte, achte |

### B. The sentence engine
| # | Pattern | Shortcut or hook |
|---|---|---|
| P5 | Verb endings | **e, st, t, en, t, en**. wir and sie/Sie = the dictionary form |
| P6 | sein and haben | The two verbs to learn by heart. They also build the past |
| P7 | Verb in position 2 | The verb has a fixed seat. The other parts move round it |
| P8 | Questions | Yes/no: verb first. W-question: W-word, then verb. **wer = who, wo = where** (they cross) |
| P9 | Vowel change | Only **du** and **er/sie/es**. e→i/ie (sprichst, siehst), a→ä (fährst) |
| P10 | The bracket | Position 2 … end. One idea, three uses: *kann … kommen*, *stehe … auf*, *habe … gekauft* |
| P11 | Joiners that do not move the verb | **ADUSO**: aber, denn, und, sondern, oder |
| P12 | Order of details | **Te-Ka-Mo-Lo**: when, why, how, where |

### C. Nouns
| # | Pattern | Shortcut or hook |
|---|---|---|
| P13 | Gender clues | The five clues in section 4 |
| P14 | Plural | The 5 lines in section 4. All plurals take **die** |
| P15 | The ein family | ein, kein, mein, dein, sein, ihr, unser: the same endings. Learn one table, get all |
| P16 | nicht or kein | kein = **k + ein**. Use it where "ein" or no article stands. Use nicht for the rest |

### D. Cases
| # | Pattern | Shortcut or hook |
|---|---|---|
| P17 | Accusative | **Only der changes: der → den**, ein → einen |
| P18 | Dative | der/das → de**m**, die → de**r**, plural → de**n** + n. Table: **RESE NESE MRMN** (last letters of der die das die / den die das die / dem der dem den) |
| P19 | Pronouns copy the article | de**n** → ih**n**, de**m** → ih**m**, de**r** → ih**r**. mich/dich, mir/dir |
| P20 | Prepositions with one case | Accusative: **DOGFU** (durch, ohne, gegen, für, um). Dative: aus, bei, mit, nach, seit, von, zu, sung to the Blue Danube |
| P21 | Place or movement | Wo? = dative (im Park). Wohin? = accusative (in den Park). Wo**hin** has "hin" = "to there" |
| P22 | Time words | **um** + clock, **am** + day, **im** + month. "halb vier" = half **to** four = 3:30 |

### E. The past
| # | Pattern | Shortcut or hook |
|---|---|---|
| P23 | Perfekt | ge + stem + **t**. Movement or change of state → **sein**; also bleiben. be-, ver-, er-, ent- and -ieren → no ge |
| P24 | Families of -en verbs | See below |

| Family | Verbs in our course |
|---|---|
| ei → ie | bleiben–geblieben, schreiben–geschrieben, steigen–gestiegen, scheinen–geschienen, entscheiden–entschieden |
| i → u | trinken–getrunken, finden–gefunden, singen–gesungen, verbinden–verbunden |
| e → o | sprechen–gesprochen, nehmen–genommen, helfen–geholfen, treffen–getroffen, werfen–geworfen |
| ie → o | fliegen–geflogen, schließen–geschlossen, verlieren–verloren, ziehen–gezogen |
| same vowel | lesen–gelesen, sehen–gesehen, geben–gegeben, fahren–gefahren, schlafen–geschlafen, kommen–gekommen |
| odd ones | gehen–gegangen, stehen–gestanden, sitzen–gesessen, liegen–gelegen, sein–gewesen, werden–geworden |

## 6. Course material to add

1. **24 pattern cards**: 3 examples, one question, one-line rule, one hook, 12–20 *new* items for the transfer test.
2. **30 sentence frames** from day 1. Examples: Ich möchte … · Ich brauche … · Kann ich … ? · Gibt es hier … ? · Wo ist … ? · Was kostet … ? · Ich muss … · Mir gefällt … · Wie sagt man … ?
   30 frames × 20 words = 600 sentences.
3. **12 short stories**, one per unit. Each story repeats the unit pattern 8–12 times. Use `docs/german/short-stories.md`.
4. **Confusing-pairs set**: ei/ie, wer/wo, sie/Sie, nicht/kein, den/dem, mich/mir, wo/wohin, kennen/wissen, nach/zu, haben/sein, schon/schön.
5. **False friends**: bekommen = get, also = so, wer = who, fast = almost, Rat = advice, Gift = poison.
6. **Word families** on the card: fahren → abfahren, Fahrrad, Fahrkarte.
7. **Hindi bridge** (shows only when Hindi is on):

| German | Hindi help |
|---|---|
| du / ihr / Sie | तुम / तुम लोग / आप (the app already has this) |
| einundzwanzig | इक्कीस also puts the one first |
| mein / meine follows the noun | मेरा / मेरी does the same |
| Ich muss heute **arbeiten** | मुझे आज **काम** करना है: the main action also comes late |
| **Mir** ist kalt, das gefällt **mir** | **मुझे** ठंड लग रही है, **मुझे** यह पसंद है |
| halb vier = 3:30 | Trap. Hindi counts from three: साढ़े तीन |

8. **"My patterns" page**: the 24 patterns, a strength bar for each, and the cheat sheet. This replaces separate tips, why-cards and tables as the one place for rules.

## 7. New lesson shape

Now: card, card, card, card, then quizzes. New, with about the same number of steps:

| Step | What happens | Example: der → den |
|---|---|---|
| 1. Notice | 3 sentences with the change in colour | Der Kaffee ist heiß. Ich trinke **den** Kaffee. |
| 2. Guess | The learner chooses the rule | "Which article changed?" |
| 3. Rule | One line and one hook | Only der changes |
| 4. Use it on new words | 4–5 items not shown before | Ich suche ___ Schlüssel |
| 5. Compare | Two forms side by side | **Der** Hund schläft / Ich sehe **den** Hund |
| 6. New words | 5 words of the situation, inside the pattern | Ich nehme **den** Salat |
| 7. Make it | Change or build sentences | "Say it with Käse" |
| 8. Real use | Mini dialogue or voice task | Order a meal |

**Example of a full pattern card (P10, the bracket)**
> Ich **kann** heute nicht **kommen**. · Ich **stehe** um sieben **auf**. · Ich **habe** Brot **gekauft**.
> *What do the three sentences share?* → Two verb parts. One is in position 2. One is at the end.
> *Hook:* The verb is a sandwich. Everything else is the filling.
> *New items:* Put "morgen arbeiten müssen" into the sandwich.

Today these three uses are separate topics in lessons 33–35, 39 and 44.

## 8. Exercises: remove, reduce, change, add

### Remove from the path
- Article questions on a noun with no clue and no earlier meeting. They are guesses.
- Cards for grammar terms (Infinitiv, Präfix …). Show the term on the pattern card only.
- One card per number. Teach 0–12, the odd ones and the rule. The app creates the rest.
- Alphabet showcase words (Xylophon, Yacht, Zebra …). Teach sounds with useful words.

### Reduce
- Pick-the-meaning: at most 2 times per word. Then the learner must produce it.
- Match pairs: only in review, not in each lesson part.
- Cards for compound words: show the parts first, and let the learner guess.

### Change
- **Wrong options** must be near misses (den / dem / der), not random words.
- **Grammar review** must make a new question for the same pattern each time.
- **Feedback on a mistake** must name the pattern: "Masculine object → den". Then give one new item.
- **77 separate Practice chapters**: move the rule before the words. Keep the questions as the item bank.
- **Gender question**: show the clue after the answer ("-ung → die").

### Add (in this order)
| # | Exercise | Trains | Base in the app |
|---|---|---|---|
| E1 | Find the rule | Noticing | workbook `rule` |
| E2 | New word, same rule | Transfer | new generator |
| E3 | This or that | Confusing pairs | `gmc` step |
| E4 | Change the sentence: ich→er, +nicht, today→yesterday, +können | Control | `gq` step + generator |
| E5 | Sentence swapper: one frame, change one slot | Speaking | `build` / `say` steps |
| E6 | Sort by clue | Gender, plural, haben/sein | workbook `sort` |
| E7 | Decode the word (Schiff = ?) | Free words | `mc` step |
| E8 | Build the compound | Word building | `gq` step |
| E9 | Pattern hunt: tap each accusative in a story | Reading | stories |
| E10 | Voice task with a target pattern | Free use | `voice.js` scenes |

## 9. Words: three levels

| Level | Words (estimate) | Treatment |
|---|---|---|
| **Use** | about 650 | Full card, recall and recognition review |
| **Understand** | about 750 | Short card, recognition review only |
| **Derive** | about 210 (numbers, compounds, -in forms, optional cards) | No scheduled card. The pattern covers it. The word returns only after a mistake |

Estimated effect: about 5,500 lesson steps and not 8,000, which is about 30% less. The larger saving is in review.
Base for "Use": the official Goethe list. All words stay in the app, so nobody loses a word.

## 10. New order: one pattern family and one situation per unit

This keeps all 77 lessons and their numbers. I checked it by script: no lesson lock breaks.

| Unit | Situation | Patterns | Lessons (file numbers) |
|---|---|---|---|
| 1 | Hello | P1, P2, P4 | 1, 2, 5, 6, 3, 4, 7, 8 |
| 2 | About me and you | P5–P8 | 11, 12, 13, 14, 9, 10, 29, 18 |
| 3 | My things and family | P3, P13–P16 | 19, 20, 76, 21, 75, 24, 25, 17 |
| 4 | What I can, want and like | P9, P10, P11 | 28, 67, 68, 77, 74, 15 |
| 5 | Food and shopping | P17, P19, P20 | 26, 16, 30, 48, 27, 31, 69 |
| 6 | My day | P10, P22 | 22, 23, 34, 73, 33, 37, 38, 50, 57 |
| 7 | Yesterday | P10, P23, P24 | 41, 44, 45, 46, 42, 47 |
| 8 | Where things are | P18–P21 | 32, 35, 36, 70, 71, 72 |
| 9 | In town | P12, P21 | 39, 40, 56, 65 |
| 10 | Home and health | P18 again | 64, 43, 59 |
| 11 | Free time | P11, P15 again | 49, 51, 52, 53, 54, 55 |
| 12 | Offices and exam | all mixed | 58, 60, 61, 62, 63, 66 |

| Topic | Lesson position now → new | Words before it now → new |
|---|---|---|
| der / die / das | 23 → 17 | 416 → 282 |
| können | 34 → 26 | 560 → 411 |
| gern | 63 → 28 | 1,288 → 452 |
| und / aber / oder | 64 → 29 | 1,312 → 476 |
| Clock time | 18 → **38** | 294 → 672 |
| Perfekt | 44 → **48** | 832 → 915 |

The last two rows are the price. Frames cover the gap: "Um wie viel Uhr?" goes into unit 1 as a fixed phrase.
From the first der word on, show the gender colour and the article. Do not wait for unit 3.

Note: `books-comparison.md` said "do not change the order now". These numbers are the reason to change that advice.

## 11. Build plan

| Phase | Content | Size |
|---|---|---|
| **0. Quick wins** | Near-miss wrong options. Clue after each gender answer. Grammar terms and Xylophon off the path. Pattern name in error feedback | Small |
| **1. Pilot: unit 3** | 4–5 pattern cards, E1–E4 and E6, pattern review with new items, first "My patterns" page | Medium |
| **2. Decide** | Compare the pilot with the old lessons (section 12). Continue only if it wins | Small |
| **3. Order and word levels** | New `plan.md` order, `tier` field, short cards | Medium |
| **4. All patterns** | Other patterns, frames, Hindi bridge, E5, E7, E8 | Large |
| **5. Real use** | 12 stories, pattern hunt, voice tasks | Large |

**Technical risks**
- Unit checks save by unit number (`S.checks`, `S.utest`, ids `u1x` …). A new order needs new ids, or an old "done" lands on the wrong unit.
- Word ids do not change, so learned words stay safe.
- Percent and level can move when the weights change. Tell the learners.
- The Android core does not know new step types or `tier`. The widget count can differ until it is updated.
- A generator can make odd sentences. Use checked slot lists, not free combination.
- A native speaker must check the pattern cards, hooks and Hindi notes.

## 12. How we know that it works

| Measure | Now | Goal |
|---|---|---|
| **Transfer**: right answers on words never seen | Not measured | 80% one week later |
| Answers the learner produces, per part | about 4 of 16 | 8 of 16 |
| Steps for the course | about 8,000 | about 5,500 |
| Words before the first own sentence with a frame | Not measured | under 20 |

Transfer is the key number. If it stays low, the learner still memorises.

## 13. Decisions taken (2026-12-15)

1. **Start:** the whole course at once. The app is still for testing.
2. **Order:** the new order in section 10, with lessons 78 to 83 added.
3. **Words:** keep a full speaking vocabulary. "Understand" is only the first step for a word.

## Sources

- [Goethe A1 word list](https://www.goethe.de/pro/relaunch/prf/ca/A1_SD1_Wortliste_02.pdf)
- [Norris & Ortega, type of instruction](https://www.deepdyve.com/lp/wiley/does-type-of-instruction-make-a-difference-substantive-findings-from-a-9dzVAhpcHv/), [Goo et al., implicit and explicit instruction](https://www.degruyterbrill.com/document/doi/10.1075/sibil.48.18goo/html)
- [Practice type and schedule in a second language](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/dynamic-interplay-between-practice-type-and-practice-schedule-in-a-second-language/C01D682D82EDBD00AF29965FCA57BAF3), [Pan et al. 2019, Spanish verbs](https://sc-pan.github.io/pdf/PLPR_2019.pdf)
- [Miyatsu & McDaniel 2019, keyword plus retrieval](https://link.springer.com/10.3758/s13421-019-00936-2)
- [Semantic and thematic clustering](https://ideals.illinois.edu/items/19069), [Nakata & Suzuki, related and unrelated words](https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10)

I read search summaries of these studies, not the full papers.
