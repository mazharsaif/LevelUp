// German A1 workbook, exam trainer, tips and word sheets (pages under #/extra, see extra.js).
// Data: data/de-los-extra.json (tools/build_los_extra.py). A passed workbook exercise is saved in S.wb (unit checks).
import { C, S, COURSE, save, today, syncChecks } from "./store.js";
import { esc, shuffle, wireSpeakers, deHTML } from "./lesson.js";
import { play, stopAudio } from "./audio.js";
import { mountBefore, mountExplain } from "./ask.js";
import { L } from "./lang.js";

const view = () => document.getElementById("view");
const plain = s => String(s).toLowerCase().normalize("NFC").replace(/ß/g, "ss").replace(/[.,!?;:]/g, " ").replace(/\s+/g, " ").trim();
const back = (href, label) => `<a class="link" href="${href}">‹ ${esc(label)}</a>`;
const row = (attrs, icon, title, sub) => `<button class="card storyrow" ${attrs}><span class="sc">${icon}</span>
  <span class="grow"><b>${esc(title)}</b><div class="tiny muted">${esc(sub)}</div></span><span>›</span></button>`;
const go = (sel, f) => view().querySelectorAll(sel).forEach(b => (b.onclick = () => (location.hash = f(b))));
const speaker = (a, text, label = "") => `<button class="spk sm" data-a="${a || ""}" data-t="${esc(text)}" aria-label="Play">🔊</button>${label}`;

const KIND = {
  gaps: ["✏️", "Fill the gaps"], table: ["▦", "Complete the table"], sort: ["🗂️", "Sort the words"], order: ["🔀", "Put in order"],
  odd: ["🎯", "Which does not fit?"], scene: ["🖼️", "Where is it?"], listen: ["🎧", "Listen"], read: ["📄", "Read"], rule: ["🔍", "Find the rule"],
};

// ---------- the exercises ----------
/** gaps and tables: type every blank, then check them all */
function blanks(x, box, done) {
  let k = 0;
  const part = p => (typeof p === "string" ? esc(p) : `<input class="gap" data-k="${k++}" data-a="${esc(p.a)}" size="${Math.max(4, p.a.split("/")[0].length)}" autocomplete="off" autocapitalize="off" spellcheck="false">`);
  const multiRow = x.t === "table" && x.rows.length >= 4;
  const body = x.t === "table"
    ? `<div class="gtable"><table>${x.rows.map((r, i) => `<tr data-ri="${i}">${r.map(c => `<${i ? "td" : "th"}>${c.map(part).join("")}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</table></div>`
    : `<div class="card gaptext" lang="de">${x.rows.map(r => `<p>${r[0].map(part).join("")}</p>`).join("")}</div>`;
  const stepCtrl = multiRow ? `<div class="wb-stepbar row" id="wbs"></div>` : "";
  box.innerHTML = `${stepCtrl}${body}<div class="uml">${["ä", "ö", "ü", "ß"].map(c => `<button data-c="${c}">${c}</button>`).join("")}</div><p class="cheer" id="score" hidden></p><button class="btn" id="chk">Check</button>`;
  let last = null;
  const rows = [...box.querySelectorAll(".gtable tr")];
  let stepMode = multiRow, curRow = 1, submitted = false;
  const drawStep = () => {
    const wbs = box.querySelector("#wbs");
    if (!wbs) return;
    if (submitted) { rows.forEach(tr => (tr.hidden = false)); wbs.hidden = true; return; }
    rows.forEach((tr, i) => { tr.hidden = i > 0 && stepMode && i !== curRow; });
    const totalR = rows.length - 1;
    wbs.innerHTML = stepMode
      ? `<button type="button" class="btn ghost sm" id="wbp" ${curRow <= 1 ? "disabled" : ""}>‹ Prev</button>
         <span class="tiny muted grow" style="text-align:center">Row <b>${curRow}</b> of ${totalR}</span>
         <button type="button" class="btn ghost sm" id="wbn" ${curRow >= totalR ? "disabled" : ""}>Next ›</button>
         <button type="button" class="link small" id="wbm">Full table</button>`
      : `<span class="tiny muted grow">All ${totalR} rows</span><button type="button" class="link small" id="wbm">Step-by-step</button>`;
    wbs.querySelector("#wbm").onclick = () => { stepMode = !stepMode; drawStep(); };
    const wp = wbs.querySelector("#wbp"); if (wp) wp.onclick = () => { if (curRow > 1) { curRow--; drawStep(); box.querySelector(`.gtable tr[data-ri="${curRow}"] input`)?.focus(); } };
    const wn = wbs.querySelector("#wbn"); if (wn) wn.onclick = () => { if (curRow < totalR) { curRow++; drawStep(); box.querySelector(`.gtable tr[data-ri="${curRow}"] input`)?.focus(); } };
  };
  drawStep();
  box.querySelectorAll("input.gap").forEach(i => (i.onfocus = () => (last = i)));
  box.querySelectorAll(".uml button").forEach(b => (b.onclick = () => { if (last) { last.value += b.dataset.c; last.focus(); } }));
  const chk = box.querySelector("#chk");
  chk.onclick = () => {
    if (stepMode && !chk.dataset.warned) {
      const miss = [...box.querySelectorAll(".gtable tr")].find((tr, i) => i > 0 && tr.hidden && [...tr.querySelectorAll("input.gap")].some(inp => !inp.value.trim()));
      if (miss) {
        curRow = +miss.dataset.ri || curRow;
        chk.dataset.warned = "1";
        drawStep();
        const f = miss.querySelector("input.gap"); if (f) f.focus();
        const s = box.querySelector("#score"); s.hidden = false; s.textContent = "Finish remaining rows (or tap Check again to submit now).";
        return;
      }
    }
    submitted = true; drawStep();
    chk.hidden = true;
    let right = 0;
    box.querySelectorAll("input.gap").forEach(i => {
      i.disabled = true;
      const want = i.dataset.a.split("/").map(a => a.trim()), ok = want.some(a => plain(a) === plain(i.value));
      if (ok) right++;
      i.classList.toggle("ex-ok", ok); i.classList.toggle("ex-no", !ok);
      if (i.nextElementSibling?.className === "fix") i.nextElementSibling.remove();
      if (!ok) i.insertAdjacentHTML("afterend", `<b class="fix">${esc(want[0])}</b>`);
    });
    const s = box.querySelector("#score"); s.hidden = false; s.textContent = `${right} of ${k} right`;
    done(right, k);
  };
}
function sortWords(x, box, finished) {
  const items = shuffle(x.items);
  box.innerHTML = items.map((it, i) => `<div class="card sortrow" data-i="${i}"><b lang="de">${esc(it.w)}</b><span class="sortcols">${x.cols.map(c => `<button class="opt" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</span></div>`).join("") + `<p class="cheer" id="score" hidden></p>`;
  let done = 0, right = 0;
  box.querySelectorAll(".sortrow").forEach(r => r.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    const want = items[+r.dataset.i].c;
    r.querySelectorAll(".opt").forEach(o => { o.disabled = true; o.classList.add(o.dataset.c === want ? "right" : o === b ? "wrong" : "dim"); });
    done++; if (b.dataset.c === want) right++;
    if (done === items.length) { const s = box.querySelector("#score"); s.hidden = false; s.textContent = `${right} of ${items.length} right`; finished(right, items.length); }
  })));
}
function order(x, box, done) {
  const tiles = shuffle(x.lines.map((l, i) => ({ ...l, i })));
  box.innerHTML = `<p class="muted small">Tap the lines in the order of the conversation.</p><ol class="ordered" lang="de"></ol>
    <div class="orderbank">${tiles.map(t => `<button class="opt" data-i="${t.i}" lang="de">${esc(t.de)}</button>`).join("")}</div><p class="cheer" id="score" hidden></p>`;
  let next = 0, slips = 0;
  const list = box.querySelector("ol");
  box.querySelectorAll(".orderbank .opt").forEach(b => (b.onclick = () => {
    const i = +b.dataset.i;
    if (x.lines[i].de !== x.lines[next].de) { slips++; b.classList.add("wrong"); setTimeout(() => b.classList.remove("wrong"), 600); return; }
    list.insertAdjacentHTML("beforeend", `<li>${speaker(x.lines[next].a, x.lines[next].de)} ${esc(x.lines[next].de)}</li>`);
    wireSpeakers(list); b.remove(); next++;
    if (next === x.lines.length) { const s = box.querySelector("#score"); s.hidden = false; s.textContent = slips ? `Done, with ${slips} wrong tap${slips > 1 ? "s" : ""}` : "All in order ✓"; done(Math.max(0, x.lines.length - slips), x.lines.length); }
  }));
}
// a small drawing for "Where is it?": the box is the table / the room, the dot is the thing
const SPOT = { on: [100, 34], under: [100, 114], next: [172, 76], over: [100, 14], in: [100, 72], front: [100, 100], behind: [138, 46], between: [100, 72] };
function scene(rel) {
  const dot = `<circle cx="${SPOT[rel][0]}" cy="${SPOT[rel][1]}" r="13" class="sc-ball"/>`;
  const boxes = rel === "between" ? `<rect x="22" y="50" width="50" height="44"/><rect x="128" y="50" width="50" height="44"/>` : `<rect x="55" y="47" width="90" height="46"/>`;
  return `<svg class="scene" viewBox="0 0 200 135" role="img" aria-label="A drawing: a box and a ball">${rel === "behind" ? dot + boxes : boxes + dot}</svg>`;
}
/** a list of choice questions; the right option is the first one in the data */
export function questions(list, box, { plays = 0, onDone } = {}) {
  box.innerHTML = list.map((q, i) => {
    const opts = shuffle(q.opts.map((o, k) => ({ o, ok: k === 0 })));
    return `<div class="quiz" data-q="${i}">${q.head ? `<div class="card" lang="de">${q.head.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : ""}
      ${q.scene ? scene(q.scene) : ""}${q.audio ? `<button class="btn ghost sm hear" data-a="${q.audio}" data-t="${esc(q.say)}">🔊 Listen</button>` : ""}
      <p style="margin:10px 0 6px"><b>${esc(q.q)}</b></p>
      <div class="opts">${opts.map(o => `<button class="opt" data-ok="${o.ok ? 1 : 0}">${esc(o.o)}</button>`).join("")}</div><div class="after" hidden></div></div>`;
  }).join("") + `<p class="cheer" id="score" hidden></p>`;
  box.querySelectorAll(".hear").forEach(b => {
    let left = plays;
    b.onclick = () => {
      play(b.dataset.a, b.dataset.t);
      if (plays && --left <= 0) { b.disabled = true; b.textContent = "Played"; }
    };
  });
  let done = 0, right = 0;
  box.querySelectorAll(".quiz").forEach(el => el.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    const q = list[+el.dataset.q];
    el.querySelectorAll(".opt").forEach(o => { o.disabled = true; o.classList.add(o.dataset.ok === "1" ? "right" : o === b ? "wrong" : "dim"); });
    done++; if (b.dataset.ok === "1") right++;
    const after = el.querySelector(".after");
    if (q.note || q.say) { after.hidden = false; after.innerHTML = `${q.say ? `<div lang="de">${esc(q.say)}</div>` : ""}${q.note ? `<div class="note">💡 ${esc(q.note)}</div>` : ""}`; }
    if (done === list.length) { const s = box.querySelector("#score"); s.hidden = false; s.textContent = `${right} of ${list.length} right`; onDone && onDone(right, list.length); }
  })));
}

/** the back link of a task: to the unit check that opened it (from = "u3"), else to the list of the task */
export function taskBack(from, href, label) {
  const n = /^u(\d+)$/.exec(from || "")?.[1];
  return n ? back(`#/extra/unit/${n}`, `Unit ${n} check`) : back(href, label);
}

/** after a task: the result, the next step, and the way back */
export function endPanel(el, { passed, score = "", from, list, next = "", again = null }) {
  const n = /^u(\d+)$/.exec(from || "")?.[1];
  const [href, label] = n ? [`#/extra/unit/${n}`, `Unit ${n} check`] : list;
  el.innerHTML = `<div class="card exend"><b>${passed ? "🎉 Passed" : "Not yet. You need 60%."}</b>${score ? `<div class="tiny muted">${esc(score)}</div>` : ""}
    ${next ? `<a class="btn" href="${next}">Next exercise ›</a>` : ""}${again ? `<button class="btn" id="again">Try again</button>` : ""}
    <a class="btn ${next || again ? "ghost" : ""}" href="${href}">Back to ${esc(label)}</a></div>`;
  if (again) el.querySelector("#again").onclick = again;
}

export function workbook(x, id, from) {
  const all = x.workbook || [], item = all.find(w => w.id === id);
  if (!item) {
    const places = [...new Set(all.map(w => w.lesson))].sort((a, b) => a - b);
    view().innerHTML = back("#/extra", "Use your German") + `<h1>Workbook</h1>` + places.map(n => `<div class="sys-h" style="margin-top:12px">Lesson ${n}</div>` +
      all.filter(w => w.lesson === n).map(w => { const ok = !!(S.wb || {})[w.id];
        return row(`data-i="${w.id}"${ok ? " data-done" : ""}`, ok ? "✅" : KIND[w.t][0], w.title, (ok ? "Done · " : "") + KIND[w.t][1]); }).join("")).join("");
    go("[data-i]", b => "#/extra/workbook/" + b.dataset.i);
    return;
  }
  stopAudio();
  view().innerHTML = taskBack(from, "#/extra/workbook", "Workbook") + `<h1>${esc(item.title)}</h1><p class="muted tiny">${KIND[item.t][1]} · lesson ${item.lesson}</p>
    ${item.ex ? `<div class="card" lang="de">${item.ex.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : ""}
    ${item.text ? `<div class="card" lang="de">${item.text.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : ""}<div id="ex"></div><div id="end"></div><div id="help"></div>`;
  const box = view().querySelector("#ex"), help = view().querySelector("#help");
  const ask = phase => () => ({ course: COURSE, card: `${COURSE}:wb:${item.id}`, target_lang: L.name, ui_lang: "en", lesson: item.title, step_type: item.t, phase,
    item: { text: item.title, meaning: "", kind: "exercise" }, screen_text: box.innerText.replace(/\s+/g, " ").slice(0, 480), _options: [] });
  mountBefore(help, ask("before"));
  const done = (right, of) => {   // 60% passes, like a lesson part
    const passed = right >= 0.6 * of;
    if (passed) { S.wb = S.wb || {}; S.wb[item.id] = today(); save(); syncChecks(); }
    const after = all[all.indexOf(item) + 1];
    endPanel(view().querySelector("#end"), { passed, score: of > 1 ? `${right} of ${of} right` : "", from, list: ["#/extra/workbook", "Workbook"],
      next: passed && !from && after ? "#/extra/workbook/" + after.id : "", again: passed ? null : () => workbook(x, id, from) });
    help.innerHTML = ""; mountExplain(help, ask("after"), "💬 Ask about this exercise");
  };
  if (item.t === "gaps" || item.t === "table") blanks(item, box, done);
  else if (item.t === "sort") sortWords(item, box, done);
  else if (item.t === "order") order(item, box, done);
  else questions(item.q, box, { onDone: done });
}

// ---------- speaking: record yourself, then compare with a model ----------
export function speaking(task) {
  view().innerHTML = back("#/extra/exam", "Exam practice") + `<h1>${esc(task.title)}</h1><p class="muted small">Answer aloud first. Then compare with the model.</p>` +
    task.cards.map((c, i) => `<div class="card spkcard" data-i="${i}"><b>${esc(c.prompt)}</b>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm rec">⏺ Record</button><button class="btn ghost sm mine" hidden>▶ Me</button><button class="btn ghost sm show">Model</button></div>
      <div class="model" lang="de" hidden>${speaker(c.a, c.de)} ${esc(c.de)}</div></div>`).join("");
  wireSpeakers(view());
  view().querySelectorAll(".spkcard").forEach(card => {
    const rec = card.querySelector(".rec"), mine = card.querySelector(".mine");
    let recorder = null, url = null;
    card.querySelector(".show").onclick = () => (card.querySelector(".model").hidden = false);
    mine.onclick = () => url && new Audio(url).play().catch(() => {});
    rec.onclick = async () => {
      if (recorder && recorder.state === "recording") return recorder.stop();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
          mine.hidden = false; rec.textContent = "⏺ Record again";
        };
        recorder.start(); rec.textContent = "⏹ Stop";
        // leaving the page must turn the microphone off
        window.addEventListener("hashchange", () => recorder.state === "recording" && recorder.stop(), { once: true });
      } catch { rec.textContent = "No microphone"; rec.disabled = true; }
    };
  });
}

// ---------- mock test: one task of each written part, a score at the end ----------
export function mock(x) {
  const one = list => shuffle(list)[0];
  const r2 = shuffle(x.reading).slice(0, 2);
  const lesen1 = r2.flatMap(r => r.q.map((s, i) => ({ head: i ? null : r.text, q: s.q, opts: s.a ? ["True", "False"] : ["False", "True"] })));
  const parts = [
    ...[1, 2, 3].map(n => ({ name: `Hören ${n}`, plays: n === 2 ? 1 : 2, q: one(x.listening.filter(l => l.part === n))?.q })),
    { name: "Lesen 1", plays: 0, q: lesen1 },
    { name: "Lesen 2", plays: 0, q: one(x.ads)?.q },
    { name: "Lesen 3", plays: 0, q: one(x.signs)?.q },
  ].filter(p => p.q && p.q.length);
  const score = {};
  view().innerHTML = back("#/extra/exam", "Exam practice") + `<h1>Mock test</h1><p class="muted small">Listening and reading, as in the exam. Take about 45 minutes. Do the writing and speaking parts from the exam page.</p>
    <p class="tiny muted" id="clock"></p>${parts.map((p, i) => `<h3>${p.name}</h3><div id="part${i}"></div>`).join("")}<div class="card" id="total" hidden></div>`;
  const started = Date.now(), clock = view().querySelector("#clock");
  const timer = setInterval(() => {
    if (!clock.isConnected) return clearInterval(timer);
    const s = Math.floor((Date.now() - started) / 1000);
    clock.textContent = `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }, 1000);
  parts.forEach((p, i) => questions(p.q, view().querySelector(`#part${i}`), {
    plays: p.plays,
    onDone: (right, of) => {
      score[i] = [right, of];
      if (Object.keys(score).length < parts.length) return;
      clearInterval(timer);
      const [r, n] = Object.values(score).reduce((a, [r1, n1]) => [a[0] + r1, a[1] + n1], [0, 0]);
      const total = view().querySelector("#total");
      total.hidden = false;
      total.innerHTML = `<h2 style="margin-top:0">${Math.round(100 * r / n)}%</h2>${parts.map((q, k) => `<div class="row"><span class="grow">${q.name}</span><b>${score[k][0]} / ${score[k][1]}</b></div>`).join("")}<p class="muted tiny">The exam needs 60% to pass.</p>`;
    },
  }));
}

// ---------- tips: how to learn, and life in German-speaking countries ----------
export function tips(x) {
  const groups = [...new Set(x.tips.map(t => t.group))];
  view().innerHTML = back("#/extra", "Use your German") + `<h1>Tips</h1>` + groups.map(g => `<div class="sys-h" style="margin-top:12px">${esc(g)}</div>` +
    x.tips.filter(t => t.group === g).map(t => `<details class="card"><summary style="font-weight:800;cursor:pointer">${esc(t.h)}</summary><p style="margin:8px 0 0">${esc(t.p)}</p></details>`).join("")).join("");
}

// ---------- word sheets: cover one side and test yourself ----------
export function sheets(id) {
  const items = C.content.path.filter(i => i.kind === "vocab");
  const it = items.find(i => i.id === id);
  if (!it) {
    view().innerHTML = back("#/extra", "Use your German") + `<h1>Word sheets</h1>` + items.map(i => row(`data-i="${i.id}"`, S.done[i.id] ? "✅" : "📃", `${i.n}. ${i.title}`, `${i.words.length} words`)).join("");
    go("[data-i]", b => "#/extra/sheets/" + b.dataset.i);
    return;
  }
  view().innerHTML = back("#/extra/sheets", "Word sheets") + `<h1>${esc(it.title)}</h1>
    <div class="row" style="gap:8px"><button class="btn ghost sm" data-hide="de">Cover German</button><button class="btn ghost sm" data-hide="en">Cover English</button><button class="btn ghost sm" data-hide="">Show all</button></div>
    <div class="sheetlist">${it.words.map(w => C.word[w]).map(w => `<button class="card sheetrow"><span class="s-de" lang="de">${deHTML(w)}${w.pl ? `<span class="tiny muted"> · ${esc(w.pl)}</span>` : ""}</span><span class="s-en">${esc(w.en)}</span></button>`).join("")}</div>`;
  const list = view().querySelector(".sheetlist");
  view().querySelectorAll("[data-hide]").forEach(b => (b.onclick = () => { list.dataset.hide = b.dataset.hide; list.querySelectorAll(".open").forEach(r => r.classList.remove("open")); }));
  list.querySelectorAll(".sheetrow").forEach(r => (r.onclick = () => r.classList.toggle("open")));
}
