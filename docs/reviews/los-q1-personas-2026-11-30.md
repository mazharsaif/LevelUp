# "Los geht's!" lessons 1-17: review by four learner personas (11-30)

Four Claude subagents each read every screen of one real run on a test server (85 parts, 1350 screens, 285 new cards).
The run had the 11-30 fix (practice opens only after its words). Nobody heard the audio.
These are simulated learners, not real users. "Checked" means that the main session confirmed the point in the code or files.

## Experiences

| Persona | Good moments | Where they would quit |
|---|---|---|
| Sunita, 46, Hindi speaker, nervous beginner | Greetings, introductions (6-8), Hindi lines on easy words | Lessons 9-10 (grammar terms), maybe 5 |
| Kabir, 21, gamer, impatient | Practice quizzes with real traps, typing | Lesson 5 part 4 (147 screens of alphabet words) |
| Priya, 31, Goethe A1 exam, moves to Munich | Du/Sie early, "I don't understand" phrases, practice pages | Lesson 5, then 9-13 (no new real situation) |
| Dr. Anja, 58, German teacher | German mostly clear and correct | Not a quitter: grading faults and some false facts |

## Problems, by how many personas saw them

| # | Problem | Seen by | Checked |
|---|---|---|---|
| 1 | The same typed sentence "Thank you! – You're welcome." closes 13 of 68 word parts | 3 | yes |
| 2 | The last task of a word part always forces typing a whole sentence, also in lesson 1 | 1 (+2 on repetition) | yes |
| 3 | Wrong options come from far later lessons, so the answer is obvious (listening: 76 of 76) | 4 | code: yes |
| 4 | Lesson 5 drills 32 other words in 8 parts and does not drill letter names or spelling | 3 | |
| 5 | Lessons 9, 10 and 13 teach grammar terms as vocabulary | 3 | |
| 6 | Interleaving two lessons shows words before their card ("Wir haben ein Auto" before "wir") | 2 | |
| 7 | Words or grammar used before they are taught ("sein" in Practice 9, "war" in lesson 17, der/die/das long before lesson 19) | 3 | |
| 8 | Two correct options ("Wie geht's?" and "Wie geht es dir?"; "he" and "it" for "er"; "super / prima" synonyms) | 3 | |
| 9 | Correct answers rejected: no gender in "I am a student"; "toll" for "great"; Sie forms for "you" | 2 | |
| 10 | Wrong answers accepted as typos: "Ich studieren Mathematik", "Du spricht schnell" | 1 | yes |
| 11 | Typed words ignore "(formal)" / "(female)", so the other form is accepted | 1 | yes |
| 12 | Pronunciation guides: "ihy" for the ich-sound, "°" with no key, ü written as "यु°", "Gute", "Orange" | 3 | |
| 13 | Too long and too slow for exam and survival topics (time is lesson 22, prices 29+, café 30) | 2 | |
| 14 | One card per number (21-31); trivial items ("intelligent" = "intelligent", "England" = "England") | 3 | |
| 15 | Twenty-one is taught before twenty; notes appear before their question | 1 | |
| 16 | Hearing exercises cannot be done on a train without sound | 1 | |

## Content errors reported by the teacher persona

| File | Now | Suggested |
|---|---|---|
| 13.md (added 11-30) | "Regular verbs are also called schwache Verben. Irregular verbs are called starke Verben." | Weak/strong is about past forms; "kommen" is strong but regular in the present. Reword or remove. |
| 05.md | Das Kind hat einen Bär aus Stoff. | … einen Bären … (checked) |
| 06.md | Fernsehen und Musik hören | Fernsehen und Musikhören (noun form) |
| 05.md question | Which letter sounds like English "y"? J / G / Y | Replace option Y |
| 04.md / 05.md | 26 letters, then 30 letters | Say "26, plus ä, ö, ü and ß" |
| 02.md, 08.md | "I am too late", "I am coming", "I am wonderful" | "I am late", "I will be right there", "I feel wonderful" |
| 14.md tip | stem rules for s/z and d/t | also ß and x; add e before -st and -t |
| 01.md, 05.md Hindi | गू-ट, झे, फ़्यु°न्फ़ | गू-टे, झ़े, फ़ी°न्फ़ (a Hindi speaker should confirm) |

## Suggested fix order (not done)

1. Exercise engine: wrong options only from taught words; no double answers; at most one use of a sentence per part; word tiles before typing.
2. Grading: keep endings and formal/informal strict; accept both genders where the English is neutral.
3. Course order: finish one lesson (words, then practice) before the next, for this video course.
4. Content errors in the table above, and one pronunciation system with a short sound key.
5. Content design: rebuild lesson 5 around spelling, shrink grammar-term lessons, group patterned numbers.
