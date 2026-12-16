// Practice questions for the French patterns of the pilot (content/fr-a1/patterns.md). Same form as patgen-de.js:
// make(id, level, ctx) -> { q, a, opts?, note, say?, fresh }      level 0 = choose, 1 = type one word, 2 = type more
// A checked sentence with one free slot, and a checked word list for this slot. No DOM and no app state here.
const rows = t => t.trim().split("\n").map(r => r.split("|").map(x => x.trim()));
const list = t => t.split(";").map(x => x.trim()).filter(Boolean).map(x => x.split("|"));
const up = s => s[0].toUpperCase() + s.slice(1);
const VOWEL = /^[aeiouyhâàéèêëîïôœû]/i;   // every h in the lists below is silent

// ---------- numbers ----------
const U = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const T = { 20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante" };
export function num(n) {
  if (n < 20) return U[n];
  if (n < 70) { const t = n - n % 10, o = n % 10; return T[t] + (o === 1 ? " et un" : o ? "-" + U[o] : ""); }
  if (n < 80) return n === 71 ? "soixante et onze" : "soixante-" + U[n - 60];
  return n === 80 ? "quatre-vingts" : "quatre-vingt-" + U[n - 80];
}
const built = n => (n < 17 ? `${n} is a word to learn` : n < 20 ? `10 + ${n - 10}` : n < 70 ? `${n - n % 10}${n % 10 === 1 ? " and 1" : n % 10 ? " + " + n % 10 : ""}` : n < 80 ? `60 ${n === 71 ? "and" : "+"} ${n - 60}` : `4 × 20${n > 80 ? " + " + (n - 80) : ""}`);

// ---------- sounds ----------
const SILENT = list("petit|small;grand|big;beaucoup|a lot;trop|too much;deux|two;nez|nose;riz|rice;salut|hi;français|French;vous|you;chat|cat;lit|bed;froid|cold;gros|fat;prix|price;temps|time;nuit|night;bras|arm;gratuit|free;chaud|hot");
const SAID = list("avec|with;sac|bag;parc|park;bonjour|hello;soir|evening;hiver|winter;mer|sea;neuf|nine;chef|boss;sportif|sporty;hôtel|hotel;avril|April;sel|salt;journal|newspaper;fleur|flower;lac|lake;animal|animal;cœur|heart;œuf|egg;jour|day");
const CAREFUL = "CaReFuL: you say a last c, r, f or l. Other last consonants are silent.";
const NOSE = [["ahñ", list("blanc|an|white;grand|an|big;dent|en|tooth;temps|em|time;vent|en|wind;France|an|France;chambre|am|bedroom;vendredi|en|Friday;lampe|am|lamp;trente|en|thirty;cent|en|hundred;vacances|an|holiday")],
  ["ohñ", list("bon|on|good;pont|on|bridge;onze|on|eleven;maison|on|house;nom|om|name;garçon|on|boy;avion|on|plane;poisson|on|fish;citron|on|lemon;melon|on|melon")],
  ["añ", list("pain|ain|bread;vin|in|wine;main|ain|hand;train|ain|train;matin|in|morning;jardin|in|garden;lapin|in|rabbit;faim|aim|hunger;lundi|un|Monday;brun|un|brown;demain|ain|tomorrow;cousin|in|cousin")]];
const OPEN = list("bonne|good;une|a;brune|brown;semaine|week;téléphone|telephone;cuisine|kitchen;pomme|apple;homme|man;année|year;banane|banana;jaune|yellow;lune|moon;farine|flour;personne|person");
const CLOSE = list("bonne|bon|good;brune|brun|brown;voisine|voisin|neighbour;italienne|italien|Italian;américaine|américain|American;indienne|indien|Indian;parisienne|parisien|from Paris;ancienne|ancien|old;prochaine|prochain|next;coréenne|coréen|Korean;canadienne|canadien|Canadian;cousine|cousin|cousin");
const TEAMS = [["ou", "“oo” as in moon", list("rouge|red;jour|day;douze|twelve;nous|we;soupe|soup;bouche|mouth;souris|mouse;tout|all")],
  ["oi", "“wah”", list("trois|three;moi|me;noir|black;voiture|car;soir|evening;poisson|fish;froid|cold;droite|right;mois|month;boisson|drink")],
  ["ai", "“eh” as in bed", list("lait|milk;maison|house;chaise|chair;français|French;mais|but;semaine|week")],
  ["ei", "“eh” as in bed", list("neige|snow;treize|thirteen;seize|sixteen")],
  ["au", "“oh”", list("jaune|yellow;chaud|hot;gauche|left;aussi|also;restaurant|restaurant")],
  ["eau", "“oh”", list("bureau|office;gâteau|cake;beau|beautiful;cadeau|present;bateau|boat;tableau|board")],
  ["eu", "“uh” with round lips", list("deux|two;bleu|blue;neuf|nine;heure|hour;jeudi|Thursday;peu|little;fleur|flower")],
  ["u", "“ee” with round lips", list("tu|you;rue|street;lune|moon;sucre|sugar;musique|music;jupe|skirt;salut|hi")]];
const ACCENT = { é: ["ay", list("café|coffee;étudiant|student;téléphone|telephone;bébé|baby;clé|key;école|school;année|year;santé|health;marché|market;musée|museum")],
  è: ["eh", list("père|father;mère|mother;frère|brother;très|very;près|near;crème|cream;bière|beer;deuxième|second")], ê: ["eh", list("fête|party;tête|head;fenêtre|window;crêpe|pancake;même|same;être|to be")],
  ç: ["s", list("français|French;garçon|boy;leçon|lesson;reçu|receipt;ça|that")] };
const HAT = list("forêt|forest;hôpital|hospital;fête|feast;île|isle;bête|beast;côte|coast;honnête|honest;intérêt|interest;tempête|tempest;conquête|conquest;hôte|host;croûte|crust;maître|master;arrêt|arrest");

// ---------- words that you know ----------
export const COUSINS = [["-tion = -tion", "nation|nation;question|question;station|station;information|information;attention|attention;direction|direction;action|action;solution|solution;tradition|tradition;condition|condition"],
  ["-ty → -té", "université|university;nationalité|nationality;liberté|liberty;qualité|quality;société|society;identité|identity;beauté|beauty;réalité|reality;activité|activity;difficulté|difficulty"],
  ["-ic → -ique", "musique|music;électrique|electric;fantastique|fantastic;classique|classic;artistique|artistic;romantique|romantic;plastique|plastic;automatique|automatic"],
  ["-or → -eur", "docteur|doctor;acteur|actor;professeur|professor;directeur|director;moteur|motor;erreur|error;visiteur|visitor;couleur|color"],
  ["s- → é-", "école|school;étudiant|student;épice|spice;état|state;éponge|sponge;étrange|strange;étable|stable"],
  ["-ly → -ment", "rapidement|rapidly;normalement|normally;finalement|finally;exactement|exactly;directement|directly;complètement|completely"],
  ["-ary → -aire", "dictionnaire|dictionary;salaire|salary;nécessaire|necessary;ordinaire|ordinary;secrétaire|secretary;vocabulaire|vocabulary"],
  ["-ous → -eux", "sérieux|serious;dangereux|dangerous;délicieux|delicious;curieux|curious;précieux|precious;nerveux|nervous"],
  ["-y → -ie", "pharmacie|pharmacy;énergie|energy;biologie|biology;économie|economy;photographie|photography"]].flatMap(([rule, t]) => list(t).map(([fr, en]) => [fr, en, rule]));
export const FALSE_FRIENDS = rows(`demander|to ask|to demand|to demand = exiger
rester|to stay|to rest|to rest = se reposer
attendre|to wait|to attend|to attend = assister à
la lecture|reading|lecture|a lecture = une conférence
le coin|corner|coin|a coin = une pièce
la librairie|bookshop|library|a library = une bibliothèque
actuellement|at the moment|actually|actually = en fait
sensible|sensitive|sensible|sensible = raisonnable
la location|rental|location|a location = un endroit
blessé|hurt|blessed|blessed = béni
large|wide|large|large = grand
la monnaie|change, coins|money|money = l'argent
la veste|jacket|vest|a vest (US) = un gilet
le raisin|grapes|raisin|a raisin = un raisin sec
la cave|cellar|cave|a cave = une grotte`);

// ---------- linking ----------
const LINK = rows(`les amis|les|the friends|z|lay-zah-MEE
vous avez|vous|you have|z|voo-zah-VAY
ils ont|ils|they have|z|eel-ZOHÑ
un enfant|un|a child|n|uñ-nahñ-FAHÑ
mon ami|mon|my friend|n|mohñ-nah-MEE
deux heures|deux|two o'clock|z|duh-ZUHR
nous habitons|nous|we live|z|noo-zah-bee-TOHÑ
en Italie|en|in Italy|n|ahñ-nee-tah-LEE
dix ans|dix|ten years|z|dee-ZAHÑ
un grand hôtel|grand|a big hotel|t|grahñ-toh-TEL
mes enfants|mes|my children|z|may-zahñ-FAHÑ
trois euros|trois|three euros|z|trwah-ZUH-roh`);
const NO_LINK = rows(`vous parlez|vous|you speak
les chats|les|the cats
nous sommes|nous|we are
deux filles|deux|two girls
mes parents|mes|my parents
trois livres|trois|three books
un grand sac|grand|a big bag
ils sont|ils|they are
les voitures|les|the cars
nous parlons|nous|we speak`);
const ELIDE = rows(`je|ai|j'ai|I have
je|aime|j'aime|I like
je|habite|j'habite|I live
je|écoute|j'écoute|I listen
le|ami|l'ami|the friend
la|école|l'école|the school
le|hôtel|l'hôtel|the hotel
la|eau|l'eau|the water
le|homme|l'homme|the man
la|adresse|l'adresse|the address
de|Italie|d'Italie|from Italy
de|eau|d'eau|of water
que|il|qu'il|that he
ce|est|c'est|it is
me|appelle|m'appelle|call myself
ne|est|n'est|is not
je|parle|je parle|I speak
le|chat|le chat|the cat
la|table|la table|the table
je|travaille|je travaille|I work`);

// ---------- verbs ----------
const PERSONS = [["je", "I", 0], ["tu", "you (tu)", 1], ["il", "he", 2], ["elle", "she", 2], ["on", "we (on)", 2], ["nous", "we (nous)", 3], ["vous", "you (vous)", 4], ["ils", "they (ils)", 5], ["elles", "they (elles)", 5], ["Paul", "Paul", 2], ["Marie", "Marie", 2], ["mes parents", "my parents", 5]];
const ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"], AVOIR = ["ai", "as", "a", "avons", "avez", "ont"];
const BE = ["am", "are", "is", "are", "are", "are"], END = ["e", "es", "e", "ons", "ez", "ent"];
const STATES = [["être", list("en France|in France;à la maison|at home;à Paris|in Paris;en vacances|on holiday;avec Paul|with Paul;au café|in the café;d'accord|in agreement;de Rome|from Rome")],
  ["avoir", list("faim|hungry;soif|thirsty;froid|cold;chaud|hot;vingt ans|twenty years old;peur|afraid;sommeil|sleepy;raison|right")]];
const beEn = ([who, en, p]) => (who === "on" || who === "nous" ? "are" : BE[p]);
/** "Je" + "ai faim" -> "J'ai faim" */
const join = (who, rest) => (who === "je" && VOWEL.test(rest) ? "J'" + rest : up(who) + " " + rest);
const VERBS = rows(`parler|français|speak French|speaks French
habiter|à Paris|live in Paris|lives in Paris
travailler|ici|work here|works here
aimer|la musique|like music|likes music
regarder|la télé|watch TV|watches TV
écouter|la radio|listen to the radio|listens to the radio
chercher|la clé|look for the key|looks for the key
visiter|le musée|visit the museum|visits the museum
étudier|le français|study French|studies French
jouer|au football|play football|plays football
chanter|bien|sing well|sings well
danser|beaucoup|dance a lot|dances a lot
téléphoner|à Nadia|phone Nadia|phones Nadia
cuisiner|le soir|cook in the evening|cooks in the evening
marcher|dans le parc|walk in the park|walks in the park
porter|un sac|carry a bag|carries a bag
fermer|la porte|close the door|closes the door
montrer|la photo|show the photo|shows the photo`);
export const er = (inf, p) => inf.slice(0, -2) + END[p];
const PEOPLE = [["tu", list("your friend Paul;a child;your brother;your mother;a classmate;your dog;your best friend")], ["vous", list("a police officer;your boss;a doctor;two friends;a waiter;a stranger in the street;your teacher;an old neighbour;your two brothers")]].map(([w, l]) => [w, l.map(x => x[0])]);

// ---------- nouns ----------
export const GENDER = [["la", "tion", "station|station;question|question;nation|nation;natation|swimming;direction|direction;solution|solution;tradition|tradition"], ["la", "té", "santé|health;beauté|beauty;liberté|freedom;société|society;qualité|quality;nationalité|nationality"],
  ["la", "ure", "voiture|car;confiture|jam;nature|nature;culture|culture;peinture|painting;ceinture|belt"], ["la", "ette", "baguette|baguette;fourchette|fork;cigarette|cigarette;serviette|towel;bicyclette|bicycle"],
  ["la", "ie", "boulangerie|bakery;pharmacie|pharmacy;vie|life;pluie|rain;bougie|candle;librairie|bookshop"], ["la", "ée", "journée|day;soirée|evening;poupée|doll;fusée|rocket"],
  ["le", "age", "voyage|trip;fromage|cheese;garage|garage;village|village;message|message;visage|face;mariage|wedding"], ["le", "ment", "logement|housing;monument|monument;document|document;vêtement|piece of clothing;médicament|medicine;changement|change"],
  ["le", "eau", "bureau|office;gâteau|cake;bateau|boat;cadeau|present;tableau|board;manteau|coat;chapeau|hat;couteau|knife"], ["le", "isme", "tourisme|tourism;journalisme|journalism;cyclisme|cycling"],
  ["le", "ier", "cahier|notebook;papier|paper;quartier|district;panier|basket;calendrier|calendar"], ["le", "oir", "miroir|mirror;couloir|corridor;trottoir|pavement;mouchoir|handkerchief"]].flatMap(([art, end, t]) => list(t).map(([n, en]) => ({ art, end, n, en, de: `${art} ${n}` })));
const EXCEPT = [["la", "plage", "beach", "-age"], ["la", "page", "page", "-age"], ["le", "musée", "museum", "-ée"], ["le", "lycée", "secondary school", "-ée"], ["le", "côté", "side", "-té"], ["la", "peau", "skin", "-eau"]];
export const NOUNS = list("chat|m|cat|chats|cats;livre|m|book|livres|books;stylo|m|pen|stylos|pens;table|f|table|tables|tables;chaise|f|chair|chaises|chairs;voiture|f|car|voitures|cars;maison|f|house|maisons|houses;fleur|f|flower|fleurs|flowers;sac|m|bag|sacs|bags;clé|f|key|clés|keys;école|f|school|écoles|schools;hôtel|m|hotel|hôtels|hotels;ami|m|friend|amis|friends;adresse|f|address|adresses|addresses;enfant|m|child|enfants|children;université|f|university|universités|universities;ordinateur|m|computer|ordinateurs|computers;image|f|picture|images|pictures;orange|f|orange|oranges|oranges;avion|m|plane|avions|planes;arbre|m|tree|arbres|trees;usine|f|factory|usines|factories")
  .map(([n, g, en, pl, ens]) => ({ n, g, en, pl, ens, v: VOWEL.test(n), de: VOWEL.test(n) ? "l'" + n : (g === "m" ? "le " : "la ") + n }));
const un = w => (w.g === "m" ? "un" : "une"), the = w => (w.v ? "l'" : w.g === "m" ? "le" : "la");
const an = en => (/^[aeio]/.test(en) ? "an " : "a ") + en;
export const PLURALS = [["-eau takes x, and you do not say it.", "gâteau|gâteaux|cakes;bureau|bureaux|offices;bateau|bateaux|boats;cadeau|cadeaux|presents;tableau|tableaux|boards;manteau|manteaux|coats;couteau|couteaux|knives"], ["-eu takes x, and you do not say it.", "jeu|jeux|games;cheveu|cheveux|hair;neveu|neveux|nephews"],
  ["-al becomes -aux.", "journal|journaux|newspapers;animal|animaux|animals;hôpital|hôpitaux|hospitals;cheval|chevaux|horses"], ["It ends in s, x or z, so it does not change.", "bras|bras|arms;prix|prix|prices;nez|nez|noses;bus|bus|buses;pays|pays|countries;mois|mois|months;repas|repas|meals;fils|fils|sons"],
  ["Add s, and do not say it.", "livre|livres|books;maison|maisons|houses;ami|amis|friends;table|tables|tables;enfant|enfants|children;fleur|fleurs|flowers;clé|clés|keys;voiture|voitures|cars;stylo|stylos|pens"]].flatMap(([rule, t]) => list(t).map(([one, pl, en]) => ({ rule, one, pl, en })));
/** "-tion takes la", for a noun of the course whose ending is a real clue */
export function genderClue(w) {
  if (!w || w.type !== "noun" || (w.g !== "m" && w.g !== "f")) return "";
  const n = String(w.de).replace(/^(le |la |l['’]|les )/, ""), art = w.g === "m" ? "le" : "la";
  const c = [["tion", "la"], ["sion", "la"], ["té", "la"], ["ure", "la"], ["ette", "la"], ["age", "le"], ["ment", "le"], ["eau", "le"], ["isme", "le"], ["ier", "le"], ["oir", "le"]].find(([e, a]) => n.length > e.length + 1 && n.endsWith(e) && a === art);
  return c ? `words on -${c[0]} take ${c[1] === "la" ? "la / une" : "le / un"}` : "";
}

function tools(ctx) {
  const rnd = ctx.rnd || Math.random, known = ctx.known || new Set(), stage = ctx.stage || (() => true);
  const one = l => l[Math.floor(rnd() * l.length)];
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const word = (l, get = x => x.de) => {   // a word that the learner never met comes two times out of three
    const isNew = x => !known.has(get(x)), fresh = l.filter(isNew), old = l.filter(x => !isNew(x));
    const x = one(fresh.length && (!old.length || rnd() < 0.67) ? fresh : old);
    return [x, isNew(x)];
  };
  const opts = (right, wrong, n = 2) => shuf([right, ...shuf([...new Set(wrong)].filter(x => x !== right)).slice(0, n)]);
  return { rnd, one, shuf, word, opts, stage };
}
const gap = (w, part) => { const k = w.toLowerCase().indexOf(part); return w.slice(0, k) + "___" + w.slice(k + part.length); };

const G = {
  p1(l, t) {
    if (l === 0) { const said = t.rnd() < 0.5, [w, en] = t.one(said ? SAID : SILENT); return { q: `“${w}” (${en}): do you say the last letter?`, a: said ? "yes" : "no, it is silent", opts: ["yes", "no, it is silent"], note: CAREFUL, say: w }; }
    const want = t.rnd() < 0.5, [a, b] = want ? [SAID, SILENT] : [SILENT, SAID], x = t.one(a), three = t.shuf([x, ...t.shuf(b).slice(0, l + 1)]);
    return { q: `In one of these words ${want ? "you say the last letter" : "the last letter is silent"}. Write this word: ${three.map(w => w[0]).join(", ")}`, a: x[0], note: `${x[0]} = ${x[1]}. ${CAREFUL}`, say: x[0] };
  },
  p2(l, t) {
    const [sound, ws] = t.one(NOSE), [w, part, en] = t.one(ws);
    if (l === 0 && t.rnd() < 0.5) { const open = t.rnd() < 0.5, [x, e] = open ? t.one(OPEN) : [w, en]; return { q: `“${x}” (${e}): through the nose, or a normal n or m?`, a: open ? "a normal n or m" : "through the nose", opts: ["through the nose", "a normal n or m"], note: open ? "A vowel follows the n or m, so you say it." : "No vowel follows the n or m, so it goes through the nose.", say: x }; }
    if (l === 0) return { q: `Which sound is in “${w}” (${en})?`, a: sound, opts: t.shuf(NOSE.map(x => x[0])), note: `${part} = ${sound}.`, say: w };
    if (l === 1) return { q: `You hear “${sound}”. Write the missing letters: ${gap(w, part)} (${en})`, a: part, note: `${w}: ${part} = ${sound}.`, say: w };
    const [f, m, e] = t.one(CLOSE);
    return { q: `“${f}” (${e}) has a normal n. Write the form for a man. It ends through the nose.`, a: m, note: `Take the end away: ${f} → ${m}.`, say: m };
  },
  p3(l, t) {
    const [part, sound, ws] = t.one(TEAMS), [w, en] = t.one(ws);
    if (l === 0) return { q: `How do you say “${part}” in “${w}” (${en})?`, a: sound, opts: t.opts(sound, TEAMS.map(x => x[1])), note: `${part} = ${sound}.`, say: w };
    if (l === 1) return { q: `You hear ${sound}. Write the missing letters: ${gap(w, part)} (${en})`, a: part, note: `${w}: ${part} = ${sound}.`, say: w };
    return { q: `You hear ${sound}. Write the whole word: ${gap(w, part)} (${en})`, a: w, note: `${part} = ${sound}.`, say: w };
  },
  p4(l, t) {
    if (t.rnd() < 0.4) {
      const [fr, en] = t.one(HAT), note = `The hat covers a lost s: ${fr} = ${en}.`;
      if (l === 0) return { q: `Put the lost s back. Which English word is the cousin of “${fr}”?`, a: en, opts: t.opts(en, HAT.map(x => x[1])), note, say: fr };
      if (l === 1) return { q: `Put the lost s back: “${fr}” is the cousin of the English word …`, a: en, note, say: fr };
    }
    const c = t.one(Object.keys(ACCENT)), [sound, ws] = ACCENT[c], [w, en] = t.one(ws), note = `${c} = “${sound}”: ${w}.`;
    if (l === 0) return { q: `How do you say “${c}” in “${w}” (${en})?`, a: sound, opts: t.opts(sound, ["ay", "eh", "s", "k"]), note, say: w };
    if (l === 1) return { q: `You hear “${sound}”. Write the missing letter: ${gap(w, c)} (${en})`, a: c, note, say: w };
    return { q: `Write this word with its accents: ${w.normalize("NFD").replace(/[\u0300-\u036f]/g, "")} (${en})`, a: w, note, say: w };
  },
  p5(l, t) {
    if (t.rnd() < 0.2) { const [fr, en, trap, tip] = t.one(FALSE_FRIENDS); return { q: `Careful, a false friend: what does “${fr}” mean?`, a: en, opts: t.opts(en, [trap, t.one(FALSE_FRIENDS.filter(x => x[0] !== fr))[1]]), note: `${fr} = ${en}. ${up(tip)}.`, say: fr }; }
    const [r, fresh] = t.word(l ? COUSINS.filter(x => x[0] !== x[1]) : COUSINS, x => x[0]), [fr, en, rule] = r, note = `${rule}: ${en} → ${fr}.`;
    if (l === 0) return { q: `What does “${fr}” mean?`, a: en, opts: t.opts(en, COUSINS.filter(x => x[2] === rule).map(x => x[1])), note, say: fr, fresh };
    if (l === 1) return { q: `Decode it: “${fr}”. Clue: ${rule}. Write the English word.`, a: en, note, say: fr, fresh };
    return { q: `Write the French word for “${en}”. Clue: ${rule}.`, a: fr, note, say: fr, fresh };
  },
  p6(l, t) {
    if (l === 0) {
      const link = t.rnd() < 0.5, [s, w, en, sound, how] = t.one(link ? LINK : NO_LINK);
      return { q: `“${s}” (${en}): do you hear the last letter of “${w}”?`, a: link ? `yes, as ${sound}` : "no", opts: link ? t.opts(`yes, as ${sound}`, ["no"], 1) : t.opts("no", ["yes, as z"], 1), note: link ? `A vowel follows, so it comes back: ${how}.` : "No vowel follows, so it stays silent.", say: s };
    }
    if (l === 1) { const [a, b, r, en] = t.one(ELIDE); return { q: `Put them together: ${a} + ${b} (${en})`, a: r, note: r.includes("'") ? `${b} starts with a vowel or a silent h, so ${a} loses its last letter.` : `${b} does not start with a vowel, so nothing changes.`, say: r }; }
    const [inf, rest, en] = t.one(VERBS), f = er(inf, 0), a = join("je", `${f} ${rest}`);
    return { q: `Write the sentence: je + ${f} + ${rest} (I ${en})`, a, note: VOWEL.test(f) ? "je loses its e before a vowel or a silent h." : "No vowel follows, so je keeps its e.", say: a + "." };
  },
  p7(l, t) {
    const big = t.stage("v12") && t.rnd() < 0.6, n = big ? 70 + Math.floor(t.rnd() * 30) : 17 + Math.floor(t.rnd() * 53), a = num(n), note = `${n} = ${built(n)}: ${a}.`;
    if (l === 0) return { q: `${n} is …`, a, opts: t.opts(a, [n + 10, n - 10, n + 1, n - 1].filter(x => x > 0 && x < 100).map(num)), note, say: a };
    if (l === 1) return { q: `Write the digits: ${a}`, a: String(n), note, say: a };
    return { q: `Write the number in words: ${n} (${built(n)})`, a, note, say: a };
  },
  p8(l, t) {
    const [verb, things] = t.one(STATES), [rest, en] = t.one(things), who = t.one(PERSONS), [w, wen, p] = who, f = (verb === "être" ? ETRE : AVOIR)[p], other = (verb === "être" ? AVOIR : ETRE)[p];
    const full = join(w, `${f} ${rest}`), mean = `${up(wen)} ${beEn(who)} ${en}.`, note = `${verb === "être" ? "A place or a group takes être" : "French says “have” here: avoir"}. ${full}.`;
    if (l === 0) return { q: `___ ${rest}. (${mean})`, a: join(w, f), opts: t.opts(join(w, f), [join(w, other), join(w, (verb === "être" ? ETRE : AVOIR)[(p + 1) % 6])]), note, say: full + "." };
    if (l === 1) return { q: `Write the form of ${verb}: ${w} + ___ + ${rest} (${mean})`, a: f, note, say: full + "." };
    return { q: `Write in French: ${mean}`, a: full, note, say: full + "." };
  },
  p9(l, t) {
    const [inf, rest, en, ens] = t.one(VERBS), [w, wen, p] = t.one(PERSONS), f = er(inf, p), full = join(w, `${f} ${rest}`), note = `${up(w)} takes -${END[p]}: ${f}.`;
    if (l === 0 && t.rnd() < 0.35) {
      const a = t.one([0, 1, 2, 5]), b = t.one([0, 1, 2, 3, 4, 5].filter(x => END[x] !== END[a])), same = b !== 3 && b !== 4;
      return { q: `“${er(inf, a)}” and “${er(inf, b)}”: do they sound the same?`, a: same ? "yes" : "no", opts: ["yes", "no"], note: "-e, -es and -ent are silent. Only -ons and -ez have their own sound.", say: `${er(inf, a)}, ${er(inf, b)}` };
    }
    if (l < 2) return { q: `${w === "je" && VOWEL.test(f) ? "J'" : up(w) + " "}___ ${rest}. (${inf})`, a: f, ...(l ? {} : { opts: t.opts(f, [0, 1, 3, 4, 5].map(k => er(inf, k))) }), note, say: full + "." };
    const third = p === 2 && w !== "on";
    return { q: `Write in French: ${up(wen)} ${third ? ens : en}. (${inf})`, a: full, note, say: full + "." };
  },
  p12(l, t) {
    const [inf, rest, en] = t.one(VERBS);
    if (l === 0) {
      if (t.rnd() < 0.3) return { q: `“On ${er(inf, 2)} ${rest}” means …`, a: `We ${en}.`, opts: t.opts(`We ${en}.`, [`You ${en}.`, `I ${en}.`]), note: "In normal speech, on = we. The verb has the form of il.", say: `On ${er(inf, 2)} ${rest}.` };
      const [w, who] = t.one(PEOPLE), x = t.one(who);
      return { q: `You talk to ${x}. Which word?`, a: w, opts: ["tu", "vous"], note: w === "tu" ? "One person that you know well: tu." : "A stranger, a formal talk, or more than one person: vous." };
    }
    const k = t.one([0, 1, 2]), [from, to] = [[["Vous", 4], ["Tu", 1]], [["Tu", 1], ["Vous", 4]], [["Nous", 3], ["On", 2]]][k], a = er(inf, to[1]);
    const note = k === 2 ? "on takes the form of il." : `${to[0]} takes -${END[to[1]]}.`, src = `${from[0]} ${er(inf, from[1])} ${rest}`;
    if (l === 1) return { q: `${src}. → ${to[0]} ___ ${rest}.`, a, note, say: `${to[0]} ${a} ${rest}.` };
    return { q: `Say it with “${to[0].toLowerCase()}”: ${src}.`, a: `${to[0]} ${a} ${rest}`, note, say: `${to[0]} ${a} ${rest}.` };
  },
  p18(l, t) {
    if (t.rnd() < 0.12) { const [art, n, en, end] = t.one(EXCEPT); return { q: `An exception: ___ ${n} (the ${en})`, a: art, ...(l ? {} : { opts: ["le", "la"] }), note: `${art} ${n} does not follow the rule of ${end}.`, say: `${art} ${n}` }; }
    const [w, fresh] = t.word(GENDER), note = `-${w.end} takes ${w.art}: ${w.de}.`;
    if (l < 2) return { q: `___ ${w.n} (the ${w.en})`, a: w.art, ...(l ? {} : { opts: ["le", "la"] }), note, say: w.de, fresh };
    return { q: `Write with the article: the ${w.en} (${w.n})`, a: w.de, note, say: w.de, fresh };
  },
  p19(l, t) {
    const [w, fresh] = t.word(NOUNS), kind = t.one(["the", "a", "some", "thes"]), many = kind === "some" || kind === "thes";
    const art = { the: the(w), a: un(w), some: "des", thes: "les" }[kind], n = many ? w.pl : w.n, sep = art === "l'" ? "" : " ", full = art + sep + n;
    const en = { the: `the ${w.en}`, a: an(w.en), some: `some ${w.ens}`, thes: `the ${w.ens}` }[kind];
    const note = { the: w.v ? `${w.n} starts with a vowel sound, so le and la become l'.` : `${w.n} is ${w.g === "m" ? "masculine" : "feminine"}.`, a: `${w.n} is ${w.g === "m" ? "masculine: un" : "feminine: une"}.`, some: "More than one: des.", thes: "More than one: les, always." }[kind];
    if (l < 2) return { q: `___ ${n} (${en}${many ? "" : w.g === "m" ? ", masculine" : ", feminine"})`, a: art, ...(l ? {} : { opts: t.opts(art, many ? ["les", "des", "le"] : kind === "a" ? ["un", "une", "des"] : ["le", "la", "l'"]) }), note, say: full, fresh };
    const from = many ? (kind === "some" ? "les " : "des ") + n : kind === "a" ? w.de : `${un(w)} ${w.n}`;
    return { q: `“${from}” → ${en}`, a: full, note, say: full, fresh };
  },
  p20(l, t) {
    const [w, fresh] = t.word(PLURALS, x => x.one), note = `${w.rule} ${w.one} → ${w.pl}.`;
    if (l === 0) {
      const wrong = [w.one + "s", w.one + "x", w.one, w.one.replace(/al$/, "aux")].filter(x => x !== w.pl);
      return { q: `One: ${w.one}. More: des … (${w.en})`, a: w.pl, opts: t.opts(w.pl, wrong), note, say: `des ${w.pl}`, fresh };
    }
    if (l === 1) return { q: `One: ${w.one}. More: des ___ (${w.en})`, a: w.pl, note, say: `des ${w.pl}`, fresh };
    return { q: `Write in French, with the article: the ${w.en} (one: ${w.one})`, a: `les ${w.pl}`, note, say: `les ${w.pl}`, fresh };
  },
};
export const IDS = Object.keys(G);
export function make(id, level, ctx = {}) {
  const q = G[id](level, tools(ctx));
  return { ...q, pid: id, level, strict: true, fresh: !!q.fresh };
}
