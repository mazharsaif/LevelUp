# Short reading stories: plan and samples

Status: draft (2026-12-07). Nothing is built.

## Goal

A story takes 1 to 3 minutes. It uses words and grammar that the learner already knows.
It makes old material stick.

## What exists now

- 8 **listening** stories (`content/stories/stories.json`, page `#/stories`).
- They unlock by word count (12 to 330 words). The count does not say *which* words the learner knows.
- They give no XP.

The new format adds **reading**. It ties each story to a **unit**, so the words are known.

## Story types

| Type | What the learner does | Grammar it trains | From unit |
|---|---|---|---|
| A. Scene | Read a short dialogue | verb endings, du / Sie | 3 |
| B. Mini mystery | Follow clues, guess the end | nicht / kein, articles, places | 8 |
| C. Chat messages | Read a phone chat | questions, days, time | 11 |
| D. Retell | Read "ich", then change to "sie" | verb endings, vowel change, possessives | 14 |
| E. Choose the reply | Pick each answer in the scene | accusative, modal verbs | 16 |
| F. Notes and signs | Read an email, an ad, a sign (exam style) | mixed | 18 |
| G. Series | Same people, each part ends with a question | mixed | any |

## Samples

### A. Der neue Nachbar (after unit 3)

> **Anna:** Guten Abend! Ich bin Anna. Wie heißen Sie?
> **Arjun:** Entschuldigung, ich verstehe nicht. Bitte langsam.
> **Anna:** Wie heißen Sie?
> **Arjun:** Ah! Ich heiße Arjun. Ich komme aus Indien.
> **Anna:** Willkommen in Deutschland! Sprechen Sie Deutsch?
> **Arjun:** Ja, ein bisschen. Und Sie? Woher kommen Sie?
> **Anna:** Ich komme aus der Türkei.
> **Arjun:** Aus der Türkei? Sie sprechen sehr gut Deutsch!
> **Anna:** Danke!

- Where does Arjun come from? **India** / Turkey / Germany
- Why does Anna ask again? **Arjun does not understand** / It is loud / She forgot
- Gap: Ich ___ aus Indien. (**komme** / kommst / kommen)

### B. Wo ist der Schlüssel? (after unit 10)

> Ravi hat eine neue Wohnung. Die Wohnung ist klein, aber sehr schön.
> Ravi hat ein Problem: Wo ist der Schlüssel?
> Er ist nicht auf dem Tisch. Er ist nicht im Bett. Er ist nicht im Bad.
> Ravi fragt seine Schwester: „Wo ist mein Schlüssel?“
> Die Schwester fragt: „Ist er im Kühlschrank?“
> „Im Kühlschrank? Nein!“
> Ravi sagt: „Oh! Ja. Mein Schlüssel ist im Kühlschrank.“

- Before the last line: Where is the key? (guess)
- The flat is: **small and nice** / big and new / old and loud
- Gap: Er ist ___ im Bad. (**nicht** / kein / nein)

### C. Sonntag um halb drei (after unit 13)

> **Ravi:** Hallo Lena! Hast du am Samstag Zeit?
> **Lena:** Leider nein. Meine Oma hat Geburtstag.
> **Ravi:** Und am Sonntag?
> **Lena:** Ja, gut! Um wie viel Uhr?
> **Ravi:** Um halb drei.
> **Lena:** Wo?
> **Ravi:** In meinem Garten.
> **Lena:** Sehr schön! Bis Sonntag!
> *(Sonntag)*
> **Lena:** Ravi, es ist halb vier. Wo bist du?
> **Ravi:** Halb vier? Oh nein! Meine Uhr ist kaputt!

- When do they meet? **14:30** / 15:30 / 3:00
- Why not Saturday? **Grandma's birthday** / Ravi works / Lena is ill
- Why is Ravi late? **His clock is broken** / He sleeps / He forgot the day

### D. Wer zahlt? (after unit 16)

> Heute bin ich mit Tom im Café. Tom ist mein Bruder.
> Ich habe Hunger. Ich möchte ein Brot mit Ei und einen Kaffee mit Milch.
> Tom hat auch Hunger. Er isst Fisch mit Reis und Salat. Er trinkt ein Glas Saft.
> Das Essen schmeckt sehr gut.
> Die Rechnung kommt. Ich frage: „Wer zahlt?“
> Tom sagt: „Heute ist mein Geburtstag!“

- Who pays? **The writer** / Tom / Nobody
- Retell with "Anna": Ich habe Hunger. → Anna ___ Hunger. (**hat**)
- Retell: Ich möchte einen Kaffee. → Sie ___ einen Kaffee. (**möchte**)

### E. In der Bäckerei (after unit 18)

The learner picks each reply. The first option is correct.

1. **Verkäuferin:** Guten Morgen! Was möchten Sie?
   - Ich möchte ein Brot, bitte. / Ich bin ein Brot. / Ich möchte einen Brot.
2. **Verkäuferin:** Noch etwas?
   - Ja, einen Kuchen. / Ja, ein Kuchen. / Ja, eine Kuchen.
3. **Verkäuferin:** Der Kuchen kostet zwölf Euro.
   - Das ist teuer! Haben Sie ein Angebot? / Das ist billig! / Ich heiße Kuchen.
4. **Verkäuferin:** Der Apfelkuchen kostet heute nur sechs Euro.
   - Gut, den nehme ich. Kann ich mit Karte bezahlen? / Gut, das nehmen du. / Nein, ich komme aus Karte.
5. **Verkäuferin:** Nein, leider nur bar.

## Word check

A rough script compared samples A to E with the words and phrases of the units.
The words that are left are names, verb forms and compounds.
Two points stay open:

- B and C use dative forms (`auf dem Tisch`, `in meinem Garten`). The course does not teach this in a chapter before these units.
- A real build needs `tools/check_story.py` with a table of word forms.

## Flow

1. Read. Tap a word to see the meaning.
2. Answer 2 or 3 questions.
3. Do 1 grammar task from the same text.
4. Optional: hear the story.

## How to build

1. Add `type`, `unit` and gap tasks to the story data. Keep one file and one page.
2. Write `tools/check_story.py` (unknown words fail the build).
3. Add the reading view.
4. Write about 20 stories, one for each unit from 3.
