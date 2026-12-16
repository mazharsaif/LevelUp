// Sound help: the phone heard another word. Which sound was it, and how do you make it? Data: "sounds" in de-los-extra.json.
// Only German A1. The browser gives words, not sounds, so this is a guess from the spelling of the two words.
import { loadExtra, hasExtra } from "./extra.js";
import { esc, wireSpeakers } from "./lesson.js";

// [drill, wanted spelling, heard spelling]: "schön" heard as "schon" = the drill for o and ö
const MIX = [["oe", "ö", "o"], ["oe", "ö", "e"], ["ue", "ü", "u"], ["ue", "ü", "i"], ["ae", "ä", "a"], ["ei", "ie", "ei"], ["ei", "eu", "au"], ["ei", "äu", "au"],
  ["ch", "ch", "sch"], ["ch", "ch", "ck"], ["ch", "ch", "k"], ["s", "z", "s"], ["s", "ß", "s"], ["s", "ss", "s"], ["r", "r", "l"], ["fvw", "w", "f"], ["fvw", "v", "w"], ["fvw", "w", "b"],
  ["pb", "b", "p"], ["pb", "d", "t"], ["pb", "g", "k"], ["long", "tt", "t"], ["long", "ll", "l"], ["long", "nn", "n"], ["long", "ff", "f"], ["long", "mm", "m"], ["e", "ee", "e"], ["e", "eh", "e"], ["h", "h", ""]];
const split = s => String(s).toLowerCase().normalize("NFC").replace(/[^\p{L} ]/gu, " ").split(/\s+/).filter(Boolean);
/** one place in `a` changed from x to y gives `b` */
const swap = (a, b, x, y) => { for (let i = a.indexOf(x); i >= 0; i = a.indexOf(x, i + 1)) if (a.slice(0, i) + y + a.slice(i + x.length) === b) return true; return false; };
/** [drill id, wanted word, heard word], or null */
export function mixedSound(target, alts) {
  const want = split(target), heard = split(alts[0] || ""), all = new Set(alts.flatMap(split));
  for (const w of want) {
    if (heard.includes(w)) continue;
    for (const h of [...heard, ...all]) for (const [id, x, y] of MIX)
      if (h !== w && (swap(w, h, x, y) || (y && swap(w, h, y, x)))) return [id, w, h];
  }
  return null;
}
/** show under a spoken answer how to make the sound that was mixed up */
export async function soundHelp(box, target, alts) {
  const m = hasExtra() && mixedSound(target, alts);
  if (!m) return;
  const x = await loadExtra(), d = x && x.sounds.find(s => s.id === m[0]);
  if (!d || !box.isConnected) return;
  const pair = d.pairs[0] || [];
  box.querySelector(".sndhelp")?.remove();
  box.insertAdjacentHTML("beforeend", `<div class="card sndhelp"><b>👄 ${esc(d.title)}</b><div class="small">I heard „${esc(m[2])}“, not „${esc(m[1])}“. ${esc(d.how)}</div>
    <div class="row" style="gap:14px;margin-top:8px;flex-wrap:wrap">${pair.map(w => `<span><button class="spk sm" data-a="${w.a}" data-t="${esc(w.de)}" aria-label="Hear ${esc(w.de)}">🔊</button> ${esc(w.de)}</span>`).join("")}</div>
    <div class="tiny muted" style="margin-top:6px">The full drill: Use your German › Sounds</div></div>`);
  wireSpeakers(box);
}
