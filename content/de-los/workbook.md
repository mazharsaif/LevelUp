# Workbook exercises. lesson = the lesson FILE number. Build: uv run tools/build_los_extra.py [--audio]
# Append new exercises at the END: an exercise id holds its place in this file, and saved results use the id.
# gaps: text, {answer/other} = a blank     table: cell | cell, with {blanks}     sort: "columns: a, b" then "word = a; word = b"
# order: one line per sentence, in the right order     odd: a, b, c, d | the odd one | why
# scene: on|under|next|over|in|front|behind|between | question | right | wrong | wrong
# listen: spoken text | question | right | wrong | wrong     read: text lines, then "? question | right | wrong | wrong"
# rule: "ex: example" lines, "? question | right | wrong | wrong", "rule: explanation"

## gaps | 6 | An email about you
Hallo Mia,
ich {heiße/bin} Sam und ich {komme} aus Indien.
Ich {wohne/lebe} jetzt in Berlin und {lerne/spreche} Deutsch.
Meine Hobbys {sind} Lesen und Kochen.
Und du? Wo {wohnst/lebst} du? Was {machst/tust} du gern?
Viele Grüße, Sam

## table | 14 | Regular verbs
Person | machen | spielen | wohnen
ich | {mache} | {spiele} | {wohne}
du | {machst} | {spielst} | {wohnst}
er, sie, es | {macht} | {spielt} | {wohnt}
wir | {machen} | {spielen} | {wohnen}
ihr | {macht} | {spielt} | {wohnt}
sie, Sie | {machen} | {spielen} | {wohnen}

## table | 12 | sein and haben
Person | sein | haben
ich | {bin} | {habe}
du | {bist} | {hast}
er, sie, es | {ist} | {hat}
wir | {sind} | {haben}
ihr | {seid} | {habt}
sie, Sie | {sind} | {haben}

## sort | 19 | der, die or das?
columns: der, die, das
Tisch = der; Lampe = die; Buch = das; Stuhl = der; Tasche = die; Auto = das; Bahnhof = der; Wohnung = die; Kind = das; Apfel = der

## order | 2 | In the morning at work
Guten Morgen, Frau Weber!
Guten Morgen! Wie geht es Ihnen?
Danke, gut. Und Ihnen?
Auch gut, danke.
Dann bis später.
Bis später!

## rule | 26 | Which article changes?
ex: Der Mann ist hier. Ich sehe den Mann.
ex: Die Frau ist hier. Ich sehe die Frau.
ex: Das Kind ist hier. Ich sehe das Kind.
? Which article changes for the object? | der → den | die → den | das → den
rule: Only the masculine article changes in the accusative: der → den, ein → einen.

## gaps | 26 | The shopping list
Ich gehe einkaufen. Ich brauche {einen} Salat, {eine} Flasche Wasser und {ein} Brot.
Mein Bruder möchte {einen} Kuchen (der Kuchen).
Wir haben {keine} Milch und {keinen} Käse.

## odd | 25 | Family words
Mutter, Vater, Tisch, Bruder | Tisch | A table is not a person in the family.
Oma, Opa, Tante, Montag | Montag | Montag is a day.
Sohn, Tochter, Baby, Büro | Büro | An office is a place.
Tochter, Onkel, Mutter, Stuhl | Stuhl | A chair is not a person in the family.

## sort | 45 | haben or sein?
columns: haben, sein
gemacht = haben; gefahren = sein; gegessen = haben; gegangen = sein; gelesen = haben; gekommen = sein; geschlafen = haben; geflogen = sein

## gaps | 46 | A postcard
Liebe Oma,
wir sind gut in Hamburg {angekommen}. Gestern haben wir den Hafen {gesehen/besucht/besichtigt} und Fisch {gegessen}.
Am Abend {sind} wir spazieren gegangen. Ich {habe} viele Fotos gemacht.
Liebe Grüße, Lea

## listen | 3 | Listen for the number
Das macht siebzehn Euro. | How much? | 17 | 70 | 7
Ich wohne in der Gartenstraße vierundzwanzig. | Which house number? | 24 | 42 | 20
Der Kurs kostet einundsechzig Euro. | How much? | 61 | 16 | 66
Meine Zimmernummer ist dreizehn. | Which room? | 13 | 30 | 3

## listen | 22 | Listen for the time
Der Zug fährt um vierzehn Uhr dreißig. | When? | 14:30 | 4:30 | 14:13
Wir treffen uns um Viertel nach acht. | When? | 8:15 | 7:45 | 8:45
Der Film beginnt um halb neun. | When? | 8:30 | 9:30 | 9:00
Ich komme um Viertel vor sechs. | When? | 5:45 | 6:15 | 6:45
Der Zug nach Bonn fährt von Gleis sieben. | Which platform? | 7 | 17 | 2

## read | 34 | Find a free time
Annas Woche:
Montag 9–17 Uhr Arbeit
Dienstag 18 Uhr Deutschkurs
Mittwoch frei ab 16 Uhr
Donnerstag 15 Uhr Arzt
Samstag Geburtstag von Max
? When can Anna meet you for coffee? | Wednesday at 5 pm | Monday at 10 am | Thursday at 3 pm
? What does Anna do on Tuesday evening? | She has a German course | She goes to the doctor | She is free

## gaps | 67 | What can you do?
Ich {kann} gut kochen, aber ich {kann} nicht singen.
Mein Freund {will/möchte} Gitarre lernen.
{Kannst/Möchtest} du am Samstag kommen? Wir {wollen/möchten/können} eine Party machen.

## table | 68 | Modal verbs
Person | können | müssen | dürfen | wollen
ich | {kann} | {muss} | {darf} | {will}
du | {kannst} | {musst} | {darfst} | {willst}
er, sie, es | {kann} | {muss} | {darf} | {will}
wir | {können} | {müssen} | {dürfen} | {wollen}
ihr | {könnt} | {müsst} | {dürft} | {wollt}
sie, Sie | {können} | {müssen} | {dürfen} | {wollen}

## read | 68 | House rules
Hausordnung
Von 22 bis 6 Uhr müssen alle leise sein.
Im Treppenhaus darf man nicht rauchen.
Die Fahrräder sollen in den Keller.
? What must you do at 11 pm? | Be quiet | Go to the cellar | Leave the house
? Where may you not smoke? | On the stairs | In your flat | In the garden
? Where should the bikes go? | In the cellar | In front of the door | On the stairs

## gaps | 69 | For whom?
Die Blumen sind für {meine} Mutter. Der Kuchen ist für {meinen} Vater.
Wir gehen durch {den} Park und um {den} See.
Ich trinke Kaffee {ohne} Milch. (without)

## gaps | 70 | A day with the dative
Ich fahre mit {dem} Bus zur Arbeit. Nach {der} Arbeit gehe ich {zum} Arzt.
Dann bin ich bei {meiner} Freundin. Seit {einem} Jahr wohnt sie in der Nähe.

## sort | 70 | Dative or accusative?
columns: dative, accusative
mit = dative; für = accusative; bei = dative; ohne = accusative; von = dative; durch = accusative; zu = dative; um = accusative; aus = dative; gegen = accusative

## scene | 71 | Where is the ball?
on | Wo ist der Ball? | auf der Kiste | unter der Kiste | neben der Kiste
under | Wo ist der Ball? | unter der Kiste | über der Kiste | auf der Kiste
next | Wo ist der Ball? | neben der Kiste | in der Kiste | vor der Kiste
over | Wo ist der Ball? | über der Kiste | auf der Kiste | unter der Kiste
in | Wo ist der Ball? | in der Kiste | neben der Kiste | über der Kiste
behind | Wo ist der Ball? | hinter der Kiste | vor der Kiste | zwischen den Kisten
front | Wo ist der Ball? | vor der Kiste | hinter der Kiste | in der Kiste
between | Wo ist der Ball? | zwischen den Kisten | unter den Kisten | auf den Kisten

## gaps | 71 | My room
Mein Bett steht {neben} dem Fenster. (next to) {Über} dem Bett hängt ein Bild. (above)
Der Computer steht {auf} dem Schreibtisch. (on top)
{Zwischen} dem Schrank und der Tür ist ein Regal. (between)
Die Schuhe stehen {unter} dem Stuhl. (under)

## sort | 72 | Wo or wohin?
columns: wo, wohin
im Park = wo; in den Park = wohin; auf dem Tisch = wo; auf den Tisch = wohin; in der Küche = wo; in die Küche = wohin; ans Meer = wohin; am Meer = wo; zum Arzt = wohin; beim Arzt = wo

## gaps | 73 | An invitation
Hallo Ben,
{am} Samstag habe ich Geburtstag. Die Party beginnt {um} 19 Uhr.
Ich wohne {seit} einem Monat in der neuen Wohnung.
{Vor} der Party kaufe ich ein. {Im} Garten können wir grillen.
Bis bald, Nina

## order | 74 | Why not?
Kommst du heute ins Schwimmbad?
Nein, leider nicht, denn ich bin erkältet.
Schade! Und am Wochenende?
Am Samstag muss ich arbeiten, aber am Sonntag habe ich Zeit.
Super, dann am Sonntag!

## gaps | 75 | No, not at all
Ich habe {keine} Zeit und {keinen} Hunger.
Das ist {nicht} richtig. Ich komme heute {nicht}.
Kommst du nicht? {Doch}, ich komme!

## sort | 76 | Guess the article
columns: der, die, das
Zeitung = die; Mädchen = das; Montag = der; Information = die; Brötchen = das; Regen = der; Freiheit = die; Sommer = der

## gaps | 76 | Long words
der Apfel + der Saft = der {Apfelsaft}
die Küche + der Tisch = der {Küchentisch}
das Haus + die Aufgabe = die {Hausaufgabe}
die Bahn + der Hof = der {Bahnhof}

## odd | 77 | Which does not fit?
Mütze, Stiefel, Anzug, Drucker | Drucker | A printer is not clothing.
Messer, Gabel, Löffel, Teppich | Teppich | A carpet is not for eating.
Sofa, Stuhl, Regal, Regen | Regen | Rain is weather.
Tennis, Basketball, Fußball, Theater | Theater | Theatre is not a sport.

## listen | 40 | Which way?
Gehen Sie geradeaus und dann an der Ampel links. | Where do you turn left? | At the traffic light | At the church | At the station
Die Post ist die zweite Straße rechts. | Where is the post office? | Second street on the right | Second street on the left | Straight ahead
Fahren Sie bis zum Kreisverkehr und dann zurück. | What do you do at the roundabout? | Go back | Turn right | Stop

## gaps | 64 | Call about a flat
Guten Tag, ich rufe wegen der {Wohnung} an. (flat)
Ist sie noch {frei}? (free)
Wie {hoch} ist die Miete? (high)
Wann kann ich die Wohnung {sehen/besichtigen/ansehen}? (see)

## order | 62 | At the counter
Guten Tag, ich möchte dieses Paket schicken.
Wohin soll das Paket gehen?
Nach Österreich, bitte.
Das kostet zwölf Euro.
Kann ich mit Karte zahlen?
Ja, natürlich.

## sort | 49 | Hot or cold?
columns: Es ist kalt, Es ist heiß
der Mantel = Es ist kalt; die Mütze = Es ist kalt; der Schnee = Es ist kalt; die Sonne = Es ist heiß; das T-Shirt = Es ist heiß; der Sommer = Es ist heiß; der Winter = Es ist kalt; das Eis = Es ist kalt

## gaps | 55 | In the clothes shop
Guten Tag! Ich {suche/möchte} eine Jacke.
{Welche} Größe haben Sie? Ich glaube, 38.
{Diese} Jacke hier ist neu. Möchten Sie die Jacke {anprobieren}?
Ja, gern. Wo ist {die} Umkleidekabine?
Dort links. {Wie} gefällt Ihnen die Farbe?
Sehr gut, {aber} die Jacke ist zu groß.

## gaps | 38 | Sam's day: the small word at the end
Ich stehe um sieben Uhr {auf}.
Dann ziehe ich mich {an}.
Der Bus fährt um acht Uhr {ab}.
Im Supermarkt kaufe ich {ein}.
Am Abend rufe ich meine Mutter {an}.
Um neun Uhr sehe ich {fern}.
