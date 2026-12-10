// Piano course screens: course home, and the full-screen stage (lesson, review, free play, play along).
// The stage has three modes: phone (held sideways), tablet (large buttons) and computer (the typing keys play). Logic and grading are in music.js; sound and keys in piano.js.
import { S, C, save } from "./store.js";
import * as M from "./music.js";
import { Synth, Backing, createKeyboard } from "./piano.js";
import { parseNote, chordNotes, noteName, parseProgression, isBlack, octaveOf } from "./notes.js";

let host = null;   // view, header, wireTop, toast and the home pieces, from app.js
export function setMusicHost(h) { host = h; }

const LOW = 60, WHITES = 15;   // lesson keyboard: C4 to C6
const LABELS = [["solfege", "Do Re Mi"], ["letters", "C D E"], ["sargam", "Sa Re Ga"], ["none", "No labels"]];
const LOOPS = ["C G Am F", "C F G C", "Am F C G"];
const synth = new Synth(), backing = new Backing(synth);

let stage = null;          // the open full-screen element
let stageHash = "";
let timers = [], kb = null, voices = new Map();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const shuffle = a => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const later = (ms, fn) => { const el = stage; timers.push(setTimeout(() => el && el === stage && el.isConnected && fn(), ms)); };

// ---------- device mode ----------
// Kept on this device only: synced progress would carry a computer setting to the phone.
const DEVICES = { phone: "Phone (sideways)", tablet: "Tablet (large buttons)", computer: "Computer (typing keys)" };
const DEVICE_KEY = "a1.pianoDevice";
const detected = () => (matchMedia("(pointer: fine) and (hover: hover)").matches ? "computer" : Math.min(screen.width, screen.height) >= 600 ? "tablet" : "phone");
const chosen = () => { try { const d = localStorage.getItem(DEVICE_KEY); return DEVICES[d] ? d : ""; } catch { return ""; } };
const device = () => chosen() || detected();
// computer mode: Space taps the beat, Enter goes on (the piano keys are in piano.js)
addEventListener("keydown", e => {
  if (!stage || !stage.isConnected || device() !== "computer" || e.repeat || e.target.closest?.("button, input, textarea, select")) return;
  const tap = stage.querySelector("#mtap"), on = stage.querySelector("#mnext");
  if (e.code === "Space" && tap) { e.preventDefault(); tap.onpointerdown(); }
  else if (e.code === "Enter" && on) { e.preventDefault(); on.click(); }
});

// ---------- landscape ----------
// Browsers allow an orientation lock only in full screen, and only after a tap. The native app has no full screen:
// there the phone's own rotation is used, and the stage asks the learner to turn the phone.
function goLandscape() {
  if (device() !== "phone" || !matchMedia("(pointer: coarse)").matches || !document.fullscreenEnabled || document.fullscreenElement) return;
  document.documentElement.requestFullscreen({ navigationUI: "hide" })
    .then(() => screen.orientation.lock("landscape")).catch(() => { /* not allowed here: the learner turns the phone */ });
}
function leaveLandscape() {
  try { screen.orientation.unlock(); } catch { /* not supported */ }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

// ---------- routing ----------
/** a sync or a return to the app calls route() again: the open stage must stay */
export const musicBusy = h => !!stage && stage.isConnected && h === stageHash;
let freeResizeFn = null;
/** stop all sound and timers of the open stage */
export function stopMusic() {
  if (freeResizeFn) { window.removeEventListener("resize", freeResizeFn); freeResizeFn = null; }
  if (!stage) return;
  clearStep();
  stage = null; stageHash = "";
  document.body.classList.remove("mus-play");
}
export function musicRoute(h) {
  M.ensureMusic(S);
  const [, nm, arg] = h.split("/");
  if (nm === "guide") { leaveLandscape(); return host.showGuide ? host.showGuide() : home(); }
  const lesson = nm === "play" && C.content.lessons.find(l => l.id === arg);
  if (lesson && M.unlocked(S.music, C.content, lesson.id)) return runLesson(h, lesson);
  if (nm === "review" && M.dueItems(S.music).length) return runReview(h);
  if (nm === "free") return freePlay(h);
  if (nm === "along") return playAlong(h);
  leaveLandscape();
  if (nm === "lessons") return lessonList();
  if (nm === "settings") return settings();
  home();
}
let backTo = "#/home";   // the stage closes to the page that opened it: the home or the lesson list
function open(hash) {
  if (!/^#\/(play|review)\//.test(location.hash)) backTo = location.hash === "#/lessons" ? "#/lessons" : "#/home";
  goLandscape(); if (location.hash === hash) musicRoute(hash); else location.hash = hash;
}
const goHome = () => { stopMusic(); leaveLandscape(); if (location.hash === backTo) musicRoute(backTo); else location.hash = backTo; };

// ---------- course home ----------
const nextButton = next => next ? `<div class="home-cta"><button class="btn" data-go="#/play/${next.id}"><span class="cta-t">Continue: ${esc(next.title)}</span>
  <span class="cta-s">Lesson ${C.content.lessons.indexOf(next) + 1} of ${C.content.lessons.length}</span></button></div>` : "";
const wireGo = view => view.querySelectorAll("[data-go]").forEach(b => (b.onclick = () => open(b.dataset.go)));
function home() {
  const m = S.music, content = C.content, next = M.nextLesson(m, content), due = M.dueItems(m).length;
  const min = M.practiceMin(S), learned = content.lessons.filter(l => m.done[l.id]).length, n = M.practiceStreak(S);
  const view = host.view(), total = content.lessons.length;
  document.body.classList.add("home-page");
  view.innerHTML = host.header()
    + host.hubStrip([["Minutes today", `${min} / ${M.GOAL_MIN}`, min / M.GOAL_MIN, "var(--n)"], ["Lessons done", `${learned} / ${total}`, learned / total, "var(--blue)"], ["Days in a row", n, n ? 1 : 0, "var(--amber)"]])
    + (next ? "" : `<div class="card">🎉 You finished Stages 1 and 2. Reading music is the next stage. It is not built yet.</div>`)
    + host.hubGroup("Learn", [
      host.hubTile("path", "Lessons", `${total} lessons`, { href: "#/lessons" }),
      host.hubTile("review", "Warm up", due ? `Review ${Math.min(due, M.REVIEW_SIZE)}` : "Nothing due", { hot: !!due }),
    ])
    + host.hubGroup("Play", [host.hubTile("games", "Free play", "All the keys"), host.hubTile("practice", "Play along", "With a beat")], "use")
    + host.hubGroup("You", [
      host.hubTile("party", "Party", host.partySub(), { href: "#/party", badge: host.partyRequests() }),
      host.hubTile("settings", "Settings", "", { href: "#/settings" }),
    ], "small you")
    + nextButton(next);
  wireGo(view);
  const tile = id => view.querySelector(`[data-tile="${id}"]`);
  tile("review").onclick = () => (due ? open("#/review") : host.toast("Nothing to review now."));
  tile("games").onclick = () => open("#/free");
  tile("practice").onclick = () => open("#/along");
  host.wireTop();
  window.scrollTo(0, 0);
}
function lessonList() {
  const m = S.music, content = C.content, view = host.view();
  host.homeBar(true, "#/home");
  view.innerHTML = `<h1>Lessons</h1>${content.stages.map((st, i) => `<h3>Stage ${i + 1}. ${esc(st.title)}</h3>${content.lessons.filter(l => l.stage === i).map(l => {
    const done = m.done[l.id], on = M.unlocked(m, content, l.id);
    return `<button class="card musrow" data-go="#/play/${l.id}" ${on ? "" : "disabled"}><span class="mi">${done ? "✅" : on ? "▶" : "🔒"}</span>
      <span class="grow"><b>${esc(l.title)}</b><span class="tiny muted">You can ${esc(l.can)}${done ? ` · best ${Math.round(done.score * 100)}%` : ""}</span></span></button>`; }).join("")}`).join("")}`;
  wireGo(view);
  window.scrollTo(0, 0);
}
function settings() {
  const m = S.music, view = host.view();
  host.homeBar(true, "#/home");
  view.innerHTML = `<h1>Settings</h1><div class="card"><label class="row"><span class="grow">Note names on the keys</span><select id="mlab">${LABELS.map(([v, t]) => `<option value="${v}" ${m.set.labels === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <label class="row" style="margin-top:8px"><span class="grow">Screen</span><select id="mdev"><option value="">Automatic: ${DEVICES[detected()]}</option>${Object.entries(DEVICES).map(([v, t]) => `<option value="${v}" ${chosen() === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <p class="tiny muted" style="margin-bottom:0">Chord names always use letters. ${device() === "computer" ? "Keys: Z to M play the low notes, Q to I the high notes. Space taps the beat. Enter goes on." : device() === "phone" ? "Hold the phone sideways for the keyboard." : ""}</p></div>
    <button class="btn ghost" id="mtheme">Theme and text size</button>`;
  view.querySelector("#mlab").onchange = e => { m.set.labels = e.target.value; save(); };
  view.querySelector("#mdev").onchange = e => { try { localStorage.setItem(DEVICE_KEY, e.target.value); } catch { /* storage blocked */ } settings(); };
  view.querySelector("#mtheme").onclick = host.themeSheet;
}

// ---------- the stage ----------
function openStage(hash, title) {
  stopMusic();
  document.body.classList.add("in-lesson", "mus-play");
  host.view().innerHTML = `<div class="mus-stage dev-${device()}">
    <div class="mus-bar"><button class="x" id="mx" aria-label="Close">✕</button><b class="mus-title">${esc(title)}</b><div class="bar"><div id="mprog"></div></div></div>
    <div class="mus-main" id="mmain"></div>
    <div class="mus-kb" id="mkb"></div>
    <div class="mus-rotate"><div style="font-size:48px">📱↻</div><b>Turn your phone sideways</b><p class="muted small">The keys need the wide side.</p><button class="btn ghost sm" id="mport">Use upright anyway</button></div>
  </div>`;
  stage = host.view().firstElementChild; stageHash = hash;
  stage.querySelector("#mx").onclick = goHome;
  stage.querySelector("#mport").onclick = () => stage.classList.add("upright");
}
function clearStep() {
  timers.forEach(clearTimeout); timers = [];
  backing.stop(); backing.onBeat = null;
  synth.stopAll(); voices.clear();
  if (kb) { kb.destroy(); kb = null; }
}
/** a keyboard in the stage. onKey(midi, time) is called for every press. */
function keyboard({ labels, from = LOW, whites = WHITES, onKey } = {}) {
  const box = stage.querySelector("#mkb"); box.hidden = false;
  kb = createKeyboard(box, { from, whites, label: labels ?? S.music.set.labels, keys: device() === "computer",
    onDown: m => { const t = heardNow(); voices.set(m, synth.noteOn(m)); onKey && onKey(m, t); },
    onUp: m => { if (voices.has(m)) synth.noteOff(voices.get(m)); voices.delete(m); } });
  return kb;
}
// what the learner hears now is a little behind the audio clock (the output delay of the phone)
const heardNow = () => { const ctx = synth.ensure(); return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0); };
const main = html => { const el = stage.querySelector("#mmain"); el.innerHTML = html; return el; };

// ---------- lesson and review ----------
function runLesson(hash, lesson) {
  const run = { hash, lesson, title: lesson.title, queue: lesson.steps.map(s => ({ ...s })), i: 0, right: 0, asked: 0, missed: new Set() };
  openStage(hash, run.title);
  step(run);
}
function runReview(hash) {
  const ids = shuffle(M.dueItems(S.music).slice(0, M.REVIEW_SIZE));
  const run = { hash, lesson: null, title: "Review", queue: ids.map(M.stepOf), i: 0, right: 0, asked: 0, missed: new Set() };
  openStage(hash, run.title);
  step(run);
}
function step(run) {
  clearStep();
  if (run.i >= run.queue.length) return finish(run);
  const s = run.queue[run.i];
  stage.querySelector("#mprog").style.width = `${(100 * run.i) / run.queue.length}%`;
  stage.querySelector("#mkb").hidden = true;
  // help (note names, lit keys) only while learning: never in a review or a check lesson
  const help = !!run.lesson && !run.lesson.check;
  STEPS[s.t](s, { run, help, labels: help ? S.music.set.labels : "none", done: (right, msg) => answered(run, s, right, msg) });
}
const next = run => { run.i++; step(run); };
function answered(run, s, right, msg) {
  if (s.answered) return;
  s.answered = true;
  if (!s.retry) {
    const id = M.itemOf(s);
    if (!M.isEar(s)) { run.asked++; if (right) run.right++; if (id && !right) run.missed.add(id); }
    if (id && !run.lesson) { M.gradeItem(S.music, id, right); save(); }
    if (!right) run.queue.push({ ...s, answered: false, retry: true });   // a missed question comes back once
  }
  const fb = stage.querySelector("#mfb");
  stage.querySelector(".mus-q").hidden = true;
  fb.className = `mus-fb ${right ? "ok" : "bad"}`;
  fb.innerHTML = `<span class="grow">${right ? "✓ " : "✗ "}${esc(msg || (right ? "Right" : "Not yet"))}</span><button class="btn sm" id="mnext">Continue</button>`;
  fb.querySelector("#mnext").onclick = () => next(run);
}
function finish(run) {
  const score = run.asked ? run.right / run.asked : 1;
  let passed = true, more = null;
  if (run.lesson) {
    passed = M.finishLesson(S.music, run.lesson, score, run.missed);
    more = passed ? M.nextLesson(S.music, C.content) : run.lesson;
    save();
  }
  stage.querySelector("#mprog").style.width = "100%";
  stage.querySelector("#mkb").hidden = true;
  const el = main(`<div class="mus-center"><div style="font-size:40px">${passed ? "🎉" : "💪"}</div>
    <h2>${!run.lesson ? "Review done" : passed ? "Lesson done" : "Try once more"}</h2>
    <p>${run.asked ? `${run.right} of ${run.asked} right at the first try. ` : ""}${run.lesson ? esc(passed ? `You can ${run.lesson.can}.` : `You need ${Math.round(M.PASS * 100)}% to pass.`) : ""}</p>
    <div class="mus-row">${more ? `<button class="btn" id="mmore">${passed ? "Next: " : "Again: "}${esc(more.title)}</button>` : ""}<button class="btn ghost" id="mhome">Done</button></div></div>`);
  el.querySelector("#mhome").onclick = goHome;
  const b = el.querySelector("#mmore");
  if (b) b.onclick = () => open(`#/play/${more.id}`);
}

/** the question area: a prompt, optional buttons, and a feedback line */
function ask(prompt, { choices = [], replay = null, extra = "" } = {}, pick = null) {
  const el = main(`<div class="mus-fb" id="mfb"></div><div class="mus-q">${prompt}</div>
    <div class="mus-row mus-choices">${replay ? `<button class="btn ghost sm" id="mreplay">🔊 Play again</button>` : ""}${extra}${choices.map((c, i) => `<button class="btn ghost" data-i="${i}">${esc(c)}</button>`).join("")}</div>`);
  if (replay) { el.querySelector("#mreplay").onclick = replay; later(350, replay); }
  el.querySelectorAll("[data-i]").forEach(b => (b.onclick = () => {
    el.querySelectorAll("[data-i]").forEach(x => (x.disabled = true));
    pick(choices[+b.dataset.i], b);
  }));
  return el;
}
/** buttons with one right answer */
function choose(prompt, options, answer, ctx, replay = null) {
  const el = ask(prompt, { choices: options, replay }, (c, b) => {
    b.classList.add(c === answer ? "mus-ok" : "mus-bad");
    ctx.done(c === answer, c === answer ? "" : `It is: ${answer}`);
  });
  return el;
}
const playRow = (midis, gap = 0.6, dur = 0.55, vels = []) => { const t = synth.now + 0.05; midis.forEach((m, i) => synth.play(m, dur, { when: t + i * gap, vel: vels[i] ?? 0.8 })); };

const STEPS = {
  card(s, { run }) {
    const midis = s.chord ? chordNotes(s.chord, LOW) : (s.show || []).map(n => parseNote(n));
    const press = (m, at, ms) => { later(at, () => kb && kb.show(m, true)); later(at + ms, () => kb && kb.show(m, false)); };
    const sound = () => {
      if (s.chord) { synth.playChord(midis, 1.4); midis.forEach(m => press(m, 50, 1200)); }
      else { playRow(midis, 0.4, 0.4); midis.forEach((m, i) => press(m, 50 + i * 400, 330)); }
    };
    const el = main(`<div class="mus-card"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></div>
      <div class="mus-row">${midis.length ? `<button class="btn ghost sm" id="mplay">🔊 Listen</button>` : ""}<button class="btn sm" id="mnext">Continue</button></div>`);
    el.querySelector("#mnext").onclick = () => next(run);
    if (midis.length) { keyboard().setHighlight(midis); el.querySelector("#mplay").onclick = sound; }
  },
  find(s, { help, labels, done }) {
    const octave = /\d$/.test(s.note) ? (octaveOf(parseNote(s.note)) > 4 ? "high " : "low ") : "";
    ask(`Tap ${octave ? "the " : ""}<b>${octave}${esc(M.noteLabel(s.note.replace(/\d$/, ""), S.music.set.labels))}</b>`);
    const k = keyboard({ labels: help && s.labels ? labels : "none", onKey: m => {
      if (s.answered) return;
      const right = M.noteMatches(s.note, m);
      k.setHighlight([m], right ? "ok" : "bad");
      if (!right) k.setHighlight([parseNote(s.note)], "hl");
      done(right, right ? "" : "The yellow key is the one");
    } });
  },
  name(s, { done }) {
    const style = S.music.set.labels === "none" ? "solfege" : S.music.set.labels;
    const midi = parseNote(s.note), name = noteName(midi, style);
    const others = Array.from({ length: 12 }, (_, i) => LOW + i).filter(m => isBlack(m) === isBlack(midi) && M.pcOf(m) !== M.pcOf(midi));
    choose("Which key is lit?", shuffle([name, ...shuffle(others).slice(0, 3).map(m => noteName(m, style))]), name, { done });
    keyboard({ labels: "none" }).setHighlight([midi]);
  },
  hear(s, { done }) {
    // the lit keys only play their sound; the answer is a button, so the learner can compare first
    const style = S.music.set.labels === "none" ? "solfege" : S.music.set.labels, midi = parseNote(s.note);
    let lit = (s.choices || M.earChoices(s.note)).map(n => parseNote(n));
    for (const extra of ["D", "E", "F", "A"]) {
      if (lit.length >= 4) break;
      const m = parseNote(extra);
      if (!lit.includes(m)) lit.push(m);
    }
    lit.sort((a, b) => a - b);
    choose(`${esc(noteName(LOW, style))} plays, then one of the lit notes. Which one?`, lit.map(m => noteName(m, style)), noteName(midi, style), { done }, () => playRow([LOW, midi], 0.9));
    keyboard({ labels: style }).setHighlight(lit);
  },
  echo(s, { done }) {
    const style = S.music.set.labels === "none" ? "solfege" : S.music.set.labels;
    const midis = s.notes.map(n => parseNote(n)), lit = [...new Set(midis)];
    let at = 0, mine = false, misses = 0, k = null;
    const light = () => { k.setHighlight([], "ok"); k.setHighlight([], "bad"); k.setHighlight(lit); };
    const sound = () => { at = 0; if (!s.answered) light(); playRow(midis); };
    const el = ask(`Try the lit keys. Then tap <b>My turn</b> and play the ${midis.length} notes.`,
      { replay: sound, extra: `<button class="btn sm" id="mturn">My turn</button>` });
    el.querySelector("#mturn").onclick = e => { e.target.hidden = true; mine = true; sound(); };
    k = keyboard({ labels: style, onKey: m => {
      if (!mine || s.answered || !lit.includes(m)) return;   // before "My turn", and on other keys, nothing is graded
      if (m !== midis[at]) {
        k.setHighlight([m], "bad");
        if (++misses >= 2) return done(false, `It was ${s.notes.map(n => M.noteLabel(n, style)).join(" ")}`);
        el.querySelector("#mfb").textContent = "Not quite. Listen once more.";
        at = 0;
        return later(700, () => { if (!s.answered && at === 0) sound(); });
      }
      k.setHighlight([m], "ok");
      if (++at === midis.length) done(true);
    } });
    light();
  },
  chord(s, { labels, done }) {
    const pcs = M.chordPcs(s.chord), found = new Set(), hits = new Set(), notes = chordNotes(s.chord, LOW);
    let wrong = 0;
    ask(`Play the chord <b>${esc(M.chordTitle(s.chord))}</b> <span class="muted">(${pcs.length} keys)</span>`);
    const k = keyboard({ labels, onKey: m => {
      if (s.answered) return;
      if (pcs.includes(M.pcOf(m))) { found.add(M.pcOf(m)); hits.add(m); k.setHighlight([...hits], "ok"); }
      else { wrong++; k.setHighlight([m], "bad"); }
      if (found.size === pcs.length || wrong >= 3) {
        const right = found.size === pcs.length && !wrong;
        if (right) synth.playChord(notes, 1.2, { when: synth.now + 0.35 });
        else k.setHighlight(notes, "hl");
        done(right, right ? "" : `${M.chordTitle(s.chord)} is ${notes.map(x => noteName(x, S.music.set.labels === "none" ? "solfege" : S.music.set.labels)).join(" ")}`);
      }
    } });
  },
  quality(s, ctx) {
    const notes = chordNotes(s.chord, LOW);
    choose("Is this chord major or minor?", ["Major", "Minor"], M.isMinor(s.chord) ? "Minor" : "Major", ctx, () => synth.playChord(notes, 1.4));
  },
  highlow(s, ctx) {
    const [a, b] = s.notes.map(n => parseNote(n));
    choose("Is the second note higher or lower?", ["Higher", "Lower"], b > a ? "Higher" : "Lower", ctx, () => playRow([a, b], 0.8));
  },
  loud(s, ctx) {
    const loud = s.answer === "loud";
    choose("Is the second note louder or quieter?", ["Louder", "Quieter"], loud ? "Louder" : "Quieter", ctx, () => playRow([64, 64], 0.9, 0.6, [0.6, loud ? 1.5 : 0.15]));
  },
  quiz(s, ctx) {
    choose(esc(s.q), shuffle(s.options), s.options[0], ctx);
  },
  tap(s, { done }) {
    const spb = 60 / s.bpm, taps = [];
    let on = false;
    const el = ask(`Tap on every drum beat. <span class="muted">${s.bpm} beats a minute</span>`,
      { extra: `<button class="btn sm" id="mstart">Start</button><span class="mus-big" id="mnow"></span><button class="btn mus-tap" id="mtap">TAP</button>` });
    el.querySelector("#mtap").onpointerdown = () => on && taps.push(heardNow());
    el.querySelector("#mstart").onclick = e => {
      e.target.hidden = true; on = true; taps.length = 0;
      const t0 = synth.now + 0.3, beats = [];
      for (let i = 0; i < 12; i++) {
        const t = t0 + i * spb;
        if (i < 4) synth.click(t, i === 0); else { beats.push(t); if (i % 2) synth.snare(t); else synth.kick(t); }
        later((t - synth.now) * 1000, () => { el.querySelector("#mnow").textContent = i < 4 ? `${4 - i}…` : "Tap!"; });
      }
      later((t0 + 12 * spb - synth.now) * 1000, () => {
        on = false; el.querySelector("#mnow").textContent = "";
        const hits = M.tapHits(beats, taps);
        done(hits >= 6, `${hits} of ${beats.length} beats in time`);
      });
    };
  },
  switch(s, { help, labels, done }) {
    const spb = 60 / s.bpm, presses = [], bars = s.chords.length;
    let k = null;
    const el = ask(`Change chords in time: <b>${s.chords.map(M.chordTitle).join(" → ")}</b>`,
      { extra: `<button class="btn sm" id="mstart">Start</button><span class="mus-big" id="mnow"></span>` });
    k = keyboard({ labels, onKey: (m, t) => presses.push({ midi: m, t }) });
    el.querySelector("#mstart").onclick = e => {
      e.target.hidden = true;
      const now = el.querySelector("#mnow"), t0 = synth.now + 0.3, start = t0 + 4 * spb;
      backing.bpm = s.bpm; backing.setChords(s.chords);
      for (let i = 0; i < 4; i++) { synth.click(t0 + i * spb, i === 0); later((t0 + i * spb - synth.now) * 1000, () => { now.textContent = `${4 - i}…`; if (help) k.setHighlight(chordNotes(s.chords[0], LOW)); }); }
      for (let beat = 0; beat < bars * 4; beat++) {
        const t = start + beat * spb, { chord, inBar, bar } = backing.at(beat);
        backing.scheduleBeat(t, beat);
        later((t - synth.now) * 1000, () => {
          const coming = inBar === 3 && bar + 1 < bars ? s.chords[bar + 1] : null;
          now.textContent = `${M.chordTitle(chord)} ${"●".repeat(inBar + 1)}${coming ? `  next ${M.chordTitle(coming)}` : ""}`;
          if (help && inBar === 0) k.setHighlight(chordNotes(chord, LOW));
        });
      }
      later((start + bars * 4 * spb - synth.now) * 1000, () => {
        now.textContent = "";
        const hits = s.chords.filter((c, i) => M.chordInTime(c, presses, start + i * 4 * spb, spb)).length;
        done(hits >= Math.ceil(bars * 0.75), `${hits} of ${bars} chords in time`);
      });
    };
  },
};

// ---------- free play ----------
function freePlay(hash) {
  openStage(hash, "Free play");
  stage.classList.add("open-play");
  const m = S.music;
  const el = main(`<div class="mus-row"><select id="mlab" aria-label="Note labels">${LABELS.map(([v, t]) => `<option value="${v}" ${m.set.labels === v ? "selected" : ""}>${t}</option>`).join("")}</select>
    <button class="btn ghost sm" id="mdn">Octave −</button><button class="btn ghost sm" id="mup">Octave +</button></div>`);
  const whites = () => (innerWidth > innerHeight ? WHITES : 8);
  let base = LOW, lastW = whites();
  const k = keyboard({ whites: lastW });
  el.querySelector("#mlab").onchange = e => { m.set.labels = e.target.value; save(); k.setLabel(m.set.labels); };
  const shift = d => { base = Math.min(72, Math.max(36, base + d)); lastW = whites(); k.setRange(base, lastW); };
  freeResizeFn = () => { const w = whites(); if (w !== lastW && stage) { lastW = w; k.setRange(base, w); } };
  window.addEventListener("resize", freeResizeFn);
  el.querySelector("#mdn").onclick = () => shift(-12);
  el.querySelector("#mup").onclick = () => shift(12);
}

// ---------- play along ----------
function playAlong(hash) {
  openStage(hash, "Play along");
  const el = main(`<div class="mus-row"><select id="mloop" aria-label="Chord loop">${LOOPS.map(l => `<option>${l}</option>`).join("")}</select>
    <label class="small">Speed <input id="mbpm" type="range" min="50" max="120" value="70"> <span id="mbpmv">70</span></label>
    <button class="btn sm" id="mstart">Start</button></div><div class="mus-row"><span class="mus-big" id="mnow">–</span></div>`);
  const k = keyboard();
  const $ = id => el.querySelector(id);
  const stop = () => { backing.stop(); $("#mstart").textContent = "Start"; $("#mnow").textContent = "–"; k.setHighlight([]); };
  $("#mstart").onclick = () => {
    if (backing.running) return stop();
    backing.bpm = +$("#mbpm").value; backing.setChords(parseProgression($("#mloop").value));
    backing.onBeat = ({ chord, inBar }) => { $("#mnow").textContent = `${M.chordTitle(chord)} ${"●".repeat(inBar + 1)}`; if (inBar === 0) k.setHighlight(chordNotes(chord, LOW)); };
    backing.start(); $("#mstart").textContent = "Stop";
  };
  $("#mbpm").oninput = e => { backing.bpm = +e.target.value; $("#mbpmv").textContent = e.target.value; };
  $("#mloop").onchange = stop;
}
