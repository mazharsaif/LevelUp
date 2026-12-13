// The Practice page (12-03): choose Mixed or chosen exercise types, the focus (weak, recent or chosen lessons) and the size.
// Practice never changes review dates, XP or penalties. The choices are saved on this device for each course.
import { C, S, COURSE, today, addDays } from "./store.js";
import { esc, mixedReviewSteps, typedSteps, startPracticeSteps, PRACTICE_TYPES } from "./lesson.js";
import { learned, weakFirst } from "./games.js";

const view = () => document.getElementById("view");
const KEY = () => `a1.practice.${COURSE}`;
const DEFAULT = { mode: "mixed", focus: "weak", lessons: [], count: 10, types: ["mc", "type"] };
const COUNTS = [10, 20, 30];
const MIN_CARDS = 5;          // fewest cards for a typed session
const MIN_WORDS = 3;          // fewest words for a mixed session
let sub = null;               // "lessons" while the lesson list is open
let can = null;               // { key, ok: {type: reason | ""} } cache of which types can be built

function load() {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY()) || "{}") }; } catch { return { ...DEFAULT }; }
}
function store(p) { try { localStorage.setItem(KEY(), JSON.stringify(p)); } catch { /* storage blocked */ } }

const vocabLessons = () => (C.content.path || []).filter(it => it.kind === "vocab");
const isWeak = st => !!st && (st.lapsed || (st.reps || 0) < 2);
const noSound = () => !!(S.settings && (S.settings.noListen || S.settings.sound === false));

/** word ids for the chosen focus, weakest first */
function poolOf(p) {
  let ws = learned();
  if (p.focus === "recent") { const from = addDays(today(), -7); ws = ws.filter(w => (S.words[w.id].since || "") >= from); }
  else if (p.focus === "lessons") {
    const ids = new Set(vocabLessons().filter(it => p.lessons.includes(it.n)).flatMap(it => it.words));
    ws = ws.filter(w => ids.has(w.id));
  }
  return weakFirst(ws).map(w => w.id);
}
const focusName = (p, n) => p.focus === "weak" ? `${n} weak word${n === 1 ? "" : "s"}` : p.focus === "recent" ? `${n} recent word${n === 1 ? "" : "s"}`
  : `${n} word${n === 1 ? "" : "s"} from ${p.lessons.length} lesson${p.lessons.length === 1 ? "" : "s"}`;
const typeName = k => PRACTICE_TYPES.flatMap(g => g[2]).find(t => t[0] === k)[1];

/** which types can make at least one card for this pool: { type: "" | reason } */
function availability(p, pool) {
  const key = `${p.focus}|${p.lessons.join()}|${pool.length}|${noSound()}`;
  if (can && can.key === key) return can.ok;
  const ok = {};
  for (const [, , list] of PRACTICE_TYPES) for (const [k] of list) {
    ok[k] = k === "listen" && noSound() ? "Sound is off"
      : typedSteps(pool, [k], 1).length ? "" : k === "match" ? "Needs 3 words" : k === "conj" ? "No regular verbs in this focus" : "No fitting words for this focus";
  }
  can = { key, ok };
  return ok;
}

function plan(p, pool) {
  const n = Math.min(p.count, pool.length);
  if (p.mode === "mixed") return { steps: pool.length >= MIN_WORDS ? mixedReviewSteps(pool.slice(0, n), { practice: true }) : [], words: n, min: MIN_WORDS, unit: "words" };
  return { steps: typedSteps(pool, p.types, p.count), words: n, min: MIN_CARDS, unit: "cards" };
}

export const practiceReady = () => learned().length >= MIN_WORDS;

export function practiceView() {
  sub = null; can = null;
  draw();
}

function draw() {
  const p = load();
  if (sub === "lessons") return drawLessons(p);
  const pool = poolOf(p), pl = plan(p, pool);
  const ok = p.mode === "types" ? availability(p, pool) : {};
  const types = p.types.filter(k => !ok[k]);
  const enough = pl.steps.length >= pl.min && (p.mode === "mixed" || types.length > 0);
  const label = p.mode === "mixed" ? "Mixed" : types.length ? (types.length > 2 ? `${typeName(types[0])}, ${typeName(types[1])} +${types.length - 2}` : types.map(typeName).join(", ")) : "No type chosen";
  const mins = Math.max(1, Math.round(pl.steps.length * 0.45));
  let warn = "";
  if (!pool.length && p.focus === "lessons" && !p.lessons.length) warn = "Choose at least one lesson.";
  else if (!pool.length) warn = p.focus === "recent" ? "You learned no words in the last 7 days. Pick another focus." : "No learned words for this focus.";
  else if (p.mode === "types" && !types.length) warn = "Pick at least one type.";
  else if (!enough) warn = p.mode === "mixed" ? `Practice needs at least ${MIN_WORDS} words.` : `These choices make only ${pl.steps.length} card${pl.steps.length === 1 ? "" : "s"}. Practice needs at least ${MIN_CARDS}. Pick more types or another focus.`;
  const radio = (id, name, small, meta = "") => `<button class="pr-row ${p.focus === id ? "sel" : ""}" data-focus="${id}" role="radio" aria-checked="${p.focus === id}"><span class="pr-radio ${p.focus === id ? "on" : ""}"><i></i></span><span class="pr-t">${name}<small>${small}</small></span>${meta ? `<span class="pr-meta">${meta}</span>` : ""}</button>`;
  const typeList = PRACTICE_TYPES.map(([, gname, list]) => `<div class="pr-group">${gname.toUpperCase()}</div><div class="card pr-card">${list.map(([k, name]) => {
    const off = ok[k], on = p.types.includes(k) && !off;
    return `<button class="pr-row ${on ? "sel" : ""} ${off ? "off" : ""}" data-type="${k}" role="checkbox" aria-checked="${on}" ${off ? "disabled" : ""}><span class="pr-box ${on ? "on" : ""}">${on ? "✓" : ""}</span><span class="pr-t">${name}${off ? `<small>${off}</small>` : ""}</span></button>`;
  }).join("")}</div>`).join("");
  view().innerHTML = `<h1>Practice</h1>
    <div class="pr-lbl">Focus</div>
    <div class="card pr-card" role="radiogroup">
      ${radio("weak", "Weak words", "Slow, missed and forgotten words first")}
      ${radio("recent", "Recently learned", "Words from the last 7 days")}
      ${radio("lessons", "Chosen lessons", "Pick one or more lessons", p.focus === "lessons" ? (p.lessons.length ? `${p.lessons.length} chosen ›` : "Choose ›") : "Choose ›")}
    </div>
    <div class="pr-lbl">What to practise</div>
    <div class="pr-seg" role="tablist"><button data-mode="mixed" class="${p.mode === "mixed" ? "on" : ""}">Mixed</button><button data-mode="types" class="${p.mode === "types" ? "on" : ""}">One type</button></div>
    ${p.mode === "mixed" ? `<p class="muted small pr-hint">A random mix of all exercise types. Each word gets the type that fits how well you know it.</p>` : typeList}
    <div class="pr-lbl">How many words</div>
    <div class="pr-counts">${COUNTS.map(c => `<button data-count="${c}" class="${p.count === c ? "on" : ""}">${c}</button>`).join("")}</div>
    <div class="pr-foot">
      ${warn ? `<div class="pr-warn">${warn}</div>` : ""}
      <p class="small pr-sum"><b>${esc(label)}</b> · ${focusName(p, pl.words)}${enough ? ` · about ${mins} min` : ""}<br><span class="muted">Practice never changes your review dates.</span></p>
      <button class="btn" id="prgo" ${enough ? "" : "disabled"}>Start practice</button>
    </div>`;
  const v = view(), set = patch => { store({ ...p, ...patch }); draw(); };
  v.querySelectorAll("[data-mode]").forEach(b => (b.onclick = () => set({ mode: b.dataset.mode })));
  v.querySelectorAll("[data-count]").forEach(b => (b.onclick = () => set({ count: +b.dataset.count })));
  v.querySelectorAll("[data-type]").forEach(b => (b.onclick = () => { const k = b.dataset.type; set({ types: p.types.includes(k) ? p.types.filter(x => x !== k) : [...p.types, k] }); }));
  v.querySelectorAll("[data-focus]").forEach(b => (b.onclick = () => {
    if (b.dataset.focus === "lessons") { store({ ...p, focus: "lessons" }); sub = "lessons"; draw(); return window.scrollTo(0, 0); }
    set({ focus: b.dataset.focus });
  }));
  v.querySelector("#prgo").onclick = () => {
    const now = plan(p, poolOf(p));            // build again: the cards are random
    if (now.steps.length < now.min) return draw();
    startPracticeSteps(now.steps, now.words);
  };
}

function drawLessons(p) {
  const rows = vocabLessons().map(it => {
    const ids = it.words.filter(id => S.words[id] && C.word[id]), weak = ids.filter(id => isWeak(S.words[id])).length;
    const on = p.lessons.includes(it.n), off = !ids.length, pct = Math.round(100 * ids.length / it.words.length);
    return `<button class="pr-row ${on ? "sel" : ""} ${off ? "off" : ""}" data-lesson="${it.n}" role="checkbox" aria-checked="${on}" ${off ? "disabled" : ""}>
      <span class="pr-box ${on ? "on" : ""}">${on ? "✓" : ""}</span>
      <span class="pr-t">${it.n}. ${esc(it.title)}<small>${off ? "Not started" : `${ids.length} learned · ${weak} weak`}</small>${off ? "" : `<span class="pr-bar"><i style="width:${pct}%"></i></span>`}</span></button>`;
  }).join("");
  view().innerHTML = `<h1>Choose lessons</h1><p class="muted small pr-hint">Only lessons you started can be chosen. Practice uses the words you learned in them.</p>
    <div class="card pr-card">${rows}</div>
    <div class="pr-foot"><p class="small pr-sum"><b>${p.lessons.length} lesson${p.lessons.length === 1 ? "" : "s"} chosen</b></p><button class="btn" id="prdone" ${p.lessons.length ? "" : "disabled"}>Done</button></div>`;
  view().querySelectorAll("[data-lesson]").forEach(b => (b.onclick = () => {
    const n = +b.dataset.lesson, next = p.lessons.includes(n) ? p.lessons.filter(x => x !== n) : [...p.lessons, n];
    const y = window.scrollY;
    store({ ...p, lessons: next }); drawLessons({ ...p, lessons: next });
    window.scrollTo(0, y);
  }));
  view().querySelector("#prdone").onclick = () => { sub = null; draw(); };
}
