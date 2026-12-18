// Speaking and listening practice of German A1: guided talks, "speak along" and "tell it again" for the stories,
// numbers by ear, and one minute of speaking a day. Data: data/de-los-extra.json (talks, tales, numbers).
// Everything works without AI and without a microphone: the learner can type, or speak aloud and compare.
import { C, S, save, today, addXP, syncChecks } from "./store.js";
import { esc, shuffle, speakOn, wireMic } from "./lesson.js";
import { stopAudio } from "./audio.js";
import { taskBack, endPanel } from "./workbook.js";
import { voices, keepVoice, dropVoices } from "./voicelog.js";

const view = () => document.getElementById("view");
// u or ue for ü, a or ae for ä, o or oe for ö and ss for ß are the same letter here (answer and keys alike)
const plain = s => String(s).toLowerCase().normalize("NFC").replace(/ß/g, "ss").replace(/ä|ae/g, "a").replace(/ö|oe/g, "o").replace(/ü|ue/g, "u").replace(/[^\w ]/g, " ").replace(/\s+/g, " ").trim();
const back = (href, label) => `<a class="link" href="${href}">‹ ${esc(label)}</a>`;

// ---------- sound ----------
const el = new Audio();
let turn = 0;   // a new sound or a page change makes the old one stop
export function hush() { turn++; el.pause(); stopAudio(); }
window.addEventListener("hashchange", hush);
/** play one clip; resolves with its length in ms (0 = it could not play), or never when something else started */
export function hear(a) {
  hush(); const my = turn;
  return new Promise(done => {
    const end = ok => { if (my === turn) done(ok ? Math.round((el.duration || 0) * 1000) : 0); };
    el.onended = () => end(true); el.onerror = () => end(false);
    el.src = `audio/${a}.mp3`; el.play().catch(() => end(false));
  });
}
const wait = ms => { const my = turn; return new Promise(done => setTimeout(() => my === turn && done(), ms)); };

/** a button that records the learner and plays it back. The recording stays in the browser. */
function recorder(box, keep = () => {}) {
  if (!navigator.mediaDevices || !window.MediaRecorder) return;
  box.innerHTML = `<div class="row" style="gap:8px"><button class="btn ghost sm" data-r>⏺ Record</button><button class="btn ghost sm" data-m hidden>▶ Me</button></div>`;
  const b = box.querySelector("[data-r]"), mine = box.querySelector("[data-m]");
  let rec = null, url = null;
  const stop = () => rec && rec.state === "recording" && rec.stop();
  mine.onclick = () => { if (!url) return; hush(); new Audio(url).play().catch(() => {}); };
  b.onclick = async () => {
    if (rec && rec.state === "recording") return stop();
    hush();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
      if (!b.isConnected) return stream.getTracks().forEach(t => t.stop());
      rec = new MediaRecorder(stream);
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); if (url) URL.revokeObjectURL(url);
        const blob = new Blob(parts, { type: rec.mimeType }); url = URL.createObjectURL(blob); keep(blob); mine.hidden = false; b.textContent = "⏺ Record again"; };
      rec.start(); b.textContent = "⏹ Stop";
      window.addEventListener("hashchange", stop, { once: true });   // leaving the page turns the microphone off
    } catch { b.textContent = "No microphone"; b.disabled = true; }
  };
}

// ---------- guided talks ----------
/** does the answer hold one key of each group? Short keys must be whole words. */
export function understood(said, keys) {
  const t = plain(said), words = ` ${t} `;
  return !!t && keys.every(g => g.map(plain).some((k, i) => (g[i].length < 5 ? words.includes(` ${k} `) : t.includes(k))));
}
export function talkList(x, head) {
  const done = S.talks || {};
  view().innerHTML = head("Guided talks", "#/extra") + `<p class="muted small">The app plays the other person. You answer aloud. No internet is necessary.</p>` +
    x.talks.map((t, i) => `<button class="card storyrow" data-i="${t.id}"${done[t.id] ? " data-done" : ""}><span class="sc">${done[t.id] ? "✅" : t.icon}</span>
      <span class="grow"><b>${esc(t.title)}</b><div class="tiny muted">Unit ${i + 1} · ${t.turns.length} answers</div></span><span>›</span></button>`).join("");
  view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => (location.hash = "#/extra/speak/" + b.dataset.i)));
}
export function guidedTalk(x, id, from) {
  if (/-friend$/.test(id)) return friendTalk(x, id.replace(/-friend$/, ""));
  const t = x.talks.find(y => y.id === id);
  if (!t) return location.replace("#/extra/speak");
  const turns = t.turns.flatMap(n => (n.more ? [n, { ...n.more, extra: true }] : [n]));   // "say more": the partner asks on
  let clear = 0;
  const step = k => {
    if (k >= turns.length) return finish();
    const n = turns[k];
    let tries = 0;
    view().innerHTML = `${taskBack(from, "#/extra/speak", "Guided talks")}<h1>${t.icon} ${esc(t.title)}</h1>
      <div class="bar"><div style="width:${100 * k / turns.length}%"></div></div>
      <div class="card" style="margin-top:12px"><div class="row" style="gap:8px"><button class="spk" id="hear" aria-label="Hear it again">🔊</button><button class="btn ghost sm" id="slow">🐢 Slow</button><button class="btn ghost sm" id="words">Show the words</button></div>
        <div id="txt" hidden style="margin-top:8px"><div lang="de"><b>${esc(n.de)}</b></div><div class="small muted">${esc(n.en)}</div></div></div>
      <p class="muted small" style="margin:14px 0 2px">${n.extra ? "Say more. Any answer is right" : "Your answer"}</p><h3 style="margin:0 0 8px">${esc(n.cue)}</h3>
      ${speakOn() ? `<button class="btn ghost" id="mic">🎤 Tap and speak</button>` : ""}<p class="small" id="heard" aria-live="polite"></p>
      <input class="type" id="inp" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${speakOn() ? "or type it here" : "Type your answer"}">
      <div id="fb"></div><button class="btn" id="chk">Check</button><button class="btn ghost" id="aloud">I said it aloud. Show a model</button>`;
    const v = view(), $ = s => v.querySelector(s), inp = $("#inp"), fb = $("#fb");
    $("#hear").onclick = () => hear(n.a); $("#slow").onclick = () => hear(n.s);
    $("#words").onclick = () => { $("#txt").hidden = false; };
    if ($("#mic")) wireMic($("#mic"), inp, $("#heard"), hush);
    const model = (head, cls) => {
      $("#txt").hidden = false;
      fb.innerHTML = `<div class="qfb ${cls}"><b>${head}</b><div class="row" style="gap:8px;margin-top:6px"><button class="spk sm" id="mod" aria-label="Hear the model">🔊</button><span lang="de">${esc(n.model)}</span></div><div class="tiny muted">One good answer. Say it aloud once more.</div></div>`;
      $("#mod").onclick = () => hear(n.ma); hear(n.ma);
      $("#aloud").hidden = true; const c = $("#chk"); c.textContent = k + 1 < turns.length ? "Next ›" : "Finish ›"; c.onclick = () => { hush(); step(k + 1); };
    };
    $("#chk").onclick = () => {
      if (!inp.value.trim()) { fb.innerHTML = `<p class="small muted">Say or type an answer first.</p>`; return; }
      if (understood(inp.value, n.keys)) { if (!n.extra) clear++; return model("✓ Understood", "ok"); }
      if (++tries < 2) { fb.innerHTML = `<div class="qfb no"><b>Not clear yet.</b> Read the task again, and try once more.</div>`; return; }
      model("Here is one way to say it", "no");
    };
    $("#aloud").onclick = () => model("Compare with your answer", "ok");
    hear(n.a);
    window.scrollTo(0, 0);
  };
  const finish = () => {
    const first = !(S.talks || {})[t.id];
    S.talks = S.talks || {}; S.talks[t.id] = today(); if (first) addXP(5); save(); syncChecks();
    view().innerHTML = `${taskBack(from, "#/extra/speak", "Guided talks")}<h1>${t.icon} ${esc(t.title)}</h1>
      <div class="card"><b>You held a whole talk in German.</b><div class="small muted">${clear ? `${clear} of ${t.turns.length} answers were understood.` : "Try it with the microphone next time."}${first ? " +5 XP" : ""}</div></div>
      <a class="btn ghost" href="#/talk/${t.scene}">🗣️ Now talk freely with the AI partner</a><button class="btn ghost" id="more">↻ Same talk, faster</button><a class="btn ghost" href="#/extra/speak/${t.id}-friend">👥 Talk with a friend</a><div id="end"></div>`;
    view().querySelector("#more").onclick = () => step(0);
    endPanel(view().querySelector("#end"), { passed: true, from, list: ["#/extra/speak", "Guided talks"] });
  };
  step(0);
}

/** two learners, each with a phone or both on one: one is the partner, the other answers. Then they change. */
function friendTalk(x, id) {
  const t = x.talks.find(y => y.id === id);
  if (!t) return location.replace("#/extra/speak");
  const turns = t.turns.flatMap(n => (n.more ? [n, n.more] : [n]));
  const draw = role => {
    view().innerHTML = back("#/extra/speak/" + t.id, t.title) + `<h1>👥 ${esc(t.title)}</h1><p class="muted small">Open this page on both phones. One person takes role A, the other role B. Do not read: look at your line, look up, and say it. Then change roles.</p>
      <div class="seg"><button data-r="A" class="${role === "A" ? "on" : ""}">Role A: you ask</button><button data-r="B" class="${role === "B" ? "on" : ""}">Role B: you answer</button></div>` +
      turns.map((n, i) => `<div class="card"><div class="tiny muted">${i + 1}</div>${role === "A"
        ? `<div class="row" style="gap:8px"><button class="spk sm" data-a="${n.a}" aria-label="Hear it">🔊</button><div class="grow"><b lang="de">${esc(n.de)}</b><div class="small muted">${esc(n.en)}</div></div></div>`
        : `<b>${esc(n.cue)}</b><details class="small"><summary>Help: one good answer</summary><span lang="de">${esc(n.model)}</span></details>`}</div>`).join("") +
      `<button class="btn" id="swap">Change roles</button>`;
    view().querySelectorAll("[data-a]").forEach(b => (b.onclick = () => hear(b.dataset.a)));
    view().querySelectorAll("[data-r]").forEach(b => (b.onclick = () => draw(b.dataset.r)));
    view().querySelector("#swap").onclick = () => { draw(role === "A" ? "B" : "A"); window.scrollTo(0, 0); };
  };
  draw("A");
}

// ---------- speak along: hear a line, then say it in the pause ----------
export function speakAlong(x, done) {
  let slow = false, on = false;
  view().innerHTML = `<div class="lesson-top"><button class="x" id="sx" aria-label="Close">✕</button><div class="grow"><b>🗣 Speak along</b></div></div>
    <div class="reader story" style="text-align:center"><p class="muted small">Hear a line. Say it in the pause, with the same melody. Do not stop after a mistake.</p>
      <div class="tiny muted" id="pos"></div><div class="q-title" id="line" lang="de" style="min-height:4.5em"></div><div class="muted small" id="en"></div>
      <div class="bar" style="margin:14px 0"><div id="gap" style="width:0"></div></div><label class="slowtog"><input type="checkbox" id="slow"> 🐢 Slow</label></div>
    <div class="lesson-foot"><button class="btn" id="go" style="margin:0">▶ Start</button></div>`;
  const $ = s => view().querySelector(s), go = $("#go");
  const leave = () => { hush(); done(); };
  $("#sx").onclick = leave; $("#slow").onchange = e => (slow = e.target.checked);
  const run = async () => {
    on = true; go.textContent = "■ Stop";
    for (const [i, l] of x.lines.entries()) {
      if (!$("#line")) return;
      $("#pos").textContent = `${esc(l.sp)} · line ${i + 1} of ${x.lines.length}`; $("#line").textContent = l.de; $("#en").textContent = l.en;
      const gap = $("#gap"); gap.style.transition = "none"; gap.style.width = "0";
      const ms = await hear(slow ? l.s : l.a), pause = Math.max(1200, ms * 1.3 + 400);
      if (!gap.isConnected) return;
      void gap.offsetWidth; gap.style.transition = `width ${pause}ms linear`; gap.style.width = "100%";
      await wait(pause);
    }
    on = false; if ($("#line")) { $("#line").textContent = "Done. Do it once more: the second time is easier."; $("#en").textContent = ""; go.textContent = "↻ Again"; }
  };
  go.onclick = () => { if (on) { hush(); on = false; go.textContent = "▶ Start"; } else run(); };
}

// ---------- tell it again: the same story three times, each time faster ----------
export function retell(x, done) {
  const ROUNDS = [60, 45, 30];
  let timer = null;
  const round = r => {
    clearInterval(timer);
    view().innerHTML = `<div class="lesson-top"><button class="x" id="sx" aria-label="Close">✕</button><div class="grow"><b>⏱ Tell it again</b></div><span class="tiny muted">${r < ROUNDS.length ? `round ${r + 1} of ${ROUNDS.length}` : ""}</span></div>
      <div class="reader story"><p class="muted small">${r < ROUNDS.length ? `Tell the story in your own words. Use the key words. You have ${ROUNDS[r]} seconds. Small mistakes are fine.` : "Three times! The third time was the fastest. That is how fluency grows."}</p>
        <div class="row" style="flex-wrap:wrap;gap:8px">${x.keys.map(w => `<span class="chip" lang="de">${esc(w)}</span>`).join("")}</div>
        <div class="q-title" id="clock" style="text-align:center;margin:20px 0" aria-live="off">${r < ROUNDS.length ? ROUNDS[r] : "🏆"}</div><div id="rec"></div></div>
      <div class="lesson-foot"><button class="btn" id="go" style="margin:0">${r < ROUNDS.length ? "▶ Start" : "Done"}</button></div>`;
    const $ = s => view().querySelector(s), leave = () => { clearInterval(timer); hush(); done(); };
    $("#sx").onclick = leave;
    if (r >= ROUNDS.length) { $("#go").onclick = leave; return; }
    recorder($("#rec"));
    $("#go").onclick = () => {
      let left = ROUNDS[r]; $("#go").textContent = "I am finished ›"; $("#go").onclick = () => round(r + 1);
      timer = setInterval(() => { const c = $("#clock"); if (!c) return clearInterval(timer);
        c.textContent = --left; if (left <= 0) { clearInterval(timer); c.textContent = "Time!"; $("#go").textContent = "Next round ›"; } }, 1000);
    };
  };
  round(0);
}

// ---------- numbers by ear ----------
const ROUND = 10;
/** typed digits = wanted digits? "14:05", "14.5" and "1405" are all right for [14, 5]. A phone number needs every digit. */
export function sameNumber(typed, want) {
  const got = (String(typed).match(/\d+/g) || []).map(Number), run = String(typed).replace(/\D/g, ""), one = got.length < 2;
  const bare = s => s.replace(/^0+(?=.)/, "");
  return want.some(w => w.length > 2 ? run === w.join("")
    : got.join() === w.join() || one && (bare(run) === w.join("") || bare(run) === w.map((n, i) => (i ? String(n).padStart(2, "0") : n)).join("")));
}
let sayMode = false;
export function numbers(x, id, from, head) {
  const all = x.numbers, set = all.find(n => n.id === id), mixed = id === "mix";
  if (!set && !mixed) {
    const best = S.num || {};
    view().innerHTML = head("Numbers by ear", "#/extra") + `<p class="muted small">Prices, times and phone numbers are fast in real life. Train ten at a time. Six different voices.</p>
      <div class="seg"><button data-m="" class="${sayMode ? "" : "on"}">🎧 Hear and type</button><button data-m="1" class="${sayMode ? "on" : ""}">🗣 See and say</button></div>` +
      [{ id: "mix", title: "Mixed", hint: "All kinds together. Try this last." }, ...all].map(n => { const b = best[n.id];
        return `<button class="card storyrow" data-i="${n.id}"${b && b.best >= 9 ? " data-done" : ""}><span class="sc">🔢</span><span class="grow"><b>${esc(n.title)}</b><div class="tiny muted">${esc(n.hint)}</div>${b ? `<div class="tiny muted">Best ${b.best} of ${b.of}</div>` : ""}</span><span>›</span></button>`; }).join("");
    view().querySelectorAll("[data-m]").forEach(b => (b.onclick = () => { sayMode = !!b.dataset.m; numbers(x, "", from, head); }));
    view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => (location.hash = "#/extra/numbers/" + b.dataset.i)));
    return;
  }
  const items = shuffle(mixed ? all.flatMap(n => n.items) : set.items).slice(0, ROUND), title = mixed ? "Mixed numbers" : set.title;
  let right = 0;
  const top = k => `${back("#/extra/numbers", "Numbers by ear")}<h1>${esc(title)}</h1><div class="bar"><div style="width:${100 * k / items.length}%"></div></div>`;
  const next = k => {
    if (k >= items.length) return finish();
    const n = items[k];
    view().innerHTML = top(k) + (sayMode
      ? `<div class="card" style="text-align:center;margin-top:12px"><div class="q-title" style="font-size:calc(40px*var(--fs))">${esc(n.show)}</div><div class="muted small">Say it in German. Then listen.</div></div><div id="fb"></div><button class="btn" id="chk">🔊 Hear it</button>`
      : `<div style="text-align:center"><button class="playbig" id="hear" aria-label="Hear it again">🔊</button><div><button class="btn ghost sm" id="slow" style="width:auto">🐢 Slow</button></div></div>
         <input class="type" id="inp" inputmode="${/:|\.|,/.test(n.show) ? "text" : "numeric"}" autocomplete="off" placeholder="Type the number"><div id="fb"></div><button class="btn" id="chk">Check</button>`);
    const $ = s => view().querySelector(s), chk = $("#chk"), fb = $("#fb");
    const on = ok => { if (ok) right++; next(k + 1); };
    if (sayMode) {
      chk.onclick = () => { hear(n.a); fb.innerHTML = `<div class="qfb"><b lang="de">${esc(n.say)}</b></div>`;
        chk.textContent = "I said it right ›"; chk.onclick = () => on(true); chk.insertAdjacentHTML("afterend", `<button class="btn ghost" id="no">Not yet ›</button>`); $("#no").onclick = () => on(false); };
      return;
    }
    const inp = $("#inp");
    $("#hear").onclick = () => hear(n.a); $("#slow").onclick = () => hear(n.s);
    const check = () => {
      if (!/\d/.test(inp.value)) { fb.innerHTML = `<p class="small muted">Type digits, for example 24.</p>`; return; }
      const ok = sameNumber(inp.value, n.want); inp.disabled = true;
      fb.innerHTML = `<div class="qfb ${ok ? "ok" : "no"}"><b>${ok ? "✓ Right" : "✗ It is " + esc(n.show)}</b><div lang="de">${esc(n.say)}</div></div>`;
      if (!ok) hear(n.s);
      chk.textContent = "Next ›"; chk.onclick = () => on(ok); chk.focus();
    };
    chk.onclick = check; inp.onkeydown = e => { if (e.key === "Enter" && !inp.disabled) { e.preventDefault(); check(); } };
    inp.focus({ preventScroll: true }); hear(n.a);
  };
  const finish = () => {
    hush();
    if (!sayMode) {   // only the ear test has a score: the learner judges "see and say"
      S.num = S.num || {}; const b = S.num[id] || { best: 0, of: items.length, plays: 0 };
      if (!b.xp && right >= 6) { b.xp = 3; addXP(3); }
      S.num[id] = { ...b, best: Math.max(b.best, right), of: items.length, at: today(), plays: (b.plays || 0) + 1 }; save();
    }
    view().innerHTML = top(items.length) + `<div id="end"></div>`;
    endPanel(view().querySelector("#end"), { passed: right >= 6, score: `${right} of ${items.length} right`, from, list: ["#/extra/numbers", "Numbers by ear"], again: () => numbers(x, id, from, head) });
  };
  next(0);
}

// ---------- one minute of speaking a day ----------
/** today's question: only from lessons that the learner has finished.
 *  A unit gives 1 to 4 questions: the more of its lessons are done, the more questions. */
export function minuteOf(x) {
  const path = C.content.path || [], pool = [];
  for (const sec of C.content.sections || []) {
    const items = path.filter(i => i.sec === sec.n && i.kind === "vocab"), done = items.filter(i => S.done[i.id]).length;
    const t = x.talks.find(d => d.key === sec.key);
    if (t && done) pool.push(...t.turns.slice(0, Math.ceil((4 * done) / items.length)).map(n => ({ ...n, t })));
  }
  if (!pool.length) return null;
  const day = Math.floor(Date.parse(today()) / 864e5);
  return pool[(day * 7) % pool.length];
}
export function minute(x, head) {
  const n = minuteOf(x), did = (S.talks || {}).minute === today();
  if (!n) { view().innerHTML = head("One minute of German", "#/extra") + `<div class="card"><p>Your question of the day comes after your first finished lesson.</p><p class="muted small">It only asks about what you have learned.</p></div><a class="btn" href="#/path" style="display:block;text-align:center;text-decoration:none">Go to my path</a>`; return; }
  view().innerHTML = head("One minute of German", "#/extra") + `<p class="muted small">One question a day. Answer aloud and say two or three sentences more. Then compare.</p>
    <div class="card"><div class="row" style="gap:8px"><button class="spk" id="hear" aria-label="Listen">🔊</button><div class="grow"><b lang="de">${esc(n.de)}</b><div class="small muted">${esc(n.en)}</div></div></div></div>
    <p class="small muted">A start: ${esc(n.cue)}</p><div id="rec"></div>
    <button class="btn ghost" id="show">Show a model</button><div id="mod"></div><button class="btn" id="done" ${did ? "disabled" : ""}>${did ? "Done today ✓" : "I said it aloud"}</button>
    <a class="link" href="#/extra/speak/${n.t.id}">Open the whole talk: ${esc(n.t.title)} ›</a><div id="old"></div>`;
  const $ = s => view().querySelector(s);
  $("#hear").onclick = () => hear(n.a); recorder($("#rec"), b => keepVoice(b, n.de).then(() => progressBox($("#old")))); progressBox($("#old"));
  $("#show").onclick = () => { $("#mod").innerHTML = `<div class="qfb ok" lang="de">${esc(n.model)}</div>`; hear(n.ma); };
  $("#done").onclick = e => { S.talks = S.talks || {}; S.talks.minute = today(); addXP(2); save(); e.target.disabled = true; e.target.textContent = "Done today ✓ +2 XP"; };
}
/** the first recording next to the newest one */
async function progressBox(box) {
  const all = await voices();
  if (!box || !box.isConnected || all.length < 2) { if (box && box.isConnected) box.innerHTML = all.length ? `<p class="tiny muted">Your first recording is safe on this phone. After the next one you can compare.</p>` : ""; return; }
  const show = [all[0], all.at(-1)], urls = show.map(r => URL.createObjectURL(r.blob));
  box.innerHTML = `<div class="card"><b>📈 Hear your progress</b>${show.map((r, i) => `<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" data-v="${i}" style="width:auto">▶</button><div class="grow small"><b>${i ? "Newest" : "First"}: ${esc(r.day)}</b><div class="tiny muted" lang="de">${esc(r.text)}</div></div></div>`).join("")}
    <div class="tiny muted" style="margin-top:8px">The recordings are only on this phone.</div><button class="link" id="drop">Delete my recordings</button></div>`;
  box.querySelectorAll("[data-v]").forEach(b => (b.onclick = () => { hush(); el.onended = el.onerror = null; el.src = urls[+b.dataset.v]; el.play().catch(() => {}); }));
  const d = box.querySelector("#drop");
  d.onclick = async () => { if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = "Delete all of them? Tap again"; return; } await dropVoices(); box.innerHTML = ""; };
}
