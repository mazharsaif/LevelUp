// The full mock exam (four parts, a clock, one result) and the placement test of German A1.
// Data: data/de-los-extra.json and the course. A mock exam shows right and wrong only at the end, as the real exam.
import { C, S, save, today, addDays, COURSE, learnWord } from "./store.js";
import { esc, shuffle } from "./lesson.js";
import { askOn } from "./ask.js";
import { hear, hush } from "./speak.js";

const view = () => document.getElementById("view");
const back = (href, label) => `<a class="link" href="${href}">‹ ${esc(label)}</a>`;
const plain = s => String(s).toLowerCase().replace(/ß/g, "ss").replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim();
export const SETS = 3;

// ---------- mock exam ----------
const PARTS = [["Hören", "Listening", 20], ["Lesen", "Reading", 25], ["Schreiben", "Writing", 20], ["Sprechen", "Speaking", 0]];
const tf = r => r.q.map((s, i) => ({ head: i ? null : r.text, q: s.q, opts: s.a ? ["True", "False"] : ["False", "True"] }));
/** the tasks of set k (0, 1, 2): no task is in two sets */
export function setOf(x, k) {
  const part = n => x.listening.filter(l => l.part === n)[k].q.map(q => ({ ...q, plays: n === 2 ? 1 : 2 }));
  const short = x.reading.filter(r => r.q.length < 4), long = x.reading.filter(r => r.q.length >= 4);
  return {
    listen: [["Hören 1: short talks. You hear each one two times.", part(1)], ["Hören 2: announcements. You hear each one only once.", part(2)], ["Hören 3: phone messages. You hear each one two times.", part(3)]],
    read: [["Lesen 1: messages", [short[2 * k], short[2 * k + 1], long[k]].flatMap(tf)], ["Lesen 2: Which ad fits?", x.ads[k].q], ["Lesen 3: signs", x.signs[k].q]],
    form: x.forms[k], write: x.writing.filter(w => !w.lesson)[k],
    speak: x.speaking.flatMap(s => [0, 1].map(i => ({ title: s.title, ...s.cards[(2 * k + i) % s.cards.length] }))),
  };
}
export function mock(x, id) {
  const k = /^mock([123])$/.exec(id)?.[1] - 1;
  if (!(k >= 0)) {
    const r = S.mock || {};
    view().innerHTML = back("#/extra/exam", "Exam practice") + `<h1>Mock exam</h1><p class="muted small">All four parts, about 80 minutes. You see the result at the end. Each part gives 25 points. You pass with 60 of 100.</p>` +
      [1, 2, 3].map(n => `<button class="card storyrow" data-i="mock${n}"${r["mock" + n]?.best >= 60 ? " data-done" : ""}><span class="sc">📝</span><span class="grow"><b>Mock exam ${n}</b><div class="tiny muted">${r["mock" + n] ? `Best: ${r["mock" + n].best} of 100` : "New"}</div></span><span>›</span></button>`).join("");
    view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => (location.hash = "#/extra/exam/" + b.dataset.i)));
    return;
  }
  const set = setOf(x, k), points = [0, 0, 0, 0], misses = [];
  let timer = null;
  const page = (n, body, label) => {
    clearInterval(timer); hush();
    const [de, en, min] = PARTS[n];
    view().innerHTML = `${back("#/extra/exam/mock", "Stop the exam")}<h1>${de}</h1><p class="muted small">Part ${n + 1} of 4 · ${en}${min ? ` · <b id="clock">${min}:00</b>` : ""}</p>${body}<button class="btn" id="fin">${label}</button>`;
    window.scrollTo(0, 0);
    const fin = view().querySelector("#fin");
    if (min) { const end = Date.now() + min * 6e4; timer = setInterval(() => { const c = view().querySelector("#clock"); if (!c) return clearInterval(timer);
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (!s) { clearInterval(timer); fin.dataset.late = "1"; fin.click(); } }, 1000); }
    return fin;
  };
  const choice = (n, blocks, then) => {
    const list = blocks.flatMap(([, qs]) => qs.map(q => ({ ...q, o: shuffle(q.opts.map((t, i) => ({ t, ok: !i }))), pick: null })));
    let i = 0;
    const body = blocks.map(([h, qs]) => `<h3>${esc(h)}</h3>` + qs.map(() => { const q = list[i]; return `<div class="quiz" data-q="${i++}">${q.head ? `<div class="card" lang="de">${q.head.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : ""}
      ${q.audio ? `<button class="btn ghost sm hear" style="width:auto">🔊 Listen (${q.plays}×)</button>` : ""}<p style="margin:10px 0 6px"><b>${esc(q.q)}</b></p>
      <div class="opts">${q.o.map((o, j) => `<button class="opt" data-o="${j}" lang="de">${esc(o.t)}</button>`).join("")}</div></div>`; }).join("")).join("");
    const fin = page(n, body, "Finish this part ›");
    view().querySelectorAll(".quiz").forEach(box => {
      const q = list[+box.dataset.q], h = box.querySelector(".hear"); let left = q.plays;
      if (h) h.onclick = () => { if (left-- > 0) hear(q.audio); h.textContent = left > 0 ? `🔊 Listen (${left}×)` : "Played"; h.disabled = left <= 0; };
      box.querySelectorAll(".opt").forEach(b => (b.onclick = () => { q.pick = +b.dataset.o; box.querySelectorAll(".opt").forEach(o => o.classList.toggle("sel", o === b)); }));
    });
    fin.onclick = () => {
      const open = list.filter(q => q.pick == null).length;
      if (open && !fin.dataset.late) { fin.dataset.late = "1"; fin.textContent = `${open} without an answer. Finish anyway ›`; return; }
      points[n] = 25 * list.filter(q => q.pick != null && q.o[q.pick].ok).length / list.length;
      list.filter(q => q.pick == null || !q.o[q.pick].ok).forEach(q => misses.push([PARTS[n][0], q]));
      then();
    };
  };
  const writing = () => {
    const f = set.form, w = set.write;
    const fin = page(2, `<h3>Schreiben 1: fill in the form</h3><p>${esc(f.task)}</p><div class="card" lang="de">${f.text.map(t => `<div>${esc(t)}</div>`).join("")}</div>
      ${f.fields.map((y, i) => `<label class="exfield"><span>${esc(y.f)}</span><input class="type" data-f="${i}" autocomplete="off" spellcheck="false"></label>`).join("")}
      <h3>Schreiben 2: write a message</h3><p>${esc(w.task)}</p><textarea id="wa" rows="6" lang="de" maxlength="600" spellcheck="false" placeholder="Write about 30 words"></textarea>`, "Finish this part ›");
    fin.onclick = async () => {
      clearInterval(timer); fin.disabled = true; fin.textContent = "Checking…";
      const got = f.fields.filter((y, i) => y.a.split(" / ").some(a => plain(a) === plain(view().querySelector(`[data-f="${i}"]`).value))).length, text = view().querySelector("#wa").value.trim();
      const formPts = 25 / 3 * got / f.fields.length;
      const give = (ok, of) => { points[2] = formPts + 50 / 3 * ok / of; speaking(); };
      if (text.split(/\s+/).length < 3) return give(0, 1);
      let j = null;
      if (askOn() && navigator.onLine) try {
        j = await (await fetch("api/ask/grade", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ course: COURSE, skill: w.title, task: w.task, rubric: w.checks, model: w.model, answer: text }) })).json();
      } catch { j = null; }
      if (!fin.isConnected) return;
      if (j && j.ok && Array.isArray(j.checks) && j.checks.length) return give(j.checks.filter(c => c.ok).length, j.checks.length);
      fin.hidden = true;   // no helper: the learner compares with the model
      fin.insertAdjacentHTML("afterend", `<div class="card"><b>Check your message</b><div lang="de" style="margin:8px 0">${esc(w.model)}</div>${w.checks.map(c => `<label class="wrchk"><input type="checkbox"> <span>${esc(c)}</span></label>`).join("")}<button class="btn" id="self">Next ›</button></div>`);
      view().querySelector("#self").onclick = () => give(view().querySelectorAll(".wrchk input:checked").length, w.checks.length);
    };
  };
  const speaking = () => {
    const marks = set.speak.map(() => null);
    const fin = page(3, `<p class="small">Answer aloud first. Then listen to the model and judge yourself. Be honest: nobody else sees it.</p>` + set.speak.map((c, i) => `<div class="card spkcard" data-i="${i}"><div class="tiny muted">${esc(c.title)}</div><b>${esc(c.prompt)}</b>
      <div style="margin-top:8px"><button class="btn ghost sm show" style="width:auto">🔊 Model</button></div><div class="model" lang="de" hidden>${esc(c.de)}</div>
      <div class="opts" hidden>${[["2", "I said it clearly"], ["1", "Partly"], ["0", "Not yet"]].map(([v, t]) => `<button class="opt" data-v="${v}">${t}</button>`).join("")}</div></div>`).join(""), "See the result ›");
    view().querySelectorAll(".spkcard").forEach(card => {
      card.querySelector(".show").onclick = () => { hear(set.speak[+card.dataset.i].a); card.querySelector(".model").hidden = false; card.querySelector(".opts").hidden = false; };
      card.querySelectorAll(".opt").forEach(b => (b.onclick = () => { marks[+card.dataset.i] = +b.dataset.v; card.querySelectorAll(".opt").forEach(o => o.classList.toggle("sel", o === b)); }));
    });
    fin.onclick = () => { points[3] = 25 * marks.reduce((a, m) => a + (m || 0), 0) / (2 * marks.length); result(); };
  };
  const result = () => {
    hush(); const total = Math.round(points.reduce((a, b) => a + b, 0)), weak = PARTS[points.indexOf(Math.min(...points))];
    S.mock = S.mock || {}; const b = S.mock[id] || { best: 0, of: 100, plays: 0 }; S.mock[id] = { ...b, best: Math.max(b.best, total), of: 100, at: today(), plays: b.plays + 1 }; save();
    view().innerHTML = `${back("#/extra/exam", "Exam practice")}<h1>${total} of 100</h1><div class="card"><b>${total >= 60 ? "🎉 Passed. The exam needs 60." : "Not yet. The exam needs 60."}</b>
      ${PARTS.map((p, n) => `<div class="row"><span class="grow">${p[0]} · ${p[1]}</span><b>${Math.round(points[n])} / 25</b></div>`).join("")}<p class="small muted">${Math.min(...points) < 25 ? `Practise ${weak[1].toLowerCase()} next. ` : ""}You judged the speaking part yourself.</p></div>
      ${misses.length ? `<h3>Look at these again</h3>${misses.map(([p, q]) => `<div class="card small"><div class="tiny muted">${p}</div>${q.say ? `<div lang="de">${esc(q.say)}</div>` : q.head ? `<div lang="de">${q.head.map(esc).join("<br>")}</div>` : ""}<b>${esc(q.q)}</b><div>✓ ${esc(q.opts[0])}</div></div>`).join("")}` : ""}`;
    window.scrollTo(0, 0);
  };
  choice(0, set.listen, () => choice(1, set.read, writing));
}

// ---------- placement test ----------
const PER = 5, NEED = 4;   // five questions for each unit; four right answers open the next unit
export function placement() {
  const units = C.content.sections, rows = C.content.path;
  const words = n => rows.filter(i => i.kind === "vocab" && i.sec === n).flatMap(i => i.words).map(w => C.word[w]).filter(w => w && !w.off && !w.later);
  const rule = n => shuffle(C.content.grammar.filter(g => rows.some(i => i.id === g.id ? i.sec === n : i.gid === g.id && i.sec === n)).flatMap(g => g.q.filter(q => q.strict && !q.opts && String(q.a).length < 14)));
  let passed = 0;
  const unit = n => {
    if (n > units.length) return result();
    const w = shuffle(words(n)), qs = [
      ...w.slice(0, 2).map(x => ({ q: x.en, sub: "Choose the German", a: x.de, opts: shuffle([x.de, ...w.filter(y => y.type === x.type && y.en !== x.en && y.id !== x.id).slice(0, 3).map(y => y.de)]) })),
      ...w.slice(2, 3).map(x => ({ q: "🔊", audio: x.a, sub: "What do you hear?", a: x.en, opts: shuffle([x.en, ...w.filter(y => y.type === x.type && y.en !== x.en && y.id !== x.id).slice(0, 3).map(y => y.en)]) })),
      ...rule(n).slice(0, PER - 3).map(x => ({ q: x.q, sub: "Write the missing word", a: x.a }))];
    let right = 0, missed = 0;
    const ask = k => {
      if (k >= qs.length || missed > qs.length - NEED) { if (right >= NEED) { passed = n; return unit(n + 1); } return result(); }
      const q = qs[k];
      view().innerHTML = `${back("#/extra", "Stop the test")}<h1>Where do you start?</h1><p class="muted small">Unit ${n} of ${units.length}: ${esc(units[n - 1].title)} · question ${k + 1}</p><div class="bar"><div style="width:${100 * ((n - 1) * PER + k) / (units.length * PER)}%"></div></div>
        <p class="muted small" style="margin-top:14px">${q.sub}</p>${q.audio ? `<button class="playbig" id="hear" aria-label="Listen">🔊</button>` : `<h3>${esc(q.q)}</h3>`}
        ${q.opts ? `<div class="opts">${q.opts.map(o => `<button class="opt">${esc(o)}</button>`).join("")}</div>` : `<input class="type" id="inp" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" id="chk">Next ›</button>`}
        <button class="btn ghost" id="no">I do not know</button>`;
      const $ = s => view().querySelector(s), go = ok => { ok ? right++ : missed++; ask(k + 1); };
      if (q.audio) { $("#hear").onclick = () => hear(q.audio); hear(q.audio); }
      view().querySelectorAll(".opt").forEach(b => (b.onclick = () => go(b.textContent === q.a)));
      if ($("#chk")) { $("#chk").onclick = () => $("#inp").value.trim() && go(String(q.a).split(" / ").some(a => plain(a) === plain($("#inp").value))); $("#inp").onkeydown = e => { if (e.key === "Enter") $("#chk").click(); }; $("#inp").focus({ preventScroll: true }); }
      $("#no").onclick = () => go(false);
    };
    ask(0);
  };
  const result = () => {
    hush(); const next = units[passed], open = rows.filter(i => i.sec <= passed && !S.done[i.id]);
    view().innerHTML = `${back("#/extra", "Use your German")}<h1>${passed ? `You know ${passed === 1 ? "unit 1" : `units 1 to ${passed}`}` : "Start at the beginning"}</h1>
      ${passed ? `<p>${next ? `Start with unit ${next.n}: ${esc(next.title)}.` : "You know the whole course. Try a mock exam."} The app marks ${open.length} earlier steps as done. Their words come back in your reviews, a few each day. You can open every old lesson again.</p>
        <button class="btn" id="skip">${next ? `Start with unit ${next.n}` : "Mark all as done"}</button><a class="btn ghost" href="#/path">Keep my path as it is</a>`
        : `<p>Unit 1 is the right place for you. It starts easy.</p><a class="btn" href="#/path">Go to the path</a>`}`;
    const b = view().querySelector("#skip"); if (b) b.onclick = () => { skipTo(passed); location.hash = "#/path"; };
  };
  view().innerHTML = `${back("#/extra", "Use your German")}<h1>Where do you start?</h1><p>You know some German already? Answer five questions for each unit. The test stops when a unit is new for you. It changes nothing until you say yes.</p><button class="btn" id="go">Start the test</button>`;
  view().querySelector("#go").onclick = () => unit(1);
}
/** mark units 1 to n as done. The words come back over four weeks, so the first review day is not full. */
export function skipTo(n) {
  const t = today(), was = addDays(t, -1); let k = 0;   // "yesterday", so that the test does not fill the quest of today
  for (const it of C.content.path.filter(i => i.sec <= n)) {
    for (const w of it.kind === "vocab" ? it.words : []) {
      if (S.words[w]) continue;
      learnWord(w);
      const due = addDays(t, 2 + (k++ % 28)), s = S.words[w];
      Object.assign(s, { ivl: 10, reps: 2, due }); Object.assign(s.rg, { ivl: 10, reps: 2, due: addDays(due, 2) });
    }
    if (!S.done[it.id]) S.done[it.id] = { date: was, score: null, last: was, marked: true };
  }
  save();
}
