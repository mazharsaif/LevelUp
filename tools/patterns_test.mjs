// Test of the pattern question generators (app/js/patgen.js).
// Run: node tools/patterns_test.mjs            (checks)
//      node tools/patterns_test.mjs --show 4   (also prints 4 sample questions for each pattern and level, to read them)
import { readFileSync } from "node:fs";
import { make, IDS, present, weakPart, num, ordinal, genderClue, THINGS, PEOPLE } from "../app/js/patgen.js";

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

console.log(`${IDS.length} patterns · ${clues} nouns with a gender clue`);
if (bad.length) { console.log(`${bad.length} problem(s):\n  ` + [...new Set(bad)].slice(0, 60).join("\n  ")); process.exit(1); }
console.log("ok");
