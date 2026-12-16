# French A1: patterns first

Status, 2026-12-15: the user said "implement". We use the recommended answers of section 17. Units 1 to 3 are built as a pilot: 13 patterns, 12 frames, 8 ear drills and the new order. The small text corrections are done. Only developer accounts (`_test…`) see it (`pilotOn` in `app/js/store.js`). Next: a French speaker reads the text (`docs/guides/a1-checks-by-people.md`). Then come the other patterns, stories, talks and the exam part.
All counts come from `app/data/fr-a1.json`, `content/fr-a1/`, `app/js/lesson.js` and scripts. The scripts are in `/tmp/claude-1000/s/188079684271/scratchpad/french/` (`sim.mjs`, `sim2.mjs`, `web/top.txt`). "Estimate" marks a number that is not a count.

## 0. Short answer

1. The French course has good words and good chapters, but no pattern layer. It is a card course with reading chapters.
2. Size: 897 words, 75 word lessons (220 parts of 4 words), 23 chapters (253 questions), 16 phrase topics (264 phrases), 114 path items, 2,944 audio clips.
3. What the learner does in a word part: 21% cards, 45% choose, 18% hear and choose, 16% build or write, 0% speak. Only 2% is typed text.
4. The course has no dialogue, no story, no reading text and no writing task. The longest listening text is one sentence (16 words).
5. Grammar questions: 87% are multiple choice. A rule comes as text to read, not as a thing to find.
6. Order is the second large gap. "et", "mais", "avec", "pour" come at word 863 to 879 of 897. "aimer" is word 673. "ne … pas" is word 893. The futur proche is week 11.
7. The French sound is far from the spelling. The course has one chapter on it (Ch 1) and no ear training after that.
8. The French text is accurate. I found no hard error in about 105 items and 8 chapters. I found 5 small points (section 7).
9. Plan: 28 patterns, 12 units, the German engine made language-neutral, 5 French-only ear trainers, a DELF A1 exam layer. Old ids stay.
10. Build order is in section 15. Decisions for the user are in section 17.

## 1. Size and shape

| Item | French now | German now (for scale) |
|---|---|---|
| Words | 897 (873 core, 24 not core) | 1,724 |
| Nouns / verbs / adjectives | 476 / 121 / 102 | – |
| Word lessons | 75 (about 12 words each) = 220 parts of 4 words | 89 lessons |
| Grammar chapters | 23 (1 chapter has 8 manual parts) | 78 practice items |
| Chapter questions | 253: 221 multiple choice, 32 typed | – |
| Phrase topics | 16, with 264 phrases | 0 (phrases are in lessons) |
| Path items | 114 (75 word, 23 chapter, 16 phrase) | 175 |
| Units / checks | none | 12 units, a check in each |
| Patterns | none | 26 |
| Dialogues / stories | none | 42 dialogues, 12 long stories |
| Audio | 2,944 clips, one voice (fr-FR-DeniseNeural) | many clips, several voices |
| Hindi help | a hint for each word, 9 `{hi:}` notes (Ch 1 and 2 only) | a Hindi bridge table |
| Nouns with plural | 382 of 476 | – |
| Verbs with a past form (`perf`) | 101 of 121 | – |

Steps of the course (script `sim2.mjs` ran `vocabBitSteps` on all 220 parts of a learner who knows the earlier words): 4,362 steps in word parts. Add about 1,100 steps in phrase parts (estimate) and 253 chapter questions. That is about 5,700 steps. At 0.45 min a step (the figure in the German plan) this is about 43 hours before review.

## 2. What the learner does

Word parts (4,362 steps, counted by script):

| Kind | Steps | Share | Step types |
|---|---|---|---|
| Card (read, no answer) | 897 | 21% | `intro` |
| Choose in text | 1,962 | 45% | `mc` 1,181, `cloze` 387, `match` 214, `gender` 180 |
| Hear and choose | 783 | 18% | `slisten` 639, `listen` 144 |
| Build with tiles | 494 | 11% | `build` |
| Closing sentence (tiles, then typed) | 136 | 3% | `say` |
| Type one word | 90 | 2% | `type` |
| Speak aloud | 0 | 0% | none in word parts |

- Own production (build + say + type) is 720 steps, 16.5%. The German goal was 50%.
- Speaking exists only in two places. A phrase part asks for up to 2 spoken phrases when the microphone works (about 106 in the course, estimate). A review can swap some recall cards for "Say it" (`SAY_PER_REVIEW`). Speaking is about 2% of the course.
- Chapter questions: 87% multiple choice. The question texts are fixed. The review key `grammarKey(g.id, q)` is a hash of one question, so the learner can memorise the answer. This is the same problem as in German before the rebuild.
- Longest listening text: 16 words (one example sentence). The longest phrase is 10 words. Examples have 5.1 words on average.
- Longest reading text: a chapter. Ch 1 has 777 words. The other chapters have 129 to 318 words. There is no connected text for the learner to read as a story.
- Writing: no writing step. Ch 23 shows model messages. The learner never writes a message or fills a form in a task.
- Dictation exists (`dictate` step in `lesson.js`) but it is not a planned part of the path.

## 3. Words against a reference

There is no free official A1 word list for French. The German check used the Goethe list. For French I used two public sources:

- The Udine A1 syllabus (verb list and lexical themes), a university document that follows the CEFR "contenus clés" for A1.
- The OpenSubtitles frequency list on Wiktionary (a list of speech, not an A1 list). I used the first 640 forms. It is noisy (war, police, swear words). I read the missing words by eye.

Results:

| Check | Result |
|---|---|
| 640 most frequent forms | 434 are on a card, 86 are only in sentences or chapters, 120 are absent |
| The 120 absent forms | Most are film talk (guerre, police, tuer). About 35 are real A1 gaps (below) |
| Udine verb list (about 60 verbs) | Missing as cards: **laisser, offrir, suivre, tenir**. falloir and pleuvoir exist as "il faut" and "il pleut" |
| Udine themes | All present except materials and patterns: **à rayures, à carreaux, laine, coton, poids** |

Gaps to add (small), picked by eye: quelques, plusieurs, même, juste, longtemps, presque, sinon, dehors, car, ainsi, bravo, parfait, possible, exactement, absolument, moment, groupe, service, mariage, appel, ligne, choix, début, erreur, devenir, quitter, rendre, arrêter, laisser, offrir, suivre, tenir, rayures, carreaux, laine, coton, poids. "je voudrais" has no word card. Only a phrase has it.

The word list is good for A1 size. The problem is order, not count (section 8).

Limits of this check: the frequency list is for films. It over-weights speech and swear words. A real A1 check needs the printed "Référentiel A1" of France Éducation international. I could not open it.

## 4. Grammar against the A1 inventory

Source for the inventory: the Udine syllabus ("Connaissance active"). I read the chapter files for each point.

| Point | State | Where | Note |
|---|---|---|---|
| être / avoir | Have | Ch 3 | Age and feelings with avoir: yes |
| aller, faire, venir, prendre, vouloir, pouvoir | Have | Ch 5 | Taught in week 6. Too late for "je veux", "je peux" |
| -er verbs, spelling changes | Partly | Ch 4 | manger / acheter / préférer shown, but not as one "boot" pattern |
| Negation ne … pas, jamais, plus, rien | Have | Ch 9 | Week 5. "ne … pas" is a word card at 893 |
| Articles, partitive, du / au / aux | Have | Ch 7, 8, 17 | Ch 8 comes after 2 food lessons |
| Gender and plural | Have | Ch 6 | Clue table has 10 rows. See section 5, F18 |
| Adjectives: agreement, place | Have | Ch 12 | BAGS hook exists |
| Possessives, demonstratives | Have | Ch 13, 14 | |
| Questions: est-ce que, intonation, inversion | Have | Ch 10 | |
| Futur proche | Have, late | Ch 22 | Week 11. Should be week 3 to 5 |
| Passé composé (basic) | Have | Ch 22 | avoir and être. Good size for A1 |
| Imperative | Have | Ch 19 | |
| il y a, c'est / il est | Have | Ch 11 | |
| Pronominal verbs | Have | Ch 21 | Week 10 |
| depuis / pour / pendant | Partly | Ch 16 (depuis), Ch 20 | pendant has one example. "pour + infinitive" is in a word note |
| Prepositions of place | Have | Ch 17 | |
| Numbers incl. 70 to 99 | Have | Ch 15 | The sum hook is in the text (60 + 10). No ear training |
| Time and dates | Have | Ch 16 | |
| "il faut + infinitive", modals + infinitive | Partly | Ch 18, 19 | Not taught as one pattern |
| Stressed pronouns (moi, toi) | Partly | Ch 2 | |
| Condition politeness (je voudrais, j'aimerais) | Partly | Ch 18 | Week 8. Should be week 2 as a frame |
| Adverbs of quantity (un peu de, beaucoup de) | Have | Ch 8 | |

Coverage of the inventory is good. The gap is the way of teaching, not the list.

## 5. The French shortcuts

"Have" means taught and trained. "Partly" means the text names it, but nothing trains it.

| Shortcut | State | Place in our data |
|---|---|---|
| Silent final letters and CaReFuL | Partly | `grammar/01.md` line 95 (a table row). 24 questions in Ch 1 cover all sounds. No drill |
| Liaison and enchaînement | Partly | Ch 1 part "Linking words". Liaison only. Enchaînement is missing |
| Elision (l', j', n', qu') | Partly | Ch 1, Ch 7. No drill |
| Nasal vowels | Partly | Ch 1 table, hint scheme `ahñ ohñ añ`. Hindi has the same nasals. This is not said |
| é / è / e | Partly | Ch 1 "Accents" table |
| u / ou | Partly | Ch 1 warn box (tu / tout, rue / roue). One box, no drill |
| -tion / -té / -ment / -able look-alikes | Missing | Only gender use in Ch 6. No "free words" lesson |
| Circumflex = lost s (forêt, hôpital, fête) | Missing | 31 words on cards have a circumflex. Ch 1 says "almost no change" |
| Noun endings that show gender | Partly | Ch 6, 10 rows. Accuracy on our nouns: 78 of 87 hits (90%), but only 87 of 455 nouns have a clue (19%). German had 208 of 682 at 98% |
| "Boot" verbs (je/tu/il/ils change, nous/vous do not) | Missing | Ch 5 has tables only |
| One sound for je / tu / il / ils (-er verbs) | Partly | Ch 1 and Ch 4 say "-ent is silent". No ear drill |
| Verb families (prendre / apprendre / comprendre) | Partly | Ch 5 line 13 names them. No family data |
| Futur proche as an early future | Late | Ch 22, week 11 |
| Chunk phrases (je voudrais, il y a, ça va, c'est) | Partly | 264 phrases in 16 topics. Not in frames, not early |
| "on" for "nous" | Have | Ch 2 line 23 |
| False friends | Missing | None. demander (to ask), rester (to stay), attendre (to wait), la lecture (reading), le coin (corner) have no warning |
| 70 to 99 as sums | Have, no drill | Ch 15 table |
| Hindi bridge (tu / vous = तू / आप, nasals, gender, mon/ma = मेरा/मेरी) | Thin | 9 `{hi:}` notes in Ch 1 and 2. A hint in Devanagari on every word |
| Gender clue shown after the answer | Missing | `genderQ` in `lang.js` gives only a note for l' nouns |

Honest note on gender: French gender is mostly opaque. Final "e" is not a clue (139 of 202 words with final e are feminine, 69%). So the plan teaches the article with the sound from day 1, uses colour, and teaches the 13 clues as a bonus. It does not promise a rule.

## 6. DELF A1 against our practice

Source: the official FEI page (opened 2026-12-15). Format for DELF tout public A1: four tests, each /25, total /100. Pass: 50/100 and at least 5/25 in each test.

| Test | Official format | What we have | Gap |
|---|---|---|---|
| Compréhension de l'oral | 4 exercises, 20 min | Single sentences and words with `listen` and `slisten`. Ch 1 has 8 listening questions | No recording longer than 16 words. No "play twice" format. No announcement or message type |
| Compréhension des écrits | 4 exercises, 30 min | Example sentences, notices in phrase topic `p14`, chapters | No notices, ads or letters as a set. No timed paper |
| Production écrite | 2 exercises, 30 min: a form, a message of at least 40 words | Ch 23 models. Typed sentences | No form task. No message task. No check against 40 words |
| Production orale | 3 parts, 5 to 7 min, 10 min preparation: guided interview, information exchange, simulated dialogue | `speak` for 2 phrases a part. `voice.js` partner has German scenes only | No interview, no word-card exchange, no role-play |

The old plan file `docs/french/a1-plan.md` says its DELF figures were "unverified". The official page now confirms them. That file says "3 to 4 recordings". The page says 4 exercises. The page says a message of "at least 40 words" (the file says about 40 to 50). Fix that file when the plan starts.

I could not open an official sample paper (the page had only menu text). So the exam practice must use our own texts.

## 7. Correctness check

Read by eye: 45 example sentences and 15 phrases over the whole path (seeded sample), 40 words with plural, feminine, forms and hint, and the full text of chapters 1, 6, 8, 9, 10, 12, 15 and 22. Scripts also checked: gender against suffix, plural rules, example sentences without the word, register marks, answer inside options, nasal hints.

Result: no hard error. The data build already checks genders, examples and answers. The small points:

| # | File and line | Point |
|---|---|---|
| 1 | `content/fr-a1/grammar/01.md` line 103 | The "ill" row says "after a vowel". La fille is after a consonant. The row has no warning for ville, mille, tranquille. The word file handles ville with a note, the chapter does not |
| 2 | `content/fr-a1/grammar/06.md` line 16 | "-eau, -au, -eu add x" has no exception (le pneu). Small |
| 3 | `content/fr-a1/grammar/06.md` line 7 to 9 | The table says "-er, -ier → masculine". "-er" alone is wrong (la mer). The examples use only -ier |
| 4 | `content/fr-a1/words/02-greetings.md` line 68 | Hint "bun" for "bonne" does not use the hint scheme (u = ü, uh = soft e) |
| 5 | `content/fr-a1/grammar/12.md` line 13 | "sympa(thique)" in a row about words ending in -e. "sympa" does not end in -e |

Words with "no warning" for English readers (false friends) are a gap, not an error (section 5).
A native French reader must still check the new text (section 17, D9).

## 8. The view of the learner

Path order is the JSON order. The app spreads topics (`spreadPath`). Day 1 is item 1. The plan has about 74 days (11 weeks).

| Day | Path items done | Words | What the learner can do | What is wrong |
|---|---|---|---|---|
| 1 | Numbers 0 to 12 (13 words), Ch 1 part 1 (letter names), phrase topic "Greetings" | 13 | Say bonjour and count to 12 | The first chapter is the letter names, with E = "uh" and G = "zhay", before any word. 20 greetings are phrases to build with tiles. There is no sound drill. No speaking in the word part |
| 7 | 14 items. Ch 1, 2, 3 | 82 | Say who they are with être and avoir. Greet. Count | 4 nouns met. No "et", "mais", "avec". No "je voudrais". No frame. Ch 3 teaches "il y a" and age, but the learner has few words to use them |
| 30 | 48 items. Ch 4, 6, 7, 9, 10, 11, 12, 15 done | 361 | Ask questions. Describe with adjectives. Say no | Cannot say "I like" (aimer is word 673). Cannot say "I want" (vouloir is word 443, week 6). Cannot say "and", "but", "with" in a card. Cannot talk about tomorrow |

What is boring: one part is 4 words, about 20 steps. One step in five is a card. Nearly half of the steps are "choose the right one". The learner cannot hear a story or a dialogue in the whole course.

What is confusing:
- Ch 2 teaches tu / vous on day 7, but the cards for tu, il, elle, on, nous, vous are words 838 to 843.
- Ch 9 teaches ne … pas, but the card "ne … pas" is word 893 (the last lesson).
- Ch 8 (du, de la) comes after two food lessons. The learner has met 67 food nouns with no partitive rule.
- A learner meets 56 nouns before Ch 6 (gender) and 79 before Ch 7 (articles).
- Ch 1 is 777 words of text with 8 parts spread over weeks 1 to 4.

What is missing: a place to speak, a story, a writing task, a unit goal ("I can …"), an exam check.

Order facts (path position by script):

| Item | Now (word number) | Plan |
|---|---|---|
| "et", "mais", "ou", "avec", "pour", "de", "à" | 863 to 879 | Unit 2 (about word 100) |
| "très" | 292 | Unit 2 |
| "aimer" | 673 | Unit 6, with a frame |
| "vouloir", "pouvoir", "aller" | 439 to 444 | Unit 2 or 3 as a frame, Ch 5 in unit 6 |
| "ne … pas" | 893 | Unit 5 |
| tu, il, elle, on, nous, vous | 838 to 843 | Unit 2 |
| Futur proche (Ch 22) | week 11 | Unit 6 (week 4 to 5) |
| Polite request (Ch 18) | week 8 | Unit 6 |

## 9. Gap table, ranked by value for the learner

| Rank | Gap | Evidence | Size |
|---|---|---|---|
| 1 | No pattern layer: rules are text; practice is fixed multiple choice | 253 questions, 87% choose. Review uses one fixed question | Large |
| 2 | No ear training and no speaking plan. French sound is far from spelling | 0 spoken steps in word parts. Longest listening text is 16 words. One voice | Large |
| 3 | Wrong order: small words and frames come last | "et" at word 863, "aimer" at 673, "ne … pas" at 893, futur proche in week 11 | Medium |
| 4 | No situation units, no unit goal, no unit check, no writing and no real use | 0 dialogues, 0 stories, 0 writing tasks. Path is a topic list | Large |
| 5 | No exam layer: no DELF-style listening, reading, writing or speaking set, no mock | Section 6 | Large |
| 6 | Own production is low | 16.5% of word-part steps, 2% typed | Medium |
| 7 | Shortcuts are text, not drills: gender clues, look-alikes, circumflex, boot verbs, false friends, families | Section 5 | Medium |
| 8 | Grammar review repeats one fixed question | `S.rev` key = hash of one question | Small (the generator fixes it) |
| 9 | Hindi bridge is thin | 9 notes | Small |
| 10 | About 35 A1 words and the materials words are missing | Section 3 | Small |
| 11 | Small text points | Section 7 | Small |

## 10. The 28 French patterns

Ids are `f1` to `f28`. Each pattern comes on the path before the item named in "Before". Each one has: rule, hook, 3 or more examples with the pattern marked, a "guess the rule" question, and 4 "this or that" pairs. The generator makes new questions each time (like `patgen.js` for German). "Varies" says what the generator changes. Item ids: `v` word lesson, `g` chapter, `p` phrase topic.

### A. Sound and free words (7)

| Id | Title | One-line rule | Memory hook | Before | The generator varies |
|---|---|---|---|---|---|
| f1 | The last letter is silent | Final d, p, s, t, x, z are silent. Final c, r, f, l are said | **CaReFuL**. Say the word without the last letter first | v1 | A word from the course: "is the last letter said?" Then "how many sounds?" |
| f2 | Nasal vowels | A vowel + n or m at the end of a syllable goes through the nose. A vowel after the n opens the door again (bon / bonne) | an, en = ahñ. on = ohñ. in, ain, un = añ. **The n shuts the nose door; a vowel after it opens it.** Hindi has the same: आं, ओं, ऐं | v2 (first nouns) | Pairs: bon / bonne, vin / vine, un / une. Choose the sound or the spelling |
| f3 | Vowel teams | ou = oo. u = ee with round lips. oi = wah. ai, ei = eh. au, eau = oh. eu, œu = uh | **u and ou are two sounds.** tu / tout, rue / roue | v5 | Hear the word, choose the spelling. Choose the sound for a spelling |
| f4 | Accents and the e | é = ay. è, ê = eh. e at the end is silent. ç = s. The circumflex is often a lost s | **ê = lost s**: forêt = forest, hôpital = hospital, fête = feast | v4 | Word with accent: choose the sound. Circumflex word: guess the English cousin |
| f5 | Words you already know | -tion = -tion. -té = -ty. -ment = -ly or -ment. -able, -ible, -ique, -isme, -eur = -or. é at the start = s (école, étudiant) | **Say it with an English accent, then fix the end.** | v6 | A look-alike with the ending marked: "what is it in English?" Also false friends (f5 has a pairs set) |
| f6 | Words that link | A silent end letter is said before a vowel (liaison). The last sound jumps to the next word (enchaînement). j', l', n', d', qu' before a vowel (elision) | **The last letter jumps.** vous‿avez = voo-za-VAY | g1 part "Linking" | A sentence: "where is the link?" Choose between ils sont and ils ont (s / z) |
| f7 | Numbers | 0 to 16 learn. 17 to 19 = 10 + 7. 20 to 69: tens + ones (et un for 1). 70 to 99: 60 + 10 to 19, 4 × 20 + 0 to 19 | **70 is 60 + 10. 80 is 4 × 20. 90 is 4 × 20 + 10.** In Hindi, numbers also need learning one by one | v3 | Number to word, word to number, by ear, prices, phone numbers in pairs (`L.numWord` = `frNum`) |

### B. The sentence engine (10)

| Id | Title | One-line rule | Memory hook | Before | The generator varies |
|---|---|---|---|---|---|
| f8 | être and avoir | je suis, j'ai. Age and feelings use avoir | **Age and hunger are things you HAVE.** J'ai vingt ans | g3 | Person; être or avoir; with age, hunger, job |
| f9 | -er verbs: four forms, one sound | e, es, e, ons, ez, ent. je, tu, il, ils sound the same (parl) | **Write four endings, say one sound.** | g4 | Verb from the course; person; "same sound or not?" |
| f10 | Boot verbs (spelling change) | Some -er verbs change spelling in je, tu, il, ils but not in nous, vous | **The boot:** draw a boot round the four forms. acheter → j'achète / nous achetons | g4 (after f9) | Verb in a slot list: acheter, préférer, appeler, payer, manger, commencer |
| f11 | The six big verbs | aller, faire, venir, prendre, vouloir, pouvoir. je and tu look alike; the boot returns | **Learn six verbs as one table.** Families: prendre, apprendre, comprendre; venir, devenir, revenir | g5 | Person; verb; family member; sentence with a time word |
| f12 | tu, vous, on | tu = friend, child. vous = stranger, boss, plural. on = nous in speech. on takes the il form | **If in doubt, use vous.** Hindi: तू / तुम / आप | g2 | Situation → tu or vous. Change a sentence from tu to vous |
| f13 | Questions | Voice up. Or est-ce que + sentence. Or verb-pronoun (formal). Question word at the end or the start | **est-ce que is the safe key.** | g10 | One sentence in three forms. Choose the question word |
| f14 | Saying no | ne … pas goes round the verb. n' before a vowel. pas de after pas. jamais, plus, rien take the pas seat | **A sandwich: ne [verb] pas.** | g9 | Positive → negative. With an article (un → pas de). With a vowel (j'ai → je n'ai pas) |
| f15 | c'est, il est, il y a | c'est + noun with article. il est + adjective or job without article. il y a = there is / are | **c'est = this is a thing. il est = he is a state.** | g11 | Choose c'est / il est. Make the question and the no |
| f16 | Plans: aller + infinitive | je vais + verb. Nothing else changes. Time words: demain, ce soir | **I am going to + verb.** | g22 part 1 (moved early) | Verb; person; time word; negative: je ne vais pas |
| f17 | Two verbs: want, can, must | First verb works. Second verb stays infinitive. je voudrais = polite want. il faut + infinitive | **The first verb works, the second waits.** | g18 | Modal; person; verb; polite request in a shop or café |

### C. Nouns (6)

| Id | Title | One-line rule | Memory hook | Before | The generator varies |
|---|---|---|---|---|---|
| f18 | Gender clues | -tion, -té, -ure, -ette, -ie, -ée, -ance → la. -age, -ment, -eau, -isme, -ier, -oir → le. Else learn the article with the sound | **Learn the noun with its article, always.** 13 clues are a bonus: 78 of 87 right on our list | g6 | Noun from the list with a clue: choose the article. Show the clue after the answer |
| f19 | The little word | le, la, l', les. un, une, des. l' hides the gender, so learn un or une | **The article is part of the noun.** | g7 | Noun; definite or indefinite; l' noun asks "un or une?" |
| f20 | Plural | Add s (silent). -eau, -eu → x. -al → -aux. s, x, z: no change. The plural is heard in the little word | **Listen to the little word, not the noun.** les amis = lay-za-MEE | g6 (second part) | Noun; singular or plural; by ear (le / les) |
| f21 | Adjectives | Add e for feminine. The consonant is heard (petit / petite). A few short ones go before: BAGS | **BAGS** (beauty, age, good-bad, size) go before. The rest after | g12 | Noun + adjective; change gender and number; place |
| f22 | Mine, this one | mon, ma, mes agree with the thing, not the owner. ma → mon before a vowel. ce, cet, cette, ces | **The thing decides, not the owner.** Hindi does the same: मेरा / मेरी | g13 | Noun; owner; choose mon / ma / mes. Choose ce / cet / cette / ces |
| f23 | Some, and de | du, de la, de l', des = some. After a quantity or pas: de | **After a number word or pas, the "the" falls off.** pas de café, un kilo de | g8 | Food noun; positive, negative, quantity |

### D. Places and time (2)

| Id | Title | One-line rule | Memory hook | Before | The generator varies |
|---|---|---|---|---|---|
| f24 | à, de, and the article | à + le = au. à + les = aux. de + le = du. de + les = des. à + city, en + feminine country, au + masculine country, chez + person | **Two letters fuse: à le → au.** | g17 | Place noun; direction or origin; choose au / à la / aux / du / de la |
| f25 | When | à + hour. le + day for a habit. en + month. au + spring. depuis (since), pendant (during), il y a (ago), dans (in) | **Clock = à. Month = en.** | g16 | Time words in slots; choose the preposition; clock time to words |

### E. The past and daily life (3)

| Id | Title | One-line rule | Memory hook | Before | The generator varies |
|---|---|---|---|---|---|
| f26 | Passé composé | avoir + participle (é, i, u). Movement and change verbs use être and agree. All pronominal verbs use être | **Come and go verbs use être.** aller, venir, arriver, partir, entrer, sortir, rester, tomber, naître | g22 part 2 | Verb with a `perf` field (101 verbs); person; avoir or être; negative |
| f27 | Giving orders | tu form of -er verbs has no s (parle). vous: -ez. Negative: ne … pas round the verb | **No s for tu with -er.** | g19 | Verb; tu / vous; positive / negative |
| f28 | Myself: pronominal verbs | me, te, se, nous, vous, se before the verb. je me lève, tu te lèves. Negative: je ne me lève pas | **The little word points back to me.** | g21 | Verb (se lever, se coucher, s'appeler); person; negative |

Counts: 28 patterns. A: 7. B: 10. C: 6. D: 2. E: 3.

The three weakest patterns for teaching: f5 (needs a checked list of look-alikes and false friends), f10 (exact verb list), f26 (agreement). A French native or a French teacher must check them (section 17, D9).

### Sentence frames (about 30)

Same format as `content/de-los/frames.md`: one frame, many fillers. The first 10 come in unit 1 and 2. Examples: Je m'appelle … · Je suis … · Je viens de … · J'habite à … · J'ai … · Je voudrais … · Je peux … ? · Où est … ? · C'est combien ? · Il y a … ? · Je ne comprends pas · Comment ça s'écrit ? · Vous pouvez répéter ? · J'aime … · Je vais … (demain) · Je suis allé(e) à …

### Look-alike and false-friend sets

- Free words: nation, restaurant, hôtel, université, nationalité, profession, animal, important, intelligent, confortable (script finds 64 strict matches; the real number is higher).
- False friends to add to cards: demander (ask, not demand), rester (stay, not rest), attendre (wait, not attend), la lecture (reading, not lecture), le coin (corner, not coin), la librairie (book shop, not library), actuellement (now, not actually), sensible (sensitive, not sensible), la location (rental), assister à (attend), blessé (hurt), large (wide).

## 11. New order: 12 units

Rule: a unit has one situation and one pattern family. Every old item stays once. I checked by script: all 114 path items are used once, and all 8 `after` locks hold (v3 after v1, v12 after v3, v19 after v12, g5 after g4, v38 after v36, v41 after v38, g8 after g7, g22 after g5).

Item ids are the old ids. `g22` is split in two (futur proche to unit 6, passé composé to unit 11). That needs a new path syntax (step 2 of section 15).

| Unit | Situation | Patterns | Old items | "I can …" |
|---|---|---|---|---|
| 1 | Hello | f1, f2, f3, f4, f7 | v1 v2 v3 v4 v5 g1 p0 p1 p2 | greet, say goodbye, count to 20, spell my name and say "I do not understand" |
| 2 | About me and you | f5, f6, f8, f9, f12 | g2 g3 g4 v73 v6 v8 v10 v7 v9 v11 v13 v27 p3 p4 | say who I am, where I live, what I do. Ask the same. Use et, mais, avec |
| 3 | My family and my things | f18, f19, f20 | g6 g7 v14 v15 v16 v17 v18 v20 v22 v24 v26 v12 p5 | name people and things with the right article. Say a job. Count to 69 |
| 4 | Questions and "it is" | f13, f15 | g10 g11 v21 v23 v25 v74 | ask who, what, where, when, how much. Say "there is" and "it is" |
| 5 | Describe, and say no | f14, f21 | g12 g9 v28 v29 v30 v31 v32 v33 v34 v35 p7 v75 | describe a person, a home, a thing. Say no. Say very, a little, a lot |
| 6 | What I can, want and will do | f10, f11, f16, f17 | g5 g18 v37 v40 v43 v45 v46 v66 v68 p6 | say what I like, want, can and will do. Ask politely: je voudrais |
| 7 | Time | f25 | g16 v36 v38 v41 v39 v42 v44 p10 v19 | tell the time, say the day and date, make an appointment, count to 99 |
| 8 | Food and shopping | f22, f23, f7 (70 to 99) | g13 g14 g8 g15 v47 v48 v49 v50 v51 v52 v53 v54 v55 v56 p8 p9 | order food, buy things, ask a price, understand 70 to 99 |
| 9 | Where things are | f24, f27 | g17 g19 v57 v58 v59 v60 v61 v62 v63 v64 p11 p14 | ask the way, understand a direction and a sign, use transport |
| 10 | My day and free time | f28 | g21 g20 v65 v67 v70 v72 | tell my day, my hobbies, the weather |
| 11 | Yesterday and tomorrow | f26 (+ f16 again) | g22 (part 2) g23 p13 p15 + new tales | write a postcard or message, invite, accept, refuse, say what I did |
| 12 | Health, services and the DELF check | all, mixed | v69 v71 p12 + new exam sets | use a doctor, a hotel, a post office. Pass a mock exam |

Units 11 and 12 are thin on old items. They get new items: stories, exam sets, the mock exam.
Unit sizes vary (4 to 16 old items). The build step must balance them. Do not move an item to a unit before its lock source.

Word-order changes this plan makes (for the first three units):
- "et, mais, ou, alors, donc, aussi, avec, sans, pour, de, à" (lesson v73) move from the end to unit 2.
- "en, au, chez, dans, sur, sous, devant …" (v74) move to unit 4.
- "beaucoup, un peu, ne … pas, ne … plus …" (v75) move to unit 5.
- tu, il, elle, on, nous, vous: unit 2 as part of Ch 2. Their cards stay in the question lesson (w838 to w843) or are copied by a new note card. Do not change word ids.

## 12. Speaking and listening from day 1

French spelling and sound are far apart. The learner cannot read the sound from the letters. The ear needs its own training. Reading comes second.

### Day 1 to 7 (units 1 and 2)

| Exercise | What the learner does | Base in the app |
|---|---|---|
| E1 Same or different? | Hear two words. Same sound or different? tu / tout, rue / roue, mes / mais, bon / banc, poisson / poison | `gmc` step with `audio`; list from f2, f3 |
| E2 Which spelling? | Hear a word. Choose the spelling: petit / petite / petits, vert / verre / vers | `dictate` step; word groups with same sound |
| E3 Is the last letter said? | See a word. Choose: said or silent (f1) | new `gmc` generator |
| E4 Singular or plural by ear | Hear il parle / ils parlent (same sound) and il a / ils ont (different). Learn when the ear cannot tell | `gmc`; f9 |
| E5 Where is the link? | See a sentence. Tap the liaison or the elision | new step; same as the German "hunt" tap |
| E6 Listen and repeat | Hear a phrase. Say it. The app checks with fr-FR recognition | `speak` step (exists) |
| E7 Shadowing | Hear a short sentence. Say it at the same time. Then say it alone | `speak` step in a loop |
| E8 Spell it | Hear a name. Type or say the letters (Ch 1) | `nameSpellQuestion` (exists) |
| E9 Numbers by ear | Hear a number, a price, a phone number in pairs. Type digits. Start with 0 to 20, then 70 to 99 | The numbers trainer that the user is building for German. Use `L.numWord` (= `frNum`) for French |

### From unit 3

| Exercise | What the learner does | Base |
|---|---|---|
| E10 Understand, then say | A word is first "understand" (hear and choose). After 14 days the app asks for it in French (the German `later` flag and `canSay`) | exists in `lesson.js` |
| E11 Frame speaking | One frame, 4 fillers: "Je voudrais …". The learner says each aloud | `sayItStep`, `pt.frameSentences` |
| E12 Long story | 80 to 150 words, 2 voices, 2 times play, 4 questions | German `tales.md` format, `storyView` |
| E13 Guided speaking tasks | One task per unit: answer 6 questions in vous. Then ask 6 questions to a word card. Then a shop role-play | New. See below |
| E14 DELF listening set | 4 short recordings (an announcement, a message, 2 dialogues). Each plays twice. Tick the answer | New exam sets |
| E15 Pronunciation mirror | After a spoken phrase the app shows which words it heard. A missed word is shown with its sound hint | `speak` result (exists) |

Guided speaking tasks follow the DELF A1 oral: part 1 guided interview (name, age, work, family, likes), part 2 information exchange (a card with one word, "horaires" → ask "À quelle heure ouvre la banque ?"), part 3 simulated dialogue (buy a ticket, order a meal). The learner uses vous with the examiner. Each task has a model, a frame list, and a self-check line. A teacher check is not in the app.

Voice: the AI partner `voice.js` has German scenes only. French needs 8 scenes and a `lang` field. I did not check the server prompt for `/api/talk`.

Second voice: edge-tts has more French voices. A man and a woman voice make dialogues possible. I did not check the voice names. Check them with the fetch tool before use.

Slow audio: a slow copy of each phrase helps liaison and nasals. This doubles clips. Make it only for the 264 phrases and 40 key sentences. Estimate: about 300 new clips.

Mistake feedback must name the pattern: "Feminine adjective: petit → petite (you can hear the t)". Then it gives one new question.

## 13. What we reuse from the German code

### Use as it is
| What | File and name | Note |
|---|---|---|
| Pattern lesson steps | `app/js/patterns.js`: `question`, `questions`, `again`, `lessonSteps`, `forPart`, `dueSteps`, `weakest`, `seedReview` | They call `make()` from `patgen.js`. They need no change except the German parts below |
| Pattern screens | `app/js/patternsui.js` | One German string ("Word cousins"). Make the text neutral |
| Pattern step in lesson | `patternBitSteps` in `lesson.js` | Uses `w.later`. Works for any course with `patterns` |
| Speaking steps | `sayStep`, `guidedSayStep`, `sayItStep`, `speakable`, `recordSay`, `markSpoke`, `canSay` | Already work for French (phrase parts use them) |
| Review key logic | `store.js`: `patternKeys`, `patternStrength`, `duePatterns`, `markTransfer`, `S.patx` | Language-neutral. Course state is separate by course id |
| Unit checks | `store.js`: `checkTasks`, `syncChecks`, `checkId` | Neutral. They read `c.sections[].check` |
| Practice pages | `sheet.js` | Two German strings |

### Must become language-neutral
| What | File and name | Change |
|---|---|---|
| Generators | `app/js/patgen.js`: `G`, `make`, `IDS`, `THINGS`, `PEOPLE`, `present`, `ordinal`, `num`, `genderClue`, `COUSINS`, `FALSE_FRIENDS`, `LEGO` | 895 lines, 116 German hits. Split into `patgen.js` (registry: `make(id, level, ctx)` picks `GEN[L.code]`) + `patgen-de.js` + new `patgen-fr.js` |
| German number words | `lang.js` imports `num` from `patgen.js` (for `DE.numWord`) | Move `num` into `lang.js` or `patgen-de.js`. This breaks the import cycle. Small change |
| Word clues | `patterns.js`: `wordClues`, `genderNote`, `lookAlikes` | Use regex `der|die|das`. Use `L.splitArt` instead |
| Item ids of patterns | `store.js`: `addChecks` searches the first lesson of a pattern as `l${n}v` and uses `c.lessons` | Take the target item id from the pattern data (`before: "g3"`). Take the size from `c.path` |
| Course gate | `extra.js`: `hasExtra = () => COURSE === "de-a1-core"`. Also `app.js` 20 uses of `hasExtra`. German UI strings: "Use your German", "Voice talk" | Read a flag from the course (`c.extra: "data/fr-a1-extra.json"`). Use `L.name` in strings |
| Extra data | `extra.js`, `workbook.js`: file `data/de-los-extra.json` | One file per course |
| Voice scenes | `voice.js` `SCENES` | Per language |
| Pattern build | `tools/build_los_patterns.py`: `GROUPS`, `lessons` as int file numbers, `l{n}w` ids, German `marked` | New `tools/build_fr_patterns.py`. Share the parser in a common file |
| Extra build | `tools/build_los_extra.py` | Same: copy the parser, not the content |

### New for French
| What | Where |
|---|---|
| French sources | `content/fr-a1/patterns.md`, `frames.md`, `hunts.md`, `families.md`, `tales.md`, `sounds.md`, `plan.md` (units), `exam.md`, `talks.md` |
| French generators | `app/js/patgen-fr.js`: 28 functions. Need a checked noun bank (article, gender, plural), a conjugator for the 6 big verbs and the boot verbs, an adjective table, participles from the `perf` field, clock-to-words, `frNum` |
| Sound trainers | E1 to E5: `app/js/sounds.js` (new), data from `sounds.md` |
| Exam layer | Listening sets, reading sets, a writing form task (40 words), speaking tasks, one mock exam: `exam.md` and `app/js/exam.js` |
| Plan file for units | `content/fr-a1/plan.md` + `sections` in the JSON |
| Path syntax | `path.md` needs `G 22.1` (a chapter part). Today `G 22` takes the whole chapter |
| Pinned word ids | See section 14 |

## 14. How old saved progress stays safe

Rules (from `CLAUDE.md` and `store.js`):

1. **Word ids `w0` to `w896` never change.** The build script gives ids by file order (`f"w{n}"` in `build_fr_content.py` line 205). A new word in the middle of a file shifts every later id. Put new words in one new file with a high number, for example `words/90-added.md`, or add a pinned `id=` field to the script. Check this by script: compare the old and new `id → text` map.
2. **Item ids stay:** `v1` to `v75`, `g1` to `g23`, parts `g1.1` and so on, `p0` to `p15`. Only the order in `path.md` changes. New items get new ids (`pt1`, `u-<key>`).
3. **Splitting `g22`:** the part ids of `g22` are `g22.1`, `g22.2` … The split moves parts, not ids. The learner who finished `g22` keeps all parts done. Test with an old save.
4. **Do not add a field called `units`.** It triggers `roadmapReset` and resets saved progress (`PROJECT_LOG.md` line 150). Use `sections`, as German does.
5. **Do not edit an existing chapter question text.** Its review key is a hash of the text (`grammarKey`). A change moves its due date. New questions are fine.
6. **Do not edit an example sentence just for style.** `S.say` uses the sentence text as key. A change loses the "said" credit of that sentence. Fix errors, and accept the loss.
7. **Audio ids** are `sha1("fr-FR-DeniseNeural|" + text)`. A changed text gets a new clip. Copy new audio to the server before the push (`CLAUDE.md`).
8. **Unit checks** need new ids (`u-<key>`). `addChecks` makes them in the app, not in the data file, because the Android core cannot weigh them.
9. **The Android core** does not know the new step types or `tier`. Widget counts can differ until it is updated.
10. **Percent and level** move when weights change (`weight` is rescaled in `addChecks`). Tell the learners.
11. **Test an old save** after each change of order or ids: words done, a chapter half done, a phrase part half done, a review with due dates. German did this. Do it for French.

I did not check how many real learners use the French course. I did not read their saves (the rules forbid it).

## 15. Build order

| Step | Content | Size |
|---|---|---|
| 0. Quick fixes | The 5 small text points (section 7). Add false-friend notes to 10 words. Fix the old plan file's DELF figures. Move "et, mais, avec …" lessons (v73, v74, v75) earlier in `path.md` (order only) | Small |
| 1. Engine split | `patgen.js` into a registry + `patgen-de.js`. Move `num`. Make `addChecks` read `before`. Make `hasExtra` a course flag. German tests must still pass (`tools/patterns_test.mjs`) | Medium |
| 2. French sources and build | `tools/build_fr_patterns.py`, `patterns.md` (28), `frames.md`, `plan.md`. `sections`, `patterns` fields in `fr-a1.json`. Pinned ids. `G 22.1` syntax | Medium |
| 3. French generators, units 1 to 3 | `patgen-fr.js` for f1 to f9, f18 to f20. Sound trainers E1 to E5 and E9. Frames | Large |
| 4. Pilot | Units 1 to 3 on the live course with a `_test_user` account. Measure the learner (section 16). Continue only if it is better | Small |
| 5. All patterns and order | f10 to f17, f21 to f28. New order of all 12 units. Word levels (`later`). About 40 new words (appended) | Large |
| 6. Real use | 12 stories (2 voices), pattern hunts, 12 guided speaking tasks, French voice scenes, writing tasks per unit | Large |
| 7. Exam layer | DELF-style listening and reading sets, form and message task, speaking set, mock exam, placement test | Large |
| 8. Review | Native French check. Test with old saves. Audio to the server. Deploy | Medium |

## 16. How we know that it works

| Measure | Now | Goal |
|---|---|---|
| Transfer: right answers on words and forms never seen (`S.patx`) | Not measured | 80% one week later |
| Own production in a word part | 16.5% | 45% (the German result) |
| Spoken steps in a word part | 0 | 1 in each part |
| Longest listening text | 16 words | 150 words |
| Words before the first sentence with "et", "mais" or "avec" in a card | 863 | under 100 |
| Hear-it checks: same / different pairs right | Not measured | 85% after unit 1 |
| Steps for the course | about 5,700 | about 4,500 (estimate; cards drop) |

## 17. Decisions for the user, with my recommendation

| # | Decision | Options and trade-offs | Recommendation |
|---|---|---|---|
| D1 | Course shape | (a) Keep the old ids and add units and patterns on top. Old saves are safe. (b) Rebuild like German (`l{n}v` ids). Cleaner, but it breaks every save | (a) |
| D2 | Share the engine | (a) Make `patgen.js` a registry with one file per language. A bit more work now. Spanish and Czech can follow. (b) Copy `patgen.js` for French. Fast, but two copies to keep | (a). Start after your German files in progress are merged, to avoid conflicts |
| D3 | Rollout | (a) All at once, like German. (b) A pilot on units 1 to 3 first | (b) for the sound trainers. They are new and French-only. Then all at once |
| D4 | Second voice | (a) Yes, a man and a woman for dialogues and stories. (b) Keep one voice. Cost: more clips and server copy | (a) for stories only |
| D5 | Slow audio | (a) A slow copy of phrases and key sentences. (b) None | (a), about 300 clips |
| D6 | New words | (a) Add about 40 words, appended, with new ids. (b) Add none | (a) |
| D7 | Hindi bridge | (a) A bridge table on the pattern cards, shown only when Hindi is on. (b) None | (a). It costs little. Nasals, gender and mon/ma use it well |
| D8 | Exam texts | (a) Write our own DELF-style sets. (b) Copy official ones. The sample page gave no text; copying also has a rights problem | (a) |
| D9 | Native check | (a) A French speaker checks patterns, hooks, frames and exam sets before they go live. (b) No check | (a). I cannot do it |
| D10 | Pattern count | 28 as listed, or fewer (drop f5, f10, f27 into notes) | 28. Drop none until the pilot |
| D11 | AI voice partner | French scenes in `voice.js` and the server prompt | Yes, in step 6. I did not check the server |

## 18. What I could not check

- A native French check of the text. I read it as a reader, not as a teacher.
- The official A1 word list ("Référentiel A1"). The sources I could open were a syllabus and a film-subtitle list.
- The official DELF A1 sample papers. The page had only menu text.
- How many real learners use the course, and their saves. I did not touch real data.
- The `/api/talk` server prompt and the list of French edge-tts voices.
- The app in a browser. I ran the step builders in Node with stubs (`sim2.mjs`), not the screens.
- Android core behaviour with new path kinds.
- The count of English look-alikes. My script finds only strict matches (64).
- Research on teaching method: I did not open papers for this plan. The German plan lists its own sources. I reuse its method, not its citations.

## Sources (pages that I opened)

- [France Éducation international: DELF tout public A1](https://www.france-education-international.fr/en/diplome/delf-tout-public/niveau-a1) (format, times, points, pass rule).
- [France Éducation international: sample paper page A1](https://www.france-education-international.fr/delf-tout-public-a1/exemples-sujets-a1-tp) (opened; it held only menu text, so I took nothing from it).
- [Syllabus francese A1, Università di Udine](https://www.cla.uniud.it/fileadmin/DOCUMENTI/SYLLABUS/FRANCESE/syllabus_francese_A1.pdf) (grammar, functions, verb list and lexical themes for A1).
- [Wiktionary: French frequency list, OpenSubtitles, first 100,000 characters](https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/French_wordlist_opensubtitles_5000) (word coverage check).
- Own files: `docs/plans/german-patterns-first.md`, `docs/german/gap-plan.md`, `docs/french/a1-plan.md`, `PROJECT_LOG.md`, code under `app/js/` and `tools/`.
