// Exercise engine: vocab lessons, reviews, grammar practice, phrase sections.
import { C, S, USER, COURSE, courseInfo, save, today, addXP, xpToday, totalXP, level, rank, progress, learnWord, gradeWord, practiceMiss, nextIvl, recallDue, recogDue, schedOf, addPenalty, GRADES, completeItem, bitsOf, completeBit, goalFor, XPR, nameSpellQuestion, grammarKey, markGrammar, dueGrammar, markTransfer, markSpoke, canSay, addDays } from "./store.js";
import * as pt from "./patterns.js";
import { play, blip, stopAudio, playSoon, prefetch } from "./audio.js";
import { L, dotsOnly, wrongForm, marksDiffer, formHint } from "./lang.js";
import { askOn, mountBefore, mountExplain, mountAfter } from "./ask.js";
import * as ct from "./cardtime.js";
import { applyAura, RANK_COLOR } from "./hero.js";
import { understood } from "./speak.js";
import { soundHelp } from "./soundhelp.js";

// ---------- tiny helpers ----------
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
// target-language article handling comes from the course's language profile (lang.js)
export function deHTML(w) {
  if (w.g && L.colorNoun) return `<span class="art ${w.g}">${esc(w.de)}</span>`;   // Czech: no article, the whole noun gets its gender colour
  const m = w.g && L.splitArt(w.de);
  return m ? `<span class="art ${w.g}">${esc(m[0])}</span>${m[2]}${esc(m[1])}` : esc(w.de);
}
// German courses: every "der", "die", "das" in a teaching card gets its gender colour, so they stand out (feedback 11-29).
// A "die" in front of a plural can't be told apart in running text, so it keeps the "die" colour there.
const ART_CLASS = { der: "m", die: "f", das: "n" };
export function colorArticles(root) {
  if (L.code !== "de") return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) if (/(^|[^\p{L}])(der|die|das)(?![\p{L}])/iu.test(walk.currentNode.nodeValue)) nodes.push(walk.currentNode);
  for (const node of nodes) {
    if (node.parentElement.closest(".art, button")) continue;
    const parts = node.nodeValue.split(/(?<![\p{L}])(der|die|das|Der|Die|Das)(?![\p{L}])/u);
    node.replaceWith(...parts.map(p => {
      const cls = ART_CLASS[p.toLowerCase()];
      if (!cls) return document.createTextNode(p);
      const s = document.createElement("span"); s.className = "art " + cls; s.textContent = p; return s;
    }));
  }
}
// every "formal" / "informal" in a card gets a colour too (feedback 1882, taha). Any course; "informal" is matched before "formal".
export function colorRegister(root) {
  if (!root) return;
  const re = /(?<![\p{L}])(informal|formal)(?![\p{L}])/giu, walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) { re.lastIndex = 0; if (re.test(walk.currentNode.nodeValue)) nodes.push(walk.currentNode); }
  for (const node of nodes) {
    if (node.parentElement.closest(".reg, textarea, input")) continue;
    const parts = node.nodeValue.split(/(?<![\p{L}])(informal|formal)(?![\p{L}])/giu);
    node.replaceWith(...parts.map((p, i) => {
      if (i % 2 === 0) return document.createTextNode(p);
      const s = document.createElement("span"); s.className = "reg " + p.toLowerCase(); s.textContent = p; return s;
    }));
  }
}
const nounOnly = w => { const m = L.splitArt(w.de); return m ? m[1] : w.de; };
export const canGender = w => L.canGender ? L.canGender(w) : w.g && /^(der|die|das) [^\s/()]+$/.test(w.de);
const keysHTML = () => `<div class="uml${L.keys.length > 5 ? " many" : ""}">${L.keys.map(c => `<button data-c="${c}">${c}</button>`).join("")}</div>`;

export function norm(s) {
  return L.norm(String(s).toLowerCase().normalize("NFC"))
    .replace(/[…‑–—\-.,!?;:„“"'’()]/g, " ").replace(/\s+/g, " ").trim();
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** German: right, but without the two dots or with ss for ß: accepted, with the correct spelling */
const germanSpelling = (input, x, y, a, all = []) => {
  if (!(L.loose && (x === y || dotsOnly(x, y, a)) && marksDiffer(input, a))) return null;
  const one = t => norm(t).replace(/(.)\1/g, "$1"), main = all.find(m => !m.includes("/") && one(m) === one(a));
  return { ok: true, note: "Watch the spelling: " + (main || a) };
};
// returns {ok, note}
export function checkTyped(input, answers) {
  const x = norm(input);
  if (!x) return { ok: false };
  for (const a of answers) {
    const y = norm(a), spelled = germanSpelling(input, x, y, a, answers);
    if (spelled) return spelled;
    if (x === y) return { ok: true };
    if (L.fold && L.fold(x) === L.fold(y)) return { ok: true, note: "Watch the accents: " + a };
    // French le / la differ by one letter: a wrong article must not pass as a typo
    const m = L.fold && L.splitArt(a);
    if (m && L.artStrip.test(x) && L.fold(x.replace(L.artStrip, "")) === L.fold(norm(m[1]))) return { ok: false, note: `Wrong article – it's ${a}` };
    if (y.length >= 5 && lev(x, y) === 1 && !(L.loose && wrongForm(x, y, a))) return { ok: true, note: "Small typo – correct: " + a };
  }
  for (const a of answers) {
    const m = L.splitArt(a);
    const f = L.fold || (t => t), bare = f(x.replace(L.artStrip, ""));
    if (m && f(norm(m[1])) === f(x)) return { ok: false, note: `Don't forget the article: ${a}` };
    if (m && f(norm(m[1])) === bare) return { ok: false, note: `Wrong article – it's ${a}` };
  }
  return { ok: false };
}
function answerVariants(a) {
  const parts = [a, ...a.split(/\s+\/\s+|;\s*|\s+or\s+/)];
  return [...new Set(parts.map(s => s.trim()).filter(Boolean))];
}

// "hello / good day (polite)" → {"hello", "good day"}; used so no wrong option is secretly also right
const _tok = new Map();
// replies that mean the same thing are never offered as each other's wrong option (feedback 11-18: "You're welcome" vs "No problem")
const SYN = { bye: "goodbye", hi: "hello", hey: "hello", thanks: "thank you", "many thanks": "thank you", cheers: "thank you", ok: "okay", sorry: "sorry",
  "youre welcome": "no problem", "no worries": "no problem", "my pleasure": "no problem" };
export function meanings(en) {
  if (_tok.has(en)) return _tok.get(en);
  const t = new Set(String(en).toLowerCase().replace(/\([^)]*\)/g, " ").split(/[;,/]|\bor\b/)
    .map(x => x.replace(/[!?.…"“”'’]/g, "").replace(/^\s*(to|a|an|the|i am|im|i)\s+/, "").replace(/\s+/g, " ").trim())
    .filter(Boolean).map(x => SYN[x] || x));
  _tok.set(en, t);
  return t;
}
// same meaning, or one meaning contained word-for-word in the other ("sorry" ⊂ "i'm sorry")
const contains = (a, b) => a.length > b.length && b.length >= 3 && (" " + a + " ").includes(" " + b + " ");
export const overlaps = (a, b) => {
  const A = meanings(a), B = meanings(b);
  for (const x of A) for (const y of B) if (x === y || contains(x, y) || contains(y, x)) return true;
  return false;
};
const baseDe = de => norm(String(de).replace(/\([^)]*\)/g, ""));
// other words that are an equally correct German answer for this English prompt
// A "(formal)" prompt must not accept the informal word and the other way round (feedback taha-2dc5): the tag decides.
const regOf = en => (/\((in)?formal\b/i.exec(String(en)) || [])[0]?.toLowerCase() || "";
function sameMeaningDe(w) {
  const first = [...meanings(w.en)][0];
  return [...(w.alt || []), ...C.content.words.filter(x => x.id !== w.id && first && meanings(x.en).has(first) && regOf(x.en) === regOf(w.en)).map(x => x.type_ans || x.de)];
}

function distractors(w, field, n = 3) {
  const all = C.content.words;
  const val = x => field === "en" ? x.en : x.de;
  const seen = new Set([norm(val(w))]), out = [];
  const bad = x => overlaps(x.en, w.en) || baseDe(x.de) === baseDe(w.de);
  // with patterns on, one option looks like the right word ("der Kuchen" for "die Küche"), so a glance is not enough
  if (pt.on()) {
    const near = shuffle(pt.lookAlikes(w, all).filter(x => S.words && S.words[x.id] && !bad(x)))[0];
    if (near && n > 1) { seen.add(norm(val(near))); out.push(near); }
  }
  const pools = [all.filter(x => x.topic === w.topic && x.type === w.type), all.filter(x => x.type === w.type), all];
  // A wrong option is a word the learner has met: learned before, or shown earlier in this lesson (feedback alex-cfe4).
  // Words not met yet fill the list only when there are not enough met words. Every wrong option is then also a review.
  const shown = new Set((R?.steps || []).slice(0, R?.i || 0).filter(s => s.t === "intro").map(s => s.w.id));
  const known = x => !!(S.words && S.words[x.id]) || shown.has(x.id);
  for (const met of [true, false]) for (const pool of pools) for (const x of shuffle(pool.filter(x => known(x) === met))) {
    if (out.length >= n) break;
    const k = norm(val(x));
    if (x.id === w.id || seen.has(k) || bad(x) || out.some(o => overlaps(o.en, x.en))) continue;
    seen.add(k); out.push(x);
  }
  return out;
}

/** Same noun with a wrong article ("die Joghurt" for "der Joghurt"), as extra wrong options. Feedback taha-e6e0: with four different
 *  nouns the right answer is easy to spot, so for a word that has been seen before, 1 (reps 1-2) or 2 (reps 3+) of the 3 wrong
 *  options carry the wrong article. A brand-new word keeps easy options. Only for languages with der/die/das or le/la. */
function wrongArticles(w) {
  const reps = repsOf(S.words && S.words[w.id] || {}, "recall");
  if (reps < 1 || !L.splitArt || !L.canGender || !L.canGender(w)) return [];
  const p = L.splitArt(w.de), G = L.genderQ(w);
  if (!p || !G.opts.includes(String(p[0]).toLowerCase())) return [];
  const wrong = shuffle(G.opts.filter(a => a !== String(p[0]).toLowerCase()));
  return wrong.slice(0, reps >= 3 ? 2 : 1).map(a => ({ ...w, de: `${a} ${p[1]}`, fake: true }));
}

// ---------- word card ----------
/** the meanings of a word that is shown split in blocks (content flag `senses`: meaning N goes with example N), else null */
export const sensesOf = w => { if (!w.senses) return null; const m = String(w.en).split(/\s+\/\s+/); return m.length > 1 && (w.ex || []).length >= m.length ? m : null; };
export const glossLine = text => String(text ?? "").split(/(\s+)/).map((t, k) => (/^\s+$/.test(t) ? t : glossTok(t, k === 0))).join("");
const exRow = e => `<div class="ex"><button class="spk sm" data-a="${e.a || ""}" data-t="${esc(e.de)}" aria-label="Listen">🔊</button>
    <div class="t"><div>${glossLine(e.de)}</div><div class="muted small">${esc(e.en)}</div></div></div>`;
function cardBadges(w) {
  const txt = `${w.en || ""} ${(w.notes || []).join(" ")}`, out = [];
  if (/\bformal\b/i.test(txt) && !/\binformal\b/i.test(txt)) out.push("🤝 Formal");
  else if (/\binformal|casual\b/i.test(txt)) out.push("👋 Informal");
  if (/bavaria|austria|southern/i.test(txt)) out.push("🥨 South DE / AT");
  if (/on the phone/i.test(txt)) out.push("📞 Phone only");
  return out;
}
function soundTip(w) {
  const d = String(w.de || ""), tips = [], notes = (w.notes || []).join(" ");
  if (/[üÜ]/.test(d) && !/\bü\b|round lips/i.test(notes)) tips.push('<b>ü</b>: say "ee" with round lips');
  if (/[öÖ]/.test(d) && !/\bö\b|round lips/i.test(notes)) tips.push('<b>ö</b>: say "e" (bed) with round lips');
  if (/ß/.test(d) && !notes.includes("ß")) tips.push('<b>ß</b> = sharp "ss"');
  return tips.length ? `<div class="sound-tip tiny muted">👄 ${tips.join(" · ")}</div>` : "";
}
// the English side of a recall card: one line per meaning
const enSide = w => { const m = sensesOf(w); return m ? m.map((x, i) => `<div class="sense-line">${i + 1}. ${esc(x)}</div>`).join("") : esc(w.en); };
export function wordCard(w, { examples = 3 } = {}) {
  const g = w.g && L.gtag[w.g] ? `<span class="gtag ${w.g}">${L.gtag[w.g]}</span>` : "";
  const badges = cardBadges(w);
  const meta = [];
  if (w.fem) meta.push(`<div><b>Feminine:</b> ${esc(w.fem)}</div>`);
  if (w.pl) meta.push(`<div><b>Plural:</b> ${esc(w.pl)}</div>`);
  if (w.vf) meta.push(`<div><b>Forms:</b> ${esc(w.vf)}</div>`);
  if (w.with) meta.push(`<div><b>Often:</b> ${esc(w.with)}</div>`);
  const clues = pt.wordClues(w).map(([i, t]) => `<div class="clue"><span aria-hidden="true">${i}</span> ${esc(t)}</div>`).join("");
  if (w.opt) meta.push(`<div class="muted tiny">Extra word: it does not come back in review.</div>`);
  if (w.forms) meta.push(`<div><b>Forms:</b> ${esc(w.forms)}</div>`);
  if (w.perf) meta.push(`<div><b>${L.perfLabel}:</b> ${esc(w.perf)}</div>`);
  const allChips = [...badges, ...(w.labels || [])];
  if (allChips.length) meta.push(`<div class="chips">${allChips.map(l => `<span class="chip">${esc(l)}</span>`).join("")}</div>`);
  const allEx = (w.ex || []).slice(0, examples);
  const firstEx = allEx.length ? exRow(allEx[0]) : "";
  const extraEx = allEx.slice(1).map(exRow).join("");
  const notesHtml = (w.notes || []).map(n => `<div class="note">💡 ${esc(n)}</div>`).join("");
  const senses = sensesOf(w);
  const moreParts = [];
  if (meta.length) moreParts.push(`<div class="meta">${meta.join("")}</div>`);
  if (!senses && extraEx) moreParts.push(extraEx);
  if (notesHtml) moreParts.push(notesHtml);
  const moreLbl = !senses && allEx.length > 1 ? `Details &amp; ${allEx.length - 1} more example${allEx.length > 2 ? "s" : ""}` : "Details &amp; usage notes";
  return `<div class="wcard">
    <div class="row"><div class="grow">${g}<span class="muted tiny">${esc(w.type)}${w.core ? " · ★ core" : ""}</span>
      <div class="de">${deHTML(w)}${w.pic ? ` <span class="wpic" aria-hidden="true">${w.pic}</span>` : ""}</div></div>
      <button class="spk" data-a="${w.a || ""}" data-t="${esc(w.de)}" aria-label="Listen">🔊</button></div>
    <div class="hint">🗣 ${esc(w.hint || "")}${S.settings.hindi && w.hintHi ? ` · <span class="hi">${esc(w.hintHi)}</span>` : ""}</div>
    ${soundTip(w)}${clues ? `<div class="clues">${clues}</div>` : ""}
    ${senses ? "" : `<div class="en">${esc(w.en)}</div>`}
    ${senses ? senses.map((m, i) => `<div class="sense"><div class="en">${i + 1}. ${esc(m)}</div>${exRow(w.ex[i])}</div>`).join("") : firstEx}
    ${moreParts.length ? `<details class="wmore"><summary>${moreLbl} ▾</summary>${moreParts.join("")}</details>` : ""}
  </div>`;
}
// feedback taha-4ac0 "no audio plays": when the phone blocks autoplay, make the 🔊 button pulse and say so (it used to fail silently)
const audioHint = msg => {
  const b = document.querySelector(".lesson-body .spk.xl"); if (!b || b.classList.contains("nudge")) return;
  b.classList.add("nudge"); b.insertAdjacentHTML("afterend", `<div class="muted small nudge-t" style="text-align:center;margin-top:6px">${msg}</div>`);
};
window.addEventListener("a1:audio-blocked", () => audioHint("Tap 🔊 to hear it"));
window.addEventListener("a1:audio-failed", e => audioHint(e.detail && e.detail.offline ? "No sound: you are offline. Connect to hear it." : "Couldn't load the sound. Tap 🔊 to try again."));
// the clips this lesson will play (words, their first examples, phrases, sentences), for audio.js prefetch()
function clipIds(steps) {
  const out = new Set(), add = x => { if (x && x.a) out.add(x.a); };
  for (const s of steps) { add(s.w); add(s.p); add(s.ex); add(s.q); if (s.q && s.q.ma) out.add(s.q.ma); (s.ws || []).forEach(add); (s.words || []).forEach(add); if (s.w) (s.w.ex || []).slice(0, 4).forEach(add); }
  return [...out];
}
// 🐢 the same clip, slowly (feedback ali1-3772). wireSpeakers reads data-slow.
const slowBtn = (a, de, cls = "") => `<button type="button" class="spk sm slow ${cls}" data-slow data-a="${a || ""}" data-t="${esc(de)}" aria-label="Hear it slowly" title="Slowly">🐢</button>`;
export function wireSpeakers(root) {
  root.querySelectorAll("[data-a],[data-t]").forEach(b => {
    if (b.tagName !== "BUTTON") return;
    b.onclick = e => { e.stopPropagation(); play(b.dataset.a, b.dataset.t, b.hasAttribute("data-slow")); };
  });
}

// ---------- step builders ----------
const st = {
  intro: w => ({ t: "intro", w }),
  de_en: w => ({ t: "mc", w, dir: "de_en" }),
  en_de: w => ({ t: "mc", w, dir: "en_de" }),
  listen: w => ({ t: "listen", w }),
  hear: w => ({ t: "listen", w, mean: true }),   // hear the word, choose the meaning
  type: w => ({ t: "type", w }),
  gender: w => ({ t: "gender", w }),
};
function hardStep(w, i) {
  const opts = ["en_de"];
  if (w.a) opts.push("listen");
  if (w.type_ans) opts.push("type");
  if (canGender(w)) opts.push("gender");
  return st[opts[i % opts.length]](w);
}

// ---- sentences from the word list's examples ----
const TOKEN_OK = { test: x => L.letters.test(x) };
const tokens = de => de.replace(/[.,!?]/g, " ").split(/\s+/).filter(Boolean);
function sentenceFor(w, maxTok = 8) {
  const ok = (w.ex || []).filter(e => TOKEN_OK.test(e.de) && !/[()…=/]/.test(e.de) && tokens(e.de).length >= 3 && tokens(e.de).length <= maxTok);
  return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
}
const coreWord = w => nounOnly(w).replace(/\s*\(.*$/, "").trim();
function clozeFor(w, ctx) {
  const core = coreWord(w);
  if (!core || /\s|\//.test(core)) return null;
  const ex = (w.ex || []).filter(e => TOKEN_OK.test(e.de) && tokens(e.de).some(t => t.toLowerCase() === core.toLowerCase()) && tokens(e.de).length <= 10
    && sentFair(e.de, ctx, tokens(e.de).findIndex(t => t.toLowerCase() === core.toLowerCase())));
  if (!ex.length) return null;
  const e = ex[Math.floor(Math.random() * ex.length)];
  const others = [];
  for (const x of shuffle(C.content.words)) {
    if (others.length >= 3) break;
    const c = coreWord(x);
    if (x.id === w.id || x.type !== w.type || /\s|\//.test(c) || !c || overlaps(x.en, w.en) || others.includes(c) || c.toLowerCase() === core.toLowerCase()) continue;
    if (tokens(e.de).some(t => t.toLowerCase() === c.toLowerCase())) continue;
    others.push(c);
  }
  return others.length >= 2 ? { t: "cloze", w, ex: e, ans: tokens(e.de).find(t => t.toLowerCase() === core.toLowerCase()), opts: [core, ...others] } : null;
}
// does a sentence token belong to this word? exact core, or same stem for inflected forms (dauern → dauert)
function tokenIs(tok, w) {
  const t = tok.toLowerCase(), c = coreWord(w).toLowerCase();
  if (!c || /\s|\//.test(c)) return false;
  if (t === c) return true;
  const stem = c.replace(/(en|er|e|n)$/, "");
  return stem.length >= 3 && t.length >= 3 && (t.startsWith(stem) && t.length - stem.length <= 3);
}
// ---- fair sentences (feedback fa5e, 11-27): only words the learner has met ----
// ctx = { known: words met (this part so far + learned), gt: tokens taught by grammar chapters before this lesson }.
// Without a fairness profile (L.fair, e.g. French for now) every sentence counts as fair, as before.
const altCores = w => [w.de, ...String(w.de).split(/\s*\/\s*/)].map(x => coreWord({ de: x })).filter(c => c && !/\s|\//.test(c));
function wordHas(t, w) {
  if (tokenIs(t, w) || altCores(w).some(c => tokenIs(t, { de: c }))) return true;
  const low = t.toLowerCase();
  if (w.pl && String(w.pl).split(/\s*\/\s*/).some(p => coreWord({ de: p.replace(/\(.*?\)/g, "").trim() }).toLowerCase() === low)) return true;
  const m = String(w.de).match(/\(([^)]*)\)/);                       // "viel (viele)", "mein (meine)"
  return !!m && m[1].split(",").some(x => tokenIs(t, { de: x.trim() }));
}
function tokFair(t, ctx) {
  const F = L.fair; if (!F || !ctx) return true;
  const low = t.toLowerCase();
  if (ctx.gt.has(t) || ctx.gt.has(low) || F.always.includes(t) || F.always.includes(low) || F.names.includes(t) || /^\d/.test(t)) return true;
  const lem = F.forms[t] || F.forms[low];
  if (lem) return ctx.gt.has(lem) || ctx.gt.has(lem.toLowerCase()) || ctx.known.some(k => tokenIs(lem, k) || coreWord(k).toLowerCase() === lem.toLowerCase());
  return ctx.known.some(k => wordHas(t, k));
}
const sentFair = (de, ctx, skip = -1) => tokens(de).every((t, i) => i === skip || tokFair(t, ctx));
/** tokens taught by the grammar chapters that come before this item on the path */
function gramTokens(item) {
  const F = L.fair, out = new Set(); if (!F || !C.content.path) return out;
  const gm = C.content.ordered && F.grammarLos ? F.grammarLos : F.grammar;
  for (const it of C.content.path) {
    if (item && it.id === item.id) break;
    const g = it.kind === "grammar" && gm[it.id];
    if (g) g.split(" ").forEach(x => { out.add(x); out.add(x.toLowerCase()); });
  }
  return out;
}
// The English to translate: own look (tagged, lighter) so it isn't confused with the title or the German
function enPrompt(en, hint = "", html = "") {
  return `<div class="en-prompt"><span class="en-tag">English</span><div class="en-text">${html || phone(esc(en))}</div>${hint ? `<div class="muted small" style="margin-top:6px">${phone(hint)}</div>` : ""}</div>`;
}
// 📞 in front of "on the phone" so phone-only phrases stand out (feedback 11-20)
export const phone = html => String(html).replace(/(\(?)on the phone/i, "$1📞 on the phone");
// Build the sentence: only words the learner knows (this part's words + already learned ones) become tiles;
// everything else is pre-filled so they are never asked to place words they haven't met.
function buildFor(w, pool, ctx) {
  const known = [...new Map([...pool, ...Object.keys((S && S.words) || {}).map(id => C.word[id]).filter(Boolean)].map(x => [x.id, x])).values()];
  const cands = (w.ex || []).filter(e => TOKEN_OK.test(e.de) && !/[()…=/]/.test(e.de) && tokens(e.de).length >= 3 && tokens(e.de).length <= 10 && sentFair(e.de, ctx));
  for (const e of shuffle(cands)) {
    const toks = tokens(e.de);
    const ti = toks.findIndex(t => tokenIs(t, w));
    if (ti < 0) continue; // the lesson word must be one of the blanks
    const slots = toks.map((t, i) => ({ tok: t, blank: i === ti || t.toLowerCase() === toks[ti].toLowerCase() || (known.some(k => k.id !== w.id && tokenIs(t, k)) && t.length > 2) }));
    const blanks = slots.filter(x => x.blank).map(x => x.tok);
    if (blanks.length > 4) slots.forEach((x, i) => { if (x.blank && i !== ti && slots.filter(y => y.blank).length > 4) x.blank = false; });
    const low = new Set(toks.map(t => t.toLowerCase()));
    const extra = [];
    for (const k of shuffle(known)) {
      if (extra.length >= 2) break;
      const c = coreWord(k);
      if (!c || /\s|\//.test(c) || k.id === w.id || low.has(c.toLowerCase()) || extra.includes(c) || overlaps(k.en, w.en)) continue;
      extra.push(c);
    }
    const ans = slots.filter(x => x.blank).map(x => x.tok);
    return { t: "build", w, ex: e, slots, ans, tiles: shuffle([...ans, ...extra]) };
  }
  return null;
}
// ---- "Say it in German": the learner gets a situation (English) and produces the whole phrase ----
// Stage 0 (new phrase): word bubbles. Once they've got it right: a mix of bubbles and typing it out,
// with typing more likely the more often they've succeeded (S.say[phrase] = successes).
const isSentence = x => /^[\p{Lu}0-9]/u.test(x) && /[.!?]$/.test(x);
export function sayItems(p) {
  if (/[…()=]/.test(p.de)) return [];
  const de = p.de.split(/\s+\/\s+/), notes = [...p.en.matchAll(/\(([^)]*)\)/g)].map(m => m[1]);
  const en = p.en.replace(/\s*\([^)]*\)/g, "").trim().split(/\s+\/\s+/);
  if (!de.every(isSentence)) return [];
  let out;
  if (de.length > 1 && en.length === de.length) out = de.map((d, i) => ({ de: d, en: en[i], answers: [d] }));
  else if (en.length === 1) out = [{ de: de[0], en: en[0], answers: de }];
  else return [];
  return out.filter(x => TOKEN_OK.test(x.de) && tokens(x.de).length >= 2 && tokens(x.de).length <= 10)
    .map(x => ({ ...x, note: notes.join("; "), ctx: p.grp || "", a: de.length === 1 ? p.a : null }));
}
export function sayStep(p, pool, { forceTiles = false, forceType = false } = {}) {
  const its = sayItems(p); if (!its.length) return null;
  const it = its[Math.floor(Math.random() * its.length)];
  const n = ((S && S.say) || {})[it.de] || 0;
  const mode = forceType ? "type" : forceTiles || n === 0 ? "tiles" : Math.random() < Math.min(0.65, 0.35 + 0.1 * n) ? "type" : "tiles";
  const toks = tokens(it.de), have = new Set(toks.map(norm)), extra = [];
  const want = toks.length <= 3 ? 2 : 3;
  for (const q of shuffle(pool)) {
    for (const t of shuffle(tokens(q.de.replace(/[…()=/]/g, " ")))) {
      if (extra.length >= want) break;
      if (t.length > 1 && !have.has(norm(t)) && !extra.some(e => norm(e) === norm(t))) extra.push(t);
    }
    if (extra.length >= want) break;
  }
  // the same English in another register ("How are you?" polite vs friends): if they build that one, say so
  const bare = e => e.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase();
  const sibs = pool.filter(q => q !== p && bare(q.en) === bare(p.en)).flatMap(sayItems).filter(x => norm(x.de) !== norm(it.de)).map(x => ({ de: x.de, note: x.note }));
  return { t: "say", ...it, mode, key: "s:" + it.de, tiles: shuffle([...toks, ...extra]), sibs };
}
// Long phrase, first time: most words are already in place; the learner fills only 2-3 key words.
export function guidedSayStep(p, pool) {
  const its = sayItems(p).filter(x => tokens(x.de).length > 5); if (!its.length) return null;
  const it = its[Math.floor(Math.random() * its.length)], toks = tokens(it.de);
  const k = Math.min(3, toks.length - 3), seen = new Set(), pickIdx = [];
  for (const i of toks.map((t, i) => i).sort((a, b) => toks[b].length - toks[a].length)) {
    const low = toks[i].toLowerCase();
    if (pickIdx.length >= k) break;
    if (seen.has(low)) continue;
    seen.add(low); pickIdx.push(i);
  }
  const blanks = new Set(pickIdx), slots = toks.map((t, i) => ({ tok: t, blank: blanks.has(i) }));
  const ans = slots.filter(x => x.blank).map(x => x.tok), have = new Set(toks.map(norm)), extra = [];
  for (const q of shuffle(pool)) {
    for (const t of tokens(q.de.replace(/[…()=/]/g, " "))) {
      if (extra.length >= 2) break;
      if (t.length > 2 && !have.has(norm(t)) && !extra.some(e => norm(e) === norm(t))) extra.push(t);
    }
    if (extra.length >= 2) break;
  }
  return { t: "build", ex: { de: it.de, en: it.en, a: it.a }, slots, ans, tiles: shuffle([...ans, ...extra]), sayDe: it.de };
}
function checkSay(input, answers) {
  const x = norm(input);
  if (!x) return { ok: false };
  for (const a of answers) {
    const y = norm(a), spelled = germanSpelling(input, x, y, a, answers);
    if (spelled) return spelled;
    if (x === y) return { ok: true };
    if (L.fold && L.fold(x) === L.fold(y)) return { ok: true, note: "Watch the accents: " + a };
    // typo: swapped neighbour letters count as one edit; a long sentence may have 2 (feedback taha-2717)
    if (y.length >= 5 && osa(x, y) <= Math.max(1, Math.floor(y.length / 9)) && !endingOnly(x, y) && !(L.loose && wrongForm(x, y, a))) return { ok: true, note: "Small typo – correct: " + a };
  }
  return { ok: false };
}
// feedback taha-2c23: "spreche" for "sprechen" is a wrong ending (grammar), not a typo. A word that only lost or gained letters at its end is wrong.
function endingOnly(x, y) {
  const a = x.split(" "), b = y.split(" ");
  if (a.length !== b.length) return false;
  return a.some((t, i) => t !== b[i] && t.length >= 3 && b[i].length >= 3 && (b[i].startsWith(t) || t.startsWith(b[i])));
}
// ---- dictation and sentence translation (12-03, designs D1 and D3) ----
// edit distance where swapping two neighbouring letters costs 1 ("Indai" for "India"). Only used here: the old lev() above is
// also ported to Kotlin, so it stays as it is.
function osa(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Dictation: each word of 5 letters or more may have one wrong letter (right, amber). A short word must be exact.
// A wrong ending is grammar, not spelling, so it is wrong (feedback alex-e972).
function checkDict(input, answer) {
  const x = norm(input); if (!x) return { ok: false };
  const y = norm(answer);
  if (germanSpelling(input, x, y, answer)) return { ok: true, warn: true };
  if (x === y) return { ok: true };
  if (L.fold && L.fold(x) === L.fold(y)) return { ok: true, warn: true };
  const a = x.split(" "), b = y.split(" ");
  if (a.length === b.length && a.every((t, i) => t === b[i] || slip(t, b[i])) && !(L.loose && wrongForm(x, y, answer))) return { ok: true, warn: true };
  return { ok: false };
}
// every word is close enough to be a spelling slip: still wrong, but the screen says it is the spelling
function nearly(input, answer) {
  const x = norm(input), y = norm(answer);
  if (!x || !y) return false;
  if (L.fold && L.fold(x) === L.fold(y)) return true;
  if (osa(x, y) <= Math.max(1, Math.min(2, Math.floor(y.length / 5)))) return true;
  const a = x.split(" "), b = y.split(" ");
  return a.length === b.length && a.every((t, i) => osa(t, b[i]) <= Math.max(1, Math.floor(b[i].length / 4)));
}
// one spelling slip in a word. The last two letters are the ending and must be right; swapped letters are still a slip.
function slip(t, w) {
  if (w.length < 5 || osa(t, w) > 1) return false;
  return t.slice(-2) === w.slice(-2) || [...t].sort().join("") === [...w].sort().join("");
}
// the correct sentence with the letters you missed or changed marked (punctuation is not marked)
function diffHTML(correct, got) {
  const a = [...String(correct).normalize("NFC")], b = [...String(got).normalize("NFC")];
  const la = a.map(c => c.toLowerCase()), lb2 = b.map(c => c.toLowerCase()), n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = la[i] === lb2[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  let i = 0, j = 0, out = "";
  while (i < n) {
    if (j < m && la[i] === lb2[j]) { out += esc(a[i]); i++; j++; }
    else if (j < m && d[i][j + 1] > d[i + 1][j]) j++;
    else { out += /[\s.,!?;:]/.test(a[i]) ? esc(a[i]) : `<mark class="dk">${esc(a[i])}</mark>`; i++; }
  }
  return out;
}
// English answers: contractions are expanded, punctuation and case ignored, a / an / the may be missing, a small typo is allowed
const CONTR = [[/\bi'm\b/g, "i am"], [/\bit's\b/g, "it is"], [/\bhe's\b/g, "he is"], [/\bshe's\b/g, "she is"], [/\bthat's\b/g, "that is"], [/\bthere's\b/g, "there is"],
  [/\bwhat's\b/g, "what is"], [/\bwhere's\b/g, "where is"], [/\bwho's\b/g, "who is"], [/\bwe're\b/g, "we are"], [/\byou're\b/g, "you are"], [/\bthey're\b/g, "they are"],
  [/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"], [/\bisn't\b/g, "is not"], [/\bcan't\b/g, "cannot"], [/\bcan not\b/g, "cannot"], [/\bi'd\b/g, "i would"], [/\bi'll\b/g, "i will"], [/\blet's\b/g, "let us"],
  [/\bthank you\b/g, "thanks"], [/\b(cell|mobile) phone\b/g, "mobile"], [/\b(tele)?phone number\b/g, "mobile number"], [/\b(ms|miss)\b/g, "mrs"]];
const EN_NUM = Object.fromEntries("zero two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ").map((w, i) => [w, i ? i + 1 : 0])
  .concat("twenty thirty forty fifty sixty seventy eighty ninety".split(" ").map((w, i) => [w, 20 + 10 * i]), [["one", 1]]));
const EN_TENS = /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](one|two|three|four|five|six|seven|eight|nine))?\b/g;
const EN_ONES = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen)\b/g;   // not "one": it is also a pronoun
export function normEn(s) {
  let t = String(s).toLowerCase().replace(/[’‘]/g, "'");
  for (const [r, v] of CONTR) t = t.replace(r, v);
  t = t.replace(/€\s*(\d+)/g, "$1 euros").replace(/(\d)\s*€/g, "$1 euros").replace(EN_TENS, (m, a, b) => String(EN_NUM[a] + (b ? EN_NUM[b] : 0))).replace(EN_ONES, m => String(EN_NUM[m]));   // "forty euros" = "40 euros"
  return t.replace(/[…‑–—.,!?;:"“”()]/g, " ").replace(/'/g, "").replace(/\s+/g, " ").trim();
}
const dropArt = t => t.replace(/\b(a|an|the)\b/g, " ").replace(/\s+/g, " ").trim();
export const enAnswers = en => [...new Set(String(en).replace(/\s*\([^)]*\)/g, "").split(/\s+\/\s+/).map(x => x.trim()).filter(Boolean))];
export function checkEn(input, answers) {
  const x = normEn(input); if (!x) return { ok: false };
  const xAlt = x.replace(/\b(good|well)\b/g, "fine");
  for (const a of answers) {
    const y = normEn(a);
    if (x === y || dropArt(x) === dropArt(y) || xAlt === y || dropArt(xAlt) === dropArt(y)) return { ok: true };
    if (y.length >= 5 && osa(x, y) <= Math.max(1, Math.floor(y.length / 12))) return { ok: true, warn: true, note: "Small typo – correct: " + a };
  }
  return { ok: false };
}
function matchStep(ws) {
  const mws = [];
  for (const x of shuffle(ws)) if (mws.length < 5 && !mws.some(o => overlaps(o.en, x.en) || baseDe(o.de) === baseDe(x.de))) mws.push(x);
  return mws.length >= 3 ? { t: "match", ws: mws } : null;
}
// ---- sentence-led lessons (Duolingo review 11-24): meet a word → use it in sentences → say a whole sentence ----
// A sentence is fair to ask for when every token belongs to a word the learner has met or is learning in this part.
const knownList = ws => [...new Map([...ws, ...Object.keys((S && S.words) || {}).map(id => C.word[id]).filter(Boolean)].map(x => [x.id, x])).values()];
function fairSentence(w, ws, { min = 3, max = 8 } = {}, ctx = null) {
  const known = knownList(ws);
  const ok = (w.ex || []).filter(e => TOKEN_OK.test(e.de) && !/[()…=/]/.test(e.de) && tokens(e.de).length >= min && tokens(e.de).length <= max
    && (L.fair && ctx ? sentFair(e.de, ctx) : tokens(e.de).every(t => known.some(k => tokenIs(t, k)))));
  return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
}
// hear a whole sentence, choose what it means
function slistenFor(w, ctx) {
  const e = shuffle((w.ex || []).filter(x => x.a && TOKEN_OK.test(x.de) && !/[()…=/]/.test(x.de) && tokens(x.de).length >= 3 && tokens(x.de).length <= 9 && sentFair(x.de, ctx)))[0];
  if (!e) return null;
  const pool = [];
  for (const x of shuffle(C.content.words)) {
    if (pool.length >= 3) break;
    const o = (x.ex || []).find(y => y.en && y.en !== e.en && !/[()=]/.test(y.en) && Math.abs(y.en.length - e.en.length) < 25);
    if (x.id !== w.id && o && !pool.includes(o.en) && !overlaps(x.en, w.en)) pool.push(o.en);
  }
  return pool.length >= 2 ? { t: "slisten", w, ex: e, opts: [e.en, ...pool], key: "sl:" + e.de } : null;
}
// Teaching cards: at most one after each new word, so they do not pile up before the first question (feedback mazhar-b25b).
// A card that has to wait goes after a later word. The last word takes all cards that are left.
function cardSpreader(notes, steps) {
  const wait = [];
  return (w, startAt, last) => {
    notes.filter(n => (n.at === "start" ? w.id === startAt : n.at === w.id)).forEach(n => wait.push(...n.cards));
    wait.splice(0, last ? wait.length : 1).forEach(c => steps.push({ t: "note", c }));
  };
}
// One part (4 words): MEET each word (card + instant check + a sentence from the words before it) → USE (pairs, gap-fills,
// a sentence to hear) → SAY IT (hard stretch, easy to hard, ending with a whole sentence from English: tiles, later typed).
export function vocabBitSteps(item, bit) {
  const ids = bitsOf(item)[bit], ws = ids.map(id => C.word[id]);
  const steps = [], add = (ph, x) => x && steps.push({ ...x, ph });
  const notes = (item.notes || []).filter(n => (n.at === "start" ? bit === 0 : ids.includes(n.at)));
  // a teaching card comes right after the card of the word it explains (feedback 3b12: introduce the word first);
  // "start" cards (e.g. der/die/das in Lesson 1) come after the first noun of the first part
  const startAt = (ws.find(w => w.g) || ws[0] || {}).id, nextCard = cardSpreader(notes, steps);
  const gt = gramTokens(item), learned = knownList([]), ctxAt = k => ({ known: [...learned, ...ws.slice(0, k + 1)], gt }), ctxAll = ctxAt(ws.length - 1);
  ws.forEach((w, i) => {
    add("Meet", st.intro(w));
    nextCard(w, startAt, i === ws.length - 1);
    add("Meet", i % 2 ? st.en_de(w) : st.de_en(w));
    if (i >= 1) {                                          // mix with an earlier word of this part, in a sentence where possible
      const prev = ws[Math.floor(Math.random() * i)];
      add("Meet", (Math.random() < 0.6 && slistenFor(prev, ctxAt(i))) || (canGender(prev) ? st.gender(prev) : st.en_de(prev)));
    }
  });
  add("Use it", matchStep(ws));
  const cl = shuffle(ws).map(w => clozeFor(w, ctxAll)).filter(Boolean);
  cl.slice(0, 2).forEach(x => add("Use it", x));
  add("Use it", shuffle(ws).map(w => slistenFor(w, ctxAll)).find(Boolean));
  // hard stretch: single-word recall first, then sentences from tiles, last a whole sentence from English
  shuffle(ws).slice(0, 2).forEach((w, i) => add("Say it", hardStep(w, i + Math.floor(Math.random() * 4))));
  const bs = shuffle(ws).map(w => buildFor(w, ws, ctxAll)).filter(Boolean);
  bs.slice(0, 2).forEach(x => add("Say it", x));
  // the closing sentence: from this part's words (excluding sentences already used in Use it / Build); else from an older word
  // that the learner has not produced yet (feedback 12-01, taha-f21c, taha-c0df). Two-speaker lines are never typed.
  let cap = null;
  const usedDe = new Set([...cl.slice(0, 2), ...bs.slice(0, 2)].map(x => x && x.ex && x.ex.de).filter(Boolean));
  const said = (S && S.say) || {}, pool = ws.flatMap(x => x.ex || []).filter(x => x.de && x.en);
  for (const w of [...shuffle(ws), ...shuffle(knownList(ws).filter(k => !ws.includes(k))).slice(0, 40)]) {
    const ex = (w.ex || []).filter(x => !/\s[–—-]\s/.test(x.de) && !usedDe.has(x.de) && (ws.includes(w) || !said[x.de]));
    const e = fairSentence({ ...w, ex }, ws, undefined, ctxAll);
    // a new sentence comes as word tiles; it is typed only after the learner built it one time (feedback alex-a47a)
    const sy = e && sayStep({ de: e.de, en: e.en, a: e.a }, pool, { forceType: !!said[e.de] });
    if (sy) { cap = { ...sy, w }; break; }
  }
  if (cap) add("Say it", cap); else { const g = shuffle(ws).map(w => buildFor(w, ws, ctxAll)).filter(x => x && !bs.slice(0, 2).includes(x))[0]; if (g) add("Say it", g); }
  return steps;
}
/** One part (4 words) with patterns: about half of the answers are written, built or said. Meet (card + check) → Rule
 *  (a gap, a sentence to hear, two pattern questions) → Say it (a frame, typing, a sentence, aloud). A word that is marked
 *  `later` is only understood here; its recall review makes it a speaking word. */
export function patternBitSteps(item, bit) {
  const ids = bitsOf(item)[bit], ws = ids.map(id => C.word[id]), steps = [], add = (ph, x) => x && steps.push({ ...x, ph });
  const notes = (item.notes || []).filter(n => (n.at === "start" ? bit === 0 : ids.includes(n.at))), startAt = (ws.find(w => w.g) || ws[0] || {}).id;
  const nextCard = cardSpreader(notes, steps);
  const ctx = { known: [...knownList([]), ...ws], gt: gramTokens(item) }, say = shuffle(ws.filter(w => !w.later)), front = say.length ? say : shuffle(ws);
  ws.forEach((w, i) => {
    add("Meet", st.intro(w));
    nextCard(w, startAt, i === ws.length - 1);
    add("Meet", i % 2 && !w.later ? st.en_de(w) : w.a && i === Math.min(2, ws.length - 1) ? st.hear(w) : st.de_en(w));
    if (i === 1 || i === 3) { const prev = ws[Math.floor(Math.random() * i)]; add("Meet", canGender(prev) ? st.gender(prev) : prev.a ? st.listen(prev) : st.en_de(prev)); }
  });
  const cl = shuffle(ws).map(w => clozeFor(w, ctx)).find(Boolean);
  add("Use it", cl);
  add("Use it", shuffle(ws).map(w => slistenFor(w, ctx)).find(Boolean));
  pt.forPart(item, bit).forEach(x => add("Pattern", x));
  const fr = pt.frameSentences(item).filter(f => sentFair(f.de, ctx)).slice(0, 4), pool = [...fr, ...ws.flatMap(x => x.ex || []).filter(x => x.de && x.en)];
  if (fr[0]) { add("Say it", sayStep(fr[0], pool)); pt.markFrame(fr[0].de); }
  front.filter(w => w.type_ans).slice(0, 2).forEach(w => add("Say it", st.type(w)));
  const b = front.map(w => buildFor(w, ws, ctx)).find(Boolean);
  add("Say it", b);
  add("Say it", spokenStep(front, fr, ctx));
  const said = (S && S.say) || {}, used = new Set([cl, b].map(x => x && x.ex && x.ex.de));
  for (const w of front) {
    const ex = (w.ex || []).filter(x => !/\s[–—-]\s/.test(x.de) && !used.has(x.de)), e = fairSentence({ ...w, ex }, ws, undefined, ctx);
    const sy = e && sayStep({ de: e.de, en: e.en, a: e.a }, pool, { forceType: !!said[e.de] });
    if (sy) { add("Say it", { ...sy, w }); break; }
  }
  add("Answer", askStep(item, bit));
  return steps;
}
export function vocabSteps(item) { return bitsOf(item).flatMap((_, i) => vocabBitSteps(item, i)); }
// Active recall: retrieve the answer before seeing it, then grade yourself (Again / Hard / Good / Easy).
// Two schedules per word (feedback taha-79e5): the recall card (English -> target language, or typing) and the
// recognition card (target language -> English) are due on their own dates. A word with both due gets both cards.
// The second card of such a word comes in the last part of the session: the first card shows the answer to the other.
export function reviewSteps(ids) {
  const first = [], second = [];
  for (const id of ids) {
    const w = C.word[id], st = S.words[id] || {};
    const rc = recallDue(st), rg = recogDue(st);
    const recall = () => ({ t: "recall", w, dir: w.type_ans && (st.reps || 0) >= 1 && Math.random() < 0.35 ? "type" : "en_de", sched: "recall" });
    const recog = () => ({ t: "recall", w, dir: "de_en", sched: "recog" });
    if (rc && rg) { first.push(recall()); second.push(recog()); }
    else if (rc) first.push(recall());
    else if (rg) first.push(recog());
    else first.push(w.a && Math.random() > 0.8 ? recog() : recall());   // extra practice: nothing is due
  }
  return [...shuffle(first), ...shuffle(second)];
}

// ---- mixed review (12-03, "more rigorous, more varied practice") ----
// The exercise depends on how well the word sits in the schedule being reviewed (reps; a lapsed word counts as 0):
//   weak (reps 0-1)  recall: pick the target word (mc)    recognition: pick the meaning (mc), or a pairs round for 3+ words
//   mid  (reps 2-3)  recall: type it                       recognition: hear it, pick the word
//   strong (reps 4+) the flip card with a self-grade, as before
// The app grades what it can see: clean = Good, typo / wrong article / pair mix-up = Hard, wrong = Again. "Easy" only comes from a flip card.
// Rule of thumb for the Kotlin core: reviewSteps() above is the old builder and stays as the golden-test reference.
const repsOf = (st, kind) => { const s = schedOf(st, kind); return s.lapsed ? 0 : (s.reps || 0); };
const levelOfReps = r => (r < 2 ? "weak" : r < 4 ? "mid" : "strong");
function gradeReview(id, g, kind) {
  if (!R.practice) gradeWord(id, g, kind);
  else if (g === 1 && !R.noSched) practiceMiss(id, kind);   // extra practice (nothing due): only a miss touches the schedule
  R.grades[g]++;
}
function mixedCard(w, st, kind) {
  const lv = levelOfReps(repsOf(st, kind)), key = `${w.id}:${kind}`;
  if (lv === "weak") return kind === "recall" ? { t: "mc", w, dir: "en_de", rv: kind, key } : { t: "mc", w, dir: "de_en", rv: kind, key };
  if (lv === "mid") {
    if (kind === "recall" && w.type_ans) return { t: "type", w, rv: kind, key };
    if (kind === "recog" && w.a) return { t: "listen", w, rv: kind, key };
  }
  return { t: "recall", w, dir: kind === "recog" ? "de_en" : w.type_ans && (st.reps || 0) >= 1 && Math.random() < 0.35 ? "type" : "en_de", sched: kind };
}
/** Review steps with varied types. `practice`: every word gets one card, the schedule that is weaker first. */
export function mixedReviewSteps(ids, { practice = false } = {}) {
  const items = [];                                        // { w, st, kind, late }: late = the second card of a word
  for (const id of ids) {
    const w = C.word[id], st = S.words[id] || {};
    if (!w) continue;
    const rc = recallDue(st), rg = recogDue(st);
    const weaker = (st.rg?.reps || 0) < (st.reps || 0) ? "recog" : "recall";
    if (practice) items.push({ w, st, kind: weaker });
    else if (rc && rg) {
      if (ids.length >= 8) items.push({ w, st, kind: weaker });
      else items.push({ w, st, kind: "recall" }, { w, st, kind: "recog", late: true });
    }
    else if (rc || rg) items.push({ w, st, kind: rc ? "recall" : "recog" });
    else items.push({ w, st, kind: w.a && Math.random() > 0.8 ? "recog" : "recall" });
  }
  // weak recognition cards of 3+ words become one pairs round (every word is graded by its own pair)
  const pairs = items.filter(x => x.kind === "recog" && !x.late && levelOfReps(repsOf(x.st, "recog")) === "weak").slice(0, 5);
  const ms = pairs.length >= 3 ? matchStep(pairs.map(x => x.w)) : null;
  const inMatch = ms ? new Set(ms.ws.map(x => x.id)) : new Set();
  const first = [], second = [];
  if (ms) first.push({ ...ms, rv: "recog" });
  for (const x of items) {
    if (ms && x.kind === "recog" && !x.late && inMatch.has(x.w.id)) continue;
    (x.late ? second : first).push(mixedCard(x.w, x.st, x.kind));
  }
  const f1 = shuffle(first), mid = Math.ceil(f1.length / 2);
  return [...f1.slice(0, mid), ...sentenceCards(ids, { max: practice ? (ids.length >= 8 ? 3 : 1) : ids.length >= 6 ? 2 : 1, practice }), ...f1.slice(mid), ...pluralCards(ids, { max: 2, practice }), ...groupCards(ids, { max: practice ? 2 : 1 }), ...shuffle(second)];
}
// "Write the plural" for nouns the learner knows well. Not graded for the schedule (it asks for a second form).
function pluralCards(ids, { max, practice }) {
  if (L.code !== "de" || (practice && pt.on() && !pt.learned("p14"))) return [];   // a test asks no plural before the plural pattern
  const cand = ids.map(id => C.word[id]).filter(w => w && /^die\s+/i.test(w.pl || "") && (practice || repsOf(S.words[w.id] || {}, "recall") >= 2));
  return shuffle(cand).slice(0, max).map(w => ({ t: "gq", label: "Write the plural", key: "pl:" + w.id, q: { q: `${w.de} (${w.en}). Plural, with "die":`, a: w.pl, strict: true } }));
}
// 1-3 sentence cards in the middle of a review or practice: dictation, German to English, put the words in order (D2),
// find the mistake (D5), English to German typed. The kinds rotate in a random order; a kind that cannot be built for a word is skipped.
// They are not graded for the schedule: a sentence tests more than one word. They count for accuracy and combo only.
function sentenceCards(ids, { max, practice, only }) {
  const ctx = { known: knownList([]), gt: gramTokens(null) };
  const cand = shuffle(ids.map(id => C.word[id]).filter(w => w && (practice || repsOf(S.words[w.id] || {}, "recall") >= 2)));
  const kinds = shuffle(only || ["dictate", "trans", "scramble", "errspot", "say"]), out = [], used = new Set();
  const hear = !(S.settings && (S.settings.noListen || S.settings.sound === false));
  const fair = (w, ex) => fairSentence({ ...w, ex }, [w], { min: 3, max: 9 }, ctx);
  for (const w of cand) {
    if (out.length >= max) break;
    const ex = (w.ex || []).filter(x => x.de && x.en && !used.has(x.de) && !/\s[–—-]\s/.test(x.de) && !/[()]/.test(x.en));   // no side notes in the English
    if (!ex.length) continue;
    for (let j = 0; j < kinds.length; j++) {
      const kind = kinds[(out.length + j) % kinds.length];
      let step = null, e = null;
      if (kind === "errspot") {
        for (const x of shuffle(ex)) { const m = fair(w, [x]) && artMistake(x.de); if (m) { e = x; step = { t: "errspot", w, ex: x, key: "x:" + x.de, ...m }; break; } }
      } else if ((e = fair(w, ex))) {
        step = kind === "dictate" ? (hear && e.a ? dictateStep(w, e) : null)
          : kind === "trans" ? { t: "trans", w, ex: e, key: "t:" + e.de }
          : kind === "scramble" ? scrambleStep(w, e, ex)
          : (() => { const sy = sayStep({ de: e.de, en: e.en, a: e.a }, ex, { forceType: true }); return sy && { ...sy, w }; })();
      }
      if (step) { used.add(e.de); out.push(step); break; }
    }
  }
  return out;
}
// D1 Dictation comes in two forms (feedback taha-dbf6, "seems limited"): type the whole sentence, or hear it and type only the
// missing words (the rest is on the screen). A sentence of 4+ words gets the gap form half of the time.
function dictateStep(w, e) {
  const toks = tokens(e.de), key = "d:" + e.de;
  if (toks.length < 4 || Math.random() < 0.5) return { t: "dictate", w, ex: e, key };
  const n = toks.length >= 7 ? 3 : 2, pick = new Set();
  const long = toks.map((t, i) => [t, i]).filter(([t, i]) => t.length > 2 && i > 0 || t.length > 3);   // skip tiny words and the capital first word when possible
  for (const [, i] of shuffle(long)) { if (pick.size >= n) break; pick.add(i); }
  if (pick.size < 2) return { t: "dictate", w, ex: e, key };
  return { t: "dictate", w, ex: e, key: key + "|gap", gap: [...pick].sort((a, b) => a - b) };
}
// D2 Put the words in order: the whole sentence as tiles plus up to two wrong tiles (a wrong-gender article when there is one).
function scrambleStep(w, e, pool) {
  const toks = tokens(e.de), have = new Set(toks.map(norm)), extra = [];
  const m = artMistake(e.de); if (m) extra.push(m.wrong);
  for (const q of shuffle(pool)) for (const t of shuffle(tokens(q.de))) {
    if (extra.length < 2 && t.length > 1 && !have.has(norm(t)) && !extra.some(x => norm(x) === norm(t))) extra.push(t);
  }
  return toks.length >= 3 ? { t: "scramble", w, ex: e, toks, tiles: shuffle([...toks, ...extra]), key: "u:" + e.de } : null;
}
// D5 Find the mistake. German only. The one mistake is an article that cannot go with the noun after it, whatever the case:
// "eine" before a masculine noun, "ein" before a feminine one, "die" before a neuter one. The sentence stays correct otherwise.
const GENDER_NAME = { m: "masculine", f: "feminine", n: "neuter" };
const DEF_OK = { m: ["der", "den", "dem"], f: ["die", "der"], n: ["das", "dem"] }, DEF_BAD = { m: ["die", "das"], f: ["das", "den", "dem"], n: ["die", "der", "den"] };
const IND_OK = { m: ["", "en", "em"], f: ["e", "er"], n: ["", "em"] }, IND_BAD = { m: ["e", "er"], f: ["", "en", "em"], n: ["e", "er", "en"] };
let nounMap = null, nounMapFor = null;
function nounGenders() {
  if (nounMap && nounMapFor === C.content) return nounMap;
  nounMapFor = C.content;
  nounMap = new Map();
  for (const w of C.content.words) {
    const m = (w.g === "m" || w.g === "f" || w.g === "n") && /^(der|die|das) ([^\s/()]+)$/.exec(w.de); if (!m) continue;
    const pl = String(w.pl || "").replace(/^(die)\s+/, "").trim();
    const key = m[2], prev = nounMap.get(key);
    nounMap.set(key, prev && prev.g !== w.g ? null : (pl === key ? null : { g: w.g, art: m[1] }));   // two genders, or plural = singular ("die Lehrer"): not safe
  }
  return nounMap;
}
function artMistake(de) {
  if (L.code !== "de") return null;
  const toks = de.split(/\s+/), nm = nounGenders(), cands = [];
  for (let i = 0; i < toks.length - 1; i++) {
    const bare = toks[i].replace(/[.,!?]/g, ""), noun = toks[i + 1].replace(/[.,!?]/g, ""), n = nm.get(noun);
    if (!n || !TOKEN_OK.test(bare)) continue;
    const low = bare.toLowerCase(), cap = bare[0] !== low[0], fix = x => (cap ? x[0].toUpperCase() + x.slice(1) : x);
    let right = null, bad = [];
    if (DEF_OK[n.g].includes(low)) { right = low; bad = DEF_BAD[n.g]; }
    else {
      const m = /^(k|m|d|s)?ein(e|en|em|er)?$/.exec(low);
      if (m && IND_OK[n.g].includes(m[2] || "")) { const stem = (m[1] || "") + "ein"; right = low; bad = IND_BAD[n.g].map(x => stem + x); }
    }
    if (right) cands.push({ i, right: bare, bad: bad.map(fix), noun, n });
  }
  if (!cands.length) return null;
  const c = shuffle(cands)[0], wrong = shuffle(c.bad)[0];
  const opts = shuffle([c.right, ...shuffle(c.bad).slice(0, 2)]);
  const tip = `${esc(c.noun)} is ${GENDER_NAME[c.n.g]} (${c.n.art} ${esc(c.noun)}), so the article is <b>${esc(c.right.toLowerCase())}</b>.`;
  return { i: c.i, wrong, right: c.right, opts, tip, toks: toks.map((t, k) => k === c.i ? t.replace(c.right, wrong) : t) };
}

// ---- D7 regular verb drill (12-03) ----
// Cards about a group of words, not one word. Not graded for the schedule. They use learned words only.
// (The odd-one-out card was removed 12-05, feedback taha-091c and a92e.)
function groupCards(ids, { max, only }) {
  const anchors = ids.map(id => C.word[id]).filter(Boolean);
  const all = { conj: () => conjStep(anchors) };
  const makers = shuffle((only || ["conj"]).map(k => all[k])), out = [];
  if (!only) { for (const mk of makers) { if (out.length >= max) break; const st = mk(); if (st) out.push(st); } return out; }
  // a chosen type: several cards of it, never the same card twice (tries a few times, then stops)
  for (let i = 0, miss = 0; out.length < max && miss < 6; i++) {
    let st = makers[i % makers.length]();
    // the card must use a word of the chosen focus (the odd words and the other three may come from anywhere)
    if (st && !(st.words ? st.words.some(w => anchors.includes(w)) : anchors.includes(st.w))) st = null;
    const fresh = st && !out.some(o => o.key === st.key);
    if (fresh) { out.push(st); miss = 0; } else miss++;
  }
  return out;
}
// D7 Regular verbs, present tense: the ending for each person. Only verbs that follow the pattern with no change:
// an infinitive in -en, labelled "regular" only, whose stem does not end in t, d, s, ß, x, z or a consonant + m/n (arbeiten, öffnen).
const CONJ = [["ich", "e"], ["du", "st"], ["er, sie (she), es", "t"], ["wir", "en"], ["ihr", "t"], ["sie (they), Sie", "en"]];
const CONJ_ENDS = ["e", "st", "t", "en"];
const CONJ_TIP = { ich: "<b>ich</b> always ends in <b>-e</b>.", du: "<b>du</b> always ends in <b>-st</b>.", "er, sie (she), es": "<b>er, sie, es</b> end in <b>-t</b>.",
  wir: "<b>wir</b> ends in <b>-en</b>, like the infinitive.", ihr: "<b>ihr</b> always ends in <b>-t</b>. Only <b>wir</b> and <b>sie, Sie</b> end in -en.", "sie (they), Sie": "<b>sie, Sie</b> (they, you formal) end in <b>-en</b>, like the infinitive." };
const regularVerb = w => w.type === "verb" && /^[a-zäöüß]{3,}en$/.test(w.de) && (w.labels || []).join() === "regular" && !/([tdsßxz]|[bcdfgkmnpqvw][mn])$/.test(w.de.slice(0, -2));
export const isRegularVerb = regularVerb;
function conjStep(anchors) {
  if (L.code !== "de") return null;
  const known = knownList([]).filter(regularVerb), w = shuffle(anchors.filter(regularVerb))[0] || shuffle(known)[0];
  return w ? { t: "conj", w, key: "v:" + w.id } : null;
}

// ---------- runner ----------
let R = null; // current run
const RUN_KEY = "a1.lessonRun";
const view = () => document.getElementById("view");

function saveRun() {
  if (!R || !USER || !COURSE || !R.meta) return;
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify({
      user: USER, course: COURSE, title: R.title, kind: R.kind, practice: R.practice, noSched: R.noSched, toCaller: R.toCaller,
      meta: R.meta, i: R.i, done: R.done, total: R.total, mainTotal: R.mainTotal, right: R.right, answered: R.answered,
      gramRight: R.gramRight || 0, gramTotal: R.gramTotal || 0, retryIntro: !!R.retryIntro, past: (R.past || []).slice(-10),
      wrongIds: [...R.wrongIds], retried: [...R.retried], firstTry: R.firstTry, grades: R.grades,
      combo: R.combo, best: R.best, words: [...R.words], say: R.say || {}, steps: R.steps, t0: R.t0, noListen: !!R.noListen,
    }));
  } catch { /* storage full or blocked */ }
}
function clearRun() { try { localStorage.removeItem(RUN_KEY); } catch { /* ignore */ } }
function finishFor(meta) {
  if (!meta) return () => 0;
  if (meta.fn === "vocab") {
    const it = C.item[meta.id];
    return it ? vocabFinish(it, meta.bit) : null;
  }
  if (meta.fn === "phrases") {
    const sec = C.phrases[meta.secId], it = meta.id ? C.item[meta.id] : null;
    return sec ? phrasesFinish(sec, it, meta.bit) : null;
  }
  if (meta.fn === "grammar") {
    const g = C.grammar[meta.gid], it = meta.id ? C.item[meta.id] : null;
    return g ? grammarFinish(g, it) : null;
  }
  if (meta.fn === "pattern") { const it = C.item[meta.id]; return it ? patternFinish(it) : null; }
  if (meta.fn === "speak") return speakFinish();
  if (meta.fn === "review") return reviewFinish(meta.ids || []);
  if (meta.fn === "added") return addedFinish(meta.ids || []);
  if (meta.fn === "practice") return practiceFinish();
  return () => 0;
}
/** A part or review that was left open: {title, at, of}, or null. Today offers it, so a closed app does not lose the work. */
export function savedRun() {
  if (R || !USER || !COURSE) return null;
  let d = null;
  try { d = JSON.parse(localStorage.getItem(RUN_KEY) || "null"); } catch { return null; }
  if (!d || d.user !== USER || d.course !== COURSE || !Array.isArray(d.steps) || d.i >= d.steps.length || !d.i || !finishFor(d.meta)) return null;
  return { title: d.title, at: d.i, of: d.mainTotal || d.total };
}
export const dropSavedRun = clearRun;
/** Restore an interrupted lesson after a mid-lesson reload or tab kill (if same learner & course). */
export function restoreLesson() {
  if (R || !USER || !COURSE) return false;
  let d = null;
  try { d = JSON.parse(localStorage.getItem(RUN_KEY) || "null"); } catch { return false; }
  if (!d || d.user !== USER || d.course !== COURSE || !Array.isArray(d.steps) || d.i >= d.steps.length) { clearRun(); return false; }
  const onFinish = finishFor(d.meta);
  if (!onFinish) { clearRun(); return false; }
  const steps = d.steps.map(s => (s.w && s.w.id && C.word[s.w.id] ? { ...s, w: C.word[s.w.id] } : s));
  document.body.classList.add("in-lesson");
  document.body.classList.remove("home-page");
  R = { title: d.title, steps, i: d.i, done: d.done, total: d.total, mainTotal: d.mainTotal || steps.filter(x => !x.retry).length || d.total, right: d.right, answered: d.answered,
    gramRight: d.gramRight || 0, gramTotal: d.gramTotal || 0, retryIntro: !!d.retryIntro, past: Array.isArray(d.past) ? d.past : [],
    wrongIds: new Set(d.wrongIds || []), retried: new Set(d.retried || []), firstTry: d.firstTry || {},
    grades: d.grades || [0, 0, 0, 0, 0], combo: d.combo || 0, best: d.best || 0, words: new Set(d.words || []),
    say: d.say || {}, kind: d.kind, onFinish, practice: !!d.practice, noSched: !!d.noSched, toCaller: !!d.toCaller,
    t0: d.t0 || Date.now(), noListen: !!d.noListen, meta: d.meta };
  render();
  return true;
}

export function runLesson({ title, steps, kind, onFinish, practice, noSched, toCaller, meta = null }) {
  document.body.classList.add("in-lesson");
  document.body.classList.remove("home-page");   // route() returns early for #/lesson and left it on (feedback taha-dcc4: particles during lessons)
  if (location.hash !== "#/lesson") history.pushState(null, "", "#/lesson");
  prefetch(clipIds(steps));   // fire and forget
  R = { title, steps: [...steps], i: 0, done: 0, total: steps.length, mainTotal: steps.length, right: 0, answered: 0, gramRight: 0, gramTotal: 0, wrongIds: new Set(),
        retried: new Set(), firstTry: {}, grades: [0, 0, 0, 0, 0], combo: 0, best: 0, words: new Set(), kind, onFinish, practice: !!practice, noSched: !!noSched, toCaller: !!toCaller, t0: Date.now(), meta };
  saveRun();
  render();
}
export function abortLesson() { ct.stop(); if (R && R.cleanup) R.cleanup(); stopAudio(); R = null; clearRun(); document.body.classList.remove("in-lesson"); }
export const inLesson = () => !!R;
/** close the lesson screen. toCaller: go back to the page that started the lesson, else go home */
function leaveLesson(toCaller) {
  document.body.classList.remove("in-lesson");
  if (toCaller) history.back();   // removes the #/lesson entry, so the phone's back button stays right
  else location.hash = "#/today";
}
// Snapshot of the current exercise for bug reports (no answers needed, just what was on screen).
export function lessonDebug() {
  if (!R) return null;
  const s = R.steps[R.i] || {};
  const item = s.w ? { id: s.w.id, de: s.w.de, en: s.w.en } : s.p ? { de: s.p.de, en: s.p.en } : s.de ? { de: s.de, en: s.en } : s.q ? { q: s.q.q || s.q.de } : null;
  return { title: R.title, kind: R.kind, step: R.i + 1, of: R.total, type: s.t, mode: s.mode || s.dir || null, retry: !!s.retry, item, right: R.right, answered: R.answered };
}

function header() {
  const mTotal = R.mainTotal || R.total;
  const pct = Math.min(100, 100 * Math.min(R.done, mTotal) / Math.max(1, mTotal));
  const cb = R.combo >= 5 ? "c5" : R.combo >= 3 ? "c3" : ""; // the bar goes gold at 3 in a row, orange at 5+
  return `<div class="lesson-top">${R.combo >= 3 ? `<span class="combo-l ${cb}">COMBO ×${R.combo}</span>` : ""}<button class="x" id="quit" aria-label="Close">✕</button>${R.past && R.past.length ? `<button class="x lback" id="lback" aria-label="Previous cards" title="Previous cards">‹</button>` : ""}<div class="bar ${cb}"><div style="width:${pct}%"></div></div><button class="aa" data-aa aria-label="Text size" title="Text size"><span class="aa-s">A</span><span class="aa-l">A</span></button></div>`;
}

function render() {
  ct.stop();     // the previous step's visit ends here (also before the retry intro screen)
  if (!R) return;
  stopAudio(); // the previous exercise's clip must not carry over
  const s = R.steps[R.i];
  if (!s) return finish();
  const v = view();
  if (s.retry && !R.retryIntro) {   // first retried item: say what is happening, once
    R.retryIntro = true;
    v.innerHTML = header() + `<div class="lesson-body"><div class="card" style="text-align:center;margin-top:28px"><div style="font-size:44px">↻</div><h2 style="margin:6px 0">Let’s fix some mistakes</h2><p class="muted">These come back once more. No penalty: they don’t count against your accuracy.</p></div></div>`;
    v.querySelector("#quit").onclick = () => confirmQuit();
    foot(`<button class="btn" id="rgo">Continue</button>`).querySelector("#rgo").onclick = () => render();
    return;
  }
  v.innerHTML = header() + `<div class="lesson-body" id="lb"></div>`;
  v.querySelector("#quit").onclick = () => confirmQuit();
  const lbk = v.querySelector("#lback"); if (lbk) lbk.onclick = () => pastCards();
  const lb = v.querySelector("#lb");
  lb.classList.add("arming"); setTimeout(() => lb.classList.remove("arming"), 450);
  window.scrollTo(0, 0);
  // feedback 11-23: no hearing exercises when you can't listen (Settings switch, or "Can't listen now" for this lesson)
  // can't listen (Settings switch, or "Can't listen now" for this lesson): the same word is asked as text instead, nothing is dropped
  if ((s.t === "listen" || s.t === "slisten") && ((S.settings && S.settings.noListen) || R.noListen)) { R.steps[R.i] = { t: "mc", w: s.w, dir: s.rv === "recog" || s.mean ? "de_en" : "en_de", sub: "listen", ph: s.ph, rv: s.rv, key: s.key, _orig: s }; return render(); }
  if (s.w) R.words.add(s.w.id);
  ({ intro, preview, note, mc, listen, slisten, type, gender, match, gq, gmc, flip, read, recall, build, cloze, say, speak, dictate, trans, scramble, errspot, conj, gpair, pnotice, prule, sayit, ask }[s.t])(s, lb);
  if (!lb.dataset.gwWired) { lb.dataset.gwWired = 1; wireGloss(lb); }
  colorRegister(lb);
  if (s.ph && !s.retry) lb.insertAdjacentHTML("afterbegin", `<div class="phase">${s.ph}</div>`);
  if (s.retry) lb.insertAdjacentHTML("afterbegin", `<div class="retag">↻ Previous mistake · free</div>`);
  if (s.sub === "listen" && R.noListen && !s.retry) {
    lb.insertAdjacentHTML("beforeend", `<button class="link" id="unskip" style="display:block;margin:14px auto 0">↩ Undo: bring back hearing exercises</button>`);
    lb.querySelector("#unskip").onclick = () => { R.noListen = false; R.steps[R.i] = s._orig || { t: "listen", w: s.w, ph: s.ph, rv: s.rv, key: s.key }; saveRun(); render(); };
  }
  // study helper (docs/design/chatbot/): a hint before you answer, "more about this" on teaching cards
  if (askOn()) {
    if (["mc", "type", "gender", "read", "cloze", "build", "say", "gq", "gmc"].includes(s.t)) mountBefore(lb, () => askContext(s, "before"));
    else if (s.t === "intro" || s.t === "flip" || s.t === "note") mountExplain(lb, () => askContext(s, "after", true, ""), s.t === "intro" ? "💬 More about this word" : "💬 More about this");   // feedback 4e87: also on Good to know cards
  }
  // feedback 5028: time on this step (until it is answered); the 💬 / 💡 chip lights up when the learner is stuck
  const it = s.w || s.p, id = (it && it.id) || s.key || s.de || s.sayDe || (s.q && s.q.q) || String(R.i);
  ct.start({ card: `${s.t}:${String(id).slice(0, 100)}`, title: (it && (it.de || it.en)) || s.de || s.sayDe || R.title || "", kind: s.t + (s.retry ? "-retry" : ""),
    course: (C.course && C.course.id) || "" }, { words: ct.wordsIn(lb.innerText), onLong: () => lb.querySelectorAll(".askrow .askchip").forEach(b => b.classList.add("lit")) });
}

export function confirmQuit() {
  const root = document.getElementById("sheet-root");
  root.innerHTML = `<div class="sheet-bg"><div class="sheet"><h2 style="margin-top:0">Quit this lesson?</h2>
    <p class="muted">Your answers in this lesson won't be saved.</p>
    <button class="btn" id="stay">Keep learning</button><button class="btn ghost" id="leave">Quit</button></div></div>`;
  root.querySelector("#stay").onclick = () => (root.innerHTML = "");
  root.querySelector("#leave").onclick = () => { const toCaller = R && R.toCaller; root.innerHTML = ""; abortLesson(); leaveLesson(toCaller); };
}

function foot(html) {
  const f = document.createElement("div");
  f.className = "lesson-foot arming"; f.innerHTML = html;
  setTimeout(() => f.classList.remove("arming"), 450);
  view().appendChild(f);
  return f;
}

// feedback 895a: go back to earlier cards. Word, phrase and teaching cards are kept as you leave them and can be looked at
// again (read-only, 🔊 works); exercises aren't replayed, so a lesson's score can't change by going back.
const CARD_STEPS = ["intro", "note", "flip", "recall", "mc", "type", "listen", "slisten", "gender", "match", "gq", "gmc", "read", "build", "cloze", "say", "dictate", "trans", "scramble", "errspot", "conj", "gpair", "pnotice", "prule", "sayit", "ask"];
function keepCard() {
  const s = R && R.steps[R.i], lb = document.getElementById("lb");
  if (!s || !lb || !CARD_STEPS.includes(s.t)) return;
  const c = lb.cloneNode(true);
  c.querySelectorAll(".askrow,.ask-before,.phase,.retag,#unskip,.uml,#skip,.nolisten").forEach(x => x.remove());
  c.querySelectorAll("input,button").forEach(el => { if (!el.hasAttribute("data-a") && !el.hasAttribute("data-t")) el.disabled = true; });
  (R.past = R.past || []).push(c.innerHTML);
}
function pastCards() {
  if (!R || !R.past || !R.past.length) return;
  let k = R.past.length - 1;
  const root = document.createElement("div"); root.className = "pastcards";
  const draw = () => {
    root.innerHTML = `<div class="pc-in"><div class="pc-top"><b class="small">Earlier card ${k + 1} of ${R.past.length}</b><button class="x" id="pcx" aria-label="Close">✕</button></div>
      <div class="lesson-body pc-body">${R.past[k]}</div>
      <div class="pc-nav"><button class="btn ghost" id="pcp" ${k ? "" : "disabled"}>‹ Earlier</button><button class="btn ghost" id="pcn" ${k < R.past.length - 1 ? "" : "disabled"}>Later ›</button></div>
      <button class="btn" id="pcb">Back to the lesson</button></div>`;
    root.querySelectorAll("button[data-a],button[data-t]").forEach(b => (b.onclick = e => { e.stopPropagation(); play(b.dataset.a, b.dataset.t); }));
    const close = () => { stopAudio(); root.remove(); };
    root.querySelector("#pcx").onclick = close; root.querySelector("#pcb").onclick = close;
    root.querySelector("#pcp").onclick = () => { k--; draw(); }; root.querySelector("#pcn").onclick = () => { k++; draw(); };
  };
  draw(); document.body.appendChild(root);
}
function next() { keepCard(); const cur = R.steps[R.i]; R.i++; if (!cur?.retry) R.done++; saveRun(); render(); }

// What the study helper may know about this step. The server decides what reaches the model: before you answer it never sees the
// answer (only used to check that a hint doesn't give it away). Nothing here identifies the learner.
function askContext(s, phase, ok, correctHTML) {
  const lb = document.getElementById("lb"), w = s.w, p = s.p;
  const item = w ? { text: w.de, meaning: w.en, kind: w.type || "word" } : p ? { text: p.de, meaning: p.en, kind: "phrase" }
    : { text: s.de || s.sayDe || "", meaning: s.en || "", kind: s.de || s.sayDe ? "phrase" : "" };
  const plain = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  let correct = plain(correctHTML);
  if (!correct && phase === "before" && w) correct = s.t === "mc" ? (s.dir === "en_de" ? w.de : w.en) : s.t === "type" ? w.de : "";
  const cid = (C.course && C.course.id) || "", card = w && w.id ? `${cid}:w:${w.id}` : p && p.id ? `${cid}:p:${p.id}` : "";
  const noteCard = s.t === "note" && s.c ? { card_text: `${s.c.h}. ${s.c.p} ${(s.c.ex || []).map(e => `${e[0]} = ${e[1]}`).join("; ")}`.slice(0, 1200) } : {};
  if (noteCard.card_text) { item.text = s.c.h; item.kind = "card"; }
  // what the learner typed or chose (feedback taha-35c0: the helper must see it to explain a mistake)
  let given = "";
  if (lb && phase === "after") {
    const inp = lb.querySelector("input.type"), tiles = [...lb.querySelectorAll("#ans .tile-w, #ans .slot")].map(x => x.textContent.trim()).filter(Boolean).join(" "),
      wrong = lb.querySelector(".opt.wrong");
    given = (inp && inp.value) || tiles || (wrong ? wrong.textContent.trim() : "");
  }
  return { ...noteCard, given: plain(given).slice(0, 200), course: cid, card, target_lang: L.name, ui_lang: "en", lesson: R ? R.title : "", step_type: s.t, phase, item,
    screen_text: (lb ? lb.innerText : "").replace(/\s+/g, " ").slice(0, 480), correct: correct.slice(0, 140), was_right: phase === "after" ? !!ok : null,
    _options: lb ? [...lb.querySelectorAll(".opt")].map(b => b.textContent.trim()) : [] };
}

// record an answer, show feedback, requeue on miss
function answered(s, ok, { correctHTML = "", note = "", allowOverride = false, g = 0, warn = false, title = "", html = "" } = {}) {
  ct.stop();     // time to answer; the feedback screen isn't counted
  const key = s.key || (s.w ? s.w.id : s.q ? s.q.q : String(R.i));
  const first = !(key in R.firstTry);
  if (first) R.firstTry[key] = ok;
  if (!s.retry && !s.free) { R.answered++; if (ok) R.right++; }
  const wasRev = !!(s.rv && s.w && !s.retry);
  const prevW = wasRev && S.words[s.w.id] ? JSON.parse(JSON.stringify(S.words[s.w.id])) : null;
  const revG = wasRev ? (g || (ok ? 3 : 1)) : 0;
  if (wasRev) gradeReview(s.w.id, revG, s.rv);   // mixed review: the app grades the answer
  R.combo = ok ? R.combo + 1 : 0; R.best = Math.max(R.best, R.combo);
  if (s.gkey && !s.retry) { markGrammar(s.gkey, ok); R.gramTotal = (R.gramTotal || 0) + 1; if (ok) R.gramRight = (R.gramRight || 0) + 1; }
  if (s.pid && s.fresh && !s.retry) markTransfer(s.pid, ok);
  if (s.t === "sayit" && s.w && !s.rv && !s.retry) markSpoke(s.w.id, ok);
  const comboMsg = ok && COMBO[R.combo] ? COMBO[R.combo].replace("{lang}", L.name) : "";
  if (!ok && s.w) R.wrongIds.add(s.w.id);
  const sayKey = s.t === "say" ? s.de : s.sayDe;
  if (sayKey && !s.retry) (R.say = R.say || {})[sayKey] = ok;
  let pushedRetry = false;
  if (!ok && (s.w || sayKey || s.gkey || s.pid || s.t === "gq" || s.t === "gmc" || s.t === "gpair") && !s.retry && !R.retried.has(key)) {
    R.retried.add(key);
    const renew = s.pid ? pt.again(s) : null;   // a pattern comes back with another question, not the same one
    R.steps.push(renew ? renew : s.t === "say" ? { ...s, retry: true, mode: "tiles" } : s.sayDe ? { ...s, retry: true } : s.w ? { ...s, retry: true, t: s.t === "type" ? "mc" : s.t, dir: s.dir || "en_de" } : { ...s, retry: true });
    R.total++;
    pushedRetry = true;
  }
  blip(ok);
  if (s.w && s.t !== "listen" && s.t !== "slisten" && s.t !== "dictate" && s.t !== "trans" && s.t !== "build" && s.t !== "say" && !(s.t === "sayit" && s.p) && (s.t !== "mc" || s.dir === "en_de" || !ok)) play(s.w.a, s.w.de);
  const f = document.createElement("div");
  f.className = "feedback " + (ok ? (warn ? "warn" : "ok") : "bad");
  const said = s.t === "build" ? s.ex : s.t === "say" ? { a: s.a, de: s.de } : null;   // the sentence the learner just built
  f.innerHTML = `<h3>${esc(title) || (ok ? pick(L.praise, 1)[0] : "Not quite")}${said ? ` <button class="spk sm fb-say" data-a="${said.a || ""}" data-t="${esc(said.de)}" aria-label="Hear the sentence">🔊</button>${slowBtn(said.a, said.de, "fb-say")}` : ""}</h3>
    ${correctHTML && !ok ? `<p>Correct answer: <b>${correctHTML}</b></p>` : ""}
    ${html ? `<p>${html}</p>` : ""}
    ${note ? `<p>${esc(note)}</p>` : ""}
    ${comboMsg ? `<p class="combo">${comboMsg}</p>` : ""}
    ${allowOverride && !ok ? `<button class="link" id="ov">I was right – count it</button>` : ""}
    <button class="btn ${ok ? (warn ? "amber" : "") : "red"}" id="go">Continue</button>`;
  document.querySelectorAll(".lesson-foot").forEach(x => x.remove());
  view().appendChild(f);
  colorRegister(f); wireSpeakers(f);
  document.querySelectorAll(".askrow.before").forEach(x => x.remove());
  mountAfter(f, () => askContext(s, "after", ok, correctHTML));
  const ov = f.querySelector("#ov");
  if (ov) ov.onclick = () => {
    if (!s.free) R.right++;
    R.firstTry[key] = true;
    if (wasRev) {
      if (prevW) S.words[s.w.id] = prevW; else delete S.words[s.w.id];
      R.grades[revG] = Math.max(0, R.grades[revG] - 1);
      gradeReview(s.w.id, 3, s.rv);
    }
    if (pushedRetry && R.steps.at(-1)?.retry) { R.steps.pop(); R.total--; R.retried.delete(key); }
    if (s.w) R.wrongIds.delete(s.w.id);
    if (s.gkey && !s.retry) { markGrammar(s.gkey, true); R.gramRight = (R.gramRight || 0) + 1; }
    if (s.t === "say" && R.say && !s.retry) R.say[s.de] = true;
    next();
  };
  f.querySelector("#go").onclick = next;
  f.querySelector("#go").focus();
}

const COMBO = { 3: "🔥 3 in a row – nice!", 5: "🔥 5 in a row – you're on fire!", 8: "⚡ 8 in a row – unstoppable!", 12: "🌟 12 in a row – are you secretly {lang}?", 20: "🚀 20 in a row – legendary focus!" };

// ---------- 🎤 Speak it: optional pronunciation practice (Chrome Web Speech API, language from the course: de-DE, fr-FR) ----------
// It checks the words it heard, not the sounds: every word of the phrase must be heard (one may be missing in phrases of
// 6+ words), so "wie geht es Ihnen" doesn't pass for "Wie geht es dir?". Never counts toward accuracy; +1 XP when understood.
// In the native app, always use Android's SpeechRecognizer: newer WebViews expose a webkitSpeechRecognition that only fails with "not-allowed"
function nativeSpeechRec() {
  const N = window.LevelUpNative;
  try { if (!N || !N.speechStart || !N.speechAvailable()) return null; } catch { return null; }
  const live = {};
  window.__luSpeech = (id, type, data) => {
    const r = live[id]; if (!r) return;
    if (type === "result") r.onresult && r.onresult({ results: [data.map(t => ({ transcript: t, confidence: 0 }))] });
    else if (type === "error") r.onerror && r.onerror({ error: data });
    else if (type === "end") { delete live[id]; r.onend && r.onend(); }
  };
  return class {
    constructor() { this.lang = "de-DE"; this.maxAlternatives = 5; this.interimResults = false; this._id = String(Math.random()).slice(2); }
    start() { live[this._id] = this; N.speechStart(this._id, this.lang, this.maxAlternatives || 5); }
    stop() { N.speechStop(this._id); }
    abort() { N.speechAbort(this._id); }
  };
}
export const SpeechRec = nativeSpeechRec() || window.SpeechRecognition || window.webkitSpeechRecognition;
export const speakAvailable = () => !!SpeechRec && window.isSecureContext;
export const speakOn = () => speakAvailable() && S && S.settings.speak !== false;
export const speakable = p => !!p && !/[…()]/.test(p.de) && p.de.length <= 70;
// digits the recogniser writes ("3") count as the number word; French "vingt-deux" → two words, like the target
// "100 Kč" and "40 €" are how the recogniser writes "sto korun" and "vierzig Euro" (feedback mufaddal-aea8)
const words = t => norm(L.speechPre(String(t)).replace(/€/g, ` ${L.euro || "euro"} `)).replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean)
  .flatMap(w => (/^\d+$/.test(w) && L.numWord(+w) ? norm(L.numWord(+w)).split(" ") : [w])).map(w => (L.fold ? L.fold(w) : w));
// best of the recogniser's alternatives: which of the phrase's words were heard, and whether that's enough
function heardCheck(alts, target) {
  const want = words(target);
  let best = null;
  for (const a of alts) {
    const got = new Set(words(a));
    const hit = want.map(x => got.has(x) || (x.length >= 4 && [...got].some(g => lev(g, x) <= 1)));
    const miss = hit.filter(h => !h).length;
    if (!best || miss < best.miss) best = { alt: a, hit, miss };
  }
  best = best || { alt: "", hit: want.map(() => false), miss: want.length };
  return { ...best, want, ok: best.miss <= (want.length >= 6 ? 1 : 0) };
}
const shownTarget = (target, hit) => { let k = 0; return esc(target).split(/(\s+)/).map(t => /\S/.test(t) && words(t).length ? `<span class="${hit[k++] ? "w-ok" : "w-miss"}">${t}</span>` : t).join(""); };
export const MIC_ERRORS = { "app-denied": "Microphone blocked: allow it for LevelUp in Android Settings → Apps → Permissions.", "language-not-supported": "Your phone's speech recognition doesn't support this language. Install it in Google voice typing settings, or skip.", "not-allowed": "Microphone blocked: allow it for this site in the browser settings.", "service-not-allowed": "Microphone blocked: allow it for this site in the browser settings.",
  "no-speech": "I didn't hear anything. Tap and speak again.", "audio-capture": "No microphone found.", network: "Speech recognition needs an internet connection." };
/** a microphone button that writes what it heard into a text field. It does not grade. */
export function wireMic(mic, input, note, before) {
  mic.onclick = () => {
    before();
    const rec = new SpeechRec();
    rec.lang = L.bcp; rec.interimResults = false; rec.maxAlternatives = 1;
    mic.disabled = true; mic.textContent = "Listening…"; note.textContent = "";
    rec.onresult = e => { input.value = e.results[0][0].transcript; };
    rec.onerror = e => { note.textContent = MIC_ERRORS[e.error] || "Couldn't listen just now. Try again or type it."; };
    rec.onend = () => { mic.disabled = false; mic.textContent = "🎤 Tap and speak"; };
    try { rec.start(); } catch { mic.disabled = false; }
  };
}
function speak(s, lb) {
  lb.innerHTML = `<div class="q-title">🎤 Say it out loud</div>${enPrompt(s.p.en)}
    <div class="card speakcard"><button class="spk" data-a="${s.p.a || ""}" data-t="${esc(s.p.de)}">🔊</button>${slowBtn(s.p.a, s.p.de)}<div class="de">${esc(s.p.de)}</div></div>
    <p class="small" id="heard" aria-live="polite">Listen first if you like, then tap the microphone and say it.</p>`;
  wireSpeakers(lb);
  if (S.settings.autoplay) play(s.p.a, s.p.de);
  const f = foot(`<button class="btn" id="mic">🎤 Tap and speak</button><button class="btn ghost" id="skip">Skip</button>`);
  const mic = f.querySelector("#mic"), heard = lb.querySelector("#heard");
  let tries = 0, rec = null; const said = [];
  f.querySelector("#skip").onclick = () => { if (rec) rec.abort(); next(); };
  mic.onclick = () => {
    rec = new SpeechRec();
    rec.lang = L.bcp; rec.interimResults = false; rec.maxAlternatives = 5;
    mic.disabled = true; mic.textContent = "Listening…";
    rec.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript), r = heardCheck(alts, s.p.de);
      tries++;
      said.push(r.alt || alts[0] || "");
      heard.innerHTML = `You said: <b>${esc(r.alt || alts[0] || "…")}</b>` + (r.ok ? "" : `<br>Wanted: ${shownTarget(s.p.de, r.hit)} <span class="muted tiny">(red = not heard)</span>`) +
        (said.length > 1 ? `<br><span class="muted tiny">Earlier: ${said.slice(0, -1).map(esc).join(" · ")}</span>` : "");
      if (r.ok) {
        if (!s.paid) { s.paid = true; addXP(1); }
        blip(true);
        f.innerHTML = `<div class="feedback ok" style="position:static"><h3>${L.understood} 🎉</h3><p>+1 XP for speaking.</p><button class="btn" id="go">Continue</button></div>`;
        f.querySelector("#go").onclick = next;
      } else heard.innerHTML += `<br><span class="muted">${tries < 2 ? "Close! Listen once more and try again." : "Good effort. Try again, or skip: there's no penalty."}</span>`;
      soundHelp(lb, s.p.de, alts);
    };
    rec.onerror = e => { heard.textContent = MIC_ERRORS[e.error] || "Couldn't listen just now. Try again or skip."; };
    rec.onend = () => { rec = null; if (mic.isConnected) { mic.disabled = false; mic.textContent = tries ? "🎤 Try again" : "🎤 Tap and speak"; } };
    try { rec.start(); } catch { mic.disabled = false; }
  };
}

// ---------- extra-info tidbits (feedback 11-24): content `tidbit` {h, p, ex?} on a word or phrase = a small 💡 button ----------
const tidbitBtn = t => (t ? `<div style="text-align:center"><button class="tidbit-btn" type="button" aria-label="Extra info">💡 Extra info</button></div>` : "");
function wireTidbit(lb, t) {
  const b = lb.querySelector(".tidbit-btn"); if (!b || !t) return;
  b.onclick = () => {
    const bg = document.createElement("div"); bg.className = "sheet-bg tidbit-bg";
    bg.innerHTML = `<div class="sheet"><h2 style="margin-top:0">💡 ${esc(t.h || "Good to know")}</h2><p>${esc(t.p)}</p>
      ${(t.ex || []).map(([de, en]) => `<div style="margin:6px 0"><b>${esc(de)}</b><div class="muted small">${esc(en)}</div></div>`).join("")}
      <button class="btn" type="button">Got it</button></div>`;
    const close = () => bg.remove();
    bg.onclick = e => { if (e.target === bg) close(); };
    bg.querySelector(".btn").onclick = close;
    document.body.appendChild(bg);
  };
}

// ---------- step renderers ----------
const noteClip = de => { for (const w of Object.values(C.word || {})) if (w.de === de) return w.a || ""; return ""; };
function note(s, lb) {
  const c = s.c;
  lb.innerHTML = `<div class="q-title">Good to know</div><div class="card note-card"><h3 style="margin-top:0">${esc(c.h)}</h3><p>${esc(c.p)}</p>
    ${(c.ex || []).map(([de, en, a]) => `<div class="ex"><button class="spk sm" data-a="${a || noteClip(de)}" data-t="${esc(de)}">🔊</button><div class="t"><div><b>${glossLine(de)}</b></div><div class="muted small">${esc(en)}</div></div></div>`).join("")}</div>`;
  colorArticles(lb.querySelector(".note-card"));
  wireSpeakers(lb);   // feedback d294: 🔊 on the note's examples (the word's own clip when the course has it, else the phone's voice)
  foot(`<button class="btn" id="go">Got it</button>`).querySelector("#go").onclick = next;
}

// ---------- pattern lesson cards ----------
const exLine = e => `<div class="ex"><button class="spk sm" data-a="${e.a || ""}" data-t="${esc(e.de)}" aria-label="Listen">🔊</button><div class="t"><div class="pat-ex">${e.html}</div><div class="muted small">${esc(e.en)}</div></div></div>`;
export const patternCardHTML = p => `<p class="pat-rule">${p.rule}</p><p class="pat-hook">💡 ${p.hook}</p>${p.chant ? `<div class="row" style="gap:8px;margin:8px 0"><button class="spk sm" data-a="${p.chant.a || ""}" data-t="${esc(p.chant.de)}" aria-label="Listen">🔊</button><div class="grow"><b lang="de">${esc(p.chant.de)}</b><div class="tiny muted">Say it aloud in a rhythm. ${esc(p.chant.en)}</div></div></div>` : ""}${S.settings.hindi ? `<p class="hi pat-hi">${p.hi}</p>` : ""}
    <div class="pat-tabw"><table class="pat-tab">${p.table.map((r, i) => `<tr>${r.map(c => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join("")}</tr>`).join("")}</table></div>${p.but ? `<div class="pat-but"><b>Exceptions</b><ul>${p.but.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}`;
// Look at the examples first and guess the rule. A guess never counts as a mistake.
function pnotice(s, lb) {
  const p = C.pattern[s.pid];
  const lines = t => (String(t).match(/[^.?!]+[.?!]?/g) || [t]).map(x => x.trim()).filter(Boolean);   // one sentence for each line
  lb.innerHTML = `<div class="q-title">What do you notice?</div>${p.calm ? `<div class="pat-calm">${p.calm.map(x => `<p>${x}</p>`).join("")}</div>` : ""}<div class="card">${p.ex.map(exLine).join("")}</div><h3 class="pat-ask">${lines(p.ask.q).map(esc).join("<br>")}</h3>`;
  wireSpeakers(lb);
  const opts = shuffle(p.ask.opts);
  options(lb, opts.map(esc), opts.indexOf(p.ask.a), ok => {
    blip(ok);
    foot(`<p class="pat-fb">${ok ? "<b>Yes, you found it.</b>" : `Good try. It is: <b>${esc(p.ask.a)}</b>`}</p><button class="btn" id="go">See the rule</button>`).querySelector("#go").onclick = next;
  });
}
function prule(s, lb) {
  const p = C.pattern[s.pid];
  lb.innerHTML = `<div class="q-title">${esc(p.title)}</div><div class="card pat-card">${patternCardHTML(p)}</div>`;
  foot(`<button class="btn" id="go">Use it on new words</button>`).querySelector("#go").onclick = next;
}
// Say it: the English is on the screen, the learner says the German. The app listens when it can; else the learner checks it.
function sayit(s, lb) {
  const one = !s.p && s.w, p = s.p || s.w, target = p.de, art = one && L.splitArt(target);   // one word, or a whole sentence (p)
  lb.innerHTML = `<div class="q-title">Say it in ${L.name}</div>${enPrompt(p.en, one && one.g ? L.code === "fr" ? "Say it with le, la or l'." : "Say it with der, die or das." : "")}
    <p class="small" id="heard" aria-live="polite">${speakOn() ? "Tap the microphone and say it." : "Say it aloud. Then check."}</p>`;
  const heard = lb.querySelector("#heard"), shown = one ? deHTML(one) : esc(target);
  let tries = 0, rec = null, over = false;
  const done = (ok, note = "") => {
    if (over) return; over = true;
    if (rec) rec.abort();
    if (!one) playSoon(p.a, target);
    answered(s, ok, { correctHTML: shown, html: ok ? `<b>${shown}</b>` : "", note });
  };
  const self = () => {
    lb.insertAdjacentHTML("beforeend", `<div class="answer-box"><span class="tiny muted">Answer</span><div>${shown}</div></div>`);
    play(p.a, target);
    document.querySelectorAll(".lesson-foot").forEach(x => x.remove());
    const f = foot(`<div class="small muted" style="text-align:center;margin-bottom:8px">Did you say it right?</div><div class="row"><button class="btn ghost grow" id="no" style="margin-top:0">Not yet</button><button class="btn grow" id="yes" style="margin-top:0">Yes</button></div>`);
    f.querySelector("#yes").onclick = () => done(true); f.querySelector("#no").onclick = () => done(false);
  };
  if (!speakOn()) { foot(`<button class="btn" id="show">Show the answer</button>`).querySelector("#show").onclick = self; return; }
  const f = foot(`<button class="btn" id="mic">🎤 Tap and speak</button><button class="btn ghost" id="show">I can't speak now: show the answer</button>`), mic = f.querySelector("#mic");
  f.querySelector("#show").onclick = () => { if (rec) rec.abort(); self(); };
  mic.onclick = () => {
    rec = new SpeechRec(); rec.lang = L.bcp; rec.interimResults = false; rec.maxAlternatives = 5;
    mic.disabled = true; mic.textContent = "Listening…";
    rec.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript), r = heardCheck(alts, target); tries++;
      if (r.ok || (one && sameMeaningDe(one).some(x => heardCheck(alts, x).ok))) { if (r.ok) soundHelp(lb, target, alts); return done(true); }   // "letter" = der Buchstabe or der Brief
      soundHelp(lb, target, alts);
      const noun = art && heardCheck(alts, art[1]).ok;
      heard.innerHTML = `I heard: <b>${esc(r.alt || alts[0] || "…")}</b><br>${noun ? "The word is right. Now say it with the article." : tries < 2 ? "Try again." : "Try again, or look at the answer."}`;
    };
    rec.onerror = e => { heard.textContent = MIC_ERRORS[e.error] || "Couldn't listen just now. Try again or look at the answer."; };
    rec.onend = () => { rec = null; if (mic.isConnected) { mic.disabled = false; mic.textContent = tries ? "🎤 Try again" : "🎤 Tap and speak"; } };
    try { rec.start(); } catch { mic.disabled = false; }
  };
}

// hear a question, answer it in your own words: aloud, or typed. Any answer with a key word of each group is right.
function ask(s, lb) {
  const q = s.q, mute = R.noListen || (S.settings && (S.settings.noListen || S.settings.sound === false));
  const text = `<div class="big" lang="de">${esc(q.de)}</div><div class="small muted">${esc(q.en)}</div>`;
  lb.innerHTML = `<div class="q-title">Listen and answer</div>
    <div class="dk-play"><button class="spk xl" id="qp" aria-label="Play the question">🔊</button><button class="spk sm dk-slow" id="qs" aria-label="Play slowly" title="Slowly">🐢</button></div>
    <div id="qt" style="text-align:center">${mute ? text : `<button class="link" id="show">Show the question</button>`}</div>
    <p class="small" style="margin:16px 0 6px"><span class="muted">Your answer:</span> <b>${esc(q.cue)}</b></p>
    ${speakOn() ? `<button class="btn ghost" id="mic">🎤 Tap and speak</button>` : ""}<p class="small" id="heard" aria-live="polite"></p>
    <input class="type" id="inp" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${speakOn() ? "or type it here" : "Type your answer, or say it aloud"}">${keysHTML()}<div id="fb" aria-live="polite"></div>`;
  const $ = x => lb.querySelector(x), inp = $("#inp");
  $("#qp").onclick = () => play(q.a, q.de); $("#qs").onclick = () => play(q.s, q.de);
  const open = () => { $("#qt").innerHTML = text; };
  if ($("#show")) $("#show").onclick = open;
  if (!mute) playSoon(q.a, q.de);
  if ($("#mic")) wireMic($("#mic"), inp, $("#heard"), stopAudio);
  lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); }));
  const f = foot(`<button class="btn" id="chk">Check</button><button class="btn ghost" id="aloud">I said it aloud: show a model</button>`);
  let tries = 0;
  const end = (ok, title) => { open(); inp.disabled = true; stopAudio(); playSoon(q.ma, q.model); answered(s, ok, { correctHTML: esc(q.model), title, html: ok ? `One good answer: <b lang="de">${esc(q.model)}</b>` : "", note: ok ? "" : "One good answer" }); };
  f.querySelector("#chk").onclick = () => {
    if (!inp.value.trim()) { $("#fb").innerHTML = `<p class="small muted">Say or type an answer first.</p>`; return; }
    if (understood(inp.value, q.keys)) return end(true, "Understood");
    const hint = L.loose ? formHint(inp.value, q.model) : "";
    if (++tries < 2) { open(); $("#fb").innerHTML = `<div class="qfb no"><b>Not clear yet.</b> ${hint ? esc(hint) : "Read the question, and try once more."}</div>`; return; }
    end(false);
  };
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); f.querySelector("#chk").click(); } };
  f.querySelector("#aloud").onclick = () => end(true, "Compare with your answer");
}

// hear the dialogue of the lesson before its words: tune in first, optional peek & slow speed
function preview(s, lb) {
  const d = s.d, n = d.lines.length, src = i => `audio/${d.lines[i].a}.mp3`, GAP = 0.3;
  const muted = S && S.settings && S.settings.sound === false;
  lb.innerHTML = `<div class="q-title">Listen first</div><div class="card"><h3 style="margin-top:0">${esc(d.titleEn)}</h3>
    <p class="muted">Hear how real German flows first. Tap <b>Peek line</b> any time to see the current line.</p>
    ${muted ? `<p class="warn-line">Sound is off in Settings. Turn it on to hear the dialogue.</p>` : ""}
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost grow" id="pv" ${muted ? "disabled" : ""}>▶ Play the dialogue</button>
      <button class="btn ghost sm" id="pv-peek" type="button" style="width:auto">👀 Peek line</button></div>
    <div class="row" style="align-items:center;justify-content:space-between;margin-top:8px">
      <label class="slowtog" style="margin:0"><input type="checkbox" id="pv-slow"> 🐢 Slow</label>
      <div class="tiny muted" id="pos"></div></div>
    <input type="range" id="seek" class="seek" min="0" max="${n - 1}" step="1" value="0" aria-label="Line of the dialogue">
    <div class="preview-peek card" id="peekbox" hidden style="margin:10px 0 0;padding:10px 12px"></div></div>
    <div class="card" id="script" hidden></div>`;
  const player = new Audio(), btn = lb.querySelector("#pv"), seek = lb.querySelector("#seek"), pos = lb.querySelector("#pos");
  const peekBtn = lb.querySelector("#pv-peek"), peekBox = lb.querySelector("#peekbox"), slowEl = lb.querySelector("#pv-slow");
  const len = new Array(n).fill(0);
  let k = 0, on = false, loaded = -1, timer = 0, playTok = 0, peeking = false, slow = false;
  const drawPeek = () => {
    peekBox.hidden = !peeking;
    if (!peeking) return;
    const ln = d.lines[k];
    peekBox.innerHTML = `<div class="tiny muted">Line ${k + 1} · ${esc(ln.sp || "")}</div><div style="font-weight:700;margin-top:2px">${glossLine(ln.de)}</div><div class="small muted">${esc(ln.en)}</div>`;
  };
  const show = () => {
    seek.value = k;
    btn.textContent = on ? "⏸ Pause" : "▶ Play the dialogue";
    const left = len.slice(k).reduce((a, x) => a + x, 0) - (loaded === k ? player.currentTime : 0);
    pos.textContent = `Line ${k + 1} of ${n}` + (len.every(Boolean) ? ` · ${Math.max(0, Math.round(left))} s left` : "");
    drawPeek();
  };
  const stop = () => { playTok++; on = false; clearTimeout(timer); player.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  if (R) R.cleanup = stop;
  // the whole dialogue as text, after the learner heard it (feedback mazhar-16aa). With sound off, it shows at once.
  const showScript = () => {
    const box = lb.querySelector("#script");
    if (!box.hidden) return;
    box.hidden = false;
    box.innerHTML = `<h3 style="margin-top:0">What they said</h3>` + d.lines.map(ln => `<div class="ex"><button class="spk sm" data-a="${ln.a}" data-t="${esc(ln.de)}" aria-label="Listen">🔊</button><div class="t"><div class="tiny muted">${esc(ln.sp || "")}</div><div><b>${glossLine(ln.de)}</b></div><div class="muted small">${esc(ln.en)}</div></div></div>`).join("");
    wireSpeakers(box);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  const advance = () => {
    if (!on || !lb.isConnected) return;
    if (k + 1 < n) timer = setTimeout(() => from(k + 1), GAP * 1000);
    else { on = false; k = 0; loaded = -1; show(); showScript(); }
  };
  const speakLine = text => {
    if (!("speechSynthesis" in window) || !text) return advance();
    const tok = ++playTok, startedAt = Date.now();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = L.bcp; u.rate = slow ? 0.72 : 0.9;
    u.onend = () => { if (tok === playTok) advance(); };
    u.onerror = () => {
      if (tok !== playTok) return;
      if (Date.now() - startedAt < 200) { on = false; show(); return; }
      advance();
    };
    speechSynthesis.speak(u);
  };
  const from = i => {
    if (muted) return;
    playTok++; stopAudio(); clearTimeout(timer); k = loaded = i; on = true;
    player.onerror = () => speakLine(d.lines[i].de);
    player.src = src(i);
    player.defaultPlaybackRate = slow ? 0.78 : 1;
    player.playbackRate = slow ? 0.78 : 1;
    player.play().catch(err => { if (err && err.name !== "AbortError") speakLine(d.lines[i].de); });
    show();
  };
  player.onended = advance;
  player.ontimeupdate = () => (lb.isConnected ? show() : stop());
  btn.onclick = () => {
    if (on) { stop(); return show(); }
    if (loaded === k && !player.ended && player.src) { on = true; player.playbackRate = slow ? 0.78 : 1; player.play().catch(() => speakLine(d.lines[k].de)); return show(); }
    from(k);
  };
  peekBtn.onclick = () => { peeking = !peeking; peekBtn.textContent = peeking ? "🙈 Hide line" : "👀 Peek line"; drawPeek(); };
  slowEl.onchange = e => { slow = e.target.checked; player.defaultPlaybackRate = player.playbackRate = slow ? 0.78 : 1; };
  seek.oninput = () => { const i = +seek.value; if (on) return from(i); k = i; loaded = -1; show(); };
  d.lines.forEach((_, i) => { const a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => { len[i] = a.duration + GAP; show(); }; a.src = src(i); });
  show();
  if (muted) showScript();
  foot(`<button class="btn" id="go">Learn the words</button>`).querySelector("#go").onclick = () => { stop(); if (R) R.cleanup = null; next(); };
}

function intro(s, lb) {
  lb.innerHTML = `<div class="q-title">New word</div><div class="card">${wordCard(s.w)}<div class="slow-row say-row">${slowBtn(s.w.a, s.w.de)}<span class="small muted">Hear it slowly</span></div></div>${tidbitBtn(s.w.tidbit)}`;
  wireSpeakers(lb); wireTidbit(lb, s.w.tidbit);
  if (S.settings.autoplay) play(s.w.a, s.w.de);
  foot(`<button class="btn" id="go">Got it</button>`).querySelector("#go").onclick = next;
}

function options(lb, items, correctIdx, onPick, cls = "") {
  const box = document.createElement("div");
  box.className = "opts " + cls;
  box.innerHTML = items.map((h, i) => `<button class="opt" data-i="${i}">${h}</button>`).join("");
  lb.appendChild(box);
  box.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    if (box.dataset.locked) return;
    box.dataset.locked = 1;
    const i = +b.dataset.i;
    box.querySelectorAll(".opt").forEach((o, k) => o.classList.add(k === correctIdx ? "right" : k === i ? "wrong" : "dim"));
    onPick(i === correctIdx);
  }));
}

function mc(s, lb) {
  const w = s.w, field = s.dir === "de_en" ? "en" : "de";
  const fakes = field === "de" && !s.sub ? wrongArticles(w) : [];
  const opts = shuffle([w, ...fakes, ...distractors(w, field, 3 - fakes.length)]);
  const ci = opts.indexOf(w);
  if (s.dir === "de_en") {
    lb.innerHTML = `<div class="q-title">What does this mean?</div>
      <div class="prompt"><button class="spk" data-a="${w.a || ""}" data-t="${esc(w.de)}">🔊</button><div class="big">${deHTML(w)}</div></div>`;
    wireSpeakers(lb);
    if (S.settings.autoplay) play(w.a, w.de);
    options(lb, opts.map(o => esc(o.en)), ci, ok => answered(s, ok, { correctHTML: esc(w.en) }));
  } else {
    lb.innerHTML = `<div class="q-title">Choose the ${L.name}</div>${enPrompt(w.en)}`;
    options(lb, opts.map(o => esc(o.de)), ci, ok => answered(s, ok, { correctHTML: esc(w.de) }));
  }
}

function slisten(s, lb) {
  const e = s.ex, opts = shuffle(s.opts);
  lb.innerHTML = `<div class="q-title">What does this sentence mean?</div><button class="spk xl" data-a="${e.a || ""}" data-t="${esc(e.de)}">🔊</button>`;
  wireSpeakers(lb);
  playSoon(e.a, e.de);
  options(lb, opts.map(esc), opts.indexOf(e.en), ok => answered(s, ok, { correctHTML: esc(e.en), note: e.de }));
  lb.insertAdjacentHTML("beforeend", `<button class="link nolisten" id="nolisten" style="display:block;margin:14px auto 0">🔇 Can't listen now? Skip hearing exercises</button>`);
  lb.querySelector("#nolisten").onclick = () => { stopAudio(); R.noListen = true; R.steps[R.i] = { t: "mc", w: s.w, dir: "en_de", sub: "listen", ph: s.ph, key: s.key, rv: s.rv, _orig: s }; saveRun(); render(); };
}
function listen(s, lb) {
  const w = s.w;
  const show = o => (s.mean ? o.en : o.de), opts = shuffle([w, ...distractors(w, s.mean ? "en" : "de")]);
  lb.innerHTML = `<div class="q-title">${s.mean ? "Listen. What does it mean?" : "What do you hear?"}</div><button class="spk xl" data-a="${w.a || ""}" data-t="${esc(w.de)}">🔊</button>`;
  wireSpeakers(lb);
  playSoon(w.a, w.de);
  options(lb, opts.map(o => esc(show(o))), opts.indexOf(w), ok => answered(s, ok, { correctHTML: `${esc(w.de)} = ${esc(w.en)}`, note: ok ? (s.mean ? w.de : w.en) : "" }));
  lb.insertAdjacentHTML("beforeend", `<button class="link nolisten" id="nolisten" style="display:block;margin:14px auto 0">🔇 Can't listen now? Skip hearing exercises</button>`);
  lb.querySelector("#nolisten").onclick = () => { stopAudio(); R.noListen = true; R.steps[R.i] = { t: "mc", w: s.w, dir: s.rv === "recog" ? "de_en" : "en_de", sub: "listen", ph: s.ph, rv: s.rv, key: s.key, _orig: s }; saveRun(); render(); };
}

function gender(s, lb) {
  const w = s.w, G = L.genderQ(w);
  lb.innerHTML = `<div class="q-title">${G.title}</div>
    <div class="prompt"><div class="big">___ ${esc(G.shown || nounOnly(w))}</div></div><p class="muted">${esc(w.en)}</p>`;
  options(lb, G.opts.map((a, i) => `<span class="art ${G.cls[i]}">${a}</span>`), G.opts.indexOf(G.ans),
    ok => answered(s, ok, { correctHTML: deHTML(w), note: G.note || pt.genderNote(w) }), G.opts.length === 3 ? "g3" : G.opts.length === 4 ? "g2 g4" : "g2");
}

function type(s, lb) {
  const w = s.w;
  lb.innerHTML = `<div class="q-title">Write this in ${L.name}</div>${enPrompt(w.en)}
    <input class="type" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${w.g ? L.artHint : "Type in " + L.name}">
    ${keysHTML()}`;
  const inp = lb.querySelector("#inp");
  lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); upd(); }));
  const f = foot(`<button class="btn" id="chk" disabled>Check</button>`);
  const btn = f.querySelector("#chk");
  const upd = () => (btn.disabled = !inp.value.trim());
  inp.oninput = upd;
  const go = () => {
    if (btn.disabled) return;
    inp.disabled = true;
    const r = checkTyped(inp.value, [w.type_ans || w.de, ...sameMeaningDe(w)]);
    // same rule as the flip card's suggestion: a clean answer = Good, a typo or a wrong article = Hard, else Again
    answered(s, r.ok, { correctHTML: deHTML(w), note: r.note, g: r.ok ? (r.note && !/spelling/i.test(r.note) ? 2 : 3) : (r.note && /article/i.test(r.note) ? 2 : 1) });
  };
  btn.onclick = go;
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  setTimeout(() => inp.focus(), 50);
}

function match(s, lb) {
  const ws = s.ws;
  const L = shuffle(ws), Rr = shuffle(ws);
  lb.innerHTML = `<div class="q-title">Tap the matching pairs</div><div class="opts match" id="m"></div>`;
  const m = lb.querySelector("#m");
  for (let i = 0; i < ws.length; i++) {
    m.insertAdjacentHTML("beforeend", `<button class="opt" data-s="L" data-id="${L[i].id}">${esc(L[i].de)}</button><button class="opt" data-s="R" data-id="${Rr[i].id}">${esc(Rr[i].en)}</button>`);
  }
  let sel = null, left = ws.length, misses = 0;
  const missed = new Set();   // words that were part of a wrong pair (mixed review grades each word)
  m.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    if (b.classList.contains("right")) return;
    if (b.dataset.s === "L") play(C.word[b.dataset.id].a, C.word[b.dataset.id].de);
    if (!sel || sel.dataset.s === b.dataset.s) {
      if (sel) sel.classList.remove("sel");
      sel = b; b.classList.add("sel"); return;
    }
    const a = sel, ok = a.dataset.id === b.dataset.id;
    sel = null; a.classList.remove("sel");
    if (ok) {
      [a, b].forEach(x => x.classList.add("right"));
      setTimeout(() => [a, b].forEach(x => x.classList.add("gone")), 350);
      if (--left === 0) {
        blip(true);
        if (s.rv) ws.forEach(x => { if (missed.has(x.id)) R.wrongIds.add(x.id); gradeReview(x.id, missed.has(x.id) ? 2 : 3, s.rv); });
        setTimeout(() => answered({ t: "match", key: "match" + Math.random() }, misses === 0), 450);
      }
    } else {
      misses++; blip(false); missed.add(a.dataset.id); missed.add(b.dataset.id);
      [a, b].forEach(x => x.classList.add("wrong"));
      setTimeout(() => [a, b].forEach(x => x.classList.remove("wrong")), 500);
    }
  }));
}

// grammar question (typed, lenient, with override)
function gq(s, lb) {
  // a pattern question has no tap-for-meaning: the word list would show the answer ("der Tisch")
  lb.innerHTML = `<div class="q-title">${esc(s.label || `Practice ${s.n}/${s.of}`)}</div><div class="card"><div class="gqtext" style="font-size:calc(19px*var(--fs));font-weight:700">${s.pid ? esc(s.q.q) : glossQ(s.q.q)}</div></div>
    <input class="type" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer">
    ${keysHTML()}`;
  const inp = lb.querySelector("#inp");
  lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); }));
  const f = foot(`<button class="btn" id="chk">Check</button>`);
  const go = () => {
    inp.disabled = true;
    // a strict question tests the form itself: "einem" for "einen" is wrong, not a typo
    const vars = answerVariants(s.q.a);
    let r = s.q.strict ? { ok: vars.some(a => norm(a) === norm(inp.value)) } : checkTyped(inp.value, vars);
    if (s.q.strict) {
      // a plural and a pattern question test the form: there the two dots are the grammar
      const formTest = s.pid === "p9" || s.pid === "p14" || String(s.key || "").startsWith("pl:");
      const hit = vars.find(a => norm(a) === norm(inp.value) || (L.loose && !formTest && dotsOnly(norm(inp.value), norm(a), a)));
      if (hit) r = germanSpelling(inp.value, norm(inp.value), norm(hit), hit, vars) || { ok: true };
    }
    if (s.pid && s.q.say) playSoon("", s.q.say);
    if (s.pid) return answered(s, r.ok, { correctHTML: esc(vars[vars.length > 1 ? 1 : 0]), note: [r.note, s.q.note].filter(Boolean).join(" "), warn: !!r.note, title: r.note ? "Right. Watch the spelling." : !r.ok && vars.some(a => nearly(inp.value, a)) ? "Almost. Look at the form." : "", allowOverride: s.level === 2 });
    if (r.ok && r.note) answered(s, true, { warn: true, title: "Right. Watch the spelling.", note: r.note });
    else if (!r.ok && vars.some(a => nearly(inp.value, a)) && !(L.loose && vars.some(a => formHint(inp.value, a)))) answered(s, false, { title: "Almost. Check the spelling.", correctHTML: esc(s.q.a), note: "If yours is a small typo, tap “I was right”.", allowOverride: true });
    else { const hint = !r.ok && L.loose ? vars.map(a => formHint(inp.value, a)).find(Boolean) : ""; answered(s, r.ok, { correctHTML: esc(s.q.a), note: r.note || hint, allowOverride: !hint }); }
  };
  f.querySelector("#chk").onclick = go;
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  setTimeout(() => inp.focus(), 50);
}

const fmtIvl = d => d < 1 ? "<1d" : d < 30 ? `${d}d` : d < 365 ? `${Math.round(d / 30)}mo` : "1y";
function recall(s, lb) {
  const w = s.w, kind = s.sched || (s.dir === "de_en" ? "recog" : "recall");
  const promptHTML = s.dir === "de_en"
    ? `<div class="q-title">What does this ${L.name} word mean? <span class="muted small">(think of it, then check)</span></div>
       <div class="prompt"><button class="spk" data-a="${w.a || ""}" data-t="${esc(w.de)}">🔊</button><div class="big">${deHTML(w)}</div></div>`
    : `<div class="q-title">${s.dir === "type" ? "Type the " + L.name : "Recall the " + L.name} ${w.g ? `<span class="muted small">(${L.artHint})</span>` : ""}</div>
       ${enPrompt(w.en, "", sensesOf(w) ? enSide(w) : "")}`;
  lb.innerHTML = promptHTML + (s.dir === "type" ? `<input class="type" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type in ${L.name}">
    ${keysHTML()}` :
    `<p class="muted small r-hint" style="text-align:center;margin-top:30px">Say the answer out loud or in your head first – that's what makes it stick.</p>`);
  wireSpeakers(lb);
  if (s.dir === "de_en" && S.settings.autoplay) play(w.a, w.de);
  let suggested = 3, note = "";
  const reveal = () => {
    if (s.dir === "type") {
      const inp = lb.querySelector("#inp"); inp.disabled = true;
      const r = checkTyped(inp.value, [w.type_ans || w.de, ...sameMeaningDe(w)]);
      suggested = r.ok ? (r.note ? 2 : 3) : (r.note && /article/i.test(r.note) ? 2 : 1);
      note = r.ok ? (r.note || "Correct!") : (r.note || "Not quite.");
      blip(r.ok);
    }
    const ans = s.dir === "de_en" ? enSide(w) : deHTML(w);
    lb.querySelector(".r-hint") && lb.querySelector(".r-hint").remove();
    lb.insertAdjacentHTML("beforeend", `<div class="answer-box"><span class="tiny muted">Answer</span><div>${ans}</div></div>${note ? `<div class="note" style="margin:10px 0">${esc(note)}</div>` : ""}<div class="card" style="margin-top:10px">${wordCard(w, { examples: 1 })}</div>`);
    wireSpeakers(lb);
    colorRegister(lb);      // feedback taha-3531: formal / informal in the answer card too
    play(w.a, w.de);
    // feedback taha-bcb5, 02eb: ask the study helper once the answer is shown (the grade buttons stay below)
    if (askOn()) mountAfter(lb, () => askContext(s, "after", suggested >= 3 || s.dir !== "type", ans));
    const st = S.words[w.id] || { ivl: 0, ef: 2.5, reps: 0 };
    f.innerHTML = `<div class="small muted" style="text-align:center;margin-bottom:8px">How well did you remember it?</div><div class="grades">${[1, 2, 3, 4].map(g =>
      `<button class="gr g${g} ${s.dir === "type" && g === suggested ? "sug" : ""}" data-g="${g}"><b>${GRADES[g]}</b><span>${s.relearn ? "" : R.practice ? (g === 1 ? "tomorrow" : "") : fmtIvl(g === 1 ? 0 : nextIvl(schedOf(st, kind), g))}</span></button>`).join("")}</div>`;
    f.querySelectorAll(".gr").forEach(b => (b.onclick = () => grade(+b.dataset.g)));
  };
  const grade = g => {
    if (!s.relearn) {
      gradeReview(w.id, g, kind);
      R.answered++; if (g >= 3) R.right++;
      R.combo = g >= 3 ? R.combo + 1 : g === 2 ? R.combo : 0; R.best = Math.max(R.best, R.combo);   // Good/Easy build the combo, Hard keeps it, Again breaks it
      if (g === 1) R.wrongIds.add(w.id);
    }
    if (g === 1 && !s.relearn) { R.steps.push({ ...s, dir: s.dir === "de_en" ? "de_en" : "en_de", relearn: true, retry: true }); R.total++; }
    next();
  };
  const f = foot(`<button class="btn blue" id="show">${s.dir === "type" ? "Check" : "Show answer"}</button>`);
  f.querySelector("#show").onclick = reveal;
  if (s.dir === "type") {
    const inp = lb.querySelector("#inp");
    lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); }));
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (!inp.disabled) reveal(); } };
    setTimeout(() => inp.focus(), 50);
  }
}

// grammar multiple choice, optionally with a listening prompt (e.g. "which letter do you hear?")
function gmc(s, lb) {
  const q = s.q, opts = shuffle(q.opts);
  lb.innerHTML = `<div class="q-title">${esc(s.label || `Practice ${s.n}/${s.of}`)}</div><div class="card qbox"><div class="qlab">Question</div><div class="gqtext" style="font-size:calc(19px*var(--fs));font-weight:700">${s.pid ? esc(q.q) : glossQ(q.q)}</div></div>
    ${q.audio ? `<button class="spk xl" data-a="${q.audio}" data-t="${esc(q.say || "")}">🔊</button>` : ""}`;
  wireSpeakers(lb);
  if (q.audio) playSoon(q.audio, q.say);
  options(lb, opts.map(o => esc(o)), opts.indexOf(q.a), ok => { if (s.pid && q.say) playSoon("", q.say); answered(s, ok, { correctHTML: esc(q.a), note: q.note || "" }); }, q.opts.every(o => o.length <= 2) ? "g2" : "");
}

// grammar matching question (feedback taha-6a8a): tap a left card, then the right card that goes with it
function gpair(s, lb) {
  const pairs = s.q.pairs, Ls = shuffle(pairs.map((p, i) => [p[0], i])), Rs = shuffle(pairs.map((p, i) => [p[1], i]));
  lb.innerHTML = `<div class="q-title">Practice ${s.n}/${s.of}</div><div class="card qbox"><div class="qlab">Question</div><div class="gqtext" style="font-size:calc(19px*var(--fs));font-weight:700">${glossQ(s.q.q)}</div></div>
    <div class="opts match" id="m">${pairs.map((_, k) => `<button class="opt" data-s="L" data-i="${Ls[k][1]}">${esc(Ls[k][0])}</button><button class="opt" data-s="R" data-i="${Rs[k][1]}">${esc(Rs[k][0])}</button>`).join("")}</div>`;
  let sel = null, left = pairs.length, misses = 0;
  lb.querySelectorAll("#m .opt").forEach(b => (b.onclick = () => {
    if (b.classList.contains("right")) return;
    if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
    const a = sel, ok = a.dataset.i === b.dataset.i;
    sel = null; a.classList.remove("sel");
    if (ok) {
      [a, b].forEach(x => x.classList.add("right"));
      if (--left === 0) { blip(true); setTimeout(() => answered({ ...s, key: "gp:" + s.q.q }, misses === 0, { correctHTML: pairs.map(p => `${esc(p[0])} = ${esc(p[1])}`).join("<br>") }), 450); }
    } else { misses++; blip(false); [a, b].forEach(x => x.classList.add("wrong")); setTimeout(() => [a, b].forEach(x => x.classList.remove("wrong")), 500); }
  }));
}

// phrase flip card (self-rated)
function breakdownHTML(de) {
  const b = phraseBreakdown(de);
  if (b.total < 2 || b.known * 2 < b.total) return "";
  return `<div class="wbw"><div class="muted tiny" style="text-align:center;margin:10px 0 4px">WORD BY WORD · A GUIDE, NOT THE TRANSLATION</div><div class="wbw-row">${b.rows.map(r => `<div class="wbw-c"><div class="de">${esc(r.t)}</div><div class="${r.m ? "" : "muted"}">${r.m ? esc(r.m) : "–"}</div></div>`).join("")}</div></div>`;
}
function flip(s, lb) {
  // a teaching card (feedback 11-20, alex): meaning shown right away under the phrase, one Next button. Self-grading
  // ("Still learning / I knew it") lives only in the recall reviews, so these cards don't count toward accuracy.
  const p = s.p;
  lb.innerHTML = `<div class="q-title">${esc(s.sec)}${p.grp ? ` · <span class="muted">${esc(p.grp)}</span>` : ""}</div>
    <div class="card flip" id="fc"><div class="row" style="justify-content:center"><div class="de">${esc(p.de)}</div></div>
    <div class="en" id="en" style="color:var(--ink)">${phone(esc(p.en))}</div></div>
    <div style="text-align:center"><button class="spk" data-a="${p.a || ""}" data-t="${esc(p.de)}">🔊</button></div>${breakdownHTML(p.de)}${tidbitBtn(p.tidbit)}`;
  wireSpeakers(lb); wireTidbit(lb, p.tidbit);
  if (S.settings.autoplay) play(p.a, p.de);
  const f = foot(`<button class="btn" id="nx">Next</button>`);
  f.querySelector("#nx").onclick = next;
}
// phrase MC (pre-built options)
function read(s, lb) {
  lb.innerHTML = `<div class="q-title">${esc(s.title)}</div>`;
  const opts = shuffle([s.p, ...s.others]);
  if (s.listen) {
    lb.insertAdjacentHTML("beforeend", `<button class="spk xl" data-a="${s.p.a || ""}" data-t="${esc(s.p.de)}">🔊</button>`);
    wireSpeakers(lb); playSoon(s.p.a, s.p.de);
    options(lb, opts.map(o => esc(o.en)), opts.indexOf(s.p), ok => { answered({ ...s, key: s.p.de }, ok, { correctHTML: esc(s.p.en) }); });
  } else {
    lb.insertAdjacentHTML("beforeend", enPrompt(s.p.en));
    options(lb, opts.map(o => esc(o.de)), opts.indexOf(s.p), ok => { answered({ ...s, key: s.p.de }, ok, { correctHTML: esc(s.p.de) }); play(s.p.a, s.p.de); });
  }
}

// ---------- tap a German word in a question to see what it means (Alex's request) ----------
// Meanings come from the word list; common forms the list doesn't hold (ist, den, mir, zum… / est, du, au…) come from L.forms.
let _gIdx = null, _gFor = null;
const ART_RE = () => (L.code === "fr" ? /^(le|la|les)\s+|^l['’]/i : L.code === "cs" ? /^(?!)/ : /^(der|die|das)\s+/i);
function glossIndex() {
  if (_gIdx && _gFor === C.content) return _gIdx;
  _gIdx = new Map(); _gFor = C.content;
  const art = ART_RE(), strip = k => k.trim().replace(art, "");
  const add = (k, w) => { k = strip(k).replace(/^-+|-+$/g, "").trim().toLowerCase(); if (k && !/\s/.test(k) && !_gIdx.has(k)) _gIdx.set(k, w); };
  for (const w of C.content.words) {
    const parts = String(w.de).replace(/[()]/g, ",").split(/[\/,]/);
    if (parts.some(k => /\s/.test(strip(k).trim()))) continue;   // phrases ("Berlin, zwölfter Vierter …") are not single words
    parts.forEach(k => add(k, w));
    [w.pl, w.fem].filter(Boolean).forEach(x => String(x).split(/[\/,]/).forEach(k => add(k, w)));
  }
  return _gIdx;
}
const firstMeaning = en => String(en).split(/;/)[0].trim();
function glossOf(tok, first) {
  // French: "l'école" → "école", "aujourd'hui" stays whole; "allez-vous" → "allez"
  let src = tok;
  if (L.code === "fr") { const m = tok.match(/^(?:l|d|j|m|t|s|n|c|qu)['’](.+)$/i); if (m && !/^aujourd/i.test(tok)) src = m[1]; src = src.split("-")[0]; }
  const t = src.replace(/[^\p{L}ß'’]/gu, "").replace(/['’]$/, ""), low = t.toLowerCase(), idx = glossIndex();
  if (!t) return null;
  const formal = L.formal(t, first); if (formal) return formal;
  const hit = k => idx.get(k) || idx.get(k.replace(/’/g, "'"));
  let w = hit(low);
  if (!w && L.forms[low]) return L.forms[low];
  for (const suf of L.suffixes) {
    if (w) break;
    if (low.endsWith(suf) && low.length - suf.length >= 3) { const st = low.slice(0, -suf.length); w = L.stemTry(st).map(hit).find(Boolean); }
  }
  if (!w) w = L.bare(low).map(hit).find(Boolean);
  return w ? `${w.de} = ${firstMeaning(w.en)}` : null;
}
// a German token as HTML; known words get a dotted underline and show their meaning when tapped
// grammar practice (feedback fa5e/3b12): the German after the instruction ("Which pronoun? …: Wo wohnst ___?") gets tap-for-meaning,
// so a word the course hasn't taught yet is explained where it is used
function glossQ(text) {
  const s = String(text), i = s.lastIndexOf(": ");
  if (i < 0) return s.includes("___") ? s.split(/(\s+)/).map((t, k) => (/^\s+$/.test(t) ? t : glossTok(t, k === 0))).join("") : esc(s);
  return esc(s.slice(0, i + 2)) + s.slice(i + 2).split(/(\s+)/).map((t, k) => (/^\s+$/.test(t) ? t : glossTok(t, k === 0))).join("");
}
function glossTok(tok, first) {
  const g = glossOf(tok, first);
  return g ? `<span class="gw" role="button" tabindex="0" data-g="${esc(g)}">${esc(tok)}</span>` : esc(tok);
}
// Word by word: each German word of a phrase with its meaning (feedback b383, 11-24: "no background of what the words mean").
// Words we can't explain show a dash, and the whole panel is skipped when fewer than half are known.
export function phraseBreakdown(de) {
  const toks = String(de).split(/\s+/).filter(t => /[\p{L}]/u.test(t));
  const rows = toks.map((t, i) => { const g = glossOf(t, i === 0), m = !g ? "" : g.includes(" = ") ? g.split(" = ").slice(1).join(" = ") : g; return { t: t.replace(/[.,!?…]+$/, ""), m }; });
  return { rows, known: rows.filter(r => r.m).length, total: rows.length };
}
export function wireGloss(root) {
  const show = el => {
    document.querySelectorAll(".gloss").forEach(x => x.remove());
    if (!el) return;
    const r = el.getBoundingClientRect(), b = document.createElement("div");
    b.className = "gloss"; b.textContent = el.dataset.g; document.body.appendChild(b);
    const x = Math.max(8, Math.min(window.innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2));
    b.style.left = x + "px"; b.style.top = (window.scrollY + r.top - b.offsetHeight - 8) + "px";
    setTimeout(() => b.remove(), 3500);
  };
  root.addEventListener("click", e => show(e.target.closest(".gw")));
  root.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { const el = e.target.closest(".gw"); if (el) { e.preventDefault(); show(el); } }
  });
}

// Build the sentence: pre-filled words stay in place; tap tiles to fill the blanks in order
function build(s, lb) {
  lb.innerHTML = `<div class="q-title">Complete the sentence</div>
    ${enPrompt(s.ex.en)}
    <div class="answer-line" id="ans">${s.slots.map((x, i) => x.blank ? `<span class="slot" data-k="${i}"></span>` : `<span class="fixed">${glossTok(x.tok, i === 0)}</span>`).join("")}</div>
    <div class="tiles-bank" id="bank">${s.tiles.map((t, i) => `<button class="tile-w" data-i="${i}">${esc(t)}</button>`).join("")}</div>`;
  wireGloss(lb.querySelector("#ans"));
  const slots = [...lb.querySelectorAll(".slot")];
  const f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk");
  const upd = () => (btn.disabled = !slots.some(x => x.dataset.i));   // feedback 11-23: Check opens with any tile placed; missing blanks count as wrong
  lb.querySelectorAll("#bank .tile-w").forEach(b => (b.onclick = () => {
    if (b.classList.contains("used")) return;
    const slot = slots.find(x => !x.dataset.i); if (!slot) return;
    b.classList.add("used"); slot.dataset.i = b.dataset.i; slot.textContent = b.textContent; slot.classList.add("filled");
    upd();
  }));
  slots.forEach(slot => (slot.onclick = () => {
    if (!slot.dataset.i || btn.dataset.done) return;
    lb.querySelector(`#bank .tile-w[data-i="${slot.dataset.i}"]`).classList.remove("used");
    delete slot.dataset.i; slot.textContent = ""; slot.classList.remove("filled"); upd();
  }));
  btn.onclick = () => {
    btn.dataset.done = 1;
    const got = slots.map(x => x.textContent);
    const ok = got.length === s.ans.length && got.every((g, i) => norm(g) === norm(s.ans[i]));
    play(s.ex.a, s.ex.de);
    answered({ ...s, key: "b:" + s.ex.de }, ok, { correctHTML: esc(s.ex.de), allowOverride: s.ans.length > 1,
      note: ok || s.ans.length < 2 ? "" : `${L.name} word order can vary – if yours is also correct, tap “I was right”.` });
  };
}
// Say it in German / French: build the whole phrase from word bubbles, or type it out
function say(s, lb) {
  const hint = [s.ctx, s.note].filter(Boolean).map(esc).join(" · ");
  lb.innerHTML = `<div class="q-title">Say it in ${L.name}</div>
    ${enPrompt(s.en, hint)}
    ${s.mode === "tiles"
      ? `<div class="answer-line" id="ans"></div><div class="tiles-bank" id="bank">${s.tiles.map((t, i) => `<button class="tile-w" data-i="${i}">${esc(t)}</button>`).join("")}</div>`
      : `<div class="muted small" style="margin-bottom:6px">Type the whole sentence</div>
         <input class="type" id="inp" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type in ${L.name}">
         ${keysHTML()}`}`;
  const f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk");
  const finishSay = (ok, note = "", got = "") => {
    const sib = !ok && (s.sibs || []).find(x => norm(x.de) === norm(got));
    if (sib) note = `“${esc(sib.de)}” is right too, but it's the ${esc(sib.note || "other")} form. This one asks for: ${esc(s.note || s.ctx || "the form shown")}.`;
    play(s.a, s.de);
    if (!ok && !sib && L.loose) note = s.answers.map(a => formHint(got, a)).find(Boolean) || note;
    const typo = ok && /typo|accents|spelling/i.test(note);
    answered(s, ok, { correctHTML: esc(s.answers.join("  /  ")), note: note || (ok ? "" : "If yours means the same with a different word order, tap “I was right”."), allowOverride: true, warn: typo, title: typo ? "Right. Watch the spelling." : "" });
  };
  if (s.mode === "tiles") {
    const ans = lb.querySelector("#ans"), placed = [];
    // Check opens as soon as one word is placed (feedback 11-23, mazhar; it was "all words" after 11-19); a short answer is graded wrong
    const draw = () => {
      ans.innerHTML = placed.map((i, k) => `<button class="tile-w" data-k="${k}">${esc(s.tiles[i])}</button>`).join("");
      ans.querySelectorAll(".tile-w").forEach(b => (b.onclick = () => {
        if (btn.dataset.done) return;
        const i = placed.splice(+b.dataset.k, 1)[0];
        lb.querySelector(`#bank .tile-w[data-i="${i}"]`).classList.remove("used"); draw();
      }));
      btn.disabled = !placed.length;
    };
    lb.querySelectorAll("#bank .tile-w").forEach(b => (b.onclick = () => {
      if (b.classList.contains("used") || btn.dataset.done) return;
      b.classList.add("used"); placed.push(+b.dataset.i); draw();
    }));
    btn.onclick = () => {
      if (btn.dataset.done) return; btn.dataset.done = 1;
      const got = placed.map(i => s.tiles[i]).join(" ");
      finishSay(s.answers.some(a => norm(a) === norm(got)), "", got);
    };
  } else {
    const inp = lb.querySelector("#inp");
    const upd = () => (btn.disabled = !inp.value.trim());
    lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); upd(); }));
    inp.oninput = upd;
    const go = () => { if (btn.disabled || btn.dataset.done) return; btn.dataset.done = 1; inp.disabled = true; const r = checkSay(inp.value, s.answers); finishSay(r.ok, r.note, inp.value); };
    btn.onclick = go;
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    setTimeout(() => inp.focus(), 50);
  }
}
// D1 Dictation: hear a whole sentence, type it. "I can't listen now" removes the card without a penalty.
function dictate(s, lb) {
  const e = s.ex, allT = tokens(e.de), gapSet = new Set(s.gap || []), n = s.gap ? s.gap.length : allT.length;
  const gapExp = s.gap ? s.gap.map(i => allT[i]).join(" ") : "";
  const gapLine = s.gap ? `<div class="big dk-gap">${allT.map((t, i) => gapSet.has(i) ? `<span class="dk-blank">${"&nbsp;".repeat(Math.max(4, t.length))}</span>` : esc(t)).join(" ")}</div>` : "";
  lb.innerHTML = `<div class="q-title">${s.gap ? "Type the missing words" : "Type what you hear"}</div>
    <div class="dk-play"><button class="spk xl" id="dkp" aria-label="Play the sentence">🔊</button><button class="spk sm dk-slow" id="dks" aria-label="Play slowly" title="Slowly">🐢</button></div>
    ${gapLine}
    <input class="type" id="inp" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${s.gap ? "Type the missing words, in order" : "Type what you hear"}">
    ${keysHTML()}
    <p class="muted small" style="margin-top:10px">${n} ${s.gap ? "missing words" : "words"}. Capital letters and punctuation do not matter.</p>
    <button class="link nolisten" id="skip" style="display:block;margin:14px auto 0">🔇 I can't listen now</button>`;
  lb.querySelector("#dkp").onclick = () => play(e.a, e.de);
  lb.querySelector("#dks").onclick = () => play(e.a, e.de, true);
  playSoon(e.a, e.de);
  lb.querySelector("#skip").onclick = () => { stopAudio(); R.steps.splice(R.i, 1); R.total--; R.mainTotal = Math.max(1, (R.mainTotal || R.total) - 1); saveRun(); render(); };
  const inp = lb.querySelector("#inp"), f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk");
  const upd = () => (btn.disabled = !inp.value.trim());
  lb.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { inp.value += b.dataset.c; inp.focus(); upd(); }));
  inp.oninput = upd;
  const go = () => {
    if (btn.disabled || btn.dataset.done) return; btn.dataset.done = 1; inp.disabled = true;
    let r = checkDict(inp.value, s.gap ? gapExp : e.de);
    const whole = s.gap && !r.ok && checkDict(inp.value, e.de);   // the learner typed the full sentence: also right
    if (whole && whole.ok) r = whole;
    const want = s.gap ? gapExp : e.de, shown = s.gap ? esc(e.de) : diffHTML(e.de, inp.value);
    if (r.ok && r.warn) answered(s, true, { warn: true, title: "Right. Watch the spelling.", html: `Correct spelling<br><b>${s.gap ? diffHTML(gapExp, inp.value) : shown}</b><br><span class="muted">${esc(e.en)}</span>` });
    else if (r.ok) answered(s, true, { note: e.en });
    else if (nearly(inp.value, want) || (s.gap && nearly(inp.value, e.de))) answered(s, false, { title: "Almost. Check the spelling.", correctHTML: `${shown}<br>${s.gap ? diffHTML(gapExp, inp.value) : ""}`, note: e.en });
    else answered(s, false, { correctHTML: shown, note: e.en });
  };
  btn.onclick = go;
  inp.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } };
  setTimeout(() => inp.focus(), 50);
}
// D3 Translate a sentence, German to English (English to German is the typed "say" step). Tap a word for its meaning.
function trans(s, lb) {
  const e = s.ex, answers = enAnswers(e.en);
  const de = e.de.split(/(\s+)/).map((t, k) => (/^\s+$/.test(t) ? t : glossTok(t, k === 0))).join("");
  lb.innerHTML = `<div class="q-title">Translate into English</div>
    <div class="prompt"><button class="spk" data-a="${e.a || ""}" data-t="${esc(e.de)}">🔊</button><div class="big gqtext">${de}</div></div>
    <p class="muted small">Tap an underlined word to see its meaning.</p>
    <input class="type" id="inp" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type in English">`;
  wireSpeakers(lb);
  if (S.settings.autoplay) playSoon(e.a, e.de);
  const inp = lb.querySelector("#inp"), f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk");
  inp.oninput = () => (btn.disabled = !inp.value.trim());
  const go = () => {
    if (btn.disabled || btn.dataset.done) return; btn.dataset.done = 1; inp.disabled = true;
    const r = checkEn(inp.value, answers), other = answers.filter(a => normEn(a) !== normEn(inp.value));
    if (r.ok && r.warn) answered(s, true, { warn: true, title: "Right. Watch the spelling.", note: r.note });
    else if (r.ok) answered(s, true, { note: other.length ? "Also accepted: " + other.join("  /  ") : "" });
    else answered(s, false, { correctHTML: esc(answers.join("  /  ")), note: "If yours means the same, tap “I was right”.", allowOverride: true });
  };
  btn.onclick = go;
  inp.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } };
  setTimeout(() => inp.focus(), 50);
}
// D2 Put the words in order: tap the tiles to build the German sentence from the English. Tap a placed tile to take it back.
function scramble(s, lb) {
  lb.innerHTML = `<div class="q-title">Put the words in order</div>
    ${enPrompt(s.ex.en)}
    <div class="answer-line" id="ans"></div>
    <div class="tiles-bank" id="bank">${s.tiles.map((t, i) => `<button class="tile-w" data-i="${i}">${esc(t)}</button>`).join("")}</div>
    <p class="muted small" style="margin-top:10px">Some tiles are wrong on purpose.</p>`;
  const f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk"), ans = lb.querySelector("#ans"), placed = [];
  const draw = () => {
    ans.innerHTML = placed.map((i, k) => `<button class="tile-w" data-k="${k}">${esc(s.tiles[i])}</button>`).join("");
    ans.querySelectorAll(".tile-w").forEach(b => (b.onclick = () => {
      if (btn.dataset.done) return;
      const i = placed.splice(+b.dataset.k, 1)[0];
      lb.querySelector(`#bank .tile-w[data-i="${i}"]`).classList.remove("used"); draw();
    }));
    btn.disabled = !placed.length;
  };
  lb.querySelectorAll("#bank .tile-w").forEach(b => (b.onclick = () => {
    if (b.classList.contains("used") || btn.dataset.done) return;
    b.classList.add("used"); placed.push(+b.dataset.i); draw();
  }));
  btn.onclick = () => {
    if (btn.dataset.done) return; btn.dataset.done = 1;
    const got = placed.map(i => s.tiles[i]), ok = got.length === s.toks.length && got.every((g, k) => norm(g) === norm(s.toks[k]));
    play(s.ex.a, s.ex.de);
    const mine = got.map((g, k) => (norm(g) === norm(s.toks[k]) ? esc(g) : `<mark class="dk">${esc(g)}</mark>`)).join(" ");
    answered(s, ok, { correctHTML: esc(s.ex.de), allowOverride: true, html: ok ? "" : `Yours: ${mine}`,
      note: ok ? "" : `${L.name} word order can vary – if yours is also correct, tap “I was right”.` });
  };
}
// D5 Find the mistake. Step 1: tap the wrong word. Step 2: pick the fix. One answer for the card; a wrong tap skips step 2.
function errspot(s, lb) {
  const fixed = s.toks.map((t, k) => (k === s.i ? t.replace(s.wrong, s.right) : t)).join(" ");
  const fail = (why) => answered(s, false, { correctHTML: esc(fixed), html: `${why} <b>${esc(s.wrong)}</b> should be <b>${esc(s.right)}</b>.`, note: "", });
  const finishOk = () => answered(s, true, { html: s.tip });
  let sel = -1;
  lb.innerHTML = `<div class="q-title">Find the mistake</div>
    <p class="muted" style="margin:8px 0 0">One word in this sentence is wrong. Tap it.</p>
    <div class="fx-sent" id="sent">${s.toks.map((t, k) => `<button class="fx-w" data-k="${k}">${esc(t)}</button>`).join("")}</div>
    <div class="muted small" style="margin-top:10px">${esc(s.ex.en)}</div>`;
  const f = foot(`<button class="btn" id="chk" disabled>Check</button>`), btn = f.querySelector("#chk");
  lb.querySelectorAll("#sent .fx-w").forEach(b => (b.onclick = () => {
    if (btn.dataset.done) return;
    lb.querySelectorAll("#sent .fx-w").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = +b.dataset.k; btn.disabled = false;
  }));
  btn.onclick = () => {
    if (btn.dataset.done) return; btn.dataset.done = 1;
    if (sel !== s.i) return fail(`That word is fine. The mistake was`);
    // step 2: the fix
    document.querySelectorAll(".lesson-foot").forEach(x => x.remove());
    lb.innerHTML = `<div class="q-title">Now fix it</div>
      <p class="muted" style="margin:8px 0 0">Pick the word that replaces <b>${esc(s.wrong)}</b>.</p>
      <div class="fx-sent">${s.toks.map((t, k) => (k === s.i ? `<span class="fx-w gone">${esc(t)}</span>` : `<span class="fx-w">${esc(t)}</span>`)).join("")}</div>
      <div class="fx-opts">${s.opts.map(o => `<button class="fx-opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    lb.querySelectorAll(".fx-opt").forEach(p => (p.onclick = () => {
      if (lb.dataset.done) return; lb.dataset.done = 1;
      const ok = norm(p.dataset.o) === norm(s.right);
      p.classList.add(ok ? "right" : "bad");
      if (!ok) lb.querySelectorAll(".fx-opt").forEach(x => { if (norm(x.dataset.o) === norm(s.right)) x.classList.add("right"); });
      play(s.ex.a, s.ex.de);
      if (ok) finishOk(); else answered(s, false, { correctHTML: esc(fixed), html: s.tip });
    }));
  };
}
// D7 Regular verb drill: tap the ending for each person. Each person counts on its own; the wrong ones come back once.
function conj(s, lb) {
  const stem = s.w.de.slice(0, -2), todo = s.only || CONJ.map((_, i) => i), res = {};
  let at = 0;
  const strip = `<details class="wmore" style="margin-top:8px"><summary>Pattern hint</summary><div class="fx-pat" style="margin-top:6px"><b>Pattern:</b> ${CONJ.map(([p, e]) => `${p} <b>-${e}</b>`).join(" · ")}</div></details>`;
  const draw = () => {
    lb.innerHTML = `<div class="q-title">Complete the verb: ${esc(s.w.de)}</div><p class="muted" style="margin:4px 0 0">${esc(s.w.en)}</p>${strip}
      <div class="fx-tab">${CONJ.map(([p, e], i) => {
        const cell = !todo.includes(i) ? `${esc(stem)}<span class="end ok">${e}</span>`
          : i in res ? `${esc(stem)}${res[i] === e ? `<span class="end ok">${e}</span>` : `<span class="end no">${res[i]}</span> <span class="end ok">${e}</span>`}`
          : todo[at] === i ? `${esc(stem)}<span class="blank"></span>` : `<span class="muted">${esc(stem)}</span>`;
        return `<div class="fx-r${todo[at] === i && !(i in res) ? " cur" : ""}"><span class="pr">${p}</span><span>${cell}</span></div>`;
      }).join("")}</div>
      <div class="fx-opts" id="ends">${CONJ_ENDS.map(e => `<button class="fx-opt" data-e="${e}">-${e}</button>`).join("")}</div>`;
    lb.querySelectorAll("#ends .fx-opt").forEach(b => (b.onclick = () => pick(b.dataset.e)));
  };
  const pick = e => {
    if (at >= todo.length) return;                    // a second tap after the last person
    const i = todo[at]; res[i] = e; at++;
    const ok = e === CONJ[i][1]; blip(ok);
    if (at < todo.length) return draw();
    const wrong = todo.filter(k => res[k] !== CONJ[k][1]);
    draw(); lb.querySelectorAll("#ends .fx-opt").forEach(b => (b.disabled = true));
    s.only = wrong.length ? wrong : undefined;        // the retry asks only for these
    play(s.w.a, s.w.de);
    answered(s, !wrong.length, { title: wrong.length ? `${todo.length - wrong.length} of ${todo.length} right` : "", html: wrong.map(k => CONJ_TIP[CONJ[k][0]]).join("<br>"),
    });
  };
  draw();
}
// Fill the gap: choose the missing word (English translation shown as a hint)
function cloze(s, lb) {
  const toks = s.ex.de.split(/(\s+)/);
  let blanked = false;
  const sent = toks.map((t, k) => { const bare = t.replace(/[.,!?]/g, ""); if (!blanked && bare.toLowerCase() === s.ans.toLowerCase()) { blanked = true; return t.replace(bare, "<span class=\"gap\">____</span>"); } return /\S/.test(t) ? glossTok(t, k === 0) : esc(t); }).join("");
  lb.innerHTML = `<div class="q-title">Fill the gap</div><div class="card"><div style="font-size:calc(20px*var(--fs));font-weight:700" id="csent">${sent}</div>
    <div class="muted" style="margin-top:6px;font-size:calc(20px*var(--fs))">${esc(s.ex.en)}</div></div>`;
  wireGloss(lb.querySelector("#csent"));
  const opts = shuffle(s.opts);
  options(lb, opts.map(o => esc(o)), opts.indexOf(s.opts[0]), ok => { play(s.ex.a, s.ex.de); answered({ ...s, key: "c:" + s.ex.de }, ok, { correctHTML: esc(s.ex.de) }); });
}

// ---------- finishing ----------
function finish() {
  ct.stop();
  clearRun();
  const r = R; R = null;
  const acc = r.answered ? Math.round(100 * r.right / r.answered) : 100;
  const before = xpToday(), lvBefore = level(progress().total).lv, rkBefore = rank(progress().total).r;
  const xp = r.onFinish ? r.onFinish(r, acc) : 0;
  const lvAfter = level(progress().total).lv, rkAfter = rank(progress().total).r;
  if (courseInfo(COURSE).type === "language") applyAura(lvAfter);
  if (rkAfter !== rkBefore) window.dispatchEvent(new Event("a1:rank")); // the app updates the party avatar, widget and open page
  const goal = goalFor(); const goalHit = before < goal && xpToday() >= goal;
  const mins = Math.max(1, Math.round((Date.now() - r.t0) / 60000));
  const perfect = r.answered > 0 && r.right >= r.answered && r.kind !== "review";
  const cheer = cheerFor(acc, perfect);
  const words = [...r.words].map(id => C.word[id]).filter(Boolean);
  if (r.failed) {
    view().innerHTML = `<div class="done-wrap"><div class="sysbanner">Good effort</div><div class="cheer-art">💪</div>
      <h1>Nice try — one more go!</h1>
      <p class="cheer">You got <b>${r.right}</b> right this time${r.best > 1 ? ` and a best streak of ${r.best}` : ""}. One more round and this part is yours — it counts once you reach ${PASS_ACC}%.</p>
      <p class="muted small">${esc(r.title)}</p>
      <div class="tiles"><div class="tile"><b style="color:#ffc800">+${xp}</b><span>XP</span></div>
      <div class="tile"><b style="color:var(--amber)">${acc}%</b><span>Accuracy</span></div>
      <div class="tile"><b style="color:#ff9f43">${r.best}</b><span>Best combo</span></div></div>
      ${r.wrongIds.size ? `<p class="muted small">Words to watch: ${[...r.wrongIds].slice(0, 8).map(id => esc(C.word[id].de)).join(", ")}</p>` : ""}</div>`;
    const ft = foot(`<div class="row"><button class="btn ghost grow" id="home" style="margin-top:0">Later</button><button class="btn grow" id="again" style="margin-top:0">Try again</button></div>`);
    ft.querySelector("#home").onclick = () => { document.body.classList.remove("in-lesson"); location.hash = "#/today"; };
    ft.querySelector("#again").onclick = r.retry;
    return;
  }
  view().innerHTML = `<div class="done-wrap"><div class="sysbanner">${r.kind === "review" ? "Training complete" : "Quest cleared"}</div>
    ${lvAfter < lvBefore ? `<div class="levelup" style="color:#ff8ea3;text-shadow:0 0 14px #ff4d6d">LEVEL DOWN</div><p class="muted">Level ${lvBefore} → ${lvAfter}: forgotten words count less until you recall them again.</p>` : ""}
    ${r.kind === "review" ? `<p class="small muted">Again ${r.grades[1]} · Hard ${r.grades[2]} · Good ${r.grades[3]} · Easy ${r.grades[4]}</p>` : ""}
    ${levelUpBlock(lvBefore, lvAfter, rkBefore, rkAfter)}<div class="cheer-art">${cheer.art}</div>
    <h1>${perfect ? "Perfect!" : r.kind === "review" ? "Review done!" : r.lessonDone ? "Lesson complete!" : r.bitOf ? `Part ${r.bitOf[0]} of ${r.bitOf[1]} done!` : "Well done!"}</h1>
    <p class="cheer">${esc(cheer.line)}</p>
    <p class="muted small">${esc(r.title)}</p>
    <div class="tiles"><div class="tile"><b style="color:${xp < 0 ? "var(--red)" : "#ffc800"}">${xp < 0 ? "" : "+"}${xp}</b><span>XP</span></div>
    <div class="tile"><b style="color:var(--green)">${acc}%</b><span>Accuracy</span></div>
    <div class="tile"><b style="color:#ff9f43">${r.best}</b><span>Best combo</span></div></div>
    ${r.kind === "review" ? (r.practice ? practiceNote() : reviewXpWhy(r, xp)) : ""}
    ${words.length ? `<div class="card" style="text-align:left"><div style="font-weight:800;margin-bottom:6px">🗣 ${words.length} word${words.length > 1 ? "s" : ""} practised · ${mins} min</div>
      <div class="chips">${words.map(w => `<button class="chip spkchip" data-a="${w.a || ""}" data-t="${esc(w.de)}">🔊 ${esc(w.de)}</button>`).join("")}</div></div>` : ""}
    ${r.item && r.item.goal ? `<div class="card" style="text-align:left"><div style="font-weight:800">Can you do this now?</div><p style="margin:6px 0 10px">${esc(r.item.goal)}</p>
      <div class="row" style="gap:8px"><button class="btn ghost sm grow" id="ican">Yes</button><button class="btn ghost sm grow" id="notyet">Not yet: practise</button></div></div>` : ""}
    ${r.item && AFTER_HOOK ? AFTER_HOOK(r.item) : ""}
    ${goalHit ? `<div class="card" style="background:var(--amber-l)">🎯 <b>Daily goal reached!</b> Your streak is safe for today.</div>` : ""}
    ${r.wrongIds.size ? `<p class="muted small">Words to watch: ${[...r.wrongIds].slice(0, 8).map(id => esc(C.word[id].de)).join(", ")}</p>` : ""}
  </div>`;
  wireSpeakers(view());
  const ican = view().querySelector("#ican"); if (ican) ican.onclick = () => (ican.closest(".card").innerHTML = "✅ Good. The review keeps it fresh.");
  const ny = view().querySelector("#notyet"); if (ny) ny.onclick = () => startMixedPractice(r.item.words);
  view().querySelectorAll("[data-go]").forEach(b => (b.onclick = () => { document.body.classList.remove("in-lesson"); location.hash = b.dataset.go; }));
  // next part: the app may pick a part of another lesson (alternating lessons), else the next part of this one
  const nx = NEXT_HOOK && r.kind !== "review" && (r.bitOf || r.lessonDone) ? NEXT_HOOK() : null;
  const goNext = nx ? nx.go : r.nextBit;
  const ft = foot(goNext ? `<div class="row"><button class="btn ghost grow" id="home" style="margin-top:0">Later</button><button class="btn grow" id="nb" style="margin-top:0">Next part ›</button></div>
      ${nx ? `<div class="muted tiny" style="text-align:center;margin-top:6px">Next: ${esc(nx.label)}</div>` : ""}`
    : `<button class="btn" id="go">Continue</button>`);
  const home = () => leaveLesson(r.toCaller);
  (ft.querySelector("#go") || ft.querySelector("#home")).onclick = home;
  const nb = ft.querySelector("#nb"); if (nb) nb.onclick = goNext;
}
const practiceNote = () => `<details class="card xpwhy" style="text-align:left"><summary style="font-weight:800;cursor:pointer">Why +0 XP?</summary>
    <p class="muted small" style="margin:8px 0 0">Memory training is extra practice: it earns no XP and never changes when your words come back for review. The accuracy and combo above are just for you.</p></details>`;
// "How was this XP worked out?" for review sessions (feedback 2682: "why did my xp drop by 1?"); open by default when the total is below zero
function reviewXpWhy(r, xp) {
  const [, again, hard, good, easy] = r.grades, n = again + hard + good + easy;
  if (!n) return "";
  const fmt = v => (v < 0 ? "−" : "+") + Math.abs(+v.toFixed(1));
  const parts = [];
  if (again) parts.push(`${again} Again × −0.5 = ${fmt(XPR.forgot * again)}`);
  if (good + easy) parts.push(`${good + easy} Good/Easy × +0.2 = ${fmt(XPR.recall * (good + easy))}`);
  if (hard) parts.push(`${hard} Hard × 0`);
  const rate = Math.round(100 * (hard + good + easy) / n), bonus = rate >= 80;
  const raw = XPR.recall * (good + easy) + XPR.forgot * again + (bonus ? XPR.reviewBonus : 0);
  const rounded = Math.abs(raw - xp) > 0.001;
  return `<details class="card xpwhy" style="text-align:left"${raw < 0 ? " open" : ""}><summary style="font-weight:800;cursor:pointer">How was this calculated?</summary>
    <p class="small" style="margin:8px 0 4px">${parts.join(" · ")}${bonus ? ` · recall bonus +1` : ""}<br><b>= ${fmt(raw)}${rounded ? `, rounded to ${fmt(xp)}` : ""} XP</b></p>
    <p class="muted small" style="margin:4px 0 0">You remembered ${rate}% of the words${bonus ? ", so you got the +1 bonus." : ". Get 80% or more and you earn a +1 bonus."} Forgetting a word costs a bit more than remembering one earns.</p></details>`;
}
let NEXT_HOOK = null; // () => {label, go} | null, set by the app (Quest Mode path order)
export const setNextHook = f => { NEXT_HOOK = f; };
let AFTER_HOOK = null; // (vocab item) => extra HTML for the finish screen of a whole lesson; buttons with data-go="#/..."
export const setAfterHook = f => { AFTER_HOOK = f; };
// Level-up and rank-up animation (12-05, design C4, feedback taha-9b54). Each rank has its own colour (hero.js RANK_COLOR).
// Rank change: the old rank squeezes small, becomes the new rank (letter and colour change) and expands with shockwaves. Level change
// alone: a small ring in the current rank's colour. The text is three lines: headline, level line, rank line (rank change only).
function levelUpBlock(lvBefore, lvAfter, rkBefore, rkAfter) {
  const up = lvAfter > lvBefore, rk = rkAfter !== rkBefore;
  if (!up && !rk) return "";
  const lvl = up ? `<div class="lu-t2">LEVEL ${lvBefore} → <b>${lvAfter}</b></div>` : "";
  if (rk) {
    return `<div class="lu lu-rank" style="--lo:${RANK_COLOR[rkBefore]};--ln:${RANK_COLOR[rkAfter]}"><div class="lu-ew"><span class="lu-in"></span><span class="lu-sq"></span><span class="lu-sq"></span>
      <div class="lu-emb"><span class="L1">${rkBefore}</span><span class="L2">${rkAfter}</span></div></div>
      <div class="lu-t1">RANK UP!</div>${lvl}<div class="lu-t3">RANK <b class="o">${rkBefore}</b> → <b class="n">${rkAfter}</b></div></div>`;
  }
  return `<div class="lu lu-level" style="--lo:${RANK_COLOR[rkAfter]}"><div class="lu-ew"><span class="lu-ring"></span><div class="lu-emb lo"><span>${rkAfter}</span></div></div>
    <div class="lu-t1">LEVEL UP!</div>${lvl}</div>`;
}
function evolveCard(r) {
  return `<div class="evolve">✦ Rank up ✦<br><b>${r}-Rank</b><br><span class="tiny">in ${C.course ? C.course.title : "this course"}</span></div>`;
}
function cheerFor(acc, perfect) {
  const CH = L.cheers;
  const set = perfect ? CH.perfect : acc >= 80 ? CH.great : CH.ok;
  const [art, line] = set[Math.floor(Math.random() * set.length)];
  return { art, line };
}

// ---------- public starters ----------
// A lesson part only counts (A1 %, level, words entering reviews) when at least this share of first answers was right.
export const PASS_ACC = 60;
// XP for a finished part (scheme 2, 11-19): +1 per new word/phrase, +2 per part, +1 if every first answer was right,
// +5 when the whole lesson is done. A part finished before gives +1 only.
function partXP(fresh, acc, repeat, lessonDone) {
  if (repeat) return XPR.repeat;
  return fresh * XPR.newItem + XPR.part + (acc >= 100 ? XPR.perfect : 0) + (lessonDone ? XPR.lesson : 0);
}
function failedPart(r, acc, retry) {
  const xp = XPR.failed;                         // effort still earns a little XP, but no completion
  if (xp > 0) addXP(xp);
  r.failed = true; r.retry = retry;
  return xp;
}
// count the sentences produced in this run: a right answer adds one, a wrong answer takes one away
function recordSay(r) {
  S.say = S.say || {};
  for (const [k, ok] of Object.entries(r.say || {})) S.say[k] = ok ? (S.say[k] || 0) + 1 : Math.max(0, (S.say[k] || 0) - 1);
}
let BEFORE_HOOK = null; // (vocab item) => a step that comes before the first part of a lesson, or null
export const setBeforeHook = f => { BEFORE_HOOK = f; };
// the words of the part, plus (a) the lesson's dialogue before the first part and (b) one typed grammar question
// from an earlier finished practice, so old grammar comes back inside new lessons
function lessonSteps(item, bit) {
  const steps = pt.on() ? patternBitSteps(item, bit) : vocabBitSteps(item, bit);
  const first = bit === 0 && !S.done[item.id] && BEFORE_HOOK && BEFORE_HOOK(item);
  const old = (C.content.grammar || []).filter(g => g.num < item.n && ((C.gparts || {})[g.id] || [g.id]).every(id => S.done[id]))
    .flatMap(g => g.q.filter(q => q.strict).map(q => ({ q, key: grammarKey(g.id, q) })));
  const weak = pt.on() && pt.weakQuestion("From an earlier lesson");
  if (weak) steps.push(weak);
  else if (old.length) {
    const due = new Set(dueGrammar().map(x => x.key));
    const one = shuffle(old.filter(x => due.has(x.key)))[0] || shuffle(old)[0];
    steps.push({ t: "gq", label: "From an earlier lesson", q: one.q, key: one.key, gkey: one.key, free: true });
  }
  return first ? [first, ...steps] : steps;
}
const vocabFinish = (item, bit) => (r, acc) => {
  recordSay(r);
  if (acc < PASS_ACC && !S.done[item.id]) return failedPart(r, acc, () => startVocab(item, bit));
  const n = bitsOf(item).length, ids = bitsOf(item)[bit], repeat = !!(S.done[item.id] || ((S.bits || {})[item.id] || [])[bit]);
  const fresh = ids.filter(id => !S.words[id]).length;
  ids.forEach(id => learnWord(id));
  const done = completeBit(item, bit, acc, 0);
  const xp = partXP(fresh, acc, repeat, done);
  S.log.at(-1).xp = xp;
  addXP(xp);
  r.bitOf = [bit + 1, n]; r.lessonDone = done;
  if (done) r.item = item;
  const nx = bit + 1 < n && !S.done[item.id] ? bit + 1 : null;
  if (nx != null) r.nextBit = () => startVocab(item, nx);
  return xp;
};
export function startVocab(item, bit = 0) {
  runLesson({
    title: `Lesson ${item.n}: ${item.title}`, kind: "vocab", steps: lessonSteps(item, bit),
    meta: { fn: "vocab", id: item.id, bit }, onFinish: vocabFinish(item, bit),
  });
}
const practiceFinish = () => r => { const [, again, hard, good, easy] = r.grades, n = again + hard + good + easy || 1; r.recallRate = Math.round(100 * (hard + good + easy) / n); return 0; };
/** extra recall practice (feedback 11-23: "why do I not have any recall exercises?"): when nothing is due, drill words anyway.
 *  No XP or penalties. Only a miss changes the schedule: that word is due tomorrow (practiceMiss). */
export function startPractice(ids, onDone) {
  runLesson({ title: `${ids.length} words practised`, kind: "review", practice: true, steps: reviewSteps(ids),
    meta: onDone ? null : { fn: "practice" },
    onFinish: r => { const xp = practiceFinish()(r); if (onDone) onDone(r); return xp; } });
}
/** Practice on demand (12-03): any learned words, weak ones first, varied exercises, same grades on screen.
 *  Changes nothing in the schedule: no dates, no XP, no penalty (like the games). */
export function startMixedPractice(ids, onDone) {
  runLesson({ title: `${ids.length} words practised`, kind: "review", practice: true, noSched: true, steps: mixedReviewSteps(ids, { practice: true }),
    meta: onDone ? null : { fn: "practice" },
    onFinish: r => { const xp = practiceFinish()(r); if (onDone) onDone(r); return xp; } });
}
// ---- Practice page: the learner picks the exercise types (12-03) ----
// Groups of types for the Practice page: [group id, group name, [[type id, name], ...]]
export const PRACTICE_TYPES = [
  ["words", "Words", [["mc", "Pick the meaning"], ["type", "Type the word"], ["listen", "Listen and pick"], ["match", "Match pairs"]]],
  ["sentences", "Sentences", [["dictate", "Dictation"], ["trans", "Translate to English"], ["scramble", "Put the words in order"], ["errspot", "Find the mistake"], ["say", "Say / type the sentence"]]],
  ["groups", "Groups", [["conj", "Verb drill"]]],
];
/** Steps for chosen exercise types only. `pool`: word ids, weakest first. `n`: how many words to practise.
 *  The cards are split evenly between the groups that were chosen. Words with no fitting card are skipped. */
export function typedSteps(pool, types, n) {
  const set = new Set(types), group = g => PRACTICE_TYPES.find(x => x[0] === g)[2].map(t => t[0]).filter(k => set.has(k));
  const wordKinds = group("words"), sentKinds = group("sentences"), grpKinds = group("groups");
  const cats = [wordKinds, sentKinds, grpKinds].filter(k => k.length).length;
  if (!cats) return [];
  const budget = Math.ceil(n / cats), out = [];
  const ws = pool.map(id => C.word[id]).filter(Boolean);
  if (wordKinds.length) {
    const hear = !(S.settings && (S.settings.noListen || S.settings.sound === false));
    const kinds = wordKinds.filter(k => k !== "match");
    let rest = ws.slice(0, budget);
    if (wordKinds.includes("match")) {            // one pairs round of up to 5 words; the other types get the rest
      const take = kinds.length ? rest.slice(0, Math.min(5, Math.ceil(rest.length / 2))) : rest;
      for (let i = 0; i < take.length; i += 5) { const ms = matchStep(take.slice(i, i + 5)); if (ms) out.push({ ...ms, rv: "recog" }); }
      if (kinds.length) rest = rest.slice(take.length);
    }
    let k = Math.floor(Math.random() * 3);
    for (const w of rest) {
      const ok = kinds.filter(x => x === "mc" || (x === "type" && w.type_ans) || (x === "listen" && w.a && hear));
      if (!ok.length) continue;
      const kind = ok[k++ % ok.length], key = `${w.id}:p${k}`;
      out.push(kind === "mc" ? (Math.random() < 0.5 ? { t: "mc", w, dir: "en_de", rv: "recall", key } : { t: "mc", w, dir: "de_en", rv: "recog", key })
        : kind === "type" ? { t: "type", w, rv: "recall", key } : { t: "listen", w, rv: "recog", key });
    }
  }
  if (sentKinds.length) out.push(...sentenceCards(pool, { max: budget, practice: true, only: sentKinds }));
  if (grpKinds.length) out.push(...groupCards(pool, { max: Math.min(budget, 8), only: grpKinds }));
  return shuffle(out);
}
/** run a Practice session from ready steps (the types page and the quick mix share this). No dates, XP or penalties change. */
export function startPracticeSteps(steps, words, onDone) {
  runLesson({ title: `${words} words practised`, kind: "review", practice: true, noSched: true, steps,
    meta: onDone ? null : { fn: "practice" },
    onFinish: r => { const xp = practiceFinish()(r); if (onDone) onDone(r); return xp; } });
}
const GR_PER_REVIEW = 6;
const PAT_PER_REVIEW = 4;
const grammarCards = () => {
  const pats = pt.dueSteps(PAT_PER_REVIEW);
  return [...pats, ...dueGrammar().slice(0, GR_PER_REVIEW - pats.length).map(x => pt.renewGrammar(x) || { t: "gq", label: "Grammar", q: x.q, key: x.key, gkey: x.key })];
};
// Speaking inside the review: up to 4 recall cards are said aloud (English → German). The app listens and grades.
const SAY_PER_REVIEW = 4;
function spokenCards(steps) {
  if (!pt.on() || !speakOn()) return steps;
  let n = 0;
  return steps.map(s => (s.t === "recall" && s.dir === "en_de" && n < SAY_PER_REVIEW && speakable(s.w) && Math.random() < 0.5 ? (n++, { t: "sayit", w: s.w, rv: "recall", key: s.w.id + ":say" }) : s));
}
const reviewFinish = ids => r => {
  if (!ids.length) {
    const n = r.answered || 1, rate = r.right / n;
    const xp = Math.round(XPR.recall * r.right + XPR.forgot * (n - r.right) + (rate >= 0.8 ? XPR.reviewBonus : 0));
    const d = today(); S.reviews[d] = (S.reviews[d] || 0) + n;
    if (xp >= 0) addXP(xp); else addPenalty(-xp, `Low grammar review score (${Math.round(rate * 100)}%)`);
    r.recallRate = Math.round(rate * 100);
    return xp;
  }
  const [, again, hard, good, easy] = r.grades, n = again + hard + good + easy || 1;
  const rate = (hard + good + easy) / n;
  // recalling earns a little (+0.2 per Good/Easy), forgetting costs more (−0.5 per Again), +1 at ≥80 % recalled; rounded once
  const gramN = r.gramTotal || 0, gramR = r.gramRight || 0;
  const xp = Math.round(XPR.recall * (good + easy + gramR) + XPR.forgot * (again + Math.max(0, gramN - gramR)) + (rate >= 0.8 ? XPR.reviewBonus : 0));
  const d = today(); S.reviews[d] = (S.reviews[d] || 0) + ids.length;
  if (xp >= 0) addXP(xp); else addPenalty(-xp, `Low review score (${Math.round(rate * 100)}% recalled)`);
  r.recallRate = Math.round(rate * 100);
  return xp;
};
export function startReview(ids) {
  const gram = grammarCards();
  runLesson({
    title: ids.length ? `${ids.length} words reviewed` : "Grammar review", kind: "review", steps: [...spokenCards(reviewSteps(ids)), ...(pt.on() ? sentenceCards(ids, { max: 1, only: ["dictate"] }) : []), ...gram],   // one short sentence to write by ear
    meta: { fn: "review", ids }, onFinish: reviewFinish(ids),
  });
}
// ---------- pattern lessons ----------
const patternFinish = item => (r, acc) => {
  if (acc < PASS_ACC && !S.done[item.id]) return failedPart(r, acc, () => startPattern(item));
  const repeat = !!S.done[item.id];
  pt.seedReview(item.pid, n => addDays(today(), n));
  completeItem(item.id, acc, 0);
  const xp = repeat ? XPR.repeat : XPR.grammarPart + (acc >= 100 ? XPR.perfect : 0) + XPR.lesson;
  S.log.at(-1).xp = xp; r.lessonDone = !repeat;
  addXP(xp);
  return xp;
};
export function startPattern(item) {
  runLesson({ title: `Pattern: ${item.title}`, kind: "pattern", steps: pt.lessonSteps(item.pid), meta: { fn: "pattern", id: item.id }, onFinish: patternFinish(item) });
}
/** extra practice of some patterns: no path progress, but answers on new words count for the pattern */
export function startPatternPractice(pids, title = "Pattern practice") {
  const steps = shuffle(pids.flatMap(p => pt.questions(p, pids.length > 2 ? [1, 2] : [0, 1, 1, 2, 2])));
  runLesson({ title, kind: "pattern", toCaller: true, steps, onFinish: () => 0 });
}

// ---------- speaking vocabulary: English → say the German aloud ----------
const sayItStep = w => (w ? { t: "sayit", w, key: w.id + ":say" } : null);
/** the spoken answer of a lesson part: a whole sentence when there is a fair one, else one word */
function spokenStep(front, fr, ctx) {
  const f = fr[1] || fr[0];
  if (f) return { t: "sayit", p: { de: f.de, en: f.en, a: f.a }, sayDe: f.de, key: "sp:" + f.de };
  for (const w of front) {
    const e = fairSentence({ ...w, ex: (w.ex || []).filter(x => x.en && !/[()]/.test(x.en) && !/\s[–—-]\s/.test(x.de)) }, [w], { min: 2, max: 7 }, ctx);
    if (e) return { t: "sayit", w, p: { de: e.de, en: e.en, a: e.a }, key: w.id + ":say" };
  }
  return sayItStep(front.find(w => speakable(w)));
}
/** a question of this lesson or an earlier one (questions.md), the least answered first. Its own questions come in the last part. */
function askStep(item, bit) {
  const own = item.n, last = bit === bitsOf(item).length - 1, all = C.content.asks || [], said = S.say || {}, mine = all.filter(q => q.lesson === own);
  const finished = q => !!S.done[`l${q.lesson}v`];   // review 12-18: a question must not come before its lesson is finished
  const open = [...all.filter(q => q.lesson < own && finished(q)).slice(-12), ...(own === 1 ? mine.slice(0, bit + 1) : last ? mine : [])];
  const q = open.map(x => [x, (said["q:" + x.de] || 0) * 10 - (x.lesson === own ? 5 : 0) + Math.random()]).sort((a, b) => a[1] - b[1]).map(x => x[0])[0];
  return q ? { t: "ask", q, sayDe: "q:" + q.de, key: "q:" + q.de } : null;
}
const speakFinish = () => r => {
  recordSay(r);
  const xp = Math.round(XPR.recall * r.right + (r.answered && r.right / r.answered >= 0.8 ? XPR.reviewBonus : 0));
  if (xp) addXP(xp);
  return xp;
};
/** words that the learner knows but cannot say yet come first, then the words said least */
export function speakQueue(n = 10) {
  const sp = S.spoke || {};
  return Object.keys(S.words).map(id => C.word[id]).filter(w => w && !w.opt && speakable(w))
    .map(w => [w, (canSay(w.id) ? 10 : 0) + (S.words[w.id].reps ? 0 : w.later ? 3 : 1) + (sp[w.id] || 0) * 2 + Math.random()]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
}
export function startSpeak(n = 10) {
  const ws = speakQueue(n), ctx = { known: knownList([]), gt: gramTokens(null) };
  const fr = pt.frameSentences(null).filter(f => sentFair(f.de, ctx)).slice(0, 4).map(f => ({ t: "sayit", p: { de: f.de, en: f.en, a: f.a }, sayDe: f.de, key: "sp:" + f.de }));
  const steps = [...shuffle(ws).map(sayItStep), ...fr];
  if (!steps.length) return false;
  runLesson({ title: "Speak: say it aloud", kind: "speak", steps, meta: { fn: "speak" }, onFinish: speakFinish() });
  return true;
}
/** "Which do you hear?" for sound pairs, then sentences to say. No XP, no progress. */
export function startSoundDrill(d) {
  const hear = d.pairs.flatMap(pair => shuffle(pair).slice(0, 1).map(w => ({ t: "gmc", key: "sd:" + (w.a || w.de), q: { q: "Which word do you hear?", a: w.de, opts: pair.map(x => x.de), audio: w.v ? shuffle(w.v)[0] : w.a, say: w.de, note: pair.map(x => `${x.de} = ${x.en}`).join(" · ") } })));
  const steps = shuffle(hear).map((s, i, all) => ({ ...s, n: i + 1, of: all.length }));
  d.say.forEach(p => steps.push(speakOn() ? { t: "speak", p, key: "speak:" + p.de } : { t: "flip", p, sec: "Listen and repeat aloud" }));
  runLesson({ title: d.title, kind: "grammar", steps: [{ t: "note", c: { h: d.title, p: d.how } }, ...steps], onFinish: () => 0 });
}
/** a mixed test of one block of lessons: words (no change to review dates) and typed grammar questions */
export function startBlockTest(title, ids, qs, onFinish = () => 0) {
  const gram = qs.map((q, i) => ({ t: "gq", label: `Grammar ${i + 1}/${qs.length}`, q }));
  runLesson({ title, kind: "review", practice: true, noSched: true, toCaller: true, steps: [...mixedReviewSteps(ids, { practice: true }), ...gram], onFinish });
}
/** learn words that were added to finished lessons, one part at a time */
const addedFinish = ids => (r, acc) => {
  const words = ids.slice(0, 4);
  recordSay(r);
  if (acc < PASS_ACC) return failedPart(r, acc, () => startAddedWords(ids));
  words.forEach(id => learnWord(id));
  const xp = partXP(words.length, acc, false, false); addXP(xp);
  if (ids.length > words.length) r.nextBit = () => startAddedWords(ids.slice(words.length));
  return xp;
};
export function startAddedWords(ids) {
  const words = ids.slice(0, 4), item = { id: "added", kind: "vocab", words };
  runLesson({
    title: "New words in your lessons", kind: "vocab", steps: vocabBitSteps(item, 0),
    meta: { fn: "added", ids }, onFinish: addedFinish(ids),
  });
}
// grammar part: +3 (+1 if perfect), +5 when it completes the chapter; a part done before gives +1. Records the part as done.
export function grammarXP(g, item, acc) {
  if (!item) return XPR.repeat;
  if (S.done[item.id]) { completeItem(item.id, acc, XPR.repeat); return XPR.repeat; }
  completeItem(item.id, acc, 0);
  const ids = C.gparts[g.id] || [item.id], chapter = ids.every(id => S.done[id]);
  const xp = XPR.grammarPart + (acc != null && acc >= 100 ? XPR.perfect : 0) + (chapter ? XPR.lesson : 0);
  S.log.at(-1).xp = xp; save();
  return xp;
}
const grammarFinish = (g, item) => (r, acc) => {
  if (item && acc < PASS_ACC && !S.done[item.id]) return failedPart(r, acc, () => startGrammarPractice(g, item));
  const xp = grammarXP(g, item, acc); addXP(xp); return xp;
};
export const GRAMMAR_MAX = 10;
export function startGrammarPractice(g, item) {
  const P = item && item.gid ? g.parts[item.part] : null, idx = P ? P.q : g.q.map((_, i) => i); // a part asks only its own questions
  let qs = idx.map(qi => { const q = g.q[qi].myName ? { ...g.q[qi], ...nameSpellQuestion() } : g.q[qi]; return { t: q.pairs ? "gpair" : q.opts ? "gmc" : "gq", q }; });
  // easy to hard: pick-the-answer first, then type it yourself (the mock papers keep their paper order)
  const mock = g.id === "g27" || g.id === "g28" || (C.content.ordered && g.id === "g66");
  // with patterns on, a practice is short: the pattern questions and the review train the same rules again
  if (pt.on() && !mock && qs.length > GRAMMAR_MAX) {
    const typed = shuffle(qs.filter(x => x.t === "gq")), other = shuffle(qs.filter(x => x.t !== "gq"));
    qs = [...typed.slice(0, Math.max(6, GRAMMAR_MAX - other.length)), ...other].slice(0, GRAMMAR_MAX);
  }
  if (!mock) qs = [...qs.filter(x => x.t === "gmc"), ...qs.filter(x => x.t === "gpair"), ...qs.filter(x => x.t === "gq")];
  qs = qs.map(x => (x.q.strict ? { ...x, gkey: grammarKey(g.id, x.q) } : x));
  qs = qs.map((x, i) => ({ ...x, n: i + 1, of: qs.length, ph: mock ? "Mock exam" : x.t === "gmc" ? "Pick it" : x.t === "gpair" ? "Match it" : "Type it" }));
  runLesson({
    title: item && (P || C.content.grammarLabel) ? item.title : `Ch ${g.num}: ${g.title}`, kind: "grammar", steps: qs,
    meta: { fn: "grammar", gid: g.id, id: item ? item.id : null }, onFinish: grammarFinish(g, item),
  });
}
const phrasesFinish = (sec, item, bit) => (r, acc) => {
  const all = sec.items, idx = item ? bitsOf(item)[bit] : all.map((_, i) => i), items = idx.map(i => all[i]);
  const repeat = !!(item && (S.done[item.id] || ((S.bits || {})[item.id] || [])[bit]));
  const n = item ? bitsOf(item).length : 1;
  recordSay(r);
  if (item && acc < PASS_ACC && !S.done[item.id]) return failedPart(r, acc, () => startPhrases(sec, item, bit));
  const done = item ? completeBit(item, bit, acc, 0) : false;
  const xp = item ? partXP(repeat ? 0 : items.length, acc, repeat, done) : XPR.repeat; // free practice outside the path
  if (item) S.log.at(-1).xp = xp;
  addXP(xp);
  r.bitOf = [bit + 1, n]; r.lessonDone = done;
  if (item && bit + 1 < n && !S.done[item.id]) r.nextBit = () => startPhrases(sec, item, bit + 1);
  return xp;
};
// Phrases, one bit (≈5 phrases) at a time: card → quick check → next card … → mixed quiz
export function startPhrases(sec, item, bit = 0) {
  const all = sec.items, idx = item ? bitsOf(item)[bit] : all.map((_, i) => i), items = idx.map(i => all[i]);
  const others = p => { const o = []; for (const x of shuffle(all)) if (o.length < 3 && x !== p && !overlaps(x.en, p.en) && norm(x.de) !== norm(p.de) && !o.some(y => overlaps(y.en, x.en))) o.push(x); return o; };
  const q = (p, listen) => ({ t: "read", p, listen: listen && !!p.a, title: listen ? "What does this mean?" : `How do you say this in ${L.name}?`, others: others(p) });
  const steps = [];
  const repeat = !!(item && (S.done[item.id] || ((S.bits || {})[item.id] || [])[bit])); // this part was finished before
  // 🎤 speaking practice for up to 2 phrases per part (optional; skipped when the mic or the setting is off)
  const toSpeak = new Set(speakOn() ? shuffle(items.filter(speakable)).slice(0, 2) : []);
  const pnotes = (item && item.notes) || []; // teaching cards: at "start" (first part) or right before a given phrase
  items.forEach((p, i) => {
    steps.push({ t: "flip", p, sec: sec.title, ph: "Meet" });
    pnotes.filter(n => (n.at === "start" ? bit === 0 && i === 0 : n.at === p.de)).forEach(n => n.cards.forEach(c => steps.push({ t: "note", c })));
    if (toSpeak.has(p)) steps.push({ t: "speak", p, key: "speak:" + p.de, ph: "Meet" });
    steps.push({ ...q(p, false), ph: "Meet" });
    if (i >= 1) steps.push({ ...q(items[Math.floor(Math.random() * i)], true), ph: "Meet" });
  });
  // spaced practice: up to 2 phrases from earlier parts of this topic that they've already produced correctly
  const say = (S && S.say) || {};
  shuffle(all.filter(p => !items.includes(p) && sayItems(p).some(x => say[x.de])))
    .slice(0, 2).forEach(p => { const x = sayStep(p, all); if (x) steps.push({ ...x, ph: "Use it" }); });
  // final round: produce each phrase (bubbles while new, a mix with typing later); phrases that can't be built stay multiple choice
  shuffle(items).forEach((p, i) => {
    const fresh = !repeat && !sayItems(p).some(x => say[x.de]);
    steps.push({ ...((fresh && guidedSayStep(p, all)) || sayStep(p, all, { forceTiles: fresh }) || q(p, i % 2 === 1)), ph: "Say it" });
  });
  runLesson({
    title: sec.title, kind: "phrases", steps,
    meta: { fn: "phrases", secId: sec.id, id: item ? item.id : null, bit }, onFinish: phrasesFinish(sec, item, bit),
  });
}
export { distractors as _distractors };
export { evolveCard as _evolveCard };
