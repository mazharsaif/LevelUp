# Questions that fill the sheet on a practice page (tools/build_los_sheet.py explains the format).
# The builder makes most questions from the tables. This file has only the ones that need a better clue:
# two answers were possible, or the table alone made a weak question. Row 1.3 = table 1, row 3.

== g1
? 1.1 | | You see a neighbour on the stairs.
scene: meet
+ Hallo
- Auf Wiederhören | Auf Wiederhören ends a phone call.
- Gute Nacht | Gute Nacht is only for going to bed.
? 1.2 | | 14:00. You meet your new boss.
scene: sun
+ Guten Tag
- Tschüss | Tschüss is for leaving, and it is casual.
- Gute Nacht | Gute Nacht is only for going to bed.
? 1.3 | | 08:00. You walk into a bakery.
scene: rise
+ Guten Morgen
- Guten Abend | Abend is the evening. It is 08:00.
- Gute Nacht | Gute Nacht is only for going to bed.
? 1.4 | | 19:00. You arrive at a dinner.
scene: set
+ Guten Abend
- Gute Nacht | Nobody goes to bed now. You arrive.
- Guten Morgen | Morgen is the morning. It is 19:00.
? 1.5 | | 22:30. Your child goes to bed.
scene: moon
+ Gute Nacht
- Guten Abend | Guten Abend is a hello. Now somebody goes to sleep.
- Guten Tag | Tag is the day. It is 22:30.
? 1.6 | | You enter a shop in Munich. Use the greeting of the region.
scene: south
+ Grüß Gott
- Tschüss | You arrive. Tschüss is for leaving.
- Auf Wiedersehen | You arrive. Auf Wiedersehen is for leaving.
? 1.7 | | You leave the office of a doctor.
scene: leave
+ Auf Wiedersehen
- Auf Wiederhören | hören = to hear. That is for the phone. Here you see the person: sehen.
- Guten Tag | Guten Tag is a hello. You leave.
? 1.8 | | You end a phone call with an office.
scene: phone
+ Auf Wiederhören
- Auf Wiedersehen | sehen = to see. On the phone you only hear the person: hören.
- Grüß Gott | Grüß Gott is a hello. The call ends.
? 1.9 | | You leave a friend’s home.
scene: leave
+ Tschüss
- Hallo | Hallo is for meeting. You leave.
- Auf Wiederhören | Auf Wiederhören ends a phone call.

== g2
? 2.1 | | You did not hear one word
+ Wie bitte?
- Kein Problem | Kein Problem is for: Somebody says sorry
- Bitte schön | Bitte schön is for: Somebody thanks you
? 2.2 | | You want to hear it again
+ Noch einmal, bitte
- Ich weiß nicht | Ich weiß nicht is for: You do not know the answer
- Vielen Dank | Vielen Dank is for: Somebody helps you a lot

== g4
skip: 2

== g9
? 1.1 | I live in Berlin. | Put the verb second.
+ Ich wohne in Berlin.
- Ich in Berlin wohne. | The verb is third here. It must be second.
- Wohne ich in Berlin. | The verb is first here. That makes a question.
? 1.2 | I live in Berlin. | Start with “In Berlin”.
+ In Berlin wohne ich.
- In Berlin ich wohne. | The verb stays second. The subject goes behind it.
- In Berlin ich. | The verb is missing.
? 1.3 | I am tired. | Put the verb second.
+ Ich bin müde.
- Ich müde bin. | The verb is third here. It must be second.
- Müde ich bin. | The verb is third here. It must be second.
? 2.1 | Where do you live? (formal) | Wo ___
+ wohnen Sie?
- Sie wohnen? | After the W word comes the verb.
- wohnst Sie? | Sie takes -en.
? 2.2 | Where are you from? (informal) | Woher ___
+ kommst du?
- du kommst? | After the W word comes the verb.
- kommen du? | du takes -st.
? 2.3 | What is your name? (formal) | Wie ___
+ heißen Sie?
- Sie heißen? | After the W word comes the verb.
- heißt Sie? | Sie takes -en.
? 2.4 | How old are you? (informal) | Wie alt ___
+ bist du?
- du bist? | After the W word comes the verb.
- sind du? | sind is for wir and Sie.
? 3.1 | Do you have children? (formal) | Ask with yes or no.
+ Haben Sie Kinder?
- Kinder Sie haben? | In a yes-no question the verb is first.
- Sie Kinder haben? | In a yes-no question the verb is first.
? 3.2 | Do you come from England? (informal) | Ask with yes or no.
+ Kommst du aus England?
- Aus England du kommst? | In a yes-no question the verb is first.
- Du aus England kommst? | In a yes-no question the verb is first.
? 3.3 | Do you speak Italian? (formal) | Ask with yes or no.
+ Sprechen Sie Italienisch?
- Italienisch Sie sprechen? | In a yes-no question the verb is first.
- Sie Italienisch sprechen? | In a yes-no question the verb is first.

== g10
? 2.1 | heißen | du ___
+ heißt
- heißst | The stem ends in ß, so you add only -t.
- heißen | heißen is for wir and Sie.
? 2.2 | sprechen | du ___
+ sprichst
- sprechst | The e changes to i.
- spricht | spricht is for er, sie, es.

== g13
? 1.1 | lernen | What is the stem?
+ lern
- lerne | Take away the whole ending -en.
- lernt | -t is an ending. The stem has no ending.
? 1.2 | machen | What is the stem?
+ mach
- mache | Take away the whole ending -en.
- macht | -t is an ending. The stem has no ending.
? 1.3 | sprechen | What is the stem?
+ sprech
- sprich | The stem comes from the infinitive: sprechen.
- spreche | Take away the whole ending -en.
? 2.1 | lernen is regular | du ___
+ lernst
- lirnst | A regular verb keeps its vowel.
- lernt | du takes -st.
? 2.2 | sprechen is irregular | du ___
+ sprichst
- sprechst | This verb changes its vowel: e to i.
- spricht | du takes -st.

== g14
? 2.2 | reisen | du ___
+ reist
- reisst | The stem ends in s, so you add only -t.
- reisen | reisen is for wir and Sie.
? 3.1 | arbeiten | du ___
+ arbeitest
- arbeitst | After t you need an e, so that you can say it.
- arbeitet | du takes -st.
? 3.2 | warten | er ___
+ wartet
- wartt | After t you need an e, so that you can say it.
- wartest | -st is for du.
? 3.3 | arbeiten | ihr ___
+ arbeitet
- arbeitt | After t you need an e, so that you can say it.
- arbeitest | -st is for du.

== g26
skip: 1
? 2.1 | the coffee, der Kaffee | Ich trinke ___ Kaffee.
+ den
- der | Kaffee is the object: der changes.
- das | Kaffee is a der word.
? 2.2 | the bag, die Tasche | Ich kaufe ___ Tasche.
+ die
- den | Only der changes to den. die stays.
- der | Tasche is a die word, and die stays.
? 2.3 | a car, das Auto | Ich habe ___ Auto.
+ ein
- einen | Only a der word gets einen. das stays.
- eine | eine is for die words.
? 2.4 | the books, plural | Ich lese ___ Bücher.
+ die
- den | The plural does not change.
- das | das Buch is one book. Here are more books.
? 3.1 | no coat, der Mantel | Ich habe ___ Mantel.
+ keinen
- kein | Mantel is a der word and the object: add -en.
- keine | keine is for die words and the plural.
? 3.2 | no bag, die Tasche | Ich habe ___ Tasche.
+ keine
- keinen | Only a der word gets -en.
- kein | Tasche is a die word: keine.
? 3.3 | no car, das Auto | Ich habe ___ Auto.
+ kein
- keinen | Only a der word gets -en.
- keine | keine is for die words and the plural.
? 3.4 | no children, plural | Ich habe ___ Kinder.
+ keine
- keinen | Only a der word gets -en.
- kein | The plural takes keine.

== g28
? 2.2 | What would you like to drink? | Was ___ du ___?
+ möchtest … trinken
- möchte … trinken | du takes -st.
- möchtest … trinkst | The second verb stays in the infinitive.

== g67
? 2.1 | I can cook well. | Ich ___ gut ___.
+ kann … kochen
- kann … koche | The second verb stays in the infinitive.
- kanne … kochen | ich kann has no ending.
? 2.2 | What do you want to do? | Was ___ du ___?
+ willst … machen
- willst … machst | The second verb stays in the infinitive.
- will … machen | du takes -st.
? 2.3 | Can he speak German? | ___ er Deutsch ___?
+ Kann … sprechen
- Kann … spricht | The second verb stays in the infinitive.
- Kannst … sprechen | kannst is for du.

== g77
? 2.1 | You like tea. | Ich trinke ___ Tee.
+ gern
- lieber | lieber compares: you like one thing more.
- am liebsten | am liebsten is for your favourite.
? 2.2 | Tea is good, but coffee is better for you. | Ich trinke ___ Kaffee.
+ lieber
- gern | gern does not compare.
- am liebsten | am liebsten is for your favourite of all.
? 2.3 | Juice is your favourite. | ___ trinke ich Saft.
+ Am liebsten
- Lieber | lieber compares two things.
- Gern | gern does not say that it is your favourite.

== g74
? 2.1 | denn takes no place | Ich bleibe hier, denn ___
+ ich bin krank.
- bin ich krank. | denn does not count. The subject is first, the verb is second.
- ich krank bin. | The verb stays second.
? 2.2 | aber takes no place | Er will kommen, aber ___
+ er hat keine Zeit.
- hat er keine Zeit. | aber does not count. The subject is first, the verb is second.
- er keine Zeit hat. | The verb stays second.

== g15
? 3.1 | wissen | ich ___
+ weiß
- weiße | ich weiß has no ending.
- wisse | In the singular, i changes to ei.

== g37
? 1.1 | I get up at six. | Ich ___ um sechs ___.
+ stehe … auf
- aufstehe … um | The prefix goes away from the verb, to the end.
- stehst … auf | stehst is for du.
? 1.2 | When do you get up? | Wann ___ du ___?
+ stehst … auf
- aufstehst … um | The prefix goes away from the verb, to the end.
- stehe … auf | stehe is for ich.
? 1.3 | Are you coming with me? | ___ du ___?
+ Kommst … mit
- Mitkommst … an | The prefix goes away from the verb, to the end.
- Kommt … mit | du takes -st.
? 1.4 | I would like to get up early. | Ich möchte früh ___.
+ aufstehen
- stehe auf | With möchte, the verb is at the end, in the infinitive.
- stehen auf | In the infinitive the verb is one word.

== g38
? 1.1 | 6:00. I get up. | Um sechs Uhr ___ ich ___.
+ stehe … auf
- ziehe … an | anziehen = to get dressed
- schlafe … ein | einschlafen = to fall asleep
? 1.2 | I take a shower. | Dann ___ ich.
+ dusche
- frühstücke | frühstücken = to have breakfast
- arbeite | arbeiten = to work
? 1.3 | I get dressed. | Ich ___ mich ___.
+ ziehe … an
- stehe … auf | aufstehen = to get up
- bereite … zu | zubereiten = to prepare food
? 1.4 | I have breakfast and read the newspaper. | Ich ___ und lese die Zeitung.
+ frühstücke
- dusche | duschen = to take a shower
- koche | kochen = to cook
? 2.1 | 8:00. I go to work by bus. | Ich ___ mit dem Bus zur Arbeit.
+ fahre
- gehe | gehen = to go on foot
- mache | machen = to do, to make
? 2.2 | 13:00. I have lunch. | Ich ___ zu Mittag.
+ esse
- mache | machen = to do, to make
- trinke | trinken = to drink
? 2.3 | 16:00. I have a coffee break. | Ich ___ eine Kaffeepause.
+ mache
- esse | essen = to eat
- fahre | fahren = to go by vehicle
? 3.1 | 18:00. I meet my friends. | Ich ___ meine Freunde.
+ treffe
- gehe | gehen = to go
- fahre | fahren = to go by vehicle
? 3.2 | 19:00. I prepare dinner. | Ich ___ das Abendessen ___.
+ bereite … zu
- stehe … auf | aufstehen = to get up
- ziehe … an | anziehen = to get dressed
? 3.3 | 23:00. I go to bed. | Ich ___ ins Bett.
+ gehe
- schlafe | schlafen = to sleep
- fahre | fahren = to go by vehicle

== g57
? 1.1 | Past | ___ war ich im Kino. (yesterday)
+ Gestern
- Heute | heute = today
- Morgen | morgen = tomorrow
? 1.2 | Future | Ich komme ___. (soon)
+ bald
- früher | früher = in the past
- damals | damals = at that time

== g44
? 2.1 | What did you do yesterday? | Was ___ du gestern ___?
+ hast … gemacht
- bist … gemacht | machen takes haben.
- hast … machen | The participle is at the end: gemacht.
? 2.2 | Did you eat something? | ___ du etwas ___?
+ Hast … gegessen
- Bist … gegessen | essen takes haben.
- Hast … essen | The participle is at the end: gegessen.

== g45
? 2.4 | | bleiben, sein, passieren, werden
+ sein
- haben | These verbs are exceptions. You learn them with sein.

== g42
skip: 2

== g47
? 1.1 | Where were you? | Im Urlaub ___ ich in Spanien.
+ war
- habe | “I was” is ich war.
- bin | bin is now. Your holiday is in the past.
? 1.2 | Who were you with? | Ich ___ mit meiner Familie unterwegs.
+ war
- habe | “I was” is ich war.
- hatte | hatte = had
? 1.3 | Where did you sleep? | Ich ___ im Hotel ___.
+ habe … übernachtet
- bin … übernachtet | übernachten takes haben.
- habe … übernachten | The participle is at the end: übernachtet.
? 1.4 | What did you do? | Ich ___ viel ___.
+ habe … fotografiert
- bin … fotografiert | fotografieren takes haben.
- habe … gefotografiert | Verbs on -ieren have no ge-.
? 2.1 | city | Ich war ___ New York.
+ in
- auf | auf is for an island.
- bei | bei is for people.
? 2.2 | Switzerland | Ich war ___ Schweiz.
+ in der
- in | die Schweiz keeps its article.
- auf der | auf is for an island.
? 2.3 | island | Ich war ___ einer Insel.
+ auf
- in | On an island you are auf.
- bei | bei is for people.
? 2.4 | sea | Ich war ___ Ostsee.
+ an der
- in der | in der Ostsee = in the water
- auf der | auf is for an island.

== g51
? 1.1 | Greeting | ___ Boris,
+ Lieber
- Liebe | Liebe is for a woman.
- Sehr geehrter | Boris is a friend. Sehr geehrter is formal.
? 1.2 | Reason | Ich habe am Samstag Geburtstag und möchte dich gern ___.
+ einladen
- lade ein | With möchte, the verb is at the end, in the infinitive.
- eingeladen | With möchte you need the infinitive.
? 1.3 | Place and time | Die Party beginnt ___ 18 Uhr.
+ um
- am | am is for days.
- im | im is for months and seasons.
? 1.4 | Extra | Kannst du vielleicht Saft ___?
+ mitbringen
- bringst mit | With kannst, the verb is at the end, in the infinitive.
- mitgebracht | With kannst you need the infinitive.
? 1.5 | Closing, to a friend | ___, Monika
+ Viele Grüße
- Mit freundlichen Grüßen | That is for formal letters.
- Guten Tag | Guten Tag is a hello.

== g52
? 1.1 | Say the opposite. | Das gefällt mir ___.
+ nicht
- kein | kein goes before a noun.
- nein | nein is the answer to a question.
? 1.2 | the opposite of “sehr” | Das gefällt mir ___.
+ gar nicht
- sehr gut | Say: gefällt mir gut, or gefällt mir sehr.
- toll | toll goes with: Ich finde das …
? 1.3 | the opposite of “ganz toll” | Ich finde das ___.
+ schlecht
- klasse | klasse is positive.
- gefällt | After “Ich finde das” you need an adjective.
? 1.4 | the opposite of “klasse” | Das ist ___.
+ schrecklich
- wunderbar | wunderbar is positive.
- gar nicht | After “Das ist” you need an adjective.

== g59
skip: 2.3

== g60
? 1.1 | Greeting | ___ Damen und Herren,
+ Sehr geehrte
- Liebe | Liebe is for friends and family.
- Hallo | Hallo is too casual for a hotel.
? 1.2 | When | Ich komme ___ vierten Juli nach Stuttgart.
+ am
- im | im is for a month without a day.
- um | um is for clock time.
? 1.3 | How long | Ich möchte drei Nächte ___.
+ bleiben
- bleibe | With möchte, the verb is in the infinitive.
- geblieben | With möchte you need the infinitive.
? 1.4 | Room | Ich ___ gern ein Doppelzimmer mit Frühstück.
+ hätte
- habe | hätte gern = would like
- möchte | Use hätte with gern: ich hätte gern …
? 1.5 | Question | Wie viel ___ es pro Nacht?
+ kostet
- kosten | es takes -t.
- kostest | -st is for du.
? 1.6 | Extra | Schicken ___ mir bitte Informationen.
+ Sie
- du | A letter to a hotel is formal.
- Ihnen | Ihnen is the dative. Here you need the subject.
? 1.7 | Closing | ___, Maria Schmidt
+ Mit freundlichen Grüßen
- Viele Grüße | That is for friends.
- Tschüss | Tschüss is too casual for a letter.

== g72
? 2.1 | buildings and rooms | Ich gehe ___ die Küche.
+ in
- an | an is for water.
- auf | auf is for markets and squares.
? 2.2 | water | Wir fahren ___ den See.
+ an
- in | in den See = into the water
- auf | auf is for markets and squares.
? 2.3 | markets and squares | Ich gehe ___ den Markt.
+ auf
- an | an is for water.
- nach | nach is for cities and countries.
? 2.4 | people and shops by name | Ich gehe ___ Anna.
+ zu
- nach | nach is for cities and countries.
- in | in is for buildings and rooms.
? 2.5 | cities and countries | Ich fahre ___ Berlin.
+ nach
- zu | zu is for people and shops by name.
- in | in Berlin tells where you are. Here you move.

== g84
? 2.1 | | Trinkst du gern Tee?
+ Ja, ich trinke gern Tee.
- Ja, ich trinkst gern Tee. | "ich" takes -e: ich trinke.
- Ja, du trinkst gern Tee. | Somebody asks you. Answer with "ich".
? 2.2 | | Lernen Sie jeden Tag?
+ Ja, ich lerne jeden Tag.
- Ja, ich lernen jeden Tag. | "ich" takes -e: ich lerne.
- Ja, Sie lernen jeden Tag. | Somebody asks you. Answer with "ich".
? 2.3 | | Wohnst du in Köln?
+ Ja, ich wohne in Köln.
- Ja, du wohnst in Köln. | Somebody asks you. Answer with "ich".
- Ja, ich wohnst in Köln. | "ich" takes -e: ich wohne.
? 2.4 | | Haben Sie eine Frage?
+ Ja, ich habe eine Frage.
- Ja, ich haben eine Frage. | "ich" takes -e: ich habe.
- Ja, Sie haben eine Frage. | Somebody asks you. Answer with "ich".
