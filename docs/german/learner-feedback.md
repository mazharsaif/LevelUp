# A1 courses: the feedback and what we did with it

Date: 2026-12-15. This document explains the feedback on German A1 and French A1, the decisions, and the result.
"Built" means: it is in the code and it passed the tests. The file `PROJECT_LOG.md` says what is live.

## 1. The short answer

- The first feedback was: "It has become a flash card app." The learner learned words, but did not use them.
- We made three changes: patterns first, real talk from day 1, and more speaking and listening.
- All 10 gaps of the learner audit have an answer. Eight are built. One stays open by decision (review limit). One needs a person (native check).
- French has a pilot for units 1 to 3. Only developer accounts see it, until a French speaker has read it.

## 2. Where the feedback came from

| Source | What it said |
|---|---|
| The user | Too much rote learning. Build a full speaking vocabulary. The order can change. |
| In-app reports | Unclear examples, word sound over the sentence sound, a lesson that froze. All of these are fixed. |
| Comparison with tips and memory tricks | Some word shortcuts and the conversation kit were missing. |
| Audit "through the eyes of a learner" | 10 gaps, a speaking plan and a listening plan ([document](https://claude.ai/artifact/457h1rpEsEyfH1jXj2N2dA)). |
| Audit of French A1 | Good words and chapters, but no patterns, no speaking and no stories (`docs/plans/french-patterns-first.md`). |

The learner in the audit is a role. The numbers come from the real course. The feelings are a judgment.

## 3. The 10 gaps

| # | What the learner feels | Why | What we did | State |
|---|---|---|---|---|
| 1 | Reviews eat my day. | About 240 reviews on day 45, at 7 parts a day. | Nothing. A limit of 60 makes the course about 460 days long, not 80. The user decided against it. | Open by decision |
| 2 | I cannot join two ideas. | "aber" and "oder" came in part 547 of 550. | und, aber, sehr and heute come at about part 50. | Built |
| 3 | I speak too little. | 7% of the answers were spoken, most of them one word. | See section 4. | Built |
| 4 | I hear too little real talk. | About 43 minutes of connected speech. | See section 5. | Built |
| 5 | My first day has no real talk. | 17 greetings, and "Ich heiße" on day 4. | The learner says their name in part 1. | Built |
| 6 | I must wait for useful phrases. | "kann" and "möchte" started on day 21. | The learner orders a coffee in part 2. | Built |
| 7 | Unit 6 does not end. | It had 76 parts. Other units have 35 to 52. | Two units: "Time and dates" and "My day". Each has its own check. | Built |
| 8 | The app hears my words, not my sounds. | It showed only the text that it heard. | If the app hears "schon" for "schön", it shows how to make the ö and opens the drill. | Built |
| 9 | The emergency lesson comes late. | It is in part 446. | A short card in unit 2: 112, 110 and "Hilfe!". The full lesson stays. | Built |
| 10 | Is this what Germans say? | No native speaker has read the new text. | A check sheet: `docs/guides/a1-checks-by-people.md`. | Needs a person |

## 4. Speaking plan

| Idea | Why | What the learner sees now |
|---|---|---|
| Answer with a sentence | A single word is not a talk. | 369 of 424 "Say it" steps ask for a whole sentence. |
| Two spoken answers in each part | One answer a part is too little. | A new step: hear a question, then answer aloud. There are 115 questions. Without a microphone, the learner types. |
| Say more | A fixed talk is only a script. | The partner asks one more question after some answers, for example "Und warum?". |
| Sound help | Direct feedback helps more than a transcript. | See gap 8. It is a guess from the spelling. The phone gives words, not sounds. |
| Speak with a person | Practice with a person works better than practice alone. | "With a friend": two people use one phone and take the two roles. |
| Hear your progress | Progress in speaking is hard to notice. | The first recording and the 5 newest stay on the phone. The app does not send them. |

## 5. Listening plan

| Idea | Why | What the learner sees now |
|---|---|---|
| Listen again | One use of a story is a waste. | A finished story comes back after 3, 10 and 30 days, without text first. |
| Hands-free list | The bus is a good place to listen. | All finished stories and dialogues play one after the other. |
| Two more stories in each unit | More speech with known words. | 39 stories, not 12. |
| A third speed | Real speech is faster than a course. | Units 1 to 4 play at the normal speed. Later units start faster. The learner can change it. |
| Hear first in the lessons | The eye helps too much. | Some text questions are now sound questions. |
| Real noise | The real world is not quiet. | Station, café or phone noise behind some exam clips. A switch turns it off. |
| Write what you hear | It trains the ear and the spelling. | One short sentence in each review. |

## 6. Before and after (German A1)

| Measure | Before | Goal | Now |
|---|---|---|---|
| Spoken answers in lesson parts | 7% | 12% | 15% |
| Answers that start from sound | 13% | 20% | 30% |
| Long stories | 12 | 36 | 39 |
| Minutes of connected speech | 43 | 75 | 66 |
| Part with "aber" | 547 | before 60 | about 50 |
| "Ich heiße …" | day 4 | day 1 | day 1 |
| Reviews on day 45 | about 240 | 100 or less | about 240 (by decision) |

The minutes are below the goal. "Listen again" uses each story up to four times, so the listening time of a learner is higher.
"Before" is the course on the day of the audit. The sound share grows because the new spoken question also starts from sound.

## 7. French A1

The audit found the same problem as in German: 0% speaking, no stories, and rules that the learner only reads.
The user asked to build the plan. We used the recommended answer for each decision.

| # | Decision | Answer | State |
|---|---|---|---|
| D1 | Course shape | Keep the old ids. Old saves stay safe. | Done |
| D2 | Question engine | One engine, one file for each language | Done |
| D3 | Rollout | A pilot on units 1 to 3 first | Done |
| D4 | Second voice | A man and a woman, only for stories | After the pilot |
| D5 | Slow audio | About 300 clips | After the pilot |
| D6 | New words | About 40 | After the pilot |
| D7 | Hindi lines | On each pattern card, when Hindi is on | Done for the pilot |
| D8 | Exam texts | Our own sets | After the pilot |
| D9 | Native check | Before real learners see it | Needs a person |
| D10 | Number of patterns | 28. The pilot has 13. | 13 of 28 |
| D11 | French voice partner | Last step | After the pilot |

**What the pilot has:** 13 patterns (sounds, "je suis / j'ai", -er verbs, le or la), 12 sentence frames with 58 sentences, 8 ear drills (tu or tout, bon or bonne, 62 or 72), "Say it aloud", and a new order for units 1 to 3. Each pattern makes new questions, so the learner cannot learn the answers by heart.

**What all French learners get now:** only small text corrections. Examples: "ville" has an l sound, "le pneu" takes an s, and 7 notes about false friends ("rester" is not "to rest").

**How to open it for all learners:** after the native check, change `pilotOn` in `app/js/store.js`. One effect to know: the unit order changes for learners in the middle of the course. Finished lessons stay finished.

## 8. What still needs a person

1. A German speaker reads the new German text.
2. A French speaker reads the pilot text.
3. One person tests speaking on a real phone.
4. Three real learners use the course for one week. This tells more than an audit by a role.

The steps are in `docs/guides/a1-checks-by-people.md`.

## 9. What we could not test

- The microphone with a real voice.
- The noise in the exam clips by ear.
- The hands-free list with the phone screen off.
- The new content in the Android core tests. The Kotlin code did not change.
