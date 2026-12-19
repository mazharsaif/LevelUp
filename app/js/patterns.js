// The patterns of German A1: data access and exercise steps. No screens here (patternsui.js) and no question text (patgen.js).
// Everything returns "nothing" when the course has no patterns, so other courses and an offline first start work as before.
import { C, S, patternKeys, patternStrength, duePatterns, dueGrammar } from "./store.js";
import { make, genderClue, cousins } from "./patgen.js";

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const on = () => !!C.patterns;
export const itemId = pid => "pt" + pid.slice(1);
export const learned = pid => !!(S && S.done[itemId(pid)]);
export const learnedIds = () => Object.keys(C.pattern).filter(learned);
// a lesson is a file number in German A1 (12 = item "l12v"), and the id of a path item in other courses ("v3", "g1")
const lessonId = n => (typeof n === "number" ? `l${n}v` : n);
const lessonDone = n => { const id = lessonId(n); return !!(S.done[id] || ((S.bits || {})[id] || []).some(Boolean) || (C.gparts[id] || []).some(x => S.done[x])); };
const lessonOf = item => { const id = (item && (item.gid || item.id)) || "", m = /^l(\d+)v/.exec(id); return m ? +m[1] : id; };

// ---------- one question ----------
let serial = 0;
/** a step with a new question of one pattern. level 0 = choose, 1 = write one word, 2 = write the sentence */
export function question(pid, level, extra = {}) {
  const x = make(pid, level, { known: new Set(Object.keys(S.words).map(id => (C.word[id] || {}).de).filter(Boolean)), stage: lessonDone });
  if (!x) return null;
  const q = { q: x.q, a: x.a, note: x.note, say: x.say, strict: true, ...(x.opts ? { opts: x.opts } : {}) };
  return { t: x.opts ? "gmc" : "gq", q, pid, level, fresh: !!x.fresh, label: C.pattern[pid].title, key: `${pid}:${++serial}:${x.q}:${x.a}`, ...extra };
}
/** several questions without a repeat */
export function questions(pid, levels, extra = {}) {
  const out = [], seen = new Set();
  for (const lv of levels) for (let i = 0; i < 12; i++) {
    const s = question(pid, lv, extra), k = s && s.q.q + "|" + s.q.a;
    if (!s || seen.has(k)) continue;
    seen.add(k); out.push(s); break;
  }
  return out;
}
/** after a mistake: the same rule with another question, one level easier. The learner cannot copy the answer from the screen. */
export const again = s => question(s.pid, Math.max(0, s.level - 1), { label: s.label, retry: true, free: true });

// ---------- which pattern to train ----------
export const weakest = (n = 1, not = []) => learnedIds().filter(p => !not.includes(p))
  .map(p => [p, (patternStrength(p) || 0) + Math.random() * 0.15]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
/** the learned patterns of a lesson */
export const ofLesson = item => { const n = lessonOf(item); return learnedIds().filter(p => C.pattern[p].lessons.includes(n)); };
/** two questions for a part: the pattern of this lesson, then the weakest one */
export function forPart(item, bit) {
  if (!on()) return [];
  const own = shuffle(ofLesson(item)).slice(0, 1), more = weakest(2 - own.length, own), lv = p => ((patternStrength(p) || 0) > 0.45 ? 2 : bit ? 1 : 0);
  return [...own, ...more].map(p => question(p, lv(p))).filter(Boolean);
}
export const weakQuestion = label => { const p = weakest()[0]; return p ? question(p, 1, { label, free: true }) : null; };

// ---------- review: each comeback has a new question ----------
export function dueSteps(max) {
  if (!on()) return [];
  return duePatterns().slice(0, max).map(x => {
    const s = ((S.rev || {})[x.key] || {}).s || 0;
    return question(x.pid, x.k ? (s ? 2 : 1) : (s ? 1 : 0), { gkey: x.key });
  }).filter(Boolean);
}
/** old grammar questions: the first comeback is the same question; later ones test the rule with a new question */
export function renewGrammar(x) {
  if (!on() || !(((S.rev || {})[x.key] || {}).s >= 1)) return null;
  const g = x.key.split("|")[0], n = C.item.l1v ? +g.slice(1) : g, p = shuffle(learnedIds().filter(id => C.pattern[id].lessons.includes(n)))[0];
  return p ? question(p, 1, { gkey: x.key }) : null;
}
export const dueRuleCount = () => dueGrammar().length + duePatterns().length;

// ---------- the pattern lesson ----------
export function lessonSteps(pid) {
  const p = C.pattern[pid], vs = p.vs.map((v, i) => ({ t: "gmc", q: { q: v.q, a: v.a, opts: v.opts, note: v.note }, key: `${pid}:vs${i}`, label: "Which one?", ph: "Compare" }));
  return [
    { t: "pnotice", pid, ph: "Look" },
    { t: "prule", pid, ph: "The rule" },
    ...questions(pid, [0, 0, 1, 1], { ph: "New words" }),
    ...vs.slice(0, 2),
    ...questions(pid, [1, 2], { ph: "On your own" }),
  ];
}
/** start the two review schedules of a pattern */
export function seedReview(pid, day) {
  S.rev = S.rev || {};
  patternKeys(pid).forEach((k, i) => { if (!S.rev[k]) S.rev[k] = { s: 0, due: day(i ? 3 : 1), at: new Date().toISOString() }; });
}

// ---------- sentence frames ----------
// The frames whose lesson is done. A frame with quotes inside is only shown on the Patterns page.
export const frames = () => ((C.patterns || {}).frames || []);
export const openFrames = item => frames().filter(f => !/"/.test(f.items[0].de) && (lessonDone(f.lesson) || f.lesson === lessonOf(item)));
const SEEN_KEY = "a1.frameSeen";
const shownFrames = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); } catch { return {}; } };
/** remember that a frame sentence was used in a part (kept on this phone only) */
export function markFrame(de) { try { const m = shownFrames(); m[de] = (m[de] || 0) + 1; localStorage.setItem(SEEN_KEY, JSON.stringify(m)); } catch { /* storage blocked */ } }
/** sentences from frames, least practised first, the frames of this lesson before others */
export function frameSentences(item) {
  const n = lessonOf(item), said = S.say || {}, seen = shownFrames();
  // own frames first, but a sentence that was shown before gives way to a new one (review 12-18: "A coffee, please!" came 8 times)
  const score = x => ((said[x.de] || 0) + (seen[x.de] || 0)) * 2 - (x.own ? 1 : 0);
  return openFrames(item).flatMap(f => f.items.map(x => ({ ...x, f: f.id, own: f.lesson === n, r: Math.random() })))
    .sort((a, b) => score(a) - score(b) || a.r - b.r);
}

// ---------- help on a word card ----------
let fam = null, famFor = null;
function familyOf(id) {
  if (famFor !== C.patterns) { famFor = C.patterns; fam = {}; for (const f of C.patterns.families || []) f.ids.forEach(x => (fam[x] = fam[x] || f)); }
  return fam[id];
}
/** [[icon, text]]: the clues that make this word easy to remember */
export function wordClues(w) {
  if (!on() || !w) return [];
  const out = [], bare = String(w.de).replace(/^(der|die|das|le|la|les) |^l'/, "");
  const g = genderClue(w); if (g && (!g.startsWith("Careful") || learned("p13"))) out.push(["🧭", g]);   // no "careful" before the rule is taught
  if (w.hook) out.push(["🧠", w.hook]);
  const parts = C.patterns.lego[w.id]; if (parts) out.push(["🧩", `${parts[0]} + ${parts[1]}`]);
  const c = cousins().find(x => x[0].toLowerCase() === bare.toLowerCase()); if (c) out.push(["🔑", `English cousin: ${c[1]} (${c[2]})`]);
  const f = familyOf(w.id);   // the clue lists only family words that the learner has met (review 12-19)
  if (f) { const rest = f.ids.filter(x => x !== w.id && S.words[x]).map(x => C.word[x].de).slice(0, 4); if (rest.length) out.push(["👪", `Same family: ${[f.root, ...rest].filter(Boolean).join(", ")}`]); }
  return out;
}
/** what to look at after a wrong gender */
export const genderNote = w => { const c = on() && genderClue(w); return c ? `Clue: ${c}.` : ""; };
/** wrong options that look like the right word (same start or same ending), so that a glance is not enough */
export function lookAlikes(w, pool) {
  const b = x => String(x.de).replace(/^(der|die|das|le|la|les) |^l'/, "").toLowerCase(), me = b(w);
  if (me.length < 4) return [];
  return pool.filter(x => x.id !== w.id && x.type === w.type && b(x) !== me && (b(x).slice(0, 3) === me.slice(0, 3) || (me.length > 5 && b(x).slice(-4) === me.slice(-4))));
}
