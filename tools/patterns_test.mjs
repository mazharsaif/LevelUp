// Test of the pattern question generators (app/js/patgen-de.js and patgen-fr.js).
// Run: node tools/patterns_test.mjs            (checks)
//      node tools/patterns_test.mjs --show 4   (also prints 4 sample questions for each pattern and level, to read them)
import { readFileSync } from "node:fs";
import { make, IDS, present, weakPart, num, ordinal, genderClue, THINGS, PEOPLE } from "../app/js/patgen-de.js";
import * as fr from "../app/js/patgen-fr.js";

const course = JSON.parse(readFileSync(new URL("../app/data/de-los.json", import.meta.url)));
const bad = [], show = process.argv.includes("--show") ? +process.argv.at(-1) || 3 : 0;
const fail = (...x) => bad.push(x.join(" "));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// the same spelling rule as norm() in lesson.js: ü and ue are equal, capitals and end marks do not count
const norm = s => s.toLowerCase().replace(/[.,!?]/g, "").trim();
for (const stage of [() => false, () => true]) for (const known of [new Set(), new Set(course.words.map(w => w.de))])
  for (const id of IDS) for (const level of [0, 1, 2]) {
    const seen = new Set();   // question + answer
    for (let i = 0; i < 400; i++) {
      const x = make(id, level, { rnd, stage, known }), where = `${id} level ${level}: ${x.q} -> ${x.a} [${x.opts || ""}]`;
      if (!x.q || !x.a || !x.note) fail("empty part", where);
      if (/undefined|NaN|\[object|  /.test([x.q, x.a, x.note, x.say || "-", ...(x.opts || [])].join(" | "))) fail("broken text", where);
      if (x.opts) {
        if (!x.opts.includes(x.a)) fail("the answer is not an option", where);
        if (new Set(x.opts.map(norm)).size !== x.opts.length) fail("the same option twice", where);
        if (x.opts.length < 2) fail("too few options", where);
      } else if (level === 0) fail("level 0 must have options", where);
      if (!x.opts && (" " + x.q).includes(" " + x.a.split(" / ")[0]) && x.a.length > 4 && !["p5", "p8", "p9", "p10", "p14", "p20", "p23", "p24"].includes(id)) fail("the question shows the answer", where);
      if (seen.size < 60 && !seen.has(x.q + x.a)) { seen.add(x.q + x.a); if (show && seen.size <= show && stage(1) && !known.size) console.log(id, level, "|", x.q, "|", x.a, "|", (x.opts || []).join(" / "), "|", x.note); }
    }
    if (seen.size < (id === "p16" ? 8 : 10)) fail("too few different questions", id, level, seen.size);
  }

// the tables agree with the course
const by = Object.fromEntries(course.words.map(w => [w.de, w]));
for (const w of course.words) {
  const m = /^du (\S+) · er (\S+) · (hat|ist) (\S+)$/.exec(w.vf || "");
  if (m && (w.labels || []).includes("regular")) {
    if (present(w.de, "du") !== m[1] || present(w.de, "er") !== m[2]) fail("present", w.de, present(w.de, "du"), present(w.de, "er"), w.vf);
    const p = weakPart([w.de, "", /^(be|ver|er|ent|emp|ge|zer|miss|unter|wieder)|ieren$/.test(w.de) ? "x" : ""]);
    if (/t$/.test(m[4]) && p !== m[4] && !/^(denken|bringen)$/.test(w.de)) fail("past", w.de, p, m[4]);
  }
}
for (const w of ["arbeiten", "warten", "antworten", "öffnen", "tanzen", "reisen"]) { const m = /^du (\S+) · er (\S+)/.exec(by[w].vf); if (present(w, "du") !== m[1] || present(w, "er") !== m[2]) fail("present", w, present(w, "du"), present(w, "er")); }
for (const n of [...THINGS, ...PEOPLE]) { const w = course.words.find(x => / /.test(x.de) && x.de.split(" ")[1] === n.n && x.type === "noun"); if (w && w.de !== n.de) fail("gender", n.de, w.de); }
for (const [n, t] of [[16, "sechzehn"], [17, "siebzehn"], [21, "einundzwanzig"], [30, "dreißig"], [66, "sechsundsechzig"], [101, "einhunderteins"], [999, "neunhundertneunundneunzig"], [2026, "zweitausendsechsundzwanzig"]]) if (num(n) !== t) fail("number", n, num(n));
for (const [n, t] of [[1, "erste"], [3, "dritte"], [7, "siebte"], [8, "achte"], [12, "zwölfte"], [20, "zwanzigste"], [31, "einunddreißigste"]]) if (ordinal(n) !== t) fail("ordinal", n, ordinal(n));
// a clue must never point to the wrong article
let clues = 0;
for (const w of course.words.filter(w => w.type === "noun" && w.g)) { const c = genderClue(w); if (!c) continue; clues++; const a = /(der|die|das)\b(?!.*\b(der|die|das)\b)/.exec(c); if (a && a[1] !== w.de.split(" ")[0]) fail("clue", w.de, c); }

// French (the pilot): the same checks of form, and the tables against the words of the course
const frc = JSON.parse(readFileSync(new URL("../app/data/fr-a1.json", import.meta.url))), frp = JSON.parse(readFileSync(new URL("../app/data/fr-a1-patterns.json", import.meta.url)));
if (fr.IDS.slice().sort().join() !== frp.patterns.map(p => p.id).sort().join()) fail("French: generators and patterns.md differ");
for (const stage of [() => false, () => true]) for (const id of fr.IDS) for (const level of [0, 1, 2]) {
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const x = fr.make(id, level, { rnd, stage }), where = `fr ${id} level ${level}: ${x.q} -> ${x.a} [${x.opts || ""}]`;
    if (!x.q || !x.a || !x.note || /undefined|NaN|\[object|  /.test([x.q, x.a, x.note, x.say || "-", ...(x.opts || [])].join(" | "))) fail("broken text", where);
    if (/\b(je|le|la|ne|de|que) [aeéèêiouh]/i.test(`${x.a} ${x.say || ""}`)) fail("no elision", where);
    if (x.opts ? !x.opts.includes(x.a) || x.opts.length < 2 || new Set(x.opts.map(norm)).size !== x.opts.length : level === 0) fail("options", where);
    if (seen.size < 80 && !seen.has(x.q + x.a)) { seen.add(x.q + x.a); if (show && seen.size <= show && stage(1)) console.log("fr", id, level, "|", x.q, "|", x.a, "|", (x.opts || []).join(" / "), "|", x.note); }
  }
  if (seen.size < 10) fail("fr: too few different questions", id, level, seen.size);
}
for (const w of frc.words) {
  const f = /^j(?:e |')(\S+), tu (\S+), il (\S+), nous (\S+), vous (\S+), ils (\S+)$/.exec(w.forms || "");
  if (w.type === "noun" && fr.genderClue(w) && !new RegExp(w.g === "m" ? "le / un" : "la / une").test(fr.genderClue(w))) fail("fr clue", w.de);
  if (f && /^(parler|habiter|travailler|aimer|regarder|écouter|chercher|visiter|étudier|jouer|chanter|danser|téléphoner|cuisiner|marcher|porter|fermer|montrer)$/.test(w.de)) [0, 1, 2, 3, 4, 5].forEach(p => { if (fr.er(w.de, p) !== f[p + 1]) fail("fr form", w.de, f[p + 1]); });
}
for (const n of [...fr.GENDER, ...fr.NOUNS]) { const w = frc.words.find(x => x.type === "noun" && x.de === n.de), other = frc.words.find(x => x.type === "noun" && x.de.replace(/^(le |la |l')/, "") === n.n); if (!w && other) fail("fr gender", n.de, other.de); if (w && n.g && w.g !== n.g) fail("fr gender", n.de, w.g); if (w && n.pl && w.pl && w.pl !== "les " + n.pl) fail("fr plural", n.de, w.pl); }
for (const p of fr.PLURALS) { const w = frc.words.find(x => x.type === "noun" && x.de.replace(/^(le |la |l')/, "") === p.one); if (w && w.pl && w.pl !== "les " + p.pl) fail("fr plural", p.one, p.pl, w.pl); }
for (const n of [17, 21, 35, 61, 70, 71, 72, 80, 81, 90, 91, 99]) { const want = { 17: "dix-sept", 21: "vingt et un", 35: "trente-cinq", 61: "soixante et un", 70: "soixante-dix", 71: "soixante et onze", 72: "soixante-douze", 80: "quatre-vingts", 81: "quatre-vingt-un", 90: "quatre-vingt-dix", 91: "quatre-vingt-onze", 99: "quatre-vingt-dix-neuf" }[n]; if (fr.num(n) !== want) fail("fr number", n, fr.num(n)); }

console.log(`${IDS.length} patterns · ${clues} nouns with a gender clue · French pilot: ${fr.IDS.length} patterns`);
if (bad.length) { console.log(`${bad.length} problem(s):\n  ` + [...new Set(bad)].slice(0, 60).join("\n  ")); process.exit(1); }
console.log("ok");
