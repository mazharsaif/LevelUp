# Goethe A1 style tasks, our own texts. Build: uv run tools/build_los_extra.py [--audio]
# ## listen | part (1, 2 or 3) | title      text that is spoken | question | right | wrong | wrong
# ## ads | title                            need | ad A | ad B | A or B
# ## signs | title                          sign text (" / " = new line) | statement | true or false
# ## speak | title                          card (what to do) | a model answer in German

## listen | 1 | At the shop and in town
Entschuldigung, was kostet das Brot? Das Brot kostet zwei Euro achtzig. | What does the bread cost? | 2,80 € | 2,18 € | 8,20 €
Wann fährt der nächste Bus zum Bahnhof? Um zehn Uhr fünfzehn. | When does the bus leave? | 10:15 | 10:50 | 15:10
Wo ist denn die Toilette? Im zweiten Stock, neben dem Aufzug. | Where is the toilet? | On the second floor | On the first floor | In the basement
Was möchtest du trinken? Kaffee? Nein, lieber einen Tee. | What does the second person drink? | Tea | Coffee | Water

## listen | 1 | Friends and work
Kommst du am Freitag mit ins Kino? Freitag geht leider nicht. Aber Samstag habe ich Zeit. | When can they go to the cinema? | Saturday | Friday | Sunday
Wie kommst du zur Arbeit? Meistens mit dem Fahrrad, nur im Winter mit der Bahn. | How does the person usually get to work? | By bike | By train | By car
Wie ist deine Telefonnummer? Null eins sieben sechs, vier fünf, acht neun. | Which number is right? | 0176 45 89 | 0167 45 89 | 0176 54 98
Hast du Geschwister? Ja, zwei Brüder und eine Schwester. | How many brothers and sisters are there? | Three | Two | Four

## listen | 2 | At the station and the airport
Achtung an Gleis drei. Der Zug nach Köln hat heute zwanzig Minuten Verspätung. | The train to Cologne is late. | True | False
Liebe Fluggäste, der Flug nach Wien startet heute von Ausgang B zwölf, nicht B zwei. | The flight to Vienna leaves from gate B2. | False | True
Nächste Haltestelle: Hauptbahnhof. Bitte steigen Sie rechts aus. | You get off on the left side. | False | True
Der Bus Linie acht fährt heute nicht zum Markt. Bitte nehmen Sie die Straßenbahn. | To get to the market today, take the tram. | True | False

## listen | 2 | In the shop
Liebe Kundinnen und Kunden, heute kosten alle Jacken die Hälfte. Sie finden sie im ersten Stock. | Jackets are half price today. | True | False
Der Supermarkt schließt in zehn Minuten. Bitte gehen Sie jetzt zur Kasse. | The shop stays open for one more hour. | False | True
Der kleine Paul wartet an der Information. Seine Eltern kommen bitte ins Erdgeschoss. | Paul is waiting at the information desk. | True | False

## listen | 3 | Messages on your phone
Hallo, hier ist die Praxis Doktor Weber. Ihr Termin ist nicht am Montag, sondern am Mittwoch um neun. | When is the appointment now? | Wednesday at 9 | Monday at 9 | Wednesday at 5
Hi, ich bin's, Lena. Ich komme eine halbe Stunde später. Wartet nicht mit dem Essen. | What does Lena say? | Start eating without her | She cannot come | Wait with the food
Guten Tag, hier Autohaus Krause. Ihr Auto ist fertig. Sie können es bis achtzehn Uhr abholen. | What can the caller do? | Pick up the car by 6 pm | Bring the car at 6 pm | Pick up the car by 8 pm
Hallo Tom, hier ist Papa. Bring bitte Brot und Milch mit. Eier haben wir noch. | What should Tom bring? | Bread and milk | Bread and eggs | Milk and eggs

## ads | Find the right offer
You want to learn German in the evening. | Deutschkurs A1, Montag und Mittwoch 18 bis 20 Uhr | Deutschkurs A1, jeden Vormittag 9 bis 12 Uhr | A
You have two children and look for a flat. | 1-Zimmer-Apartment, 25 m², für Studenten | 4 Zimmer mit Garten, ruhige Lage, 95 m² | B
You need your bike repaired on Saturday. | Fahrradwerkstatt Müller, Samstag 10 bis 14 Uhr | Fahrradladen Nord, Montag bis Freitag | A
You want a cheap used sofa. | Neue Sofas ab 900 Euro, wir liefern | Sofa, zwei Jahre alt, 60 Euro, selbst abholen | B
You look for a job at weekends. | Café sucht Hilfe für Samstag und Sonntag | Büro sucht Sekretärin, Montag bis Freitag | A

## ads | Daily life and travel
You want a quiet room for three nights. | Hotel am Bahnhof, direkt an der Hauptstraße | Pension Waldblick, ruhige Lage am Park | B
You need fresh bread on Sunday morning. | Bäckerei Braun, Mo–Sa 6–18 Uhr | Bäckerei Klein, täglich 7–12 Uhr | B
You want to buy a used bike cheaply. | Fahrradmarkt: neue Räder ab 450 € | Kinder- und Damenrad, 2 Jahre alt, 80 € | B
You are looking for a German course in the morning. | Volkshochschule: Deutsch A1, Mo–Do 9–11 Uhr | Sprachschule: Deutsch am Abend, 18–20 Uhr | A

## signs | Signs and notices
Heute geschlossen / Ab morgen wieder für Sie da | You can shop here today. | false
Bitte nicht rauchen | You may smoke here. | false
Aufzug defekt / Bitte nehmen Sie die Treppe | The lift does not work. | true
Bäckerei Sommer / Mo–Sa 6–18 Uhr / So 8–11 Uhr | You can buy bread on Sunday morning. | true
Parken nur für Gäste des Hotels | Everyone may park here. | false
Der Deutschkurs am Dienstag fällt aus | There is no course on Tuesday. | true
Eintritt für Kinder bis 6 Jahre frei | A five-year-old child pays nothing. | true
Fahrkarten nur am Automaten | You buy the ticket from a person. | false

## signs | Everyday signs
Heute Sonderangebot: Äpfel nur 1,50 € pro Kilo | Apples are cheaper today. | true
Ausgang gesperrt – bitte anderen Ausgang benutzen | You can leave through this door. | false
Kein Trinkwasser! | You can drink this water. | false
Arztpraxis Dr. Lang: Sprechstunde Di und Do 8–12 Uhr | You can see the doctor on Wednesday morning. | false
Hunde müssen an die Leine | Dogs are not allowed without a lead. | true
Eintritt frei für Schüler und Studenten | Students do not have to pay. | true

## speak | Sprechen 1: introduce yourself
Say your name and your age. | Ich heiße Sara und ich bin 24 Jahre alt.
Say where you come from and where you live. | Ich komme aus Indien und ich wohne jetzt in Pune.
Say which languages you speak. | Ich spreche Hindi, Englisch und ein bisschen Deutsch.
Say your job. | Ich bin Studentin und ich arbeite am Wochenende.
Say your hobbies. | Meine Hobbys sind Lesen und Schwimmen.
Spell your family name. | Mein Familienname ist Khan: K, H, A, N.

## speak | Sprechen 2: ask and answer
Card "Food: breakfast". Ask a question. | Was isst du gern zum Frühstück?
Answer: what do you eat for breakfast? | Ich esse gern Brot mit Käse und trinke Tee.
Card "Free time: weekend". Ask a question. | Was machst du am Wochenende?
Answer: your weekend. | Am Wochenende treffe ich Freunde und spiele Fußball.
Card "Home: room". Ask a question. | Wie groß ist deine Wohnung?
Answer: your home. | Meine Wohnung hat zwei Zimmer und einen Balkon.
Card "Travel: holiday". Ask a question. | Wohin fährst du im Urlaub?
Answer: your holiday. | Im Urlaub fahre ich gern ans Meer.

## speak | Sprechen 3: ask for something
Picture: a window. Ask someone to open it. | Kannst du bitte das Fenster öffnen?
Answer the request. | Ja, gern. Ich mache es sofort auf.
Picture: a pen. Ask for it. | Kann ich bitte deinen Kugelschreiber haben?
Answer the request. | Ja, natürlich. Hier bitte.
Picture: salt. Ask for it at the table. | Gib mir bitte das Salz.
Picture: a phone. Ask someone to call you. | Rufen Sie mich bitte morgen an.
Picture: no music. Ask someone to be quiet. | Mach bitte die Musik leise.

## listen | 1 | Plans and prices
Was kosten die Äpfel? Ein Kilo kostet zwei Euro neunzig, zwei Kilo kosten fünf Euro. | What do two kilos of apples cost? | 5 € | 2,90 € | 5,80 €
Treffen wir uns um halb acht? Das ist zu früh. Lieber um acht. | When do they meet? | At 8:00 | At 7:30 | At 8:30
Fährst du mit dem Auto in den Urlaub? Nein, das Auto ist kaputt. Wir nehmen den Zug. | How do they travel? | By train | By car | By plane
Wo ist Frau Klein? In Zimmer dreizehn? Nein, Frau Klein ist jetzt in Zimmer dreißig. | Where is Mrs Klein? | Room 30 | Room 13 | Room 3

## listen | 1 | Home and health
Hast du am Montag Zeit? Nein, da habe ich Deutschkurs. Aber am Dienstag bin ich frei. | On which day is the person free? | Tuesday | Monday | Thursday
Was fehlt Ihnen denn? Ich habe seit gestern Bauchschmerzen, aber kein Fieber. | What hurts? | The stomach | The head | The throat
Ist die Wohnung im ersten Stock? Nein, ganz oben, im vierten. | On which floor is the flat? | 4th | 1st | 3rd
Nimmst du die rote oder die blaue Jacke? Die rote ist schön, aber zu klein. Ich nehme die blaue. | Which jacket does the person take? | The blue one | The red one | No jacket

## listen | 2 | Travel announcements
Der Zug nach Hamburg fährt heute von Gleis sieben, nicht von Gleis elf. | The train to Hamburg leaves from platform 7. | True | False
Verehrte Fahrgäste, in wenigen Minuten erreichen wir Frankfurt. Dieser Zug endet dort. | The train goes on to another city after Frankfurt. | False | True
Liebe Gäste, das Restaurant im Zug ist jetzt geöffnet. Sie finden es in Wagen vier. | You can eat something on the train now. | True | False
Achtung, eine Durchsage: Herr Martin Schulz, bitte kommen Sie zur Information. | Mr Schulz should go to the exit. | False | True

## listen | 2 | In the building and in town
Liebe Besucher, das Museum schließt heute schon um sechzehn Uhr. | The museum closes at four in the afternoon. | True | False
Liebe Kinder, das Schwimmbad macht um achtzehn Uhr zu. Bitte kommt jetzt aus dem Wasser. | The children can swim for a long time. | False | True
Der Aufzug ist leider kaputt. Bitte nehmen Sie die Treppe links. | You should use the stairs. | True | False
Heute im Angebot: ein Kilo Tomaten für nur neunundneunzig Cent! | The tomatoes cost more than one euro. | False | True

## listen | 3 | Messages from friends
Hallo, hier ist Anna. Das Konzert beginnt um acht, aber wir treffen uns schon um sieben vor dem Kino. | Where do they meet? | In front of the cinema | At the concert | At Anna's home
Hi, ich bin's, Jan. Ich habe mein Buch bei dir vergessen. Kannst du es morgen in den Kurs mitbringen? | What should you do? | Bring a book tomorrow | Buy a book | Come to Jan's home
Hallo Mama! Ich bin gut in Wien angekommen. Das Hotel ist klein, aber sehr schön. Ich rufe am Abend wieder an. | When does the person call again? | In the evening | Tomorrow | At midday
Hallo, hier ist Nina. Am Samstag geht es nicht, meine Schwester kommt. Passt dir Sonntag? | What does Nina want? | To meet on Sunday | To meet on Saturday | To meet her sister

## listen | 3 | Messages from offices
Guten Tag, hier ist die Sprachschule. Ihr Kurs beginnt nicht am ersten, sondern am achten März. | When does the course start? | 8 March | 1 March | 18 March
Hier ist die Bücherei. Ihr Buch ist da. Wir sind heute bis neunzehn Uhr geöffnet. | How long is the library open today? | Until 7 pm | Until 9 pm | Until 5 pm
Guten Tag, Firma Meier. Sie haben Ihre Tasche bei uns vergessen. Sie ist an der Rezeption. | Where is the bag? | At the reception | In the office | In the car
Guten Tag, hier spricht Doktor Lang. Die Praxis ist diese Woche geschlossen. Bei einem Notfall wählen Sie die eins eins zwei. | What do you do in an emergency? | Call 112 | Go to the practice | Wait until next week

## ads | Shopping and services
You need a doctor on Saturday. | Praxis Dr. Roth, Mo–Fr 8–16 Uhr | Praxis am Markt, auch samstags 9–12 Uhr | B
You want to learn to cook. | Kochkurs für Anfänger, jeden Mittwoch | Restaurant sucht Koch mit Erfahrung | A
You look for a present for a child of five. | Spielzeug-Haus: Puppen, Autos, Bälle | Bücher für Beruf und Studium | A
You want to eat without meat. | Grillhaus Max: Wurst und Steak | Café Grün: Suppen, Salate, Gemüse | B
Your washing machine is broken. | Wir reparieren Ihre Waschmaschine, auch am Abend | Neue Fernseher, jetzt billig | A

## ads | Holidays and free time
You want to go to the sea with your family. | Ferienwohnung an der Ostsee, 4 Betten | Hotel in den Bergen, nur für Erwachsene | A
You want to play football on Sundays. | Tanzschule: Kurse am Wochenende | Sportverein sucht Spieler, Training sonntags | B
You look for a cheap bed for one night in Berlin. | Jugendherberge Berlin, 28 € mit Frühstück | Grand Hotel Berlin, ab 190 € | A
You want to see a film in the afternoon. | Kino Stern, täglich ab 20 Uhr | Kino am Park, Vorstellungen 14 und 17 Uhr | B
You want to fly to Vienna at the weekend. | Wien: Flug Freitag bis Sonntag, 120 € | Wien: Busreise, Montag bis Donnerstag | A

## signs | In buildings
Bitte leise sein! / Prüfung in Raum 3 | You should speak quietly here. | true
Eingang um die Ecke | You can go in here. | false
Heute kein Unterricht / Frau Weber ist krank | Mrs Weber is not at school today. | true
Essen und Trinken verboten | You may drink water here. | false
Bitte Tür schließen! | The door should stay open. | false
Praxis im 2. Stock / Aufzug rechts | The lift is on the right. | true

## signs | Shops and travel
Wegen Urlaub geschlossen bis 15. August | The shop is open again after 15 August. | true
Nur heute: 3 Pizzen, 2 bezahlen! | You get one pizza free today. | true
Hier bitte nur mit Karte zahlen | You can pay with coins here. | false
Fahrräder bitte nicht hier abstellen | You can leave your bike here. | false
Bus 12 hält heute nicht am Rathaus | Bus 12 stops at the town hall today. | false
Kinder unter 12 nur mit Eltern | A ten-year-old can go in alone. | false
