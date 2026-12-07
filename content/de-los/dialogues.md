# Dialogues of German A1. Build: uv run tools/build_los_extra.py [--audio]
# ## id | lesson | scene | German title | English title
# who: A=name, B=name          A speaks with a female voice, B with a male voice. The learner plays B in "Your turn".
# A: German | English
# ? question | right answer | wrong | wrong | number of the line that answers it (from 1)

## d01 | 1 | 👋 | Guten Morgen | Good morning
who: A=Frau Weber, B=Herr Klein
A: Guten Morgen, Herr Klein! | Good morning, Mr Klein!
B: Guten Morgen, Frau Weber! | Good morning, Mrs Weber!
A: Wie geht es Ihnen? | How are you?
B: Danke, gut. Und Ihnen? | Good, thanks. And you?
A: Auch gut, danke. | Also good, thanks.
B: Auf Wiedersehen! | Goodbye!
A: Tschüss, bis morgen! | Bye, see you tomorrow!
? What time of day is it? | Morning | Evening | Night | 1
? How is Mr Klein? | Good | Tired | Ill | 4
? When will they meet again? | Tomorrow | Tonight | Next week | 7

## d02 | 2 | 🙋 | Wie bitte? | Pardon?
who: A=Frau Weber, B=Ravi
B: Entschuldigen Sie bitte. | Excuse me, please.
A: Ja, bitte? | Yes?
B: Sprechen Sie Englisch? | Do you speak English?
A: Nein, es tut mir leid. | No, I am sorry.
B: Kein Problem. Ich spreche etwas Deutsch. | No problem. I speak some German.
B: Wo ist der Bahnhof? | Where is the station?
A: Dort links. | There, on the left.
B: Noch einmal, bitte. | Once more, please.
A: Dort links. | There, on the left.
B: Vielen Dank! | Many thanks!
A: Bitte schön. | You're welcome.
? Does the woman speak English? | No | Yes | A little | 4
? What is Ravi looking for? | The station | The café | The post office | 6
? Where is it? | On the left | On the right | Straight ahead | 7

## d03 | 6 | 🪪 | Der neue Nachbar | The new neighbour
who: A=Anna, B=Arjun
A: Guten Abend! Ich bin Anna. | Good evening! I am Anna.
B: Guten Abend! Ich heiße Arjun. | Good evening! My name is Arjun.
A: Woher kommen Sie? | Where are you from?
B: Ich komme aus Indien. | I come from India.
A: Und wo wohnen Sie? | And where do you live?
B: Ich wohne jetzt in Bonn. | I live in Bonn now.
A: Was sind Sie von Beruf? | What is your job?
B: Ich bin Student. | I am a student.
A: Willkommen im Haus! | Welcome to the building!
? Where does Arjun come from? | India | Germany | Italy | 4
? Where does he live now? | Bonn | Berlin | Köln | 6
? What is he? | A student | A teacher | A doctor | 8

## d04 | 8 | 🙂 | Wie geht's? | How are you?
who: A=Lena, B=Tom
A: Hallo Tom! Wie geht's? | Hi Tom! How are you?
B: Nicht so gut. | Not so good.
A: Oh! Was ist los? | Oh! What is wrong?
B: Ich bin sehr müde. | I am very tired.
A: Hast du viel Arbeit? | Do you have a lot of work?
B: Ja, sehr viel. | Yes, a lot.
A: Möchtest du einen Kaffee? | Would you like a coffee?
B: Ja, gern. Danke! | Yes, gladly. Thank you!
? How is Tom? | Not so good | Very good | Excellent | 2
? Why? | He is tired | He is hungry | He is cold | 4
? What does Lena offer? | A coffee | A tea | A cake | 7

## d05 | 18 | 🤝 | Das ist mein Freund | This is my friend
who: A=Lena, B=Tom
A: Tom, wer ist das? | Tom, who is that?
B: Das ist mein Freund Paolo. | That is my friend Paolo.
A: Kommt er aus Italien? | Does he come from Italy?
B: Ja, aber er wohnt in Zürich. | Yes, but he lives in Zurich.
A: Spricht er Deutsch? | Does he speak German?
B: Ja, er spricht sehr gut Deutsch. | Yes, he speaks German very well.
A: Und was macht er? | And what does he do?
B: Er arbeitet in einem Restaurant. | He works in a restaurant.
? Where does Paolo live? | Zurich | Italy | Bonn | 4
? How is his German? | Very good | A little | None | 6
? Where does he work? | In a restaurant | In a school | In a bank | 8

## d06 | 22 | 🕗 | Wann kommt der Zug? | When does the train come?
who: A=Frau Klein, B=Herr Müller
B: Entschuldigung, wie spät ist es? | Excuse me, what time is it?
A: Es ist achtzehn Uhr zehn. | It is 18:10.
B: Wann kommt der Zug nach Köln? | When does the train to Cologne come?
A: Um achtzehn Uhr dreißig. | At 18:30.
B: Dann habe ich noch zwanzig Minuten. | Then I still have twenty minutes.
A: Ja, genau. | Yes, exactly.
B: Vielen Dank! | Many thanks!
? What time is it now? | 18:10 | 18:30 | 8:10 | 2
? Where does the man want to go? | Cologne | Hamburg | Bonn | 3
? How long does he wait? | 20 minutes | 10 minutes | 30 minutes | 5

## d07 | 25 | 👨‍👩‍👧 | Meine Familie | My family
who: A=Anna, B=Ravi
A: Ravi, hast du Geschwister? | Ravi, do you have brothers or sisters?
B: Ja, ich habe eine Schwester. | Yes, I have one sister.
A: Wie heißt sie? | What is her name?
B: Sie heißt Priya. | She is called Priya.
A: Wie alt ist sie? | How old is she?
B: Sie ist zwanzig Jahre alt. | She is twenty.
A: Wohnt sie auch in Deutschland? | Does she live in Germany too?
B: Nein, sie wohnt bei meinen Eltern in Indien. | No, she lives with my parents in India.
? How many sisters does Ravi have? | One | Two | None | 2
? How old is Priya? | 20 | 12 | 30 | 6
? Where does she live? | With the parents in India | In Germany | Alone | 8

## d08 | 30 | ☕ | Im Café | In the café
who: A=Kellnerin, B=Gast
A: Guten Tag! Was möchten Sie? | Hello! What would you like?
B: Ich möchte einen Kaffee, bitte. | I would like a coffee, please.
A: Mit Milch und Zucker? | With milk and sugar?
B: Mit Milch, aber ohne Zucker. | With milk, but without sugar.
A: Möchten Sie auch etwas essen? | Would you like something to eat too?
B: Ja, ein Stück Kuchen. | Yes, a piece of cake.
B: Die Rechnung, bitte! | The bill, please!
A: Das macht sechs Euro fünfzig. | That is six euros fifty.
B: Sieben Euro. Stimmt so. | Seven euros. Keep the change.
? How does the guest drink the coffee? | With milk, no sugar | With sugar, no milk | Black | 4
? What does the guest eat? | Cake | Soup | A roll | 6
? How much is the bill? | 6.50 € | 7.50 € | 5.60 € | 8

## d09 | 38 | ⏰ | Mein Tag | My day
who: A=Lena, B=Tom
A: Wann stehst du auf? | When do you get up?
B: Ich stehe um sechs Uhr auf. | I get up at six.
A: So früh! Und dann? | So early! And then?
B: Dann dusche ich und frühstücke. | Then I shower and have breakfast.
A: Wann beginnt deine Arbeit? | When does your work start?
B: Um acht Uhr. | At eight.
A: Was machst du am Abend? | What do you do in the evening?
B: Ich koche und sehe fern. | I cook and watch TV.
? When does Tom get up? | 6:00 | 7:00 | 8:00 | 2
? When does work start? | 8:00 | 6:00 | 9:00 | 6
? What does he do in the evening? | Cooks and watches TV | Plays football | Reads | 8

## d10 | 40 | 🗺️ | Wo ist die Apotheke? | Where is the pharmacy?
who: A=Frau Klein, B=Ravi
B: Entschuldigung, wo ist die Apotheke? | Excuse me, where is the pharmacy?
A: Gehen Sie geradeaus bis zur Ampel. | Go straight on to the traffic light.
B: Und dann? | And then?
A: Dann nach rechts. | Then turn right.
A: Die Apotheke ist neben der Bäckerei. | The pharmacy is next to the bakery.
B: Ist es weit? | Is it far?
A: Nein, nur fünf Minuten. | No, only five minutes.
B: Vielen Dank! | Many thanks!
? Where do you turn? | Right at the light | Left at the light | Right at the church | 4
? What is next to the pharmacy? | A bakery | A bank | A park | 5
? How far is it? | 5 minutes | 15 minutes | 50 minutes | 7

## d11 | 43 | 🤒 | Ich bin krank | I am ill
who: A=Anna, B=Ravi
A: Du siehst nicht gut aus. | You do not look well.
B: Ich habe Kopfschmerzen und Fieber. | I have a headache and a fever.
A: Seit wann? | Since when?
B: Seit gestern. | Since yesterday.
A: Geh nach Hause und trink viel Tee. | Go home and drink a lot of tea.
B: Ja, gute Idee. | Yes, good idea.
A: Gute Besserung! | Get well soon!
? What does Ravi have? | A headache and a fever | A cough | Toothache | 2
? Since when? | Yesterday | Today | Monday | 4
? What should he drink? | Tea | Coffee | Juice | 5

## d12 | 47 | 🏖️ | Wie war der Urlaub? | How was the holiday?
who: A=Lena, B=Tom
A: Wie war dein Urlaub? | How was your holiday?
B: Super! Ich war an der Ostsee. | Great! I was at the Baltic Sea.
A: Wie lange bist du geblieben? | How long did you stay?
B: Zehn Tage. | Ten days.
A: Was hast du gemacht? | What did you do?
B: Ich bin viel geschwommen und habe gelesen. | I swam a lot and read.
A: Wie war das Wetter? | How was the weather?
B: Meistens sonnig, aber kalt. | Mostly sunny, but cold.
? Where was Tom? | At the Baltic Sea | In the mountains | In Berlin | 2
? How long? | 10 days | 2 weeks | 3 days | 4
? How was the weather? | Sunny but cold | Hot | Rainy | 8

## d13 | 48 | 🛒 | Im Supermarkt | At the supermarket
who: A=Verkäuferin, B=Kunde
B: Entschuldigung, wo finde ich Eier? | Excuse me, where do I find eggs?
A: Dort hinten, neben der Milch. | At the back there, next to the milk.
B: Danke. Haben Sie auch frisches Brot? | Thanks. Do you have fresh bread too?
A: Ja, an der Bäckerei. | Yes, at the bakery counter.
A: Das macht acht Euro zwanzig. | That is eight euros twenty.
B: Kann ich mit Karte zahlen? | Can I pay by card?
A: Ja, natürlich. | Yes, of course.
? Where are the eggs? | Next to the milk | Next to the bread | At the till | 2
? How much does it cost? | 8.20 € | 18.20 € | 8.12 € | 5
? How does the customer want to pay? | By card | In cash | Online | 6

## d14 | 49 | 🌦️ | Das Wetter | The weather
who: A=Anna, B=Herr Müller
A: Wie ist das Wetter heute? | How is the weather today?
B: Es regnet und es ist kalt. | It is raining and it is cold.
A: Und morgen? | And tomorrow?
B: Morgen scheint die Sonne. | Tomorrow the sun will shine.
A: Wie warm wird es? | How warm will it be?
B: Zwanzig Grad. | Twenty degrees.
A: Dann gehen wir in den Park! | Then we will go to the park!
? How is it today? | Rainy and cold | Sunny | Snowy | 2
? How warm will it be tomorrow? | 20 degrees | 12 degrees | 30 degrees | 6
? Where will they go? | The park | The cinema | The pool | 7

## d15 | 50 | 📅 | Hast du Zeit? | Do you have time?
who: A=Lena, B=Tom
A: Hast du am Freitag Zeit? | Are you free on Friday?
B: Nein, am Freitag muss ich arbeiten. | No, on Friday I have to work.
A: Und am Samstag? | And on Saturday?
B: Am Samstag geht es. | Saturday works.
A: Gehen wir ins Kino? | Shall we go to the cinema?
B: Ja, gern. Wann treffen wir uns? | Yes, gladly. When do we meet?
A: Um sieben Uhr vor dem Kino. | At seven, in front of the cinema.
B: Alles klar. Bis Samstag! | All right. See you Saturday!
? Why not Friday? | Tom must work | Tom is ill | Lena is away | 2
? Which day do they meet? | Saturday | Friday | Sunday | 4
? Where do they meet? | In front of the cinema | At the station | At Tom's | 7

## d16 | 55 | 👕 | Passt die Hose? | Do the trousers fit?
who: A=Verkäuferin, B=Kunde
A: Kann ich Ihnen helfen? | Can I help you?
B: Ja, ich suche eine Hose. | Yes, I am looking for trousers.
A: Welche Größe haben Sie? | What size are you?
B: Größe fünfzig. | Size fifty.
A: Hier, diese Hose ist schön. | Here, these trousers are nice.
B: Kann ich sie anprobieren? | Can I try them on?
A: Ja, die Umkleidekabine ist dort. | Yes, the changing room is there.
B: Sie ist zu groß. | They are too big.
A: Ich hole eine kleinere Größe. | I will fetch a smaller size.
? What is the customer looking for? | Trousers | A shirt | A coat | 2
? What size? | 50 | 15 | 40 | 4
? What is the problem? | Too big | Too small | Too expensive | 8

## d17 | 56 | 🚕 | Im Taxi | In the taxi
who: A=Fahrerin, B=Fahrgast
A: Guten Tag! Wohin möchten Sie? | Hello! Where would you like to go?
B: Zum Flughafen, bitte. | To the airport, please.
A: Haben Sie Gepäck? | Do you have luggage?
B: Ja, zwei Koffer. | Yes, two suitcases.
B: Wie lange dauert die Fahrt? | How long does the trip take?
A: Ungefähr eine halbe Stunde. | About half an hour.
A: Das macht dreißig Euro. | That is thirty euros.
B: Kann ich eine Quittung bekommen? | Can I have a receipt?
? Where is the passenger going? | The airport | The station | A hotel | 2
? How many suitcases? | Two | One | Three | 4
? What does the passenger ask for at the end? | A receipt | A discount | A map | 8

## d18 | 58 | 📞 | Am Telefon | On the phone
who: A=Frau Klein, B=Ravi
A: Firma Berger, Klein, guten Tag. | Berger company, Klein speaking, hello.
B: Guten Tag, hier ist Ravi Shah. | Hello, this is Ravi Shah.
B: Kann ich Herrn Müller sprechen? | Can I speak to Mr Müller?
A: Er ist leider nicht da. | Sorry, he is not here.
A: Möchten Sie eine Nachricht hinterlassen? | Would you like to leave a message?
B: Ja. Er soll mich bitte zurückrufen. | Yes. Please ask him to call me back.
A: Wie ist Ihre Nummer? | What is your number?
B: Null eins sieben, vier fünf sechs. | Zero one seven, four five six.
? Who does Ravi want to speak to? | Mr Müller | Mrs Klein | Mr Berger | 3
? Is he there? | No | Yes | He is on another line | 4
? What should he do? | Call back | Write an email | Come to the office | 6

## d19 | 59 | 🩺 | Beim Arzt | At the doctor's
who: A=Ärztin, B=Patient
A: Was fehlt Ihnen? | What is the matter?
B: Ich habe Husten und Halsschmerzen. | I have a cough and a sore throat.
A: Haben Sie auch Fieber? | Do you have a fever too?
B: Nein, kein Fieber. | No, no fever.
A: Öffnen Sie bitte den Mund. | Please open your mouth.
A: Sie haben eine Erkältung. | You have a cold.
A: Nehmen Sie dreimal am Tag diese Tabletten. | Take these tablets three times a day.
B: Brauche ich eine Krankschreibung? | Do I need a sick note?
A: Ja, für drei Tage. | Yes, for three days.
? Does the patient have a fever? | No | Yes | Only at night | 4
? How often are the tablets? | Three times a day | Once a day | Twice a day | 7
? How long is the sick note? | 3 days | 1 week | 2 days | 9

## d20 | 60 | 🏨 | An der Rezeption | At reception
who: A=Rezeption, B=Gast
A: Guten Abend! | Good evening!
B: Guten Abend. Ich habe ein Zimmer reserviert. | Good evening. I have booked a room.
A: Wie ist Ihr Name? | What is your name?
B: Weber. | Weber.
A: Ein Einzelzimmer für zwei Nächte, richtig? | A single room for two nights, right?
B: Ja, richtig. Ist das Frühstück inklusive? | Yes. Is breakfast included?
A: Ja, von sieben bis zehn Uhr. | Yes, from seven to ten.
A: Ihr Zimmer ist im dritten Stock. | Your room is on the third floor.
? What kind of room? | A single room | A double room | A flat | 5
? How many nights? | 2 | 3 | 1 | 5
? Where is the room? | Third floor | Ground floor | Second floor | 8

## d21 | 64 | 🏠 | Die Wohnung | The flat
who: A=Vermieterin, B=Mieter
B: Guten Tag, ist die Wohnung noch frei? | Hello, is the flat still free?
A: Ja, sie ist noch frei. | Yes, it is still free.
B: Wie groß ist sie? | How big is it?
A: Fünfzig Quadratmeter, mit Balkon. | Fifty square metres, with a balcony.
B: Wie hoch ist die Miete? | How much is the rent?
A: Sechshundert Euro plus Nebenkosten. | Six hundred euros plus extra costs.
B: Kann ich die Wohnung besichtigen? | Can I view the flat?
A: Ja, am Montag um siebzehn Uhr. | Yes, on Monday at five p.m.
? How big is the flat? | 50 m² | 60 m² | 15 m² | 4
? What is the rent without extras? | 600 € | 500 € | 650 € | 6
? When is the viewing? | Monday 17:00 | Sunday 7:00 | Friday 17:00 | 8

## d22 | 65 | 🚆 | Am Schalter | At the ticket counter
who: A=Bahn, B=Ravi
B: Einmal nach Hamburg, bitte. | One ticket to Hamburg, please.
A: Einfach oder hin und zurück? | Single or return?
B: Hin und zurück. | Return.
A: Das kostet neunundfünfzig Euro. | That costs fifty-nine euros.
B: Wann fährt der nächste Zug? | When does the next train leave?
A: Um vierzehn Uhr von Gleis drei. | At two p.m. from platform three.
B: Muss ich umsteigen? | Do I have to change?
A: Ja, einmal in Hannover. | Yes, once in Hanover.
? Which ticket? | Return | Single | Day ticket | 3
? Which platform? | 3 | 13 | 4 | 6
? Where does he change? | Hanover | Hamburg | Cologne | 8
