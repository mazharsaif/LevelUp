// Test of the checks in app/js/speak.js that decide "right" or "wrong", with the real data.
// Run: node tools/speak_test.mjs
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../app/js/speak.js", import.meta.url), "utf8");
const take = (from, to) => src.slice(src.indexOf(from), src.indexOf(to)).replace(/export /g, "");
const { understood, sameNumber } = new Function(take("const plain", "const back") + take("export function understood", "export function talkList") + take("export function sameNumber", "let sayMode") + "return { understood, sameNumber };")();
const x = JSON.parse(readFileSync(new URL("../app/data/de-los-extra.json", import.meta.url)));
const bad = [], fail = (...a) => bad.push(a.join(" "));

for (const t of x.talks) for (const n of t.turns) if (!understood(n.model, n.keys)) fail("model not understood", t.id, n.model);
if (understood("", [["ja"]]) || understood("ich jage", [["ja"]]) || !understood("Ja, klar!", [["ja"]])) fail("understood");
for (const kind of x.numbers) for (const n of kind.items) {
  if (!sameNumber(n.show, n.want)) fail("shown number is not accepted", kind.id, n.show, JSON.stringify(n.want));
  for (const m of kind.items) if (m.say !== n.say && m.show !== n.show && !m.want.some(w => n.want.some(v => v.join() === w.join())) && sameNumber(m.show, n.want)) fail("another number is accepted", kind.id, n.show, m.show);
}
for (const [typed, want, ok] of [["14:05", [[14, 5]], 1], ["1405", [[14, 5]], 1], ["14.50", [[14, 5]], 0], ["3.5.", [[3, 5]], 1], ["03.05.", [[3, 5]], 1], ["5.3.", [[3, 5]], 0], ["42", [[24]], 0],
  ["19:30", [[7, 30], [19, 30]], 1], ["017 34 56", [[0, 1, 7, 3, 4, 5, 6]], 1], ["17 34 56", [[0, 1, 7, 3, 4, 5, 6]], 0]]) if (sameNumber(typed, want) !== !!ok) fail("sameNumber", typed, JSON.stringify(want));
console.log(`${x.talks.length} talks · ${x.numbers.flatMap(n => n.items).length} numbers`);
if (bad.length) { console.log(`${bad.length} problem(s):\n  ` + bad.slice(0, 40).join("\n  ")); process.exit(1); }
console.log("ok");
