// Practice questions for the 29 patterns of German A1 (content/de-los/patterns.md). Each question is new: a checked sentence
// with one free slot, and a checked list of words for this slot. The learner cannot remember the answer. The rule gives it.
// No DOM and no app state here, so node can test it: node tools/patterns_test.mjs
//
// make(id, level, ctx) -> { q, a, opts?, note, say?, en?, fresh }
//   level 0 = choose, 1 = type one word, 2 = type a whole sentence (a pattern without this level gives the nearest one)
//   ctx = { known: Set of German words that the learner learned, stage: lesson number -> is it learned, rnd: random 0..1 }
//   fresh = the slot word is new for the learner: a right answer shows that the rule works ("transfer")
//   a can hold several right answers: "ins / in das"

// "der Tisch|table; die Lampe|lamp" -> [{ de, art, n, en, x }]   (x = a third column, when there is one)
const nouns = t => t.split(";").map(s => s.trim()).filter(Boolean).map(s => {
  const [de, en, x] = s.split("|"), [art, ...n] = de.split(" ");
  return { de, art, n: n.join(" "), en, x, g: { der: "m", die: "f", das: "n" }[art] };
});
const rows = t => t.trim().split("\n").map(r => r.split("|").map(x => x.trim()));
const up = s => s[0].toUpperCase() + s.slice(1);

// ---------- word lists ----------
export const THINGS = nouns(`der Tisch|table;der Stuhl|chair;der Schlüssel|key;der Apfel|apple;der Koffer|suitcase;der Mantel|coat;der Pullover|jumper;der Schrank|cupboard;
  der Teppich|carpet;der Kuchen|cake;der Salat|salad;der Löffel|spoon;der Teller|plate;der Computer|computer;der Wecker|alarm clock;der Ball|ball;der Regenschirm|umbrella;der Rucksack|rucksack;
  die Lampe|lamp;die Tasche|bag;die Jacke|jacket;die Uhr|watch;die Tasse|cup;die Gabel|fork;die Zeitung|newspaper;die Blume|flower;die Flasche|bottle;die Hose|pair of trousers;die Bluse|blouse;
  die Karte|ticket;die Brille|pair of glasses;die Kamera|camera;das Buch|book;das Handy|mobile phone;das Fahrrad|bicycle;das Bett|bed;das Kleid|dress;das Hemd|shirt;das Messer|knife;das Brot|loaf of bread;
  das Geschenk|present;das Heft|exercise book;das Bild|picture;das Radio|radio;das Kissen|cushion;das Sofa|sofa`);
// people whose name does not change in the object case (der Kollege, der Student … do, so they are not here)
export const PEOPLE = nouns(`der Mann|man;der Lehrer|teacher;der Freund|friend;der Bruder|brother;der Vater|father;der Arzt|doctor;der Chef|boss;der Onkel|uncle;der Verkäufer|salesman;der Kellner|waiter;
  der Sohn|son;der Bäcker|baker;die Frau|woman;die Lehrerin|female teacher;die Freundin|female friend;die Schwester|sister;die Mutter|mother;die Ärztin|female doctor;die Chefin|female boss;die Tante|aunt;
  die Nachbarin|female neighbour;die Verkäuferin|saleswoman;die Tochter|daughter;das Kind|child;das Mädchen|girl;das Baby|baby`);
const FAMILY = nouns(`der Bruder|brother;der Vater|father;der Onkel|uncle;der Sohn|son;der Freund|friend;der Hund|dog;der Koffer|suitcase;der Schlüssel|key;die Schwester|sister;die Mutter|mother;die Tante|aunt;
  die Tochter|daughter;die Katze|cat;die Tasche|bag;die Wohnung|flat;die Jacke|jacket;das Auto|car;das Haus|house;das Zimmer|room;das Fahrrad|bicycle;das Handy|mobile phone;das Kind|child`);
const PLURALS = "Eltern|parents;Kinder|children;Freunde|friends;Bücher|books;Schuhe|shoes;Schlüssel|keys".split(";").map(x => { const [n, en] = x.split("|"); return { de: "die " + n, n, en, g: "pl", art: "die" }; });

const DEF = { nom: { m: "der", f: "die", n: "das", pl: "die" }, acc: { m: "den", f: "die", n: "das", pl: "die" }, dat: { m: "dem", f: "der", n: "dem", pl: "den" } };
const END = { nom: { m: "", f: "e", n: "", pl: "e" }, acc: { m: "en", f: "e", n: "", pl: "e" }, dat: { m: "em", f: "er", n: "em", pl: "en" } };
const ein = (stem, c, g) => stem + END[c][g];

// ---------- numbers ----------
const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const TENS = ["", "zehn", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
const SHORT = { 6: "sech", 7: "sieb" };
export function num(n) {
  if (n < 13) return ONES[n];
  if (n < 20) return (SHORT[n - 10] || ONES[n - 10]) + "zehn";
  if (n < 100) { const o = n % 10, t = TENS[(n - o) / 10]; return o ? (o === 1 ? "ein" : ONES[o]) + "und" + t : t; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return (h === 1 ? "ein" : ONES[h]) + "hundert" + (r ? num(r) : ""); }
  if (n < 1e6) { const k = Math.floor(n / 1000), r = n % 1000; return (k === 1 ? "ein" : num(k)) + "tausend" + (r ? num(r) : ""); }
  return String(n);
}
const ODD_ORD = { 1: "erste", 3: "dritte", 7: "siebte", 8: "achte" };
export const ordinal = n => ODD_ORD[n] || num(n) + (n < 20 ? "te" : "ste");

// ---------- verbs ----------
const PERSONS = ["ich", "du", "er", "wir", "ihr", "sie"];
/** present tense of a verb with no vowel change */
export function present(inf, p) {
  const stem = inf.replace(/e?n$/, "");
  const e = /([td]|[bcdfgkp]n|[cfg]hn|tm|ffn)$/.test(stem) && !/(hl|hr|rn|ln)$/.test(stem) ? "e" : "", s = /[sßxz]$/.test(stem);
  return { ich: stem + "e", du: stem + e + (s ? "t" : "st"), er: stem + e + "t", wir: inf, ihr: stem + e + "t", sie: inf }[p];
}
// subject -> person of the verb. The label helps with "sie": she, they or polite you.
const SUBJ = [["Ich", "ich"], ["Du", "du"], ["Er", "er"], ["Anna", "er"], ["Mein Bruder", "er"], ["Das Kind", "er"], ["Wir", "wir"], ["Ihr", "ihr"], ["Anna und Tom", "sie"], ["Meine Eltern", "sie"], ["Sie (she)", "er"], ["Sie (they)", "sie"], ["Sie (formal)", "sie"]];
const PERSON_TIP = { ich: "ich takes -e.", du: "du takes -st.", er: "er, sie, es and one person take -t.", wir: "wir takes -en, like the dictionary form.", ihr: "ihr takes -t.", sie: "sie (they) and Sie take -en, like the dictionary form." };
// infinitive | rest of the sentence | English of the verb
const VERBS = rows(`wohnen|in Berlin|live
lernen|Deutsch|learn
spielen|Fußball|play
machen|eine Pause|make, have
hören|Musik|listen to
kochen|Suppe|cook
kaufen|Brot|buy
trinken|Tee|drink
suchen|das Handy|look for
brauchen|Hilfe|need
tanzen|gern|dance
arbeiten|viel|work
warten|hier|wait
schreiben|eine E-Mail|write
fragen|den Lehrer|ask
singen|gut|sing
reisen|gern|travel
bleiben|zu Hause|stay
besuchen|Oma|visit
malen|ein Bild|paint
lachen|viel|laugh
träumen|viel|dream
antworten|schnell|answer
öffnen|die Tür|open
putzen|das Bad|clean
leben|in Wien|live`);
const CHANGE = rows(`sprechen|sprichst|spricht|gut Deutsch|speak|e → i
essen|isst|isst|einen Apfel|eat|e → i
nehmen|nimmst|nimmt|den Bus|take|e → i
helfen|hilfst|hilft|der Frau|help|e → i
treffen|triffst|trifft|einen Freund|meet|e → i
vergessen|vergisst|vergisst|den Termin|forget|e → i
sehen|siehst|sieht|den Film|see|e → ie
lesen|liest|liest|ein Buch|read|e → ie
empfehlen|empfiehlst|empfiehlt|den Film|recommend|e → ie
fahren|fährst|fährt|nach Köln|go, drive|a → ä
schlafen|schläfst|schläft|lange|sleep|a → ä
tragen|trägst|trägt|einen Hut|wear|a → ä
waschen|wäschst|wäscht|das Auto|wash|a → ä
laufen|läufst|läuft|schnell|run|au → äu
backen|bäckst|bäckt|einen Kuchen|bake|a → ä`);
const SEIN = { ich: "bin", du: "bist", er: "ist", wir: "sind", ihr: "seid", sie: "sind" };
const HABEN = { ich: "habe", du: "hast", er: "hat", wir: "haben", ihr: "habt", sie: "haben" };
const MODAL = {
  können: ["kann", "kannst", "kann", "können", "könnt", "können"], müssen: ["muss", "musst", "muss", "müssen", "müsst", "müssen"],
  wollen: ["will", "willst", "will", "wollen", "wollt", "wollen"], dürfen: ["darf", "darfst", "darf", "dürfen", "dürft", "dürfen"],
  möchten: ["möchte", "möchtest", "möchte", "möchten", "möchtet", "möchten"] };
const modal = (m, p) => MODAL[m][PERSONS.indexOf(p)];
const MODAL_EN = { können: "can", müssen: "must", wollen: "want to", dürfen: "may", möchten: "would like to" };
const TASKS = rows(`heute|arbeiten
Deutsch|lernen
eine Suppe|kochen
Gitarre|spielen
das Fenster|öffnen
zu Hause|bleiben
meine Oma|besuchen
einen Film|sehen
mit Karte|bezahlen
nach Köln|fahren
ein Auto|kaufen
um sechs Uhr|aufstehen
ein Eis|essen
den Chef|fragen`);
// separable verbs: the base form is regular in the present
const SPLIT = rows(`auf|stehen|um sieben Uhr
an|rufen|Anna
ein|kaufen|am Samstag
auf|machen|das Fenster
zu|machen|die Tür
auf|räumen|die Küche
ab|holen|das Paket
an|kommen|um acht Uhr
mit|kommen|gern
aus|füllen|das Formular`);
// Perfekt with -t: infinitive | rest | prefix kind: "" normal, "x" no ge, "auf" … = separable prefix
const WEAK = rows(`lernen|viel|
kaufen|Brot|
spielen|Fußball|
kochen|Suppe|
hören|Musik|
arbeiten|lange|
tanzen|viel|
suchen|den Schlüssel|
fragen|den Lehrer|
warten|lange|
malen|ein Bild|
packen|den Koffer|
putzen|das Bad|
lachen|viel|
besuchen|meine Oma|x
bezahlen|die Rechnung|x
verkaufen|das Auto|x
erzählen|eine Geschichte|x
telefonieren|lange|x
fotografieren|den Hund|x
reparieren|das Fahrrad|x
einkaufen|viel|ein
aufräumen|die Küche|auf
aufmachen|das Fenster|auf
zumachen|die Tür|zu
abholen|das Paket|ab`);
export function weakPart([inf, , kind]) {
  if (kind && kind !== "x") return kind + weakPart([inf.slice(kind.length), "", ""]);
  return (kind === "x" ? "" : "ge") + present(inf, "ihr");
}
// Perfekt with -en: infinitive | past form | helper | rest | family
const STRONG = rows(`trinken|getrunken|haben|Wasser|i → u
finden|gefunden|haben|den Schlüssel|i → u
singen|gesungen|haben|ein Lied|i → u
schreiben|geschrieben|haben|eine E-Mail|ei → ie
bleiben|geblieben|sein|zu Hause|ei → ie
steigen|gestiegen|sein|auf den Berg|ei → ie
sprechen|gesprochen|haben|mit Anna|e → o
helfen|geholfen|haben|der Nachbarin|e → o
nehmen|genommen|haben|den Bus|e → o
treffen|getroffen|haben|einen Freund|e → o
fliegen|geflogen|sein|nach Wien|ie → o
schließen|geschlossen|haben|die Tür|ie → o
verlieren|verloren|haben|das Handy|ie → o
lesen|gelesen|haben|ein Buch|same vowel
sehen|gesehen|haben|einen Film|same vowel
fahren|gefahren|sein|nach Köln|same vowel
schlafen|geschlafen|haben|lange|same vowel
kommen|gekommen|sein|zu spät|same vowel
laufen|gelaufen|sein|nach Hause|same vowel
waschen|gewaschen|haben|das Auto|same vowel
tragen|getragen|haben|den Koffer|same vowel
vergessen|vergessen|haben|den Termin|same vowel
bekommen|bekommen|haben|ein Geschenk|same vowel
gehen|gegangen|sein|ins Kino|odd
essen|gegessen|haben|Pizza|odd
aufstehen|aufgestanden|sein|früh|odd
anrufen|angerufen|haben|Tom|same vowel
einladen|eingeladen|haben|Freunde|same vowel`);
const NO_GE = /^(be|ver|er|ent|emp|ge|zer)/;

// ---------- other checked lists ----------
const SOUNDS = [
  ["eye", "ei", "mein|my;klein|small;heißen|to be called;Reise|trip;weiß|white;Seite|page;allein|alone;frei|free;schreiben|to write;leise|quiet"],
  ["ee", "ie", "vier|four;hier|here;spielen|to play;sieben|seven;Bier|beer;Liebe|love;Brief|letter;fliegen|to fly;tief|deep;Miete|rent"],
  ["oy", "eu or äu", "neun|nine;heute|today;Freund|friend;Euro|euro;teuer|expensive;Häuser|houses;Leute|people;neu|new"],
  ["v as in very", "w", "Wasser|water;Woche|week;wohnen|to live;warm|warm;Wein|wine;Winter|winter;Wald|forest;wichtig|important"],
  ["f as in four", "v", "Vater|father;viel|much;Vogel|bird;von|from;voll|full;vor|before;verstehen|to understand;Vorname|first name"],
  ["ts as in cats", "z", "Zeit|time;zwei|two;Zimmer|room;Zug|train;Zucker|sugar;zahlen|to pay;Zitrone|lemon;Zahn|tooth"],
  ["sh as in ship", "sp, st or sch", "Stadt|city;Sport|sport;Straße|street;spielen|to play;Schule|school;Stuhl|chair;spät|late;Schiff|ship;Stein|stone"]]
  .map(([sound, letters, w]) => ({ sound, letters, words: w.split(";").map(x => x.split("|")) }));
const PART_OF = { "eu or äu": w => (/äu/i.test(w) ? "äu" : "eu"), "sp, st or sch": w => /^(sch|sp|st)/i.exec(w)[0].toLowerCase() };
// German | English | the sound change
export const COUSINS = rows(`zehn|ten|t → z
zwölf|twelve|t → z
Zunge|tongue|t → z
Salz|salt|t → z
Herz|heart|t → z
Katze|cat|t → tz
setzen|set|t → tz
Wasser|water|t → ss
essen|eat|t → ss
vergessen|forget|t → ss
besser|better|t → ss
Fuß|foot|t → ß
Straße|street|t → ß
weiß|white|t → ß
heiß|hot|t → ß
groß|great|t → ß
Apfel|apple|p → pf
Pfeffer|pepper|p → pf
Pfanne|pan|p → pf
Pfund|pound|p → pf
Pflanze|plant|p → pf
Schiff|ship|p → ff
offen|open|p → ff
schlafen|sleep|p → f
helfen|help|p → f
tief|deep|p → f
drei|three|th → d
danken|thank|th → d
denken|think|th → d
Bruder|brother|th → d
Feder|feather|th → d
Leder|leather|th → d
dick|thick|th → d
dünn|thin|th → d
Tag|day|d → t
Tür|door|d → t
Tochter|daughter|d → t
trinken|drink|d → t
tanzen|dance|d → t
Garten|garden|d → t
kalt|cold|d → t
alt|old|d → t
Wort|word|d → t
Brot|bread|d → t
Bett|bed|d → t
Milch|milk|k → ch
machen|make|k → ch
Buch|book|k → ch
Woche|week|k → ch
suchen|seek|k → ch
haben|have|v → b
geben|give|v → b
leben|live|v → b
sieben|seven|v → b
Silber|silver|v → b
halb|half|f → b
Nacht|night|gh → ch
acht|eight|gh → ch
Licht|light|gh → ch
Recht|right|gh → ch
lachen|laugh|gh → ch
gelb|yellow|y → g
gestern|yesterday|y → g
Garn|yarn|y → g
Fisch|fish|sh → sch
Schuh|shoe|sh → sch
waschen|wash|sh → sch
frisch|fresh|sh → sch
scharf|sharp|sh → sch
Schulter|shoulder|sh → sch
Schaf|sheep|sh → sch
Kaffee|coffee|c → k
Kamera|camera|c → k
Karotte|carrot|c → k
Onkel|uncle|c → k
sonnig|sunny|-y → -ig
windig|windy|-y → -ig
hungrig|hungry|-y → -ig
durstig|thirsty|-y → -ig
eisig|icy|-y → -ig
Universität|university|-ty → -tät
Qualität|quality|-ty → -tät
Aktivität|activity|-ty → -tät
Realität|reality|-ty → -tät
fantastisch|fantastic|-ic → -isch
automatisch|automatic|-ic → -isch
romantisch|romantic|-ic → -isch
typisch|typical|-ical → -isch
praktisch|practical|-ical → -isch
politisch|political|-ical → -isch
reparieren|repair|verb + -ieren
reservieren|reserve|verb + -ieren
telefonieren|telephone|verb + -ieren
fotografieren|photograph|verb + -ieren
gratulieren|congratulate|verb + -ieren
diskutieren|discuss|verb + -ieren
kopieren|copy|verb + -ieren`);
const EASY_RULES = /^(t → (z|ss|ß)|p → (pf|f)|th|d → t|k → ch|[vf] → b|sh)/;
export const FALSE_FRIENDS = rows(`bekommen|to get|to become|werden = to become
also|so, therefore|also|auch = also
fast|almost|fast|schnell = fast
wer|who|where|wo = where
der Rat|advice|rat|die Ratte = rat
das Gift|poison|gift|das Geschenk = gift
das Handy|mobile phone|handy|praktisch = handy
der Chef|boss|chef|der Koch = chef
die Wand|wall|wand|der Zauberstab = wand
hell|bright|hell|die Hölle = hell
der Rock|skirt|rock|der Stein = rock, stone
die Note|mark, grade|note|die Notiz = note
das Gymnasium|secondary school|gym|das Fitnessstudio = gym
der See|lake|sea|das Meer = sea
bald|soon|bald|kahl = bald
will (ich will)|want|will|ich werde = I will`);
// first part | last part | long word | English
export const LEGO = rows(`das Haus|die Tür|Haustür|front door
die Hand|die Tasche|Handtasche|handbag
die Hand|der Schuh|Handschuh|glove
der Kopf|die Schmerzen|Kopfschmerzen|headache
der Zahn|der Arzt|Zahnarzt|dentist
die Zähne|die Bürste|Zahnbürste|toothbrush
der Regen|der Schirm|Regenschirm|umbrella
der Regen|der Mantel|Regenmantel|raincoat
der Regen|der Bogen|Regenbogen|rainbow
der Schnee|der Mann|Schneemann|snowman
der Kaffee|die Tasse|Kaffeetasse|coffee cup
der Tisch|die Lampe|Tischlampe|table lamp
das Wort|das Buch|Wörterbuch|dictionary
kochen|das Buch|Kochbuch|cookbook
schreiben|der Tisch|Schreibtisch|desk
wohnen|das Zimmer|Wohnzimmer|living room
schlafen|das Zimmer|Schlafzimmer|bedroom
schlafen|der Anzug|Schlafanzug|pyjamas
die Kinder|der Garten|Kindergarten|nursery school
die Kinder|das Zimmer|Kinderzimmer|children's room
das Auto|die Bahn|Autobahn|motorway
fahren|das Rad|Fahrrad|bicycle
fahren|die Karte|Fahrkarte|ticket
der Flug|der Hafen|Flughafen|airport
der Flug|das Zeug|Flugzeug|aeroplane
die Stadt|der Plan|Stadtplan|city map
die Post|die Karte|Postkarte|postcard
der Brief|der Kasten|Briefkasten|letter box
kühl|der Schrank|Kühlschrank|fridge
der Apfel|der Saft|Apfelsaft|apple juice
die Orangen|der Saft|Orangensaft|orange juice
das Gemüse|die Suppe|Gemüsesuppe|vegetable soup
das Obst|der Salat|Obstsalat|fruit salad
der Geburtstag|die Karte|Geburtstagskarte|birthday card
die Sonne|die Brille|Sonnenbrille|sunglasses
der Winter|die Jacke|Winterjacke|winter jacket
der Sport|der Schuh|Sportschuh|sports shoe
groß|die Mutter|Großmutter|grandmother`);
// ending or group -> words
const CLUES = [
  ["-ung is always die", "f", "Wohnung|flat;Zeitung|newspaper;Rechnung|bill;Prüfung|exam;Lösung|solution;Einladung|invitation;Meinung|opinion;Hoffnung|hope;Heizung|heating;Erfahrung|experience"],
  ["-heit and -keit are always die", "f", "Freiheit|freedom;Gesundheit|health;Krankheit|illness;Schönheit|beauty;Möglichkeit|possibility;Schwierigkeit|difficulty"],
  ["-schaft is always die", "f", "Freundschaft|friendship;Mannschaft|team;Gesellschaft|society"],
  ["-ion is always die", "f", "Information|information;Station|station;Nation|nation;Portion|portion;Diskussion|discussion"],
  ["-tät and -ik are always die", "f", "Universität|university;Qualität|quality;Musik|music;Politik|politics"],
  ["-in for a woman is always die", "f", "Ärztin|doctor;Lehrerin|teacher;Chefin|boss;Köchin|cook;Sängerin|singer;Pilotin|pilot"],
  ["-chen and -lein are always das", "n", "Mädchen|girl;Brötchen|bread roll;Päckchen|small parcel;Kätzchen|kitten;Häuschen|little house;Hündchen|puppy;Büchlein|little book;Tischlein|little table"],
  ["-um is nearly always das", "n", "Zentrum|centre;Museum|museum;Studium|studies;Datum|date;Praktikum|internship;Visum|visa"],
  ["-ment is nearly always das", "n", "Medikament|medicine;Dokument|document;Instrument|instrument;Experiment|experiment"],
  ["days, months and seasons are always der", "m", "Montag|Monday;Freitag|Friday;Januar|January;Mai|May;Juli|July;Oktober|October;Sommer|summer;Winter|winter;Herbst|autumn"],
  ["rain, snow and wind are der", "m", "Regen|rain;Schnee|snow;Wind|wind;Sturm|storm;Nebel|fog"],
  ["a job for a man with -er is der", "m", "Bäcker|baker;Verkäufer|salesman;Fahrer|driver;Maler|painter;Sänger|singer;Arbeiter|worker"],
  ["-ei is nearly always die", "f", "Bäckerei|bakery;Bücherei|library;Polizei|police;Metzgerei|butcher's shop;Türkei|Turkey"],
  ["Ge- at the start is nearly always das", "n", "Geschenk|present;Gemüse|vegetables;Getränk|drink;Gespräch|conversation;Gepäck|luggage;Gewitter|thunderstorm;Geschäft|shop;Gebäude|building;Gesicht|face"],
  ["a verb that becomes a noun is always das", "n", "Essen|food;Leben|life;Schwimmen|swimming;Kochen|cooking;Tanzen|dancing;Lesen|reading;Rauchen|smoking"]]
  .flatMap(([clue, g, w]) => nouns(w.split(";").map(x => `${{ m: "der", f: "die", n: "das" }[g]} ${x}`).join(";")).map(x => ({ ...x, clue })));
const ART = { m: "der", f: "die", n: "das" };
const E_DER = new Set(["Name", "Käse", "Kaffee", "Tee", "Junge", "Kollege", "Kunde", "Löwe", "Schnee", "See", "Erwachsene", "Jugendliche"]);
const WEATHER = /(tag|abend|morgen|mittag|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Frühling|Sommer|Herbst|Winter|Regen|Schnee|Wind|Sturm|Nebel|Blitz|Donner)$/;
/** the gender clue of a noun card ({ de, g, en }), as a short text, or "" */
export function genderClue(w) {
  const n = String(w.de || "").replace(/^(der|die|das) /, ""), ok = g => w.g === g;
  if (!["m", "f", "n"].includes(w.g) || /[\s/]/.test(n)) return "";
  const m = /(ung|heit|keit|schaft|ion|tät|ik|enz|ur)$/.exec(n);
  if (m && n.length > 4) return ok("f") ? `-${m[1]} → always die` : "";
  if (/(chen|lein)$/.test(n) && !/Kuchen|Knochen/.test(n)) return ok("n") ? `-${/lein$/.test(n) ? "lein" : "chen"} → always das` : "";
  if (/(um|ment)$/.test(n) && !/(baum|raum)$/i.test(n)) return ok("n") ? `-${/um$/.test(n) ? "um" : "ment"} → nearly always das` : "";
  if (WEATHER.test(n) && ok("m")) return "day, month, season or weather → der";
  if (/in$/.test(n) && ok("f") && /female|woman|\(f|waitress|boss|doctor|partner|neighbour/i.test(w.en)) return "-in for a woman → always die";
  if (/ei$/.test(n) && n.length > 4 && ok("f")) return "-ei → nearly always die";
  if (/^Ge(?!ld|burt|heim|gen|neral|schäfts|schwister)/.test(n) && n.length > 5 && ok("n")) return "Ge- at the start → nearly always das";
  if (/^(Essen|Leben|Schwimmen|Kochen|Tanzen|Lesen|Rauchen)$/.test(n) && ok("n")) return "a verb that becomes a noun → always das";
  if (/e$/.test(n)) return ok("f") ? "ends in -e → usually die" : E_DER.has(n) || ok("m") ? "Careful: it ends in -e, but it is der" : "";
  return "";
}
// verb | rest | English | separable part            (the verb is regular, see present())
const SICH = { ich: "mich", du: "dich", er: "sich", wir: "uns", ihr: "euch", sie: "sich" };
const SELF = rows(`freuen|sehr|be glad|
interessieren|für Musik|be interested in|
kümmern|um das Kind|take care of|
anmelden|für den Kurs|sign up for|an
vorstellen|kurz|introduce oneself|vor
ausruhen|am Abend|rest|aus
setzen|auf das Sofa|sit down|
beeilen|heute|hurry|
duschen|am Morgen|have a shower|
fühlen|gut|feel|`);
// verb | what you know | English
const KNOW = rows(`kennen|den Mann|the man
kennen|Berlin gut|Berlin well
kennen|den Film|the film
kennen|das Restaurant|the restaurant
kennen|meine Schwester|my sister
wissen|die Antwort|the answer
wissen|das nicht|not that
wissen|alles|everything
wissen|den Preis|the price
können|Deutsch|German
können|gut schwimmen|how to swim well
können|ein bisschen Spanisch|a little Spanish
können|Klavier spielen|how to play the piano`);
const knows = (v, p) => v === "können" ? modal("können", p) : v === "kennen" ? present("kennen", p) : { ich: "weiß", du: "weißt", er: "weiß", wir: "wissen", ihr: "wisst", sie: "wissen" }[p];
// things on a table: do they lie flat or stand?
const PLACE = nouns(`das Buch|book|flat;das Handy|mobile phone|flat;die Zeitung|newspaper|flat;der Schlüssel|key|flat;die Karte|ticket|flat;das Messer|knife|flat;der Löffel|spoon|flat;die Brille|pair of glasses|flat;
  die Flasche|bottle|up;die Lampe|lamp|up;die Tasse|cup|up;das Glas|glass|up;der Computer|computer|up;der Wecker|alarm clock|up;der Teller|plate|up;das Radio|radio|up`);
// singular | plural | rule
const PL_RULES = { s: "Ends in a, i, o, u or y: add -s.", n: "A die word: add -n or -en.", in: "-in becomes -innen.", 0: "der and das words on -er, -el, -en and -chen take no ending. Some get two dots: Väter, Äpfel.", e: "Other der and das words: add -e.", er: "The small das group: -er, and a, o, u get dots." };
const PLURAL = [
  ["s", "das Auto|car;das Hobby|hobby;das Foto|photo;das Sofa|sofa;das Büro|office;das Kino|cinema;das Radio|radio;das Baby|baby;die Oma|grandma;das Taxi|taxi;die Kamera|camera", x => x + "s"],
  ["n", "die Lampe|lamp;die Tasche|bag;die Blume|flower;die Straße|street;die Schule|school;die Katze|cat;die Tasse|cup;die Jacke|jacket;die Karte|card;die Flasche|bottle;die Insel|island;die Gabel|fork;die Schwester|sister;die Brücke|bridge", x => x + "n"],
  ["n", "die Uhr|clock;die Frau|woman;die Zeitung|newspaper;die Wohnung|flat;die Rechnung|bill;die Antwort|answer;die Tür|door;die Prüfung|exam;die Meinung|opinion", x => x + "en"],
  ["in", "die Lehrerin|teacher;die Ärztin|doctor;die Freundin|friend;die Chefin|boss;die Köchin|cook;die Sängerin|singer", x => x + "nen"],
  ["0", "der Lehrer|teacher;der Computer|computer;der Schlüssel|key;der Löffel|spoon;der Koffer|suitcase;der Kellner|waiter;der Teller|plate;der Kuchen|cake;der Fehler|mistake;das Zimmer|room;das Fenster|window;das Mädchen|girl;das Brötchen|bread roll;das Messer|knife;der Wecker|alarm clock", x => x],
  ["e", "der Tisch|table;der Hund|dog;der Tag|day;der Monat|month;der Brief|letter;der Film|film;der Schuh|shoe;das Jahr|year;das Heft|exercise book;das Brot|bread;das Problem|problem;das Geschenk|present;der Abend|evening;der Berg|mountain;das Regal|shelf;der Teppich|carpet", x => x + "e"],
  ["er", "das Kind|child;das Bild|picture;das Kleid|dress;das Ei|egg;das Buch|book;das Haus|house;das Glas|glass;das Land|country;das Dorf|village", x => ({ Buch: "Bücher", Haus: "Häuser", Glas: "Gläser", Land: "Länder", Dorf: "Dörfer" }[x] || x + "er")]]
  .flatMap(([rule, w, f]) => nouns(w).map(x => ({ ...x, rule, pl: f(x.n) })));
// sentence with the gap | question word | English of the question word
const ASK = rows(`___ heißt du? Ich heiße Ravi.|Wie|how
___ wohnst du? In Köln.|Wo|where
___ kommst du? Aus Indien.|Woher|where from
___ gehst du? Ins Kino.|Wohin|where to
___ ist das? Das ist meine Schwester.|Wer|who
___ machst du? Ich koche.|Was|what
___ beginnt der Kurs? Um neun Uhr.|Wann|when
___ lernst du Deutsch? Ich möchte in Wien arbeiten.|Warum|why
___ geht es dir? Gut, danke.|Wie|how
___ ist der Bahnhof? Am Markt.|Wo|where
___ kommt heute? Tom und Anna.|Wer|who
___ trinkst du? Einen Tee.|Was|what
___ hast du Geburtstag? Im Mai.|Wann|when
___ alt bist du? Zwanzig.|Wie|how
___ fährst du? Nach Berlin.|Wohin|where to
___ bist du müde? Ich habe viel gearbeitet.|Warum|why
___ kocht heute? Mein Bruder.|Wer|who
___ ist mein Handy? Auf dem Tisch.|Wo|where
___ kommt der Zug? Aus München.|Woher|where from
___ kostet das? Zehn Euro.|Was|what`);
// first part | second part | joiner | English joiner
const JOIN = rows(`Ich bin müde|ich lerne Deutsch|aber|but
Das Auto ist schön|es ist teuer|aber|but
Er ist klein|er ist stark|aber|but
Ich habe Hunger|ich habe keine Zeit|aber|but
Sie spricht Deutsch|sie versteht kein Französisch|aber|but
Ich bleibe zu Hause|ich bin krank|denn|because
Wir gehen in den Park|das Wetter ist schön|denn|because
Er ist froh|er hat Urlaub|denn|because
Ich nehme ein Taxi|der Bus kommt nicht|denn|because
Sie lernt viel|die Prüfung ist morgen|denn|because
Ich koche|Tom macht den Salat|und|and
Anna liest|die Kinder spielen|und|and
Er kommt aus Indien|er wohnt in Berlin|und|and
Wir essen Pizza|wir trinken Cola|und|and
Kommst du mit|bleibst du hier|oder|or
Trinkst du Tee|möchtest du Kaffee|oder|or
Gehen wir ins Kino|sehen wir hier einen Film|oder|or
Fährst du mit dem Bus|nimmst du das Auto|oder|or`);
const INSTEAD = rows(`Das ist kein Hund|ein Pony
Ich trinke keinen Tee|Kaffee
Er kommt nicht aus Wien|aus Berlin
Wir fahren nicht heute|morgen
Sie ist nicht Lehrerin|Ärztin
Das Kleid ist nicht rot|blau
Ich heiße nicht Anna|Lena`);
const PREP = [   // case | sentence | nouns | tip
  ["acc", "Das Geschenk ist für ___ %.", "P", "für"], ["acc", "Ich gehe ohne ___ % ins Kino.", "P", "ohne"],
  ["acc", "Wir gehen durch ___ %.", "der Park|park;die Stadt|city;der Wald|forest;das Zentrum|centre;der Tunnel|tunnel;die Altstadt|old town", "durch"],
  ["acc", "Ich habe nichts gegen ___ %.", "der Plan|plan;die Idee|idea;das Programm|programme;der Vorschlag|suggestion;die Regel|rule", "gegen"],
  ["acc", "Wir sitzen um ___ %.", "der Tisch|table;das Feuer|fire", "um"],
  ["dat", "Ich fahre mit ___ %.", "der Bus|bus;der Zug|train;die U-Bahn|underground;die Straßenbahn|tram;das Auto|car;das Taxi|taxi;das Fahrrad|bicycle;das Schiff|ship", "mit"],
  ["dat", "Ich spreche mit ___ %.", "P", "mit"], ["dat", "Der Brief ist von ___ %.", "P", "von"],
  ["dat", "Er kommt aus ___ %.", "das Haus|house;die Schule|school;die Küche|kitchen;das Büro|office;der Supermarkt|supermarket;der Garten|garden;das Bad|bathroom", "aus"],
  ["dat", "Nach ___ % gehe ich nach Hause.", "der Kurs|course;der Film|film;die Arbeit|work;das Essen|meal;die Prüfung|exam;das Konzert|concert;die Party|party", "nach"],
  ["dat", "Das Café ist bei ___ %.", "der Bahnhof|station;die Kirche|church;das Rathaus|town hall;die Post|post office;das Museum|museum", "bei"],
  ["dat", "Seit ___ % lerne ich jeden Tag.", "der Urlaub|holiday;die Prüfung|exam;das Wochenende|weekend;der Sommer|summer", "seit"]]
  .map(([c, s, n, p]) => ({ c, s, p, list: n === "P" ? PEOPLE : nouns(n) }));
const ZU = nouns("der Arzt|doctor;die Bank|bank;der Bahnhof|station;die Apotheke|pharmacy;der Markt|market;die Post|post office;das Rathaus|town hall;die Schule|school;der Flughafen|airport;das Hotel|hotel;die Haltestelle|stop;der Supermarkt|supermarket");
const ROOMS = nouns("der Park|park;der Garten|garden;der Supermarkt|supermarket;der Wald|forest;der Zoo|zoo;die Stadt|city;die Schule|school;die Küche|kitchen;die Kirche|church;die Bibliothek|library;das Kino|cinema;das Büro|office;das Restaurant|restaurant;das Theater|theatre;das Zentrum|centre;das Schwimmbad|swimming pool;das Museum|museum;das Café|café");
const TOPS = nouns("der Tisch|table;der Stuhl|chair;der Schrank|cupboard;der Teppich|carpet;das Bett|bed;das Regal|shelf;das Sofa|sofa;die Zeitung|newspaper;die Tasche|bag;die Treppe|stairs");
const NO_THING = nouns("die Zeit|time;die Lust|desire;das Geld|money;das Auto|car;das Problem|problem;die Frage|question;das Fahrrad|bicycle;die Idee|idea;das Haustier|pet;die Katze|cat;der Hunger|hunger;der Durst|thirst;der Hund|dog;der Termin|appointment");
const NICHT = rows(`Das Haus ist ___ groß.|An adjective takes nicht.
Der Kaffee ist ___ heiß.|An adjective takes nicht.
Ich bin ___ müde.|An adjective takes nicht.
Das Hotel ist ___ teuer.|An adjective takes nicht.
Ich arbeite heute ___.|You say no to the action: nicht.
Er kommt morgen ___.|You say no to the action: nicht.
Wir wohnen ___ in Berlin.|Before a place: nicht.
Sie kommt ___ aus Wien.|Before a place: nicht.
Das ist ___ mein Handy.|Before mein, dein, der, die, das: nicht.
Das ist ___ die Lehrerin.|Before mein, dein, der, die, das: nicht.`);
const SAY_NO = rows(`Ich bin müde.|Ich bin nicht müde
Das Auto ist neu.|Das Auto ist nicht neu
Ich habe Zeit.|Ich habe keine Zeit
Das ist ein Problem.|Das ist kein Problem
Wir haben Kinder.|Wir haben keine Kinder
Er wohnt in Köln.|Er wohnt nicht in Köln
Sie hat ein Auto.|Sie hat kein Auto
Ich habe Geld.|Ich habe kein Geld
Das ist mein Buch.|Das ist nicht mein Buch
Das ist eine Katze.|Das ist keine Katze
Der Film ist gut.|Der Film ist nicht gut
Wir arbeiten heute.|Wir arbeiten heute nicht`);
const DAYS = "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Abend Morgen Nachmittag Wochenende".split(" ");
const MONTHS = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember Sommer Winter Herbst Frühling".split(" ");
const OWNER = [["my", "mein", "belongs to ich"], ["your, du", "dein", "belongs to du"], ["our", "unser", "belongs to wir"], ["their", "ihr", "belongs to sie (they)"], ["your, formal", "Ihr", "belongs to Sie"], ["his", "sein", "the owner is er"], ["her", "ihr", "the owner is sie (she)"]];

// verb | small word | base verb | English | base English | sentence with the gap | English sentence
const FRONT = rows(`aufmachen|auf|machen|to open|to make|Ich mache die Tür ___.|I open the door.
zumachen|zu|machen|to close|to make|Ich mache das Fenster ___.|I close the window.
anmachen|an|machen|to switch on|to make|Ich mache das Licht ___.|I switch on the light.
ausmachen|aus|machen|to switch off|to make|Ich mache das Licht ___.|I switch off the light.
mitmachen|mit|machen|to join in|to make|Wir spielen Fußball. Machst du ___?|We are playing football. Are you joining in?
einsteigen|ein|steigen|to get on|to climb|Der Bus ist da. Wir steigen ___.|The bus is here. We get on.
aussteigen|aus|steigen|to get off|to climb|Hier ist unser Hotel. Wir steigen ___.|Here is our hotel. We get off.
umsteigen|um|steigen|to change trains|to climb|In Köln steigen wir ___.|We change trains in Cologne.
ankommen|an|kommen|to arrive|to come|Der Zug kommt um acht ___.|The train arrives at eight.
mitkommen|mit|kommen|to come along|to come|Ich gehe ins Kino. Kommst du ___?|I am going to the cinema. Are you coming along?
zurückkommen|zurück|kommen|to come back|to come|Er ist im Urlaub. Er kommt am Montag ___.|He is on holiday. He comes back on Monday.
zurückfahren|zurück|fahren|to drive back|to drive|Am Sonntag fahren wir nach Hause ___.|On Sunday we drive back home.
mitnehmen|mit|nehmen|to take along|to take|Es regnet. Nimm den Schirm ___!|It is raining. Take the umbrella along!
mitbringen|mit|bringen|to bring along|to bring|Ich komme zur Party und bringe einen Kuchen ___.|I am coming to the party and bringing a cake along.
zurückbringen|zurück|bringen|to bring back|to bring|Ich bringe das Buch morgen ___.|I bring the book back tomorrow.
zurückrufen|zurück|rufen|to call back|to call out|Ich habe jetzt keine Zeit. Ich rufe dich ___.|I have no time now. I will call you back.
anrufen|an|rufen|to phone|to call out|Ich rufe dich heute Abend ___.|I will phone you this evening.
aufstehen|auf|stehen|to get up|to stand|Ich stehe um sieben Uhr ___.|I get up at seven o'clock.
abholen|ab|holen|to pick up|to fetch|Ich hole dich am Bahnhof ___.|I will pick you up at the station.
abfahren|ab|fahren|to depart|to drive|Der Zug fährt um neun ___.|The train departs at nine.
auspacken|aus|packen|to unpack|to pack|Wir sind im Hotel und packen den Koffer ___.|We are at the hotel and unpack the suitcase.
umziehen|um|ziehen|to move to another flat|to pull|Die Wohnung ist zu klein. Wir ziehen ___.|The flat is too small. We are moving to another one.`);
const IDEA = { auf: "open or up", zu: "closed", an: "on, or arrive", aus: "out or off", ein: "in", mit: "along", zurück: "back", ab: "away", um: "change" };
// adjective | English | un-word | English
const UN = rows(`freundlich|friendly|unfreundlich|unfriendly
möglich|possible|unmöglich|impossible
gesund|healthy|ungesund|unhealthy
glücklich|happy|unglücklich|unhappy
wichtig|important|unwichtig|unimportant
höflich|polite|unhöflich|impolite
pünktlich|on time|unpünktlich|not on time
bekannt|known|unbekannt|unknown
sicher|sure|unsicher|unsure
bequem|comfortable|unbequem|uncomfortable
interessant|interesting|uninteressant|not interesting
sportlich|sporty|unsportlich|not sporty`);
// base | English | new word | English | the part
const PARTS = rows(`die Arbeit|work|arbeitslos|without work|los
die Kinder|children|kinderlos|without children|los
der Schlaf|sleep|schlaflos|sleepless|los
das Ende|end|endlos|endless|los
die Farbe|colour|farblos|colourless|los
die Hoffnung|hope|hoffnungslos|hopeless|los
die Sprache|language|sprachlos|speechless|los
essen|to eat|essbar|you can eat it|bar
trinken|to drink|trinkbar|you can drink it|bar
lesen|to read|lesbar|you can read it|bar
waschen|to wash|waschbar|you can wash it|bar
bezahlen|to pay|bezahlbar|you can pay it|bar
machen|to do|machbar|you can do it|bar
erreichen|to reach|erreichbar|you can reach it|bar`);
const FROM_VERB = rows(`fahren|to drive|der Fahrer|the driver|er
lehren|to teach|der Lehrer|the teacher|er
spielen|to play|der Spieler|the player|er
arbeiten|to work|der Arbeiter|the worker|er
malen|to paint|der Maler|the painter|er
drucken|to print|der Drucker|the printer|er
wecken|to wake|der Wecker|the alarm clock|er
besuchen|to visit|der Besucher|the visitor|er
mieten|to rent|der Mieter|the tenant|er
wohnen|to live|die Wohnung|the flat|ung
prüfen|to test|die Prüfung|the exam|ung
üben|to practise|die Übung|the exercise|ung
einladen|to invite|die Einladung|the invitation|ung
bestellen|to order|die Bestellung|the order|ung
lösen|to solve|die Lösung|the solution|ung
heizen|to heat|die Heizung|the heating|ung
meinen|to think|die Meinung|the opinion|ung
reservieren|to reserve|die Reservierung|the reservation|ung`);
// Ich … gern. | the activity | English
const ACTIVITY = rows(`Ich schwimme gern.|Schwimmen|swimming
Ich koche gern.|Kochen|cooking
Ich tanze gern.|Tanzen|dancing
Ich lese gern.|Lesen|reading
Ich singe gern.|Singen|singing
Ich reise gern.|Reisen|travelling
Ich male gern.|Malen|painting
Ich laufe gern.|Laufen|running`);
const PART_TIP = { los: "-los = without", bar: "-bar = it can be done", er: "Verb + -er = the person or the tool: der", ung: "Verb + -ung = the thing: die" };

// ---------- helpers ----------
function tools(ctx) {
  const rnd = ctx.rnd || Math.random, known = ctx.known || new Set(), stage = ctx.stage || (() => true);
  const one = list => list[Math.floor(rnd() * list.length)];
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // a word that the learner never met shows the rule best, so it comes two times out of three
  const word = (list, get = x => x.de) => {
    const isNew = x => !known.has(get(x)), fresh = list.filter(isNew), old = list.filter(x => !isNew(x));
    const from = fresh.length && (!old.length || rnd() < 0.67) ? fresh : old;
    const x = one(from);
    return [x, isNew(x)];
  };
  // the right answer and up to n different wrong ones, mixed
  const opts = (right, wrong, n = 2) => shuf([right, ...shuf([...new Set(wrong)].filter(x => x !== right)).slice(0, n)]);
  return { rnd, one, shuf, word, opts, stage, known };
}
const gloss = w => `(${w.de} = ${w.en})`;

// ---------- one generator for each pattern ----------
const G = {
  p1(l, t) {
    const s = t.one(SOUNDS), [w, en] = t.one(s.words), part = (PART_OF[s.letters] || (() => s.letters))(w);
    if (l === 0) return { q: `How do you say “${part}” in “${w}” (${en})?`, a: s.sound, opts: t.opts(s.sound, SOUNDS.map(x => x.sound)), note: `${part} = ${s.sound}.`, say: w };
    const k = w.toLowerCase().indexOf(part), heard = part === "sp" ? "shp" : part === "st" ? "sht" : s.sound;
    const gap = w.slice(0, k) + "___" + w.slice(k + part.length);
    return { q: `Write the missing letters. They sound like “${heard}”: ${gap} (${en})`, a: part, note: `${s.sound} = ${part}: ${w}.`, say: w };
  },
  p2(l, t) {
    const met = FALSE_FRIENDS.filter(x => t.known.has(x[0]));   // a trap is asked only about a word that the learner has learned
    if (met.length && t.rnd() < 0.2) { const [de, en, trap, tip] = t.one(met); return { q: `Careful, a false friend: what does “${de}” mean?`, a: en, opts: t.opts(en, [trap, t.one(FALSE_FRIENDS.filter(x => x[0] !== de))[1]]), note: `${de} = ${en}. ${tip}.` }; }
    const [r, fresh] = t.word(COUSINS.filter(x => EASY_RULES.test(x[2])), x => x[0]), [de, en, rule] = r;   // only the rules of the rule card
    const note = `${rule}: ${en} → ${de}.`;
    if (l === 0) return { q: `Which English word is the cousin of “${de}”?`, a: en, opts: t.opts(en, COUSINS.filter(x => x[2] !== rule || x[1][0] === en[0]).map(x => x[1])), note, say: de, fresh };
    return { q: `Decode it: “${de}”. Clue: ${rule}. Write the English cousin.`, a: en, note, say: de, fresh };
  },
  p3(l, t) {
    const [r, fresh] = t.word(LEGO, x => x[2]), [a, b, w, en] = r, art = b.split(" ")[0];
    const note = `The last part is the boss: ${b} → ${art} ${w}.`, say = `${art} ${w}`;
    if (l === 0 && t.rnd() < 0.5) return { q: `${a} + ${b} = ${w}. What does it mean?`, a: en, opts: t.opts(en, LEGO.map(x => x[3])), note: `${say} = ${en}.`, say, fresh };
    if (l < 2) return { q: `${a} + ${b} = ___ ${w} (${en})`, a: art, ...(l ? {} : { opts: ["der", "die", "das"] }), note, say, fresh };
    return { q: `Build the long word, with its article: ${a} + ${b} (${en})`, a: say, note, say, fresh };
  },
  p4(l, t) {
    const n = 13 + Math.floor(t.rnd() * 87), o = n % 10, ten = (n - o) / 10, kind = t.rnd();
    if (kind < 0.2 && t.stage(33)) {
      const d = 1 + Math.floor(t.rnd() * 31), a = ordinal(d) + "n";
      return { q: `The date: am ${d}. Mai = am ___ Mai`, a, ...(l ? {} : { opts: t.opts(a, [num(d) + "ten", num(d) + "sten", ordinal(d % 30 + 1) + "n"]) }), note: d < 20 ? (ODD_ORD[d] ? "One of the four odd ones: erste, dritte, siebte, achte." : "Up to 19: -te.") : "From 20: -ste.", say: `am ${a} Mai` };
    }
    const tip = n < 20 ? (SHORT[o] ? `${ONES[o]} gets shorter: ${num(n)}.` : "Number + zehn.") : o ? `The ones come first: ${o === 1 ? "ein" : ONES[o]} + und + ${TENS[ten]}.` : `The tens: ${num(n)}.`;
    if (l === 0) return { q: `${n} is …`, a: num(n), opts: t.opts(num(n), [o && o !== ten ? num(o * 10 + ten) : num(n + 1), num(n > 89 ? n - 10 : n + 10), num(n > 14 ? n - 1 : n + 2)].filter(x => x !== num(n))), note: tip, say: num(n) };
    if (kind < 0.6) return { q: `Write the number in digits: ${num(n)}`, a: String(n), note: tip, say: num(n) };
    return { q: `Write ${n} as a German word.`, a: num(n), note: tip, say: num(n) };
  },
  p5(l, t) {
    const [v, fresh] = t.word(VERBS, x => x[0]), [inf, rest, en] = v, [s, p] = t.one(SUBJ), a = present(inf, p);
    const stemTip = /[td]|ffn/.test(inf.replace(/e?n$/, "").slice(-3)) && ["du", "er", "ihr"].includes(p) && a.includes("et") ? " After t, d or ffn add an e." : "";
    const q = { q: `${s} ___ ${rest}. (${inf} = ${en})`, a, note: PERSON_TIP[p] + stemTip, say: `${s.replace(/ \(.*/, "")} ${a} ${rest}.`, fresh };
    if (l === 0) q.opts = t.opts(a, PERSONS.map(x => present(inf, x)));
    return q;
  },
  p6(l, t) {
    const have = t.rnd() < 0.5, [s, p] = t.one(SUBJ), F = have ? HABEN : SEIN, a = F[p];
    const rest = have ? t.one(["Hunger|hungry", "Durst|thirsty", "Zeit|time", "Angst|afraid", "Glück|lucky", "Fieber|a fever", "eine Frage|a question", "Urlaub|holiday"])
      : t.one(["müde|tired", "krank|ill", "zu Hause|at home", "in Berlin|in Berlin", "neu hier|new here", "20 Jahre alt|20 years old", "pünktlich|on time"]);
    const [de, en] = rest.split("|");
    return { q: `${s} ___ ${de}. (${en})`, a, ...(l ? {} : { opts: t.opts(a, [(have ? SEIN : HABEN)[p], ...Object.values(F)]) }),
      note: have ? `“${de}” goes with haben: ${p} ${a}.` : `“${de}” goes with sein: ${p} ${a}.`, say: `${s.replace(/ \(.*/, "")} ${a} ${de}.` };
  },
  p7(l, t) {
    const [v, fresh] = t.word(VERBS, x => x[0]), [inf, rest] = v, [s, p] = t.one(SUBJ.filter(x => !/[(]/.test(x[0])));
    const time = t.one(["Heute", "Morgen", "Jetzt", "Am Montag", "Am Abend", "Am Wochenende", "Dann"]), f = present(inf, p), low = /^(Anna|Tom)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
    const a = `${time} ${f} ${low} ${rest}`, note = `“${time}” takes chair 1. The verb stays on chair 2.`;
    if (l === 0) return { q: `Which sentence is right?`, a: a + ".", opts: t.opts(a + ".", [`${time} ${low} ${f} ${rest}.`, `${time} ${low} ${rest} ${f}.`]), note, say: a + ".", fresh };
    if (l === 1) return { q: `Write the two missing words: ${time} ___ ___ ${rest}. (${low} + ${inf})`, a: `${f} ${low}`, note, say: a + ".", fresh };
    return { q: `Start with “${time}”: ${s} ${f} ${rest}.`, a, note, say: a + ".", fresh };
  },
  p8(l, t) {
    if (l < 2 && t.rnd() < 0.8) {
      const [s, a, en] = t.one(ASK);
      return { q: s, a, ...(l ? {} : { opts: t.opts(a, a === "Wer" ? ["Wo", "Was", "Wie"] : a === "Wo" ? ["Wer", "Wohin", "Woher"] : ["Wer", "Wo", "Wann", "Was", "Wie", "Woher", "Wohin"]) }), note: `${a.toLowerCase()} = ${en}.`, say: s.replace("___", a) };
    }
    const [v, fresh] = t.word(VERBS, x => x[0]), [inf, rest] = v, [s, p] = t.one([["Du", "du"], ["Er", "er"], ["Ihr", "ihr"], ["Anna", "er"], ["Sie", "sie"]]);
    const f = present(inf, p), who = s === "Sie" || s === "Anna" ? s : s.toLowerCase(), a = `${up(f)} ${who} ${rest}`, note = "Yes or no question: the verb comes first. German has no “do”.";
    if (l < 2) return { q: `Make a question: ${s} ${f} ${rest}.`, a: a + "?", ...(l ? {} : { opts: t.opts(a + "?", [`${s} ${rest} ${f}?`, `Tust ${who} ${inf} ${rest}?`]) }), note, say: a + "?", fresh };
    return { q: `Make a yes-or-no question: ${s} ${f} ${rest}.`, a, note, say: a + "?", fresh };
  },
  p9(l, t) {
    const [v, fresh] = t.word(CHANGE, x => x[0]), [inf, du, er, rest, en, rule] = v, [s, p] = t.one(SUBJ), reg = { ich: inf.replace(/en$/, "e"), wir: inf, sie: inf, ihr: inf.replace(/en$/, "t") };
    const a = p === "du" ? du : p === "er" ? er : reg[p];
    return { q: `${s} ___ ${rest}. (${inf} = ${en})`, a, ...(l ? {} : { opts: t.opts(a, p === "du" || p === "er" ? [inf.replace(/en$/, p === "du" ? "st" : "t"), reg.ihr, du, er] : [er, du, inf]) }),
      note: p === "du" || p === "er" ? `${rule}: only with du and er, sie, es.` : `No change: only du and er, sie, es change.`, say: `${s.replace(/ \(.*/, "")} ${a} ${rest}.`, fresh };
  },
  p10(l, t) {
    const kinds = ["modal", ...(t.stage(37) ? ["split"] : []), ...(t.stage(44) ? ["past"] : [])], kind = t.one(kinds), [s, p] = t.one(SUBJ.filter(x => !/[(]/.test(x[0]))), low = /^Anna/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
    if (kind === "split") {
      const [pre, base, rest] = t.one(SPLIT), f = present(base, p), a = `${s} ${f} ${rest} ${pre}`, note = `${pre}${base}: the small part “${pre}” goes to the end.`;
      if (l === 0) return { q: "Which sentence is right?", a: a + ".", opts: t.opts(a + ".", [`${s} ${pre}${f} ${rest}.`, `${s} ${f} ${pre} ${rest}.`]), note, say: a + "." };
      if (l === 1) return { q: `${s} ${f} ${rest} ___. (${pre}${base})`, a: pre, note, say: a + "." };
      return { q: `Make a sentence: ${low} + ${pre}${base} + ${rest}`, a, note, say: a + "." };
    }
    if (kind === "past") {
      const v = t.one(WEAK), f = HABEN[p], part = weakPart(v), a = `${s} ${f} ${v[1]} ${part}`, note = `${f} is on chair 2, ${part} is at the end.`;
      if (l === 0) return { q: "Which sentence is right?", a: a + ".", opts: t.opts(a + ".", [`${s} ${f} ${part} ${v[1]}.`, `${s} ${v[1]} ${f} ${part}.`]), note, say: a + "." };
      return { q: `Make a sentence about the past: ${low} + ${v[0]} + ${v[1]}`, a, note, say: a + "." };
    }
    const [rest, inf] = t.one(TASKS), m = t.one(Object.keys(MODAL)), f = modal(m, p), a = `${s} ${f} ${rest} ${inf}`, note = `The sandwich: ${f} … ${inf}.`;
    if (l === 0) return { q: "Which sentence is right?", a: a + ".", opts: t.opts(a + ".", [`${s} ${f} ${inf} ${rest}.`, `${s} ${rest} ${f} ${inf}.`]), note, say: a + "." };
    if (l === 1) return { q: `${s} ___ ${rest} ${inf}. (${m} = ${MODAL_EN[m]})`, a: f, note: ["ich", "er"].includes(p) ? `ich and er have the same form: ${f}.` : note, say: a + "." };
    return { q: `Make a sentence: ${low} + ${m} (${MODAL_EN[m]}) + ${rest} + ${inf}`, a, note, say: a + "." };
  },
  p11(l, t) {
    if (t.rnd() < 0.25) { const [x, y] = t.one(INSTEAD); return { q: `${x}, ___ ${y}. (but instead)`, a: "sondern", ...(l ? {} : { opts: t.opts("sondern", ["aber", "denn", "oder"]) }), note: "After nicht or kein, the correction takes sondern.", say: `${x}, sondern ${y}.` }; }
    const [x, y, j, en] = t.one(JOIN), comma = j === "und" ? " " : ", ", end = j === "oder" ? "?" : ".", a = `${x}${comma}${j} ${y}`;
    if (l < 2) return { q: `${x}${comma}___ ${y}${end} (${en})`, a: j, ...(l ? {} : { opts: t.opts(j, ["aber", "denn", "und", "oder"]) }), note: `${j} = ${en}. The next sentence keeps its normal order.`, say: a + end };
    return { q: `Make one sentence with “${j}” (${en}): ${x}${end} ${up(y)}${end}`, a, note: `${j} sits between the sentences. Nothing moves.`, say: a + end };
  },
  p12(l, t) {
    const w = t.one(["heute", "morgen", "am Montag", "am Samstag", "um acht Uhr"]), h = t.one(["mit dem Bus", "mit dem Zug", "mit dem Auto", "mit Anna", "allein"]);
    const p = t.one(["nach Köln", "nach Hause", "zur Arbeit", "in die Stadt", "zum Bahnhof", "ins Büro"]), [s, f] = t.one([["Ich", "fahre"], ["Wir", "fahren"], ["Er", "fährt"], ["Anna", "fährt"]].filter(x => h !== "mit Anna" || x[0] !== "Anna"));
    const a = `${s} ${f} ${w} ${h} ${p}`, note = `When (${w}), how (${h}), where (${p}).`;
    if (l === 0) return { q: "Which order is the normal one?", a: a + ".", opts: t.opts(a + ".", [`${s} ${f} ${p} ${h} ${w}.`, `${s} ${f} ${h} ${p} ${w}.`]), note, say: a + "." };
    return { q: `Put the details in order: ${s} ${f} + ${t.shuf([p, h, w]).join(" + ")}`, a, note, say: a + "." };
  },
  p13(l, t) {
    if (l < 2 && t.rnd() < 0.12) {
      const [w, fresh] = t.word(THINGS), a = { m: "Er", f: "Sie", n: "Es" }[w.g];
      return { q: `${up(w.art)} ${w.n} ist neu. ___ ist schön. (${w.en})`, a, ...(l ? {} : { opts: t.shuf(["Er", "Sie", "Es"]) }), note: `The last letter helps: der → er, die → sie, das → es. ${w.de} → ${a.toLowerCase()}.`, say: `${up(w.art)} ${w.n} ist neu. ${a} ist schön.`, fresh };
    }
    const [w, fresh] = t.word(CLUES), note = up(w.clue) + ".";
    if (l === 2 || (l === 0 && t.rnd() < 0.3)) {
      const other = t.shuf(CLUES.filter(x => x.g !== w.g)), o = []; for (const x of other) if (o.length < 3) o.push(x.n);
      return { q: `Which word takes “${w.art}”?`, a: w.n, opts: t.shuf([w.n, ...o]), note, say: w.de, fresh };
    }
    return { q: `___ ${w.n} (${w.en})`, a: w.art, ...(l ? {} : { opts: ["der", "die", "das"] }), note, say: w.de, fresh };
  },
  p14(l, t) {
    const [w, fresh] = t.word(PLURAL), note = PL_RULES[w.rule];
    const guess = [w.n + "s", w.n + "e", w.n + (/e$|el$|er$/.test(w.n) ? "n" : "en"), w.n + "er", w.n].filter(x => !/ee$|ss$|erer$|[ao]e[nr]?$/.test(x));
    if (l === 0) return { q: `${w.de} (${w.en}). Two or more: die …`, a: w.pl, opts: t.opts(w.pl, guess), note, say: "die " + w.pl, fresh };
    return { q: `${w.de} (${w.en}) → plural: die ___`, a: `${w.pl} / die ${w.pl}`, note, say: "die " + w.pl, fresh };
  },
  p15(l, t) {
    const many = t.rnd() < 0.25, no = t.rnd() < 0.15, [w, fresh] = many ? [t.one(no ? PLURALS.slice(3) : PLURALS), false] : t.word(no ? THINGS : FAMILY), [cue, stem, who] = no ? ["no", "kein", "kein is in the ein family"] : t.one(OWNER);
    const a = ein(stem, "nom", w.g), start = cue === "his" ? "Das ist Tom. " : cue === "her" ? "Das ist Anna. " : "", be = many ? "Das sind" : "Das ist";
    const wrong = [ein(stem, "nom", w.g === "m" || w.g === "n" ? "f" : "m"), ...(cue === "his" ? ["ihr", "ihre"] : cue === "her" ? ["sein", "seine"] : ["mein", "dein", "sein"].map(x => ein(x, "nom", w.g)))];
    return { q: `${start}${be} ___ ${w.n}. (${cue})`, a, ...(l ? {} : { opts: t.opts(a, wrong) }), note: `${up(who)}. ${w.de}: ${w.g === "m" || w.g === "n" ? "no ending" : "add -e"}.`, say: `${be} ${a} ${w.n}.`, fresh };
  },
  p16(l, t) {
    if (l === 2) { const [x, a] = t.one(SAY_NO); return { q: `Say no: ${x}`, a, note: /kein/.test(a) ? "“ein” or no article before the noun: kein." : "Everything else: nicht.", say: a + "." }; }
    if (t.rnd() < 0.45) { const [s, note] = t.one(NICHT); return { q: s, a: "nicht", ...(l ? {} : { opts: t.opts("nicht", ["kein", "keine"]) }), note, say: s.replace("___", "nicht") }; }
    const [w, fresh] = t.word(NO_THING.filter(x => x.g !== "m" || t.stage(26))), a = ein("kein", "acc", w.g);
    return { q: `Ich habe ___ ${w.n}. (no ${w.en})`, a, ...(l ? {} : { opts: t.opts(a, ["nicht", "kein", "keine", "keinen"]) }), note: `“no ${w.en}” = kein. ${w.de}: ${a}.`, say: `Ich habe ${a} ${w.n}.`, fresh };
  },
  p17(l, t) {
    const [w, fresh] = t.word(THINGS), [v, en] = t.one([["suche", "am looking for"], ["brauche", "need"], ["kaufe", "am buying"], ["sehe", "see"], ["möchte", "would like"]]);
    if (l === 2) { const a = `Ich ${v} ${ein("ein", "acc", w.g)} ${w.n}`; return { q: `Say it in German: I ${en} a ${w.en}. (${w.de})`.replace(/ a (?=[aeiou])/, " an "), a, note: w.g === "m" ? "The object is a der word: einen." : `Only der changes. ${w.de}: ${ein("ein", "acc", w.g)}.`, say: a + ".", fresh }; }
    if (t.rnd() < 0.25) { const a = up(w.art); return { q: `___ ${w.n} ist neu. ${gloss(w)}`, a, ...(l ? {} : { opts: t.opts(a, ["Den", "Dem", "Der"]) }), note: "The subject does not change.", say: `${a} ${w.n} ist neu.`, fresh }; }
    const k = t.one(["def", "ein", "mein"]), a = k === "def" ? DEF.acc[w.g] : ein(k, "acc", w.g), cue = k === "def" ? "the" : k === "ein" ? "a" : "my";
    return { q: `Ich ${v} ___ ${w.n}. (${cue} · ${w.de} = ${w.en})`, a, ...(l ? {} : { opts: t.opts(a, k === "def" ? ["der", "den", "dem", "das", "die"] : ["", "en", "em", "e"].map(x => k + x)) }),
      note: w.g === "m" ? `The object is a der word: ${a}.` : `Only der changes. ${w.de} stays: ${a}.`, say: `Ich ${v} ${a} ${w.n}.`, fresh };
  },
  p18(l, t) {
    if (t.rnd() < 0.15) {
      const [pl, dat, en] = t.one([["Kinder", "Kindern", "children"], ["Freunde", "Freunden", "friends"], ["Lehrer", "Lehrern", "teachers"], ["Brüder", "Brüdern", "brothers"], ["Hunde", "Hunden", "dogs"]]);
      return { q: `Ich helfe den ___. (die ${pl} = ${en})`, a: dat, ...(l ? {} : { opts: t.opts(dat, [pl, pl + "s"]) }), note: "Dative plural: den, and the noun gets an n.", say: `Ich helfe den ${dat}.` };
    }
    const [w, fresh] = t.word(PEOPLE), dat = l === 2 || t.rnd() < 0.75, [v, en] = t.one(dat ? [["helfe", "help"], ["danke", "thank"], ["antworte", "answer"]] : [["sehe", "see"], ["besuche", "visit"], ["kenne", "know"]]), c = dat ? "dat" : "acc";
    if (l === 2) { const a = `Ich ${v} ${DEF.dat[w.g]} ${w.n}`; return { q: `Say it in German: I ${en} the ${w.en}. (${w.de})`, a, note: `${v}n takes the dative: ${w.art} → ${DEF.dat[w.g]}.`, say: a + ".", fresh }; }
    const k = t.one(["def", "mein"]), a = k === "def" ? DEF[c][w.g] : ein(k, c, w.g);
    return { q: `Ich ${v} ___ ${w.n}. (${k === "def" ? "the" : "my"} · ${w.de} = ${w.en})`, a, ...(l ? {} : { opts: t.opts(a, k === "def" ? ["der", "den", "dem", "das", "die"] : ["", "en", "em", "e", "er"].map(x => k + x)) }),
      note: dat ? `${v}n takes the dative: ${w.art} → ${DEF.dat[w.g]}, so ${a}.` : `${v}n takes a normal object: ${a}.`, say: `Ich ${v} ${a} ${w.n}.`, fresh };
  },
  p19(l, t) {
    if (t.rnd() < 0.3) {
      const [who, acc, dat] = t.one([["me", "mich", "mir"], ["you, du", "dich", "dir"], ["us", "uns", "uns"], ["him", "ihn", "ihm"], ["her", "sie", "ihr"], ["them", "sie", "ihnen"]]), d = t.rnd() < 0.5, a = d ? dat : acc, s = d ? t.one(["Anna hilft ___.", "Tom dankt ___."]) : t.one(["Anna sieht ___.", "Tom besucht ___.", "Das Kind fragt ___."]);
      return { q: `${s} (${who})`, a, ...(l ? {} : { opts: t.opts(a, [acc, dat, "ihn", "ihm", "mich", "mir"]) }), note: d ? `helfen and danken take the dative: ${dat}.` : `A normal object: ${acc}.`, say: s.replace("___", a) };
    }
    const dat = t.rnd() < 0.45, [w, fresh] = t.word(dat ? PEOPLE : THINGS), v = dat ? t.one(["helfe", "danke", "antworte"]) : t.one(["suche", "brauche", "sehe", "kaufe"]), art = DEF[dat ? "dat" : "acc"][w.g];
    const a = dat ? { m: "ihm", f: "ihr", n: "ihm" }[w.g] : { m: "ihn", f: "sie", n: "es" }[w.g];
    return { q: `Ich ${v} ${art} ${w.n}. → Ich ${v} ___. (${w.en})`, a, ...(l ? {} : { opts: t.opts(a, ["ihn", "ihm", "ihr", "sie", "es"]) }), note: `${art} → ${a}: the last letter is the same${a === "sie" ? " sound (die – sie)" : a === "es" ? " (das – es)" : ""}.`, say: `Ich ${v} ${a}.`, fresh };
  },
  p20(l, t) {
    if (t.rnd() < 0.2) { const [w, fresh] = t.word(ZU), a = w.g === "f" ? "zur" : "zum"; return { q: `Ich gehe ___ ${w.n}. (zu + ${w.de} = ${w.en})`, a, ...(l ? {} : { opts: t.opts(a, ["zum", "zur", "nach"]) }), note: w.g === "f" ? "zu + der = zur." : "zu + dem = zum.", say: `Ich gehe ${a} ${w.n}.`, fresh }; }
    const x = t.one(PREP), [w, fresh] = t.word(x.list), a = DEF[x.c][w.g], s = x.s.replace("%", w.n), note = x.c === "acc" ? `${x.p} is a DOGFU word: ${w.art} → ${a}.` : `${x.p} takes the dative: ${w.art} → ${a}.`;
    if (l === 2) { const full = x.s.replace("___", a).replace("%", w.n), short = a === "dem" && { bei: "beim", von: "vom" }[x.p]; return { q: `Write the whole sentence: ${x.s.replace("___ %", `(${w.de})`)} (${w.en})`, a: full.replace(/\.$/, "") + (short ? " / " + full.replace(`${x.p} dem`, short).replace(/\.$/, "") : ""), note: note + (short ? ` People often say ${short}.` : ""), say: full, fresh }; }
    return { q: `${s} ${gloss(w)}`, a, ...(l ? {} : { opts: t.opts(a, ["der", "den", "dem", "das", "die"]) }), note, say: s.replace("___", a), fresh };
  },
  p21(l, t) {
    const go = t.rnd() < 0.5;
    if (t.rnd() < 0.55) {
      const [w, fresh] = t.word(ROOMS), s = go ? t.one(["Ich gehe", "Wir gehen", "Anna geht"]) : t.one(["Ich bin", "Wir sind", "Anna ist"]);
      const a = go ? { m: "in den", f: "in die", n: "ins / in das" }[w.g] : { m: "im / in dem", f: "in der", n: "im / in dem" }[w.g], one = a.split(" / ")[0];
      return { q: `${s} ___ ${w.n}. (in + ${w.de} = ${w.en})`, a: l ? a : one, ...(l ? {} : { opts: t.opts(one, go ? ["in den", "in die", "ins", w.g === "f" ? "in der" : "im"] : ["im", "in der", w.g === "m" ? "in den" : w.g === "f" ? "in die" : "ins"]) }),
        note: go ? `Wohin? A movement: ${one}.` : `Wo? No movement: ${one}.`, say: `${s} ${one} ${w.n}.`, fresh };
    }
    const [w, fresh] = t.word(TOPS), pre = t.one(["auf", "neben", "unter"].filter(x => x !== "unter" || !/Treppe|Zeitung/.test(w.n))), a = DEF[go ? "acc" : "dat"][w.g], s = go ? `Ich lege das Buch ${pre}` : `Das Buch liegt ${pre}`;
    if (l === 2) return { q: `Write the whole sentence: ${s} (${w.de}). (${w.en})`, a: `${s} ${a} ${w.n}`, note: go ? `Wohin? A movement: ${a}.` : `Wo? No movement: ${a}.`, say: `${s} ${a} ${w.n}.`, fresh };
    return { q: `${s} ___ ${w.n}. ${gloss(w)}`, a, ...(l ? {} : { opts: t.opts(a, ["der", "den", "dem", "das", "die"]) }), note: go ? `Wohin? A movement: ${a}.` : `Wo? No movement: ${a}.`, say: `${s} ${a} ${w.n}.`, fresh };
  },
  p22(l, t) {
    const k = t.rnd(), h = 1 + Math.floor(t.rnd() * 11);
    if (k < 0.3) {
      const a = num(h + 1);
      if (l === 0) return { q: `“halb ${a}” is …`, a: `${h}:30`, opts: t.opts(`${h}:30`, [`${h + 1}:30`, `${h + 1}:15`]), note: `Half TO ${a}: ${h}:30.`, say: `halb ${a}` };
      return { q: `${h}:30 = halb ___`, a, note: `Half TO the next hour: halb ${a}.`, say: `halb ${a}` };
    }
    const kind = t.one(["um", "am", "im"]), x = kind === "um" ? `${num(h + 1)} Uhr` : kind === "am" ? t.one(DAYS) : t.one(MONTHS), s = t.one(["Der Kurs beginnt ___ %.", "Wir treffen Anna ___ %.", "Ich habe ___ % Zeit."]);
    return { q: s.replace("%", x), a: kind, ...(l ? {} : { opts: ["um", "am", "im"] }), note: { um: "A clock time takes um.", am: "A day or a part of the day takes am.", im: "A month or a season takes im." }[kind], say: s.replace("___", kind).replace("%", x) };
  },
  p23(l, t) {
    if (t.rnd() < 0.25) { const v = t.one(STRONG), [s, p] = t.one(SUBJ.filter(x => !/[(]/.test(x[0]))), a = (v[2] === "sein" ? SEIN : HABEN)[p], w = (v[2] === "sein" ? HABEN : SEIN)[p];
      return { q: `${s} ___ ${v[3]} ${v[1]}. (haben or sein?)`, a, ...(l ? {} : { opts: t.shuf([a, w]) }), note: v[2] === "sein" ? (v[0] === "bleiben" ? "bleiben is the odd one: sein." : "A movement to another place or a change: sein.") : "No movement to another place: haben.", say: `${s} ${a} ${v[3]} ${v[1]}.` }; }
    const [v, fresh] = t.word(WEAK, x => x[0]), [inf, rest, kind] = v, a = weakPart(v), bare = kind && kind !== "x" ? inf.slice(kind.length) : inf;
    const note = kind === "x" ? (NO_GE.test(inf) ? `${NO_GE.exec(inf)[0]}- verbs take no ge.` : "-ieren verbs take no ge.") : kind ? `ge goes inside: ${kind} + ge + ${present(bare, "ihr")}.` : `ge + ${a.slice(2)}.`;
    if (l === 2) { const full = `Ich habe ${rest} ${a}`; return { q: `Say it in the past: Ich ${kind && kind !== "x" ? `${present(bare, "ich")} ${rest} ${kind}` : `${present(inf, "ich")} ${rest}`}.`, a: full, note, say: full + ".", fresh }; }
    return { q: `Ich habe ${rest} ___. (${inf})`, a, ...(l ? {} : { opts: t.opts(a, kind === "x" ? ["ge" + a, inf] : kind ? ["ge" + kind + present(bare, "ihr"), kind + present(bare, "ihr")] : [a.replace(/^ge/, ""), "ge" + inf]) }), note, say: `Ich habe ${rest} ${a}.`, fresh };
  },
  p24(l, t) {
    const [v, fresh] = t.word(STRONG, x => x[0]), [inf, a, aux, rest, fam] = v, help = aux === "sein" ? "bin" : "habe", stem = inf.replace(/en$/, "");
    const note = fam === "odd" ? `An odd one. Learn it: ${inf} – ${a}.` : fam === "same vowel" ? `The vowel stays: ${inf} – ${a}.` : `Family ${fam}: ${inf} – ${a}.`;
    if (l === 2) { const full = `Ich ${help} ${rest} ${a}`; return { q: `Make a sentence about the past: ich + ${inf} + ${rest}`, a: full, note, say: full + ".", fresh }; }
    const pre = /^(auf|an|ein)(?=stehen|rufen|laden)/.exec(inf), weak = pre ? `${pre[0]}ge${stem.slice(pre[0].length)}t` : (NO_GE.test(inf) ? "" : "ge") + stem + "t";
    const sound = { "i → u": ["a", "o"], "ei → ie": ["ei", "o"], "e → o": ["e", "u"], "ie → o": ["ie", "u"] }[fam];
    const wrong = [weak, sound ? a.replace({ "i → u": "u", "ei → ie": "ie", "e → o": "o", "ie → o": "o" }[fam], sound[0]) : inf + (NO_GE.test(inf) ? "t" : "")];
    return { q: `Ich ${help} ${rest} ___. (${inf})`, a, ...(l ? {} : { opts: t.opts(a, wrong) }), note, say: `Ich ${help} ${rest} ${a}.`, fresh };
  },
  p25(l, t) {
    const [v, fresh] = t.word(FRONT, x => x[0]), [verb, pre, base, en, baseEn, s, sEn] = v, note = `${pre} = ${IDEA[pre]}: ${verb} = ${en}.`;
    const same = FRONT.filter(x => x[2] === base && x[0] !== verb).map(x => x[3]), other = t.shuf(FRONT.filter(x => x[2] !== base && x[3] !== en)).map(x => x[3]);
    if (l === 0 && t.rnd() < 0.5) return { q: `${base} = ${baseEn}. What does “${verb}” mean?`, a: en, opts: t.shuf([en, ...[...t.shuf(same), ...other].slice(0, 2)]), note, say: verb, fresh };
    const say = s.replace("___", pre);
    if (l === 0) return { q: `${s} (${sEn})`, a: pre, opts: t.opts(pre, Object.keys(IDEA).filter(x => base !== "ziehen" || !/aus|ein|weg/.test(x))), note, say, fresh };   // "Wir ziehen aus" is right too
    if (l === 1) return { q: `Write the small word: ${s} (${sEn})`, a: verb === "abfahren" ? "ab / los" : pre, note, say, fresh };
    return { q: `Write the verb in the dictionary form: ${base} = ${baseEn}, ___ = ${en}`, a: verb, note, say: verb, fresh };
  },
  p26(l, t) {
    const k = t.rnd();
    if (k < 0.3) {
      const [r, fresh] = t.word(UN, x => x[2]), [adj, en, un, unEn] = r, note = `un- = not: ${un} = ${unEn}.`;
      if (l === 0) return { q: `${adj} = ${en}. What does “${un}” mean?`, a: unEn, opts: t.opts(unEn, [en, ...UN.filter(x => x[2] !== un).map(x => x[3])]), note, say: un, fresh };
      return { q: `${adj} = ${en}. Write the German word for “${unEn}”.`, a: un, note, say: un, fresh };
    }
    if (k < 0.55) {
      const [r, fresh] = t.word(PARTS, x => x[2]), [from, en, w, wEn, p] = r, note = `${PART_TIP[p]}: ${w} = ${wEn}.`;
      if (l === 0) return { q: `${from} = ${en}. What does “${w}” mean?`, a: wEn, opts: t.opts(wEn, PARTS.filter(x => x[2] !== w).map(x => x[3])), note, say: w, fresh };
      return { q: `Finish the word, -los or -bar: ${w.slice(0, -p.length)}___ (${wEn})`, a: p, note, say: w, fresh };
    }
    if (k < 0.85) {
      const [r, fresh] = t.word(FROM_VERB, x => x[2]), [verb, en, noun, nEn, p] = r, [art, n] = noun.split(" "), note = `${PART_TIP[p]}. ${verb} → ${noun}.`;
      if (l === 0) return { q: `${verb} = ${en}. What is “${noun}”?`, a: nEn, opts: t.opts(nEn, FROM_VERB.filter(x => x[2] !== noun).map(x => x[3])), note, say: noun, fresh };
      if (l === 1) return { q: `${verb} = ${en}. Which article? ___ ${n} (${nEn})`, a: art, note, say: noun, fresh };
      return { q: `${verb} = ${en}. Make the noun, with its article: ${nEn}`, a: noun, note, say: noun, fresh };
    }
    const [r, fresh] = t.word(ACTIVITY, x => x[1]), [s, n, en] = r, note = `A verb with a capital letter is the activity: das ${n}.`;
    if (l === 0) return { q: `${s} ___ macht Spaß. (${en} is fun)`, a: n, opts: t.opts(n, [s.split(" ")[1], `Die ${n}`]), note, say: `${n} macht Spaß.`, fresh };
    return { q: `${s} ___ macht Spaß. (${en} is fun)`, a: `${n} / Das ${n}`, note, say: `${n} macht Spaß.`, fresh };
  },
  p27(l, t) {
    const [s, p] = t.one(SUBJ.filter(x => !/\(/.test(x[0]))), [v, fresh] = t.word(SELF, x => x[0]), [inf, rest, en, pre] = v, a = SICH[p];
    const bare = pre ? inf.slice(pre.length) : inf, verb = present(bare, p), tail = [rest, pre].filter(Boolean).join(" "), who = p === "er" ? `${s} = one person` : p === "sie" ? `${s} = they` : p;
    const note = `${who} → ${a}.`, full = `${s} ${verb} ${a}${tail ? " " + tail : ""}`;
    if (l === 2) return { q: `Make a sentence: ${s} + sich ${inf}${rest ? ` + ${rest}` : ""} (${en})`, a: full, note, say: full + ".", fresh };
    return { q: `${s} ${verb} ___${tail ? " " + tail : ""}. (sich ${inf} = ${en})`, a, ...(l ? {} : { opts: t.opts(a, ["mich", "dich", "sich", "uns"]) }), note, say: full + ".", fresh };
  },
  p28(l, t) {
    const [v, what, en] = t.one(KNOW), [s, p] = t.one(SUBJ.filter(x => !/\(/.test(x[0]))), a = knows(v, p);
    const note = { kennen: "A person, a place or a thing: kennen.", wissen: "A fact or an answer: wissen.", können: "A skill or a language: können." }[v];
    if (l === 2) return { q: `Say it in German: ${s} + know + ${what} (${en})`, a: `${s} ${a} ${what}`, note, say: `${s} ${a} ${what}.` };
    return { q: `${s} ___ ${what}. (know: ${en})`, a, ...(l ? {} : { opts: t.opts(a, ["kennen", "wissen", "können"].map(x => knows(x, p))) }), note, say: `${s} ${a} ${what}.` };
  },
  p29(l, t) {
    const [w, fresh] = t.word(PLACE), flat = w.x === "flat", put = t.rnd() < 0.5, a = put ? (flat ? "lege" : "stelle") : flat ? "liegt" : "steht";
    const note = `${put ? "You put it there" : "It is there"}, and it ${flat ? "lies flat" : "stands"}: ${put ? (flat ? "legen" : "stellen") : flat ? "liegen" : "stehen"}.`;
    const acc = DEF.acc[w.g], full = put ? `Ich ${a} ${acc} ${w.n} auf den Tisch` : `${up(w.art)} ${w.n} ${a} auf dem Tisch`;
    if (l === 2) return { q: `Write the whole sentence: ${put ? `I put the ${w.en} on the table` : `The ${w.en} is on the table`}. (${w.de}, ${put ? (flat ? "legen" : "stellen") : flat ? "liegen" : "stehen"})`, a: full, note, say: full + ".", fresh };
    const infinitive = put ? (flat ? "lege" : "stelle") : a;
    return { q: `${full.replace(` ${infinitive} `, " ___ ")}. (${w.en}: it ${flat ? "lies flat" : "stands"})`, a, ...(l ? {} : { opts: t.opts(a, put ? ["lege", "stelle", "liege", "stehe"] : ["liegt", "steht", "legt", "stellt"]) }), note, say: full + ".", fresh };
  },
};
export const IDS = Object.keys(G);
/** a new question for the pattern */
export function make(id, level, ctx = {}) {
  const q = G[id](level, tools(ctx));
  return { ...q, pid: id, level, strict: true, fresh: !!q.fresh };
}
