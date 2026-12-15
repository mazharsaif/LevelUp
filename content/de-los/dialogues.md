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
B: Entschuldigung, wie spät ist es? | Excuse me, what time is it? (word for word: how late is it?)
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

## d23 | 3 | 📞 | Die Nummer | The number
who: A=Sara, B=Tom
A: Wie ist deine Telefonnummer? | What is your phone number?
B: Null eins sieben zwei, acht drei, fünf null. | 0172 83 50.
A: Noch einmal, bitte. | Once more, please.
B: Null eins sieben zwei, acht drei, fünf null. | 0172 83 50.
A: Danke. Ich rufe dich an. | Thanks. I will call you.
B: Super, bis dann! | Great, see you!
? What does Sara ask for? | A phone number | An address | The time | 1
? What will Sara do? | Call Tom | Visit Tom | Write a letter | 5

## d24 | 23 | ⏰ | Wie spät ist es? | What time is it?
who: A=Mia, B=Paul
A: Entschuldigung, wie spät ist es? | Excuse me, what time is it? (word for word: how late is it?)
B: Es ist Viertel vor acht. | It is quarter to eight.
A: Oh nein! Mein Kurs beginnt um acht. | Oh no! My course starts at eight.
B: Der Bus kommt in fünf Minuten. | The bus comes in five minutes.
A: Dann bin ich um halb neun da. | Then I will be there at half past eight.
B: Ruf doch an und sag Bescheid. | Call them and let them know.
? What time is it? | 7:45 | 8:15 | 8:45 | 2
? When will Mia arrive? | 8:30 | 8:00 | 9:00 | 5

## d25 | 29 | 💼 | Was machst du? | What do you do?
who: A=Lena, B=Amir
A: Was bist du von Beruf? | What is your job?
B: Ich bin Krankenpfleger. | I am a nurse.
A: Wo arbeitest du? | Where do you work?
B: Im Krankenhaus, oft auch nachts. | At the hospital, often at night too.
A: Und wie findest du die Arbeit? | And how do you like the work?
B: Anstrengend, aber sehr schön. | Hard, but very nice.
? What is Amir's job? | Nurse | Doctor | Cook | 2
? How does he find the work? | Hard but nice | Boring | Easy | 6

## d26 | 32 | 🎁 | Ein Geschenk | A present
who: A=Julia, B=Ben
A: Was schenkst du deiner Mutter? | What are you giving your mother?
B: Ich schenke ihr ein Buch. | I am giving her a book.
A: Und deinem Vater? | And your father?
B: Dem Vater kaufe ich eine Uhr. | I am buying my father a watch.
A: Hilfst du mir? Ich brauche eine Idee. | Will you help me? I need an idea.
B: Klar, ich helfe dir gern. | Sure, I am happy to help you.
? What does the mother get? | A book | A watch | Flowers | 2
? What does the father get? | A watch | A book | A shirt | 4

## d27 | 57 | 🏃 | Sport | Sport
who: A=Nora, B=Jan
A: Wie oft machst du Sport? | How often do you do sport?
B: Zweimal pro Woche, montags und freitags. | Twice a week, on Mondays and Fridays.
A: Und am Wochenende? | And at the weekend?
B: Manchmal gehe ich schwimmen. | Sometimes I go swimming.
A: Früher habe ich viel Tennis gespielt. | I used to play a lot of tennis.
B: Dann spielen wir mal zusammen! | Then let us play together!
? When does Jan do sport? | Monday and Friday | Every day | Only Sunday | 2
? What did Nora play in the past? | Tennis | Football | Basketball | 5

## d28 | 61 | 📝 | Die Anmeldung | The registration
who: A=Frau Wolf, B=Ravi
A: Guten Tag, ich brauche Ihren Namen. | Good day, I need your name.
B: Ravi Sharma. S, H, A, R, M, A. | Ravi Sharma, spelled out.
A: Wo wohnen Sie? | Where do you live?
B: In der Parkstraße zwölf. | At 12 Park Street.
A: Bitte unterschreiben Sie hier. | Please sign here.
B: Gern. Wann beginnt der Kurs? | Sure. When does the course start?
? What is the house number? | 12 | 20 | 2 | 4
? What must Ravi do? | Sign | Pay | Wait | 5

## d29 | 62 | 📮 | Auf der Post | At the post office
who: A=Frau Beck, B=Omar
A: Guten Tag, was kann ich für Sie tun? | Good day, what can I do for you?
B: Ich möchte dieses Paket nach Indien schicken. | I would like to send this parcel to India.
A: Das kostet dreißig Euro. | That costs thirty euros.
B: Wie lange dauert es? | How long does it take?
A: Ungefähr zehn Tage. | About ten days.
B: Gut, ich zahle mit Karte. | Good, I will pay by card.
? What does it cost? | 30 euros | 13 euros | 10 euros | 3
? How long does it take? | About 10 days | About 3 days | One month | 5

## d30 | 63 | 🏦 | Auf der Bank | At the bank
who: A=Frau Lang, B=Herr Costa
A: Guten Tag, wie kann ich helfen? | Good day, how can I help?
B: Ich möchte ein Konto eröffnen. | I would like to open an account.
A: Haben Sie Ihren Ausweis dabei? | Do you have your ID with you?
B: Ja, hier bitte. | Yes, here you are.
A: Die Karte kommt in einer Woche. | The card comes in a week.
B: Vielen Dank. | Thank you very much.
? What does Mr Costa want? | To open an account | To change money | A new card for an old account | 2
? When does the card come? | In a week | Today | In a month | 5

## d31 | 67 | 🎸 | Kannst du das? | Can you do that?
who: A=Ella, B=Noah
A: Kannst du Gitarre spielen? | Can you play the guitar?
B: Nein, aber ich will es lernen. | No, but I want to learn it.
A: Ich kann es dir zeigen. | I can show you.
B: Super! Wann können wir beginnen? | Great! When can we start?
A: Am Samstag, wenn du willst. | On Saturday, if you like.
B: Ja, ich will! | Yes, I do!
? What does Noah want? | To learn the guitar | To sell a guitar | To sing | 2
? When do they start? | Saturday | Sunday | Today | 5

## d32 | 68 | 🚭 | Hier nicht | Not here
who: A=Herr Roth, B=Kim
A: Entschuldigung, hier darf man nicht rauchen. | Excuse me, you may not smoke here.
B: Oh, das wusste ich nicht. Wo darf ich rauchen? | Oh, I did not know. Where may I smoke?
A: Draußen, vor dem Eingang. | Outside, in front of the entrance.
B: Muss ich auch das Handy ausmachen? | Do I also have to switch off the phone?
A: Nein, aber Sie sollen leise sprechen. | No, but you should speak quietly.
B: Alles klar, danke. | All right, thanks.
? Where may Kim smoke? | Outside | In the hall | In the toilet | 3
? What about the phone? | Speak quietly | Switch it off | Leave it outside | 5

## d33 | 69 | 🌷 | Für wen? | For whom?
who: A=Lisa, B=David
A: Für wen sind die Blumen? | Who are the flowers for?
B: Für meine Nachbarin. Sie hat Geburtstag. | For my neighbour. It is her birthday.
A: Und der Kuchen? | And the cake?
B: Der ist für uns. Ohne Kuchen geht es nicht. | It is for us. It does not work without cake.
A: Gehen wir durch den Park? | Shall we walk through the park?
B: Ja, gern. | Yes, gladly.
? Who gets the flowers? | The neighbour | David's mother | Lisa | 2
? Who is the cake for? | For them both | For the neighbour | For work | 4

## d34 | 70 | 🚌 | Zum Friseur | To the hairdresser
who: A=Emma, B=Leo
A: Wohin gehst du? | Where are you going?
B: Ich gehe zum Friseur. | I am going to the hairdresser.
A: Fährst du mit dem Bus? | Are you going by bus?
B: Nein, mit dem Fahrrad. Er ist bei der Post. | No, by bike. It is at the post office.
A: Kommst du nach dem Friseur zu mir? | Will you come to me after the hairdresser?
B: Ja, so um fünf. | Yes, around five.
? How does Leo travel? | By bike | By bus | On foot | 4
? When will he visit? | About 5 | About 4 | Tomorrow | 6

## d35 | 71 | 🔑 | Wo ist der Schlüssel? | Where is the key?
who: A=Sofie, B=Max
A: Wo ist mein Schlüssel? | Where is my key?
B: Liegt er auf dem Tisch? | Is it on the table?
A: Nein, da ist er nicht. | No, it is not there.
B: Vielleicht in der Jacke? | Maybe in the jacket?
A: Nein. Oh, er liegt unter dem Sofa! | No. Oh, it is under the sofa!
B: Na endlich! | At last!
? Where is the key? | Under the sofa | On the table | In the jacket | 5
? What does Sofie look for? | Her key | Her jacket | Her phone | 1

## d36 | 72 | 📦 | Wohin damit? | Where shall it go?
who: A=Anna, B=Jonas
A: Wohin soll ich das Regal stellen? | Where shall I put the shelf?
B: Stell es bitte an die Wand. | Please put it against the wall.
A: Und die Lampe? | And the lamp?
B: Die kommt auf den Schreibtisch. | It goes on the desk.
A: Wohin legen wir den Teppich? | Where do we lay the carpet?
B: Vor das Sofa. | In front of the sofa.
? Where does the shelf go? | By the wall | On the desk | In front of the sofa | 2
? Where does the carpet go? | In front of the sofa | Under the desk | By the door | 6

## d37 | 73 | 📅 | Wann geht es? | When is it possible?
who: A=Laura, B=Tim
A: Wann hast du Zeit? | When do you have time?
B: Am Mittwoch nach der Arbeit. | On Wednesday after work.
A: Um sechs Uhr? | At six o'clock?
B: Nein, erst um sieben. Vorher habe ich Sport. | No, not until seven. I have sport before that.
A: Gut, dann um sieben vor dem Kino. | Good, then at seven in front of the cinema.
B: Bis Mittwoch! | See you Wednesday!
? Which day? | Wednesday | Monday | Saturday | 2
? What time? | 7 | 6 | 8 | 5

## d38 | 74 | ☔ | Zu Hause | At home
who: A=Marie, B=Felix
A: Kommst du mit spazieren? | Will you come for a walk?
B: Nein, denn es regnet. | No, because it is raining.
A: Aber du hast einen Schirm. | But you have an umbrella.
B: Ja, aber ich bin auch müde. | Yes, but I am also tired.
A: Dann trinken wir Tee oder Kaffee? | Then shall we drink tea or coffee?
B: Tee, und du kochst! | Tea, and you make it!
? Why does Felix not go? | It is raining and he is tired | He has no umbrella | He has to work | 2
? What do they drink? | Tea | Coffee | Water | 6

## d39 | 75 | 🍕 | Kein Hunger | Not hungry
who: A=Pia, B=Oskar
A: Möchtest du Pizza? | Would you like pizza?
B: Nein, danke. Ich habe keinen Hunger. | No, thanks. I am not hungry.
A: Hast du noch nicht gegessen? | Have you not eaten yet?
B: Doch, vor einer Stunde. | Yes I have, an hour ago.
A: Dann trinkst du nichts? | Then you are not drinking anything?
B: Doch, ein Wasser, bitte. | I am: a water, please.
? Why no pizza? | He has already eaten | He does not like it | It is too expensive | 4
? What does Oskar want? | Water | Nothing | Coffee | 6

## d40 | 76 | 🖨️ | Im Büro | In the office
who: A=Frau Hahn, B=Herr Yilmaz
A: Der Drucker geht nicht. | The printer does not work.
B: Haben Sie die Datei gespeichert? | Have you saved the file?
A: Ja, aber ich weiß das Passwort nicht. | Yes, but I do not know the password.
B: Es steht auf dem Zettel am Computer. | It is on the slip on the computer.
A: Danke. Drucken Sie auch die Wörterliste? | Thanks. Will you print the word list too?
B: Ja, zwei Seiten. | Yes, two pages.
? Where is the password? | On a slip on the computer | In the file | On the printer | 4
? How many pages? | 2 | 12 | 3 | 6

## d41 | 77 | 👕 | Was gefällt dir? | What do you like?
who: A=Greta, B=Emil
A: Magst du die blaue Jacke? | Do you like the blue jacket?
B: Nicht so sehr. Ich trage lieber Schwarz. | Not so much. I prefer to wear black.
A: Und das T-Shirt hier? | And this T-shirt here?
B: Das sieht sportlich aus. Ich mag es. | It looks sporty. I like it.
A: Was machst du am liebsten am Wochenende? | What do you like doing most at weekends?
B: Am liebsten spiele ich Basketball. | I like playing basketball best.
? Which colour does Emil prefer? | Black | Blue | Red | 2
? What does Emil like doing best? | Playing basketball | Shopping | Swimming | 6

## d42 | 84 | 🍴 | Wie heißt das noch? | What is it called again?
who: A=Frau Weber, B=Ravi
A: Guten Tag! Was suchen Sie? | Hello! What are you looking for?
B: Ich suche … Moment mal. | I am looking for … hang on.
B: Wie heißt das noch? | What is it called again?
A: Ist das Ding groß? | Is the thing big?
B: Nein, das ist klein. Das ist so etwas wie ein Löffel. | No, it is small. It is something like a spoon.
A: Ach so! Eine Gabel? | Oh, I see! A fork?
B: Stimmt! Eine Gabel. Wie schreibt man das? | That's right! A fork. How do you spell that?
A: G, a, b, e, l. | G, a, b, e, l.
B: Alles klar, vielen Dank! | Got it, many thanks!
? What is Ravi looking for? | A fork | A spoon | A bag | 7
? How does Ravi describe it? | It is like a spoon | It is big and red | It is for drinking | 5
? What does Ravi ask at the end? | How to spell the word | What it costs | Where it is | 7

## d43 | 85 | 🚑 | Ein Unfall | An accident
who: A=Notruf, B=Sam
A: Notruf, guten Tag. Wo sind Sie? | Emergency services, hello. Where are you?
B: Ich bin in der Gartenstraße 5. | I am at 5 Gartenstraße.
A: Was ist passiert? | What happened?
B: Hier ist ein Unfall. Ein Auto und ein Fahrrad. | There is an accident here. A car and a bicycle.
A: Wie viele Personen sind verletzt? | How many people are injured?
B: Eine Person. Eine Frau liegt auf der Straße. | One person. A woman is lying on the street.
A: Der Krankenwagen kommt sofort. Wie heißen Sie? | The ambulance is coming at once. What is your name?
B: Ich heiße Sam Sharma. | My name is Sam Sharma.
A: Gut. Warten Sie bitte dort. | Good. Please wait there.
B: Ja, ich warte hier. | Yes, I will wait here.
? What happened? | An accident | A fire | Somebody stole a bag | 4
? How many people are injured? | One | Two | Nobody | 6
? What should Sam do? | Wait there | Go home | Call the police | 9

## d44 | 86 | 🎒 | Der erste Schultag | The first day of school
who: A=Frau Berger, B=Arjun
A: Guten Morgen! Ist das Ihre Tochter? | Good morning! Is that your daughter?
B: Ja, das ist Mira. Heute ist ihr erster Tag. | Yes, this is Mira. Today is her first day.
A: Hallo Mira! Du bist in der Klasse 1b. | Hello Mira! You are in class 1b.
B: In welchem Raum ist die Klasse? | Which room is the class in?
A: In Raum zwölf, oben. | In room twelve, upstairs.
B: Und wann ist die Schule aus? | And when does school finish?
A: Um halb zwölf. Wer holt Mira ab? | At half past eleven. Who is picking Mira up?
B: Meine Frau holt sie ab. | My wife is picking her up.
A: Gut. Mira, was ist dein Lieblingsfach? Sport? | Good. Mira, what is your favourite subject? Sport?
B: Sie sagt: Lieblingsfach? Pause! | She says: favourite subject? Break!
? Which room is the class in? | Room 12 | Room 2 | Room 1 | 5
? When does school finish? | 11:30 | 12:30 | 12:00 | 7
? Who picks Mira up? | Her mother | Her father | Her grandma | 8

## d45 | 87 | 🤧 | Ich bin krank | I am ill
who: A=Frau Berger, B=Sam
B: Guten Morgen, Frau Berger. Hier ist Sam Sharma. | Good morning, Mrs Berger. This is Sam Sharma.
A: Guten Morgen! Was gibt es? | Good morning! What is it?
B: Ich bin leider krank. Ich kann heute nicht kommen. | I am ill, unfortunately. I cannot come today.
A: Oh, das tut mir leid. Gehen Sie zum Arzt? | Oh, I am sorry. Are you going to the doctor?
B: Ja, ich habe um zehn Uhr einen Termin. | Yes, I have an appointment at ten o'clock.
A: Gut. Und die Besprechung um elf? | Good. And the meeting at eleven?
B: Lukas macht das. Er hat alle Informationen. | Lukas is doing that. He has all the information.
A: Sehr gut. Dann gute Besserung! | Very good. Get well soon, then!
B: Danke. Ich rufe morgen wieder an. | Thank you. I will call again tomorrow.
? Why does Sam call? | Sam is ill | Sam is late | Sam wants a holiday | 3
? When is the doctor's appointment? | At ten | At eleven | Tomorrow | 5
? Who goes to the meeting? | Lukas | Sam | Nobody | 7

## d46 | 88 | 📺 | Was läuft heute? | What is on today?
who: A=Anna, B=Arjun
A: Ist der Fernseher an? | Is the television on?
B: Ja, ich sehe die Nachrichten. | Yes, I am watching the news.
A: Und danach? Interessierst du dich für Filme? | And after that? Are you interested in films?
B: Ja! Um Viertel nach acht kommt ein Film. | Yes! There is a film at quarter past eight.
A: Was für ein Film ist das? | What kind of film is it?
B: Ein lustiger Film aus Österreich. | A funny film from Austria.
A: Schön. Und wann ist er aus? | Nice. And when is it over?
B: Um zehn. | At ten.
A: Gut, dann mache ich uns einen Tee. | Good, then I will make us a tea.
? What is Arjun watching now? | The news | A film | A series | 2
? When does the film start? | 8:15 | 8:45 | 10:00 | 4
? What kind of film is it? | A funny film | A sad film | A film for children | 6

## d47 | 89 | 🚲 | Mit dem Rad oder mit dem Bus? | By bike or by bus?
who: A=Anna, B=Arjun
A: Wie weit ist es bis zum See? | How far is it to the lake?
B: Zwölf Kilometer. Fahren wir Rad? | Twelve kilometres. Shall we cycle?
A: Zwölf? Das ist weit. Ist der Bus schneller? | Twelve? That is far. Is the bus faster?
B: Ja, aber das Rad ist schöner. Und billiger! | Yes, but the bike is nicer. And cheaper!
A: Na gut. Aber mein Rad ist kleiner als dein Rad. | All right. But my bike is smaller than your bike.
B: Kein Problem, wir fahren langsam. | No problem, we will go slowly.
A: Ist das Café am See heute auf? | Is the café at the lake open today?
B: Nein, montags ist es zu. Ich nehme Brot und Käse mit. | No, it is closed on Mondays. I will bring bread and cheese.
? How far is the lake? | 12 kilometres | 2 kilometres | 20 kilometres | 2
? How do they get there? | By bike | By bus | By car | 6
? Is the café open? | No, it is closed | Yes, until six | Yes, all day | 8
