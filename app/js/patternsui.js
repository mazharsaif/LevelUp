// "My patterns": the list of patterns with their strength, cheat cards, sentence frames, word cousins and pattern stories.
// The exercises are in lesson.js, the data access is in patterns.js.
import { C, S, save, today, addXP, XPR, patternStrength, sayStats, syncChecks } from "./store.js";
import * as pt from "./patterns.js";
import { cousins, falseFriends } from "./patgen.js";
import { L } from "./lang.js";
import { esc, shuffle, wireSpeakers, startPatternPractice, startSoundDrill, patternCardHTML } from "./lesson.js";
import { stopAudio, blip } from "./audio.js";

const view = () => document.getElementById("view");
const pct = x => Math.round(100 * x);
const row = (href, icon, title, sub) => `<a class="card storyrow" href="${href}" style="text-decoration:none;color:inherit"><span class="sc">${icon}</span>
  <span class="grow"><b>${esc(title)}</b><div class="tiny muted">${esc(sub)}</div></span><span>›</span></a>`;
const back = (href, label) => `<a class="link" href="${href}">‹ ${label}</a>`;
const ex = e => `<div class="ex"><button class="spk sm" data-a="${e.a || ""}" data-t="${esc(e.de)}" aria-label="Listen">🔊</button><div class="t"><div${e.html ? ` class="pat-ex"` : ""}>${e.html || esc(e.de)}</div><div class="muted small">${esc(e.en)}</div></div></div>`;

/** right answers on words that a pattern lesson never showed: [right, all] */
export function transfer(st = S) {
  const x = st.patx || {}, sum = end => Object.entries(x).reduce((a, [k, v]) => a + (k.endsWith(end) ? v : 0), 0);
  return [sum(".r"), sum(".n")];
}
export const patternsSub = () => { const n = pt.learnedIds().length; return n ? `${n} of ${Object.keys(C.pattern).length} learned` : `${Object.keys(C.pattern).length} rules, many words`; };
export const speakSub = () => { const s = sayStats(); return s.learned ? `${s.say} of ${s.learned} words` : "Learn words first"; };

/** start: function(path item) that opens a pattern lesson (it handles the locks) */
export function patternsView(page, id, from, { start }) {
  if (!pt.on()) { view().innerHTML = `<h1>Patterns</h1><p class="muted">This needs the internet once. Connect and open it again.</p>`; return; }
  if (page === "story") return hunt(id, from);
  const pages = { frames: framesPage, cousins: cousinsPage, stories: storiesPage, sounds: soundsPage };
  if (pages[page]) pages[page]();
  else if (C.pattern[page]) one(C.pattern[page], start);
  else list(start);
  wireSpeakers(view());
}

function list(start) {
  const all = Object.values(C.pattern), known = pt.learnedIds(), [r, n] = transfer(), groups = [...new Set(all.map(p => p.group))], done = S.hunt || {};
  view().innerHTML = `<h1>Patterns</h1>
    <p class="muted small">One pattern gives you many words. Learn the rule, then use it on words you never saw.</p>
    <div class="stat-grid" style="grid-template-columns:1fr 1fr"><div class="tile"><span>Patterns learned</span><b>${known.length}<span class="tiny muted">/${all.length}</span></b></div>
      <div class="tile"><span>Right on new words</span><b>${n >= 5 ? pct(r / n) + "%" : "–"}</b></div></div>
    ${known.length ? `<button class="btn" id="weak" style="margin-top:14px">Practise my weak patterns</button>` : ""}
    ${groups.map(g => `<div class="sys-h" style="margin-top:14px">${esc(g)}</div>${all.filter(p => p.group === g).map(p => {
      const s = patternStrength(p.id), ok = pt.learned(p.id);
      return `<button class="card patrow ${ok ? "" : "locked"}" data-p="${p.id}"><span class="grow"><b>${esc(p.title)}</b>
        ${ok ? `<span class="hbar" role="img" aria-label="Strength ${pct(s || 0)}%"><span style="width:${Math.max(4, pct(s || 0))}%"></span></span>` : `<span class="tiny muted">Not learned yet</span>`}</span><span>›</span></button>`; }).join("")}`).join("")}
    <div class="sys-h" style="margin-top:14px">Use them</div>
    ${C.patterns.sounds ? row("#/patterns/sounds", "👂", "Train your ear", "Hear two words that sound almost the same") : ""}
    ${C.patterns.hunts.length ? row("#/patterns/stories", "🔎", "Pattern stories", `Read and find the pattern · ${Object.keys(done).length} of ${C.patterns.hunts.length} done`) : ""}
    ${row("#/patterns/frames", "🧱", "Sentence frames", `${pt.frames().length} sentence starts that you can fill with any word`)}
    ${row("#/patterns/cousins", "🔑", "Word cousins and false friends", "Words you can guess, and words that trick you")}`;
  const w = view().querySelector("#weak"); if (w) w.onclick = () => startPatternPractice(pt.weakest(5), "My weak patterns");
  view().querySelectorAll("[data-p]").forEach(b => (b.onclick = () => (pt.learned(b.dataset.p) ? (location.hash = "#/patterns/" + b.dataset.p) : start(C.item[pt.itemId(b.dataset.p)]))));
}
function one(p, start) {
  const ok = pt.learned(p.id), x = S.patx || {}, n = x[p.id + ".n"] || 0;
  view().innerHTML = `${back("#/patterns", "Patterns")}<h1>${esc(p.title)}</h1>
    ${ok ? `<div class="hbar" role="img" aria-label="Strength"><div style="width:${Math.max(4, pct(patternStrength(p.id) || 0))}%;background:var(--green)"></div></div>
      <p class="tiny muted">Strength ${pct(patternStrength(p.id) || 0)}%${n ? ` · ${x[p.id + ".r"] || 0} of ${n} right on new words` : ""}</p>` : ""}
    <div class="card pat-card">${patternCardHTML(p)}</div>
    <div class="card">${p.ex.map(ex).join("")}</div>
    ${p.vs.length ? `<div class="sys-h">Do not mix these up</div>${p.vs.map(v => `<div class="card"><b>${esc(v.q)}</b><div style="margin-top:4px">✓ ${esc(v.a)}</div><div class="small muted">${esc(v.note)}</div></div>`).join("")}` : ""}
    <button class="btn" id="go">${ok ? "Practise this pattern" : "Start the lesson"}</button>`;
  view().querySelector("#go").onclick = () => (ok ? startPatternPractice([p.id], p.title) : start(C.item[pt.itemId(p.id)]));
}
function framesPage() {
  view().innerHTML = `${back("#/patterns", "Patterns")}<h1>Sentence frames</h1><p class="muted small">Keep the frame. Change one word. Say each sentence aloud.</p>
    ${pt.frames().map(f => `<details class="card frame"><summary><b>${esc(f.de)}</b><div class="small muted">${esc(f.en)}</div></summary>${f.items.map(ex).join("")}</details>`).join("")}`;
}
function cousinsPage() {
  const by = new Map(); cousins().forEach(([de, en, rule]) => by.set(rule, [...(by.get(rule) || []), [de, en]]));
  view().innerHTML = `${back("#/patterns", "Patterns")}<h1>Word cousins</h1><p class="muted small">English and ${L.name} share many words. Learn the change, then guess new words.</p>
    ${[...by].map(([rule, ws]) => `<div class="card"><b>${esc(rule)}</b><div class="small" style="margin-top:4px">${ws.map(([de, en]) => `<span class="cz"><b lang="${L.code}">${esc(de)}</b> ${esc(en)}</span>`).join("")}</div></div>`).join("")}
    <h2>False friends</h2><p class="muted small">These look like English words, but they mean something else.</p>
    ${falseFriends().map(x => `<div class="card"><b lang="${L.code}">${esc(x[0])}</b> = ${esc(x[1])}<div class="small muted">Not: ${esc(x[2])}${x[3] ? `. ${esc(x[3])}` : ""}</div></div>`).join("")}`;
}
/** ear drills of a course that has no "Use your …" page */
function soundsPage() {
  view().innerHTML = `${back("#/patterns", "Patterns")}<h1>Train your ear</h1><p class="muted small">Hear a word and choose. Then say the sentence. No effect on your progress.</p>
    ${(C.patterns.sounds || []).map(d => `<button class="card storyrow" data-i="${d.id}"><span class="sc">👂</span><span class="grow"><b>${esc(d.title)}</b><div class="tiny muted">${esc(d.how)}</div></span><span>›</span></button>`).join("")}`;
  view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => startSoundDrill(C.patterns.sounds.find(d => d.id === b.dataset.i))));
}
function storiesPage() {
  const done = S.hunt || {};
  view().innerHTML = `${back("#/patterns", "Patterns")}<h1>Pattern stories</h1><p class="muted small">Read or listen. Tap every place where the pattern is used.</p>
    ${C.patterns.hunts.map(h => row("#/patterns/story/" + h.id, done[h.id] ? "✅" : "🔎", h.title, `Unit ${h.unit} · ${h.titleEn} · ${h.ask}`)).join("")}`;
}

// ---------- a pattern story: find the pattern in a text, then two questions about the story ----------
function hunt(id, from) {
  const h = C.patterns.hunts.find(x => x.id === id);
  if (!h) return location.replace("#/patterns/stories");
  const unit = (/^u(\d+)$/.exec(from || "") || [])[1], home = unit ? "#/extra/unit/" + unit : "#/patterns/stories";
  const isT = x => x.startsWith("["), total = h.lines.reduce((a, l) => a + l.parts.filter(isT).length, 0);
  let found = 0, wrong = 0, helped = false;
  view().innerHTML = `${back(home, unit ? `Unit ${unit} check` : "Pattern stories")}<h1>${esc(h.title)}</h1><p class="muted small">${esc(h.titleEn)}</p>
    <div class="card hunt-ask"><b>${esc(h.ask)}</b><div class="small muted" id="cnt" aria-live="polite"></div></div>
    <div class="card hunt" lang="${L.code}">${h.lines.map((l, i) => `<div class="hl"><button class="spk sm" data-a="${l.a || ""}" data-t="${esc(l.parts.join("").replace(/[[\]]/g, ""))}" aria-label="Listen">🔊</button><div>${l.sp ? `<b class="small">${esc(l.sp)}</b> ` : ""}${
      l.parts.map(x => (isT(x) ? `<button class="hw" data-ok="1">${esc(x.slice(1, -1))}</button>` : x.split(/(\s+)/).map(w => (/\p{L}/u.test(w) ? `<button class="hw">${esc(w)}</button>` : esc(w))).join(""))).join("")}
      <div class="small muted hl-en" hidden lang="en">${esc(l.en)}</div></div></div>`).join("")}</div>
    <button class="btn ghost" id="en">Show the English</button><button class="btn ghost" id="rest">Show the ones I missed</button><div id="qs"></div>`;
  wireSpeakers(view());
  const cnt = view().querySelector("#cnt"), rest = view().querySelector("#rest"), draw = () => (cnt.textContent = `${found} of ${total} found${wrong ? ` · ${wrong} wrong tap${wrong > 1 ? "s" : ""}` : ""}`);
  draw();
  view().querySelector("#en").onclick = e => { const hide = !view().querySelector(".hl-en").hidden; view().querySelectorAll(".hl-en").forEach(x => (x.hidden = hide)); e.target.textContent = hide ? "Show the English" : "Hide the English"; };
  view().querySelectorAll(".hw").forEach(b => (b.onclick = () => {
    if (b.classList.contains("hit") || helped || found === total) return;
    if (b.dataset.ok) { b.classList.add("hit"); found++; blip(true); if (found === total) questions(); }
    else { wrong++; blip(false); b.classList.add("miss"); setTimeout(() => b.classList.remove("miss"), 600); }
    draw();
  }));
  rest.onclick = () => { helped = true; view().querySelectorAll(".hw[data-ok]:not(.hit)").forEach(b => b.classList.add("shown")); questions(); };
  function questions() {
    rest.remove();
    const box = view().querySelector("#qs"); let k = 0, right = 0;
    const ask = () => {
      const q = h.q[k];
      if (!q) return end();
      const opts = shuffle(q.opts);
      box.innerHTML = `<h3>${esc(q.q)}</h3><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
      box.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
        const ok = opts[+b.dataset.i] === q.a; if (ok) right++; blip(ok);
        box.querySelectorAll(".opt").forEach(o => { o.disabled = true; o.classList.add(opts[+o.dataset.i] === q.a ? "right" : o === b ? "wrong" : "dim"); });
        box.insertAdjacentHTML("beforeend", `<button class="btn" id="nx">Continue</button>`);
        box.querySelector("#nx").onclick = () => { k++; ask(); };
      }));
    };
    const end = () => {
      const share = Math.max(0, found - wrong / 2) / total, pass = share >= 0.6 && right * 2 >= h.q.length, first = pass && !(S.hunt || {})[h.id];
      if (pass) { S.hunt = S.hunt || {}; S.hunt[h.id] = S.hunt[h.id] || today(); save(); if (first) addXP(XPR.grammarPart); syncChecks(); }
      stopAudio();
      box.innerHTML = `<div class="card" style="text-align:center"><h2 style="margin-top:0">${pass ? "Well done!" : "Almost. Read it again."}</h2>
        <p>${found} of ${total} found · ${right} of ${h.q.length} answers right${first ? ` · +${XPR.grammarPart} XP` : ""}</p>${pass ? "" : `<p class="small muted">You need 60% of the places and one right answer.</p>`}
        <a class="btn" href="${home}" style="display:block;text-decoration:none">Continue</a>${pass ? "" : `<button class="btn ghost" id="again">Try again</button>`}</div>`;
      const a = box.querySelector("#again"); if (a) a.onclick = () => { hunt(id, from); window.scrollTo(0, 0); };
      box.scrollIntoView({ block: "center" });
    };
    ask(); box.scrollIntoView({ block: "center" });
  }
}
