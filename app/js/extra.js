// "Use your German": the extras of the German A1 course (dialogues, exam practice, review tests, writing, sounds,
// "Why ...?"). Data: data/de-los-extra.json (tools/build_los_extra.py). Only the tasks of a unit check count for progress.
import { marksDiffer } from "./lang.js";
import { C, S, save, today, COURSE, checkTasks, syncChecks, checkId } from "./store.js";
import { esc, shuffle, startSoundDrill, startBlockTest, PASS_ACC } from "./lesson.js";
import { askOn } from "./ask.js";
import { workbook, speaking, tips, sheets, questions, taskBack, endPanel } from "./workbook.js";
import { talkList, guidedTalk, numbers, minute, hear } from "./speak.js";
import { radio, againDue, noiseOn, noiseOff, noisy, setNoise } from "./listen.js";
import { mock, placement } from "./examtest.js";

const view = () => document.getElementById("view");
export const hasExtra = () => COURSE === "de-a1-core";

export let EXTRA = null;
export async function loadExtra() {
  if (EXTRA) return EXTRA;
  try {
    const r = await fetch("data/de-los-extra.json");
    if (r.ok) EXTRA = await r.json();
  } catch { /* offline: try again next time */ }
  return EXTRA;
}

const SECTIONS = [
  ["minute", "⏱️", "One minute of German", "One question a day. Answer aloud"],
  ["speak", "🎭", "Guided talks", "The app plays the other person. Works offline"],
  ["talk", "🗣️", "Voice partner", "Talk with an AI partner in real A1 scenes"],
  ["dialogues", "🎧", "Stories and dialogues", "Listen, answer, speak along, tell it again"],
  ["radio", "📻", "Listen on the go", "All finished stories, hands-free"],
  ["numbers", "🔢", "Numbers by ear", "Prices, times, dates and phone numbers"],
  ["practice", "🎯", "Practice", "Mixed drills with your own words"],
  ["workbook", "📓", "Workbook", "Gaps, tables, sorting, listening and more"],
  ["tests", "🔁", "Unit tests", "A mixed test for each unit"],
  ["exam", "📝", "Exam practice", "All parts of the Goethe A1 exam, and three mock exams"],
  ["write", "✍️", "Write", "Short messages and texts about you"],
  ["sounds", "👄", "Sounds", "Umlauts, long and short vowels, r, ch"],
  ["why", "❓", "Why …?", "Answers to common grammar questions"],
  ["sheets", "📃", "Word sheets", "Cover one side and test yourself"],
  ["tips", "💡", "Tips", "How to learn, and life in German"],
  ["place", "🧭", "Where do you start?", "A short test: skip the units that you know"],
];

const row = (attrs, icon, title, sub) => `<button class="card storyrow" ${attrs}><span class="sc">${icon}</span>
  <span class="grow"><b>${esc(title)}</b><div class="tiny muted">${esc(sub)}</div></span><span>›</span></button>`;
const head = (title, back) => `${back ? `<a class="link" href="${back}">‹ Use your German</a>` : ""}<h1>${esc(title)}</h1>`;

export async function extraView(section, id, from) {
  if (!hasExtra()) { location.replace("#/today"); return; }
  const x = await loadExtra();
  if (!location.hash.startsWith("#/extra")) return;   // the learner left while the file loaded
  if (!x) { view().innerHTML = head("Use your German") + `<p class="muted">This needs the internet once. Connect and open it again.</p>`; return; }
  const pages = { speak: (d, i, f) => (i ? guidedTalk(d, i, f) : talkList(d, head)), numbers: (d, i, f) => numbers(d, i, f, head), minute: d => minute(d, head), radio: d => radio(d, head), again, place: placement, unit, tests, exam, write, sounds, why, workbook, tips, sheets: (_, i) => sheets(i) };
  if (pages[section]) return pages[section](x, id, from);
  view().innerHTML = head("Use your German") + SECTIONS.map(([k, icon, title, sub]) => row(`data-k="${k}"`, icon, title, sub)).join("");
  view().querySelectorAll("[data-k]").forEach(b => (b.onclick = () => (location.hash = b.dataset.k === "dialogues" ? "#/stories" : b.dataset.k === "talk" ? "#/talk" : b.dataset.k === "practice" ? "#/practice" : "#/extra/" + b.dataset.k)));
}

/** open the story that waits longest for its next time */
function again(x) {
  const id = againDue().find(k => [...x.tales, ...x.dialogues].some(d => d.id === k));
  location.replace(id ? "#/story/" + id : "#/stories");
}

// ---------- unit check: the tasks at the end of a unit (a path item, see store.js addChecks) ----------
function unit(x, id) {
  const n = +id, s = (C.content.sections || []).find(u => u.n === n);
  if (!s || !s.check) return location.replace("#/path");
  syncChecks();
  const tasks = checkTasks(n);
  const about = {
    tale: ["🎧", "Listen to the story", key => (x.tales.find(d => d.id === key) || {}).title, key => "#/story/" + key],
    talk: ["🎭", "Speak", key => (x.talks.find(d => d.id === key) || {}).title, key => "#/extra/speak/" + key],
    dialogue: ["🎧", "Dialogue", key => (x.dialogues.find(d => d.id === key) || {}).title, key => "#/story/" + key],
    workbook: ["📓", "Exercise", key => (x.workbook.find(w => w.id === key) || {}).title, key => "#/extra/workbook/" + key],
    hunt: ["🔎", "Pattern story", key => ((C.patterns || { hunts: [] }).hunts.find(h => h.id === key) || {}).title, key => "#/patterns/story/" + key],
    write: ["✍️", "Write", key => (x.writing.find(w => w.id === key) || {}).title, key => "#/extra/write/" + key],
    test: ["🔁", "Unit test", () => "Pass with 60%", null],
  };
  const all = tasks.every(t => t[2]);
  view().innerHTML = `<a class="link" href="#/path">‹ Path</a><h1>Unit ${n} check</h1><p class="muted small">I can ${esc(s.cando)}. Do all ${tasks.length} tasks. ${all ? "All done ✓" : `${tasks.filter(t => t[2]).length} of ${tasks.length} done.`}</p>`
    + tasks.map(([kind, key, ok]) => row(`data-t="${kind}"${ok ? " data-done" : ""}`, ok ? "✅" : about[kind][0], about[kind][1], (ok ? "Done · " : "") + (about[kind][2](key) || ""))).join("");
  view().querySelectorAll("[data-t]").forEach(b => (b.onclick = () => {
    const [kind, key] = tasks.find(t => t[0] === b.dataset.t);
    if (about[kind][3]) location.hash = `${about[kind][3](key)}/u${n}`;   // the end tells the task where "back" goes
    else if (!unitTest(n)) b.querySelector(".tiny").textContent = "Learn 6 words of this unit first";
  }));
}

// ---------- unit tests: words and grammar of one unit ----------
const unitWords = n => C.content.path.filter(it => it.kind === "vocab" && it.sec === n)
  .flatMap(it => it.words).filter(id => S.words[id]).map(id => C.word[id]);
/** "Wie ___ Sie? (heißen)": the answer is the word in brackets. Such a question teaches in a lesson, but tests nothing. */
const givesAway = q => (/\(([^)]*)\)/.exec(q.q)?.[1] || "").trim().toLowerCase() === String(q.a).toLowerCase();
const lessonWords = n => [`l${n}v`, `l${n}v2`].flatMap(id => (C.item[id] || { words: [] }).words);
/** start the test of unit n; false = not enough words learned yet */
export function unitTest(n) {
  const s = C.content.sections.find(u => u.n === n), words = unitWords(n);
  if (!s || words.length < 6) return false;
  const qs = C.content.grammar.filter(g => g.num >= s.from && g.num <= s.to && lessonWords(g.id.slice(1)).some(id => S.words[id])).flatMap(g => g.q.filter(q => q.strict && !givesAway(q)));
  startBlockTest(`Unit ${n} test: ${s.title}`, shuffle(words).slice(0, 12).map(w => w.id), shuffle(qs).slice(0, 8), (r, acc) => {
    if (acc >= PASS_ACC) { S.utest = S.utest || {}; S.utest[checkId(s)] = today(); save(); syncChecks(); }
    return 0;
  });
  return true;
}
function tests() {
  view().innerHTML = head("Unit tests", "#/extra") + `<p class="muted small">Words you learned and grammar questions from one unit. No effect on review dates or XP.</p>` +
    C.content.sections.map(s => { const n = unitWords(s.n).length;
      return `<button class="card storyrow ${n < 6 ? "locked" : ""}" data-b="${s.n}"><span class="sc">${n < 6 ? "🔒" : "🔁"}</span>
        <span class="grow"><b>Unit ${s.n} · ${esc(s.title)}</b><div class="tiny muted">${n < 6 ? "Learn 6 words here first" : `${n} words learned`}</div></span></button>`; }).join("");
  view().querySelectorAll("[data-b]").forEach(el => (el.onclick = () => { if (!unitTest(+el.dataset.b)) toast(`Learn 6 words in Unit ${el.dataset.b} first to unlock this test`); }));
}

// ---------- exam practice: the parts of the Goethe A1 exam ----------
function exam(x, id) {
  if (/^mock/.test(id || "")) return mock(x, id);
  if (!id) {
    const done = S.exam || {};
    const part = (title, rows) => `<div class="sys-h" style="margin-top:12px">${title}</div>${rows}`;
    const list = (key, icon, items, sub) => items.map((it, i) => { const ok = !!done[key + i]; return row(`data-i="${key}${i}"${ok ? " data-done" : ""}`, ok ? "✅" : icon, it.title, (ok ? "Done · " : "") + sub(it)); }).join("");
    view().innerHTML = head("Exam practice", "#/extra") + row(`data-i="mock"`, "⏱️", "Mock exam", "Three full exams: four parts, a clock, one result")
      + [1, 2, 3].map(n => part(`Hören ${n}: ${["short talks", "announcements", "phone messages"][n - 1]}`, x.listening.map((l, i) => (l.part === n ? row(`data-i="h${i}"`, "🎧", l.title, `${l.q.length} questions`) : "")).join(""))).join("")
      + part("Lesen 1: short messages", list("r", "📄", x.reading, r => `${r.q.length} statements`))
      + part("Lesen 2: ads", list("a", "📰", x.ads, a => `${a.q.length} questions`))
      + part("Lesen 3: signs and notices", list("g", "🪧", x.signs, a => `${a.q.length} signs`))
      + part("Schreiben 1: forms", list("f", "🗒️", x.forms, f => `${f.fields.length} fields`))
      + part("Schreiben 2: a short message", x.writing.filter(w => !w.lesson).map(w => { const ok = !!(S.writing || {})[w.id]; return row(`data-w="${w.id}"${ok ? " data-done" : ""}`, ok ? "✅" : "✍️", w.title, (ok ? "Done · " : "") + "Exam message"); }).join(""))
      + part("Sprechen", list("s", "🗣️", x.speaking, s => `${s.cards.length} cards`));
    view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => (location.hash = "#/extra/exam/" + b.dataset.i)));
    view().querySelectorAll("[data-w]").forEach(b => (b.onclick = () => (location.hash = "#/extra/write/" + b.dataset.w)));
    return;
  }
  const n = +id.slice(1), kind = id[0];
  if (kind === "r" && x.reading[n]) return reading(x.reading[n], id);
  if (kind === "f" && x.forms[n]) return form(x.forms[n], id);
  if (kind === "s" && x.speaking[n]) return speaking(x.speaking[n]);
  const set = { h: x.listening, a: x.ads, g: x.signs }[kind]?.[n];
  if (!set) return location.replace("#/extra/exam");
  view().innerHTML = `<a class="link" href="#/extra/exam">‹ Exam practice</a><h1>${esc(set.title)}</h1>${kind === "h" ? `<label class="slowtog" style="margin:0 0 8px"><input type="checkbox" id="noise" ${noisy() ? "checked" : ""}> 🚉 Real noise behind the voice</label>` : ""}<div id="ex"></div><div id="end"></div>`;
  const nz = view().querySelector("#noise"); if (nz) nz.onchange = () => setNoise(nz.checked);
  questions(set.q, view().querySelector("#ex"), { plays: kind === "h" ? (set.part === 2 ? 1 : 2) : 0,
    sound: a => noisy() && kind === "h" && S.settings.sound !== false && (noiseOn(set.part), hear(a).then(noiseOff), true),
    onDone: (r, of) => { const passed = r >= 0.6 * of; if (passed) { S.exam = S.exam || {}; S.exam[id] = today(); save(); }
      endPanel(view().querySelector("#end"), { passed, score: `${r} of ${of} right`, list: ["#/extra/exam", "Exam practice"], again: () => exam(x, id) }); } });
}
function reading(r, key) {
  view().innerHTML = `<a class="link" href="#/extra/exam">‹ Exam practice</a><h1>${esc(r.title)}</h1>
    <div class="card" lang="de">${r.text.map(t => `<div>${esc(t)}</div>`).join("")}</div>
    ${r.q.map((q, i) => `<div class="quiz"><p style="margin:14px 0 6px"><b>${esc(q.q)}</b></p><div class="opts tf" data-q="${i}">
      <button class="opt" data-v="1">True</button><button class="opt" data-v="0">False</button></div></div>`).join("")}
    <p class="cheer" id="score" hidden></p><div id="end"></div>`;
  let done = 0, right = 0;
  view().querySelectorAll(".opts").forEach(box => box.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    const answer = r.q[+box.dataset.q].a ? "1" : "0";
    box.querySelectorAll(".opt").forEach(o => { o.disabled = true; o.classList.add(o.dataset.v === answer ? "right" : o === b ? "wrong" : "dim"); });
    done++; if (b.dataset.v === answer) right++;
    if (done === r.q.length) {
      const s = view().querySelector("#score"), passed = right >= 0.6 * r.q.length;
      s.hidden = false; s.textContent = `${right} of ${r.q.length} right`;
      if (passed) { S.exam = S.exam || {}; S.exam[key] = today(); save(); }
      endPanel(view().querySelector("#end"), { passed, score: `${right} of ${r.q.length} right`, list: ["#/extra/exam", "Exam practice"], again: () => reading(r, key) });
    }
  })));
}
const plain = s => s.toLowerCase().replace(/ß/g, "ss").replace(/ä|ae/g, "a").replace(/ö|oe/g, "o").replace(/ü|ue/g, "u").replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim();
function form(f, key) {
  view().innerHTML = `<a class="link" href="#/extra/exam">‹ Exam practice</a><h1>${esc(f.title)}</h1><p>${esc(f.task)}</p>
    <div class="card" lang="de">${f.text.map(t => `<div>${esc(t)}</div>`).join("")}</div>
    ${f.fields.map((x, i) => `<label class="exfield"><span>${esc(x.f)}</span><input class="type" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="tiny" data-m="${i}"></span></label>`).join("")}
    <button class="btn" id="chk">Check</button><div id="end"></div>`;
  const chk = view().querySelector("#chk");
  chk.onclick = () => {
    let right = 0;
    view().querySelectorAll("input[data-i]").forEach(el => {
      el.disabled = true;
      const want = f.fields[+el.dataset.i].a.split(" / "), ok = want.some(a => plain(a) === plain(el.value));
      if (ok) right++;
      const m = view().querySelector(`[data-m="${el.dataset.i}"]`);
      const hit = want.find(a => plain(a) === plain(el.value));
      m.textContent = !ok ? `✗ ${want[0]}` : marksDiffer(el.value, hit) ? `✓ Right. Spelling: ${hit}` : "✓ Right";
      m.className = "tiny " + (ok ? "ex-ok" : "ex-no");
    });
    chk.hidden = true;
    const passed = right >= 0.6 * f.fields.length;
    if (passed) { S.exam = S.exam || {}; S.exam[key] = today(); save(); }
    endPanel(view().querySelector("#end"), { passed, score: `${right} of ${f.fields.length} right`, list: ["#/extra/exam", "Exam practice"], again: () => form(f, key) });
  };
}

// ---------- write: the study helper checks the points; without it, the learner ticks them ----------
function write(x, id, from) {
  const t = x.writing.find(w => w.id === id);
  if (!t) {
    const done = S.writing || {};
    view().innerHTML = head("Write", "#/extra") + x.writing.map(w => row(`data-i="${w.id}"`, done[w.id] ? "✅" : "✍️", w.title, w.lesson ? `After lesson ${w.lesson}` : "Exam message")).join("");
    view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => (location.hash = "#/extra/write/" + b.dataset.i)));
    return;
  }
  view().innerHTML = `${taskBack(from, "#/extra/write", "Write")}<h1>${esc(t.title)}</h1><p>${esc(t.task)}</p>
    <textarea id="wa" rows="5" lang="de" maxlength="600" spellcheck="false" placeholder="Write in German"></textarea>
    <div class="uml">${["ä", "ö", "ü", "ß"].map(c => `<button data-c="${c}">${c}</button>`).join("")}</div>
    <div id="out"></div><button class="btn" id="chk" disabled>Check</button>`;
  const ta = view().querySelector("#wa"), out = view().querySelector("#out"), chk = view().querySelector("#chk");
  const words = () => (ta.value.trim().match(/\S+/g) || []).length;
  ta.oninput = () => (chk.disabled = words() < 3);
  view().querySelectorAll(".uml button").forEach(b => (b.onclick = () => { ta.value += b.dataset.c; ta.focus(); ta.oninput(); }));
  const model = `<div class="wrmodel"><b>A model answer</b><div lang="de">${esc(t.model)}</div></div>`;
  const finish = () => {
    S.writing = S.writing || {}; S.writing[t.id] = today(); save(); syncChecks(); chk.hidden = true;
    const end = document.createElement("div"); chk.after(end);
    endPanel(end, { passed: true, from, list: ["#/extra/write", "Write"] });
  };
  const selfCheck = why => {
    out.innerHTML = `${why ? `<p class="tiny muted">${esc(why)}</p>` : ""}${model}<p><b>Check your text</b></p>${t.checks.map(c => `<label class="wrchk"><input type="checkbox"> <span>${esc(c)}</span></label>`).join("")}`;
    finish();
  };
  chk.onclick = async () => {
    ta.disabled = true; chk.disabled = true;
    if (!askOn() || !navigator.onLine) return selfCheck("");
    chk.textContent = "Checking…";
    let j = null;
    try {
      const r = await fetch("api/ask/grade", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course: COURSE, skill: t.title, task: t.task, rubric: t.checks, model: t.model, answer: ta.value }) });
      j = await r.json();
    } catch { j = null; }
    if (!ta.isConnected) return;
    if (!j || !j.ok || !Array.isArray(j.checks)) return selfCheck("The helper could not check it. Check it yourself.");
    out.innerHTML = `<div class="wrres">${j.checks.map((c, k) => `<div class="wrc ${c.ok ? "ok" : "no"}"><span class="wri">${c.ok ? "✓" : "✗"}</span><div><b>${esc(t.checks[k] || "")}</b>${c.note ? `<div class="tiny muted">${esc(c.note)}</div>` : ""}</div></div>`).join("")}
      ${j.tip ? `<div class="wrtip">💡 ${esc(j.tip)}</div>` : ""}</div>${model}`;
    finish();
  };
}

// ---------- sounds ----------
function sounds(x) {
  view().innerHTML = head("Sounds", "#/extra") + x.sounds.map(d => row(`data-i="${d.id}"`, "👄", d.title, d.how)).join("");
  view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => startSoundDrill(x.sounds.find(d => d.id === b.dataset.i))));
}

// ---------- why ...? ----------
function why(x) {
  view().innerHTML = head("Why …?", "#/extra") + x.why.map(w => `<details class="card"><summary style="font-weight:800;cursor:pointer">${esc(w.q)}</summary>
    <p style="margin:8px 0">${esc(w.a)}</p><a class="link" href="#/grammar/${(C.gparts[w.g] || [w.g])[0]}">Open lesson ${w.lesson} ›</a></details>`).join("");
}
