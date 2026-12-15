# Exam practice (Goethe A1 style, our own texts) and "write about you". Build: uv run tools/build_los_extra.py
# ## read | title          lines of German text, then "? statement | true|false"
# ## form | title          "task:" the situation, "text:" German lines, then "= field | answer / answer"
# ## write | id | lesson (0 = exam) | title      "task:", 2-4 "check:" lines, "model:"

## read | A note on the door
Liebe Nachbarn, am Samstag habe ich Geburtstag.
Ich mache eine Party ab 19 Uhr.
Vielleicht ist es etwas laut. Ihr seid auch eingeladen!
Viele Grüße, Anna (2. Stock)
? Anna's birthday is on Saturday. | true
? The party starts at nine in the evening. | false
? The neighbours may come. | true

## read | A sign at the doctor
Praxis Dr. Berger
Montag bis Donnerstag: 8 bis 17 Uhr
Freitag: 8 bis 12 Uhr
Mittwochnachmittag geschlossen.
? You can go on Friday at 3 p.m. | false
? On Monday at 9 a.m. the practice is open. | true
? On Wednesday afternoon it is closed. | true

## read | An email
Hallo Tom, ich komme morgen nicht zum Deutschkurs.
Ich bin krank und habe Fieber.
Kannst du mir bitte die Hausaufgaben schicken?
Danke und bis nächste Woche, Lena
? Lena will be at the course tomorrow. | false
? Lena has a fever. | true
? Tom should send the homework. | true

## read | A flat advertisement
2-Zimmer-Wohnung, 55 Quadratmeter, 3. Stock, mit Balkon.
Miete 700 Euro plus 150 Euro Nebenkosten.
Keine Haustiere. Ab 1. März frei.
? The flat costs 700 euros with everything. | false
? You can have a dog there. | false
? The flat is free from March. | true

## read | At the station
Achtung auf Gleis 5!
Der Zug nach München fährt heute nicht um 10.15 Uhr, sondern um 10.45 Uhr.
Er fährt heute von Gleis 8.
? The train is 30 minutes late. | true
? The train leaves from platform 5. | false

## form | Register for a course
task: Your friend Maria Rossi registers for a German course. Fill in the form.
text: Maria Rossi kommt aus Italien. Sie wohnt in Köln, Gartenstraße 12.
text: Sie ist 27 Jahre alt. Sie möchte den Kurs am Abend machen.
= Familienname | Rossi
= Vorname | Maria
= Hausnummer | 12
= Alter | 27 / 27 Jahre
= Kurs (Morgen oder Abend) | Abend / am Abend

## form | Book a hotel room
task: Herr Paul Weber books a room. Fill in the form.
text: Paul Weber kommt am 3. Mai und bleibt zwei Nächte.
text: Er reist allein. Er bezahlt mit Karte.
= Vorname | Paul
= Zimmer (Einzelzimmer oder Doppelzimmer) | Einzelzimmer
= Anreise (day and month) | 3. Mai / 3 Mai / 03.05. / 3.5.
= Nächte | 2 / zwei
= Bezahlung (bar oder Karte) | Karte / mit Karte

## write | m1 | 0 | Cancel an appointment
task: You cannot meet your friend Tom today. Write 3 short sentences in German: say sorry, say why, suggest another day.
check: Apologises
check: Gives a reason
check: Suggests another day or time
model: Hallo Tom, es tut mir leid, ich kann heute nicht kommen. Ich bin krank. Hast du am Freitag Zeit? Viele Grüße

## write | m2 | 0 | Ask a hotel
task: Write 3 short sentences in German to a hotel: say when you come, ask for a room, ask about the price.
check: Says when you arrive
check: Asks for a room
check: Asks about the price
model: Guten Tag, ich komme am 5. Juni. Haben Sie ein Einzelzimmer frei? Was kostet das Zimmer pro Nacht?

## write | w1 | 6 | Write about you
task: Introduce yourself in 3 German sentences: name, country or city, and job or study.
check: Gives a name
check: Says where you come from or live
check: Says a job, study or school
model: Ich heiße Sam. Ich komme aus Indien und wohne in Pune. Ich bin Student.

## write | w2 | 25 | Your family
task: Write 3 German sentences about your family.
check: Names at least two family members
check: Says something about one of them (name, age, job or home)
model: Ich habe einen Bruder und eine Schwester. Mein Bruder heißt Ali. Er ist zwanzig Jahre alt.

## write | w3 | 38 | Your day
task: Write 3 German sentences about your day. Use a time.
check: Describes at least two daily actions
check: Gives a time of day
model: Ich stehe um sieben Uhr auf. Dann frühstücke ich. Am Abend koche ich.

## write | w4 | 47 | Your weekend
task: Write 3 German sentences about what you did last weekend. Use the Perfekt.
check: Talks about the past
check: Uses haben or sein with a past participle
model: Am Samstag habe ich Fußball gespielt. Dann bin ich ins Kino gegangen. Am Sonntag habe ich viel geschlafen.

## write | w5 | 52 | What you like
task: Write 3 German sentences about what you like and what you do not like.
check: Says one thing you like
check: Says one thing you do not like
model: Ich schwimme gern. Die Farbe Blau gefällt mir. Ich mag den Winter nicht.

## read | A message from a friend
Hallo Sam, ich bin schon im Café neben dem Bahnhof.
Mein Handy ist fast leer. Ich warte bis halb vier.
Dann muss ich zur Arbeit. Bis gleich, Jo
? Jo is waiting in a café. | true
? Jo can wait until five o'clock. | false
? Jo has to go to work later. | true

## read | A note from the landlord
Liebe Mieterinnen und Mieter,
am Montag gibt es von 9 bis 11 Uhr kein Wasser.
Die Handwerker reparieren die Leitung im Keller.
Mit freundlichen Grüßen, H. Vogel
? On Monday morning there is no water. | true
? The work is in the kitchen. | false
? There is no water all day. | false

## read | An invitation to a course
Der neue Kochkurs beginnt am 5. Juni.
Wir kochen jeden Mittwoch von 18 bis 21 Uhr.
Der Kurs kostet 80 Euro. Anmeldung bis 1. Juni.
? The course is on Wednesdays. | true
? You can sign up on 3 June. | false
? The course costs 18 euros. | false

## write | m3 | 0 | Cannot come to the course
task: Write to your teacher, Frau Weber. You cannot come on Thursday. Say why. Ask for the homework.
check: You start with a greeting and her name.
check: You say that you cannot come on Thursday, and why.
check: You ask for the homework.
check: You end with a greeting and your name.
model: Liebe Frau Weber, am Donnerstag kann ich leider nicht zum Kurs kommen, denn ich muss arbeiten. Können Sie mir bitte die Hausaufgaben schicken? Viele Grüße, Sam

## write | u1 | 6 | This is me
task: Introduce yourself in four sentences: greeting, name, country, city.
check: You say hello.
check: You write your name, your country and your city.
model: Hallo! Ich heiße Sam. Ich komme aus Indien. Ich wohne in Pune.

## write | u2 | 18 | Ask a new friend
task: Write three questions for a new classmate. Then say one thing about yourself.
check: Each question ends with a question mark.
check: In a "W" question, the verb is in place 2.
model: Wie heißt du? Woher kommst du? Was machst du gern? Ich lerne Deutsch.

## write | u3 | 34 | Your week
task: Write when you work or learn. Use days and times.
check: You use "am" before a day and "um" before a time.
check: Each sentence starts with a capital letter, and each noun too.
model: Am Montag lerne ich um acht Uhr Deutsch. Am Samstag stehe ich um zehn Uhr auf.

## write | u4 | 25 | Your family
task: Describe your family in four sentences.
check: You use "mein" and "meine" correctly.
check: Each sentence starts with a capital letter, and each noun too.
model: Meine Mutter heißt Sara. Mein Vater ist Lehrer. Ich habe einen Bruder. Er ist zwanzig Jahre alt.

## write | u5 | 30 | Your order
task: You are in a café. Write your order and ask for the bill.
check: You use "ich möchte" or "ich hätte gern".
check: A masculine thing takes "einen".
model: Ich möchte einen Kaffee und ein Stück Kuchen, bitte. Die Rechnung, bitte.

## write | u6 | 38 | Your day
task: Write about your day in four sentences. Use one separable verb.
check: The prefix is at the end of the sentence.
check: Each sentence starts with a capital letter, and each noun too.
model: Ich stehe um sieben Uhr auf. Dann frühstücke ich. Um neun beginnt die Arbeit. Am Abend sehe ich fern.

## write | u7 | 47 | Your last weekend
task: Write what you did last weekend. Use the past.
check: You use "haben" or "sein" with the past form at the end.
check: Each sentence starts with a capital letter, and each noun too.
model: Am Samstag habe ich eingekauft. Am Sonntag bin ich in den Park gegangen. Das Wetter war schön.

## write | u8 | 71 | Your room
task: Say where three things are in your room.
check: After "Wo?" you use the dative.
check: Each sentence starts with a capital letter, and each noun too.
model: Das Bett steht am Fenster. Der Computer ist auf dem Tisch. Die Schuhe sind unter dem Stuhl.

## write | u9 | 40 | The way to you
task: Write how a friend gets from the station to your home.
check: You use "geh" or "fahr", and "links" or "rechts".
check: Each sentence starts with a capital letter, and each noun too.
model: Fahr mit dem Bus bis zum Markt. Geh dann geradeaus und an der Ampel links. Mein Haus ist rechts.

## write | u10 | 64 | A flat advert
task: Write to a landlord. Say that you are interested and ask two questions.
check: You use "Sie".
check: You ask two questions.
model: Guten Tag, ich interessiere mich für Ihre Wohnung. Wie hoch ist die Miete? Wann kann ich die Wohnung sehen? Viele Grüße, Sam

## write | u11 | 77 | What you like to do
task: Write what you like doing and what you do not like.
check: You use "gern" and "nicht gern".
check: Each sentence starts with a capital letter, and each noun too.
model: Ich spiele gern Fußball. Ich koche nicht gern. Ich mag Musik. Am Wochenende treffe ich gern Freunde.

## write | u12 | 60 | A formal message
task: Write to an office. You need an appointment next week.
check: You start with "Sehr geehrte Damen und Herren".
check: You end with "Mit freundlichen Grüßen".
model: Sehr geehrte Damen und Herren, ich brauche nächste Woche einen Termin. Haben Sie am Dienstag Zeit? Mit freundlichen Grüßen, Sam Sharma

## write | u13 | 51 | An invitation
task: Invite a friend to your party. Say when and where it is. Ask the friend to bring something.
check: You use "am" before the day and "um" before the time.
check: You ask with "Kannst du …?"
check: You start with "Liebe" or "Lieber" and end with a greeting.
model: Liebe Anna, ich mache am Samstag eine Party. Sie beginnt um acht Uhr bei mir zu Hause. Kannst du einen Salat mitbringen? Viele Grüße, Sam
