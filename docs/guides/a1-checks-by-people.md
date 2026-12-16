# A1: checks that need a person

Two checks need a native speaker. One check needs a phone. Write each problem as: file, sentence, better sentence.

## 1. German speaker

Ask three questions for each sentence: Is it correct? Does a person say this? Is the level right for A1?

| Read | Where | Size |
|---|---|---|
| Stories | `content/de-los/tales.md` | 39 stories |
| Guided talks, with the "+" lines | `content/de-los/talks.md` | 13 talks |
| Spoken questions and model answers | `content/de-los/questions.md` | 115 questions |
| New lessons | `content/de-los/lessons/78.md` to `89.md` | 12 lessons |
| New patterns | `content/de-los/patterns.md`, p25 to p29 | 5 patterns |
| Pattern story "Wann treffen wir uns?" | `content/de-los/hunts.md`, h13 | 1 story |

Start with the stories and the questions. Learners hear them most.
A Hindi speaker must also read the `hi:` lines.

## 2. French speaker (pilot, units 1 to 3)

| Read | Where | Size |
|---|---|---|
| Patterns: rule, hook, examples, table | `content/fr-a1/patterns.md` | 13 patterns |
| Sentence frames | `content/fr-a1/frames.md` | 58 sentences |
| Ear drills | `content/fr-a1/sounds.md` | 8 drills |
| Question word lists | `app/js/patgen-fr.js` | the lists at the top |

Please look at these points first:

- p1 says: you say the last c, r, f and l. Are the exceptions clear enough (blanc, parler)?
- p2 puts "un" and "vin" in one sound (añ). Some regions keep two sounds. Is this right for a beginner?
- p4 says é = "ay", è = "eh". Is the help for English speakers good enough?
- "é or è?" uses les / lait, fée / fait and ses / sait. Does the computer voice make a clear difference?
- p18 says that -té takes la. "le côté" and "l'été" are exceptions.
- The help for "bonne" is "bun" (`words/02-greetings.md`, `grammar/01.md`). Is "bon" with a clear n better?
- 70 and 90: the course uses the numbers of France, not of Belgium or Switzerland.

After the check, change `pilotOn` in `app/js/store.js`. Then all French learners see the pilot.

## 3. Phone test (about 20 minutes)

Use a developer account (`_test_user1`). Do not use the account of a learner.

| # | Do this | It is right when |
|---|---|---|
| 1 | Open German A1, lesson 1. Answer the spoken question with the microphone. | The app shows what it heard and accepts a good answer. |
| 2 | Open a guided talk. Speak each answer. | The partner asks one more question after some answers. |
| 3 | Say "schon" when the app asks for "schön". | The help for ö opens. |
| 4 | Open a story. Use "speak along". | The pauses are long enough. |
| 5 | Open "With a friend" with a second person. | Both people know when to speak. |
| 6 | Record two times. Listen to both recordings. | Both play, also after a restart of the app. |
| 7 | Start the hands-free list. Turn the screen off. | It continues to play. |
| 8 | Open the exam listening with noise. | You hear the voice clearly. The switch stops the noise. |
| 9 | Do the writing task of a mock exam. | The AI gives marks and a clear reason. |
| 10 | Open French A1, "Train your ear". | The two words sound different. |
