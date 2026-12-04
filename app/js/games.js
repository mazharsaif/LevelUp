// Mini games for the language courses: Article Rush (gender), Sound Match (listening) and Speed Match (pairs against the clock).
// Rules (12-01): only learned words, weak ones first. A game never changes review dates.
// A game gives a little XP, with a daily limit. The entry is the Games tile on the home page.
import { C, S, save, today, addXP, health } from "./store.js";
import { esc, shuffle, deHTML, overlaps, canGender } from "./lesson.js";
import { play, blip, stopAudio, playSoon } from "./audio.js";
import { L } from "./lang.js";
import { goBack } from "./nav.js";

const ROUNDS = 20;          // questions in one game
const LIVES = 3;
const PER_XP = 5;           // right answers for 1 XP
const XP_CAP = 5;           // game XP per day and course
const FALL_FROM = 5000;     // ms a noun needs to land, first round
const FALL_TO = 2200;       // ... and the fastest it gets
const FALL_STEP = 150;      // faster by this much after each round
const CARDS = 6;            // Sound Match: cards on screen
const SPEED_PAIRS = 8;      // Speed Match: pairs on the board
const SPEED_MS = 45000;     // ... and the time for them
const SPEED_COST = 2000;    // a wrong pair costs this much time
const SLOW_MS = 5000;       // a pair that took longer is "slow"; under OKAY_MS is quick
const OKAY_MS = 2500;
const SLOW_DAYS = 14;       // a slow or missed word counts as weak for this long

const GAMES = {
  rush: { icon: "⚡", name: "Article Rush", need: 5, unit: "nouns" },
  sound: { icon: "🎧", name: "Sound Match", need: CARDS, unit: "words" },
  speed: { icon: "🏁", name: "Speed Match", need: SPEED_PAIRS, unit: "words" },
};
const view = () => document.getElementById("view");

// ---------- word pools ----------
export const learned = () => Object.keys(S.words).map(id => C.word[id]).filter(Boolean);
// weak first: forgotten, then faded (overdue), then hard (low ease), then young (short interval)
// words that were slow or missed in Speed Match come first (S.games.slow = {wordId: day number}, kept 14 days)
const dayNo = () => Math.floor(Date.now() / 864e5);
function slowSet() { const m = (S.games || {}).slow || {}, now = dayNo(); return new Set(Object.keys(m).filter(id => now - m[id] <= SLOW_DAYS)); }
export function weakFirst(ws) {
  const slow = slowSet();
  const key = w => { const s = S.words[w.id]; return [slow.has(w.id) ? 0 : 1, s.lapsed ? 0 : 1, health(s), s.ef || 2.5, s.ivl || 0]; };
  return shuffle(ws).map(w => [w, key(w)]).sort((a, b) => { for (let i = 0; i < a[1].length; i++) if (a[1][i] !== b[1][i]) return a[1][i] - b[1][i]; return 0; }).map(x => x[0]);
}
/** ids of the n weakest learned words (for Practice on the home page) */
export const weakWords = (n = 10) => weakFirst(learned()).slice(0, n).map(w => w.id);
const pools = {
  rush: () => learned().filter(w => w.g !== "pl" && canGender(w)),
  // one card per meaning, so two cards are never both right
  sound: () => weakFirst(learned()).reduce((out, w) => (out.some(o => overlaps(o.en, w.en) || o.de === w.de) ? out : [...out, w]), []),
  speed: () => pools.sound(),
};
// the weakest words of the pool in random order; a small pool is repeated, never the same word twice in a row
// feedback taha-6939: every learned word comes, weakest first, until the lives are gone (a pool under 20 words repeats up to 20 rounds)
function queue(pool) {
  const all = weakFirst(pool);
  if (all.length >= ROUNDS) return all;
  const weak = weakFirst(pool).slice(0, ROUNDS), out = [];
  while (out.length < ROUNDS) {
    const next = shuffle(weak);
    if (out.length && next.length > 1 && next[0] === out.at(-1)) next.push(next.shift());
    out.push(...next);
  }
  return out.slice(0, ROUNDS);
}

// ---------- score and XP (in the course's progress: S.games = {xp: {date: n}, best: {id: n}}) ----------
const best = id => ((S.games || {}).best || {})[id] || 0;
// Speed Match keeps its best as "tenths of a second saved", so a bigger number is better (the sync keeps the higher value)
const bestLabel = id => (id === "speed" ? `${Math.round((SPEED_MS / 100 - best(id)) / 10)} s` : `${best(id)}`);
const xpUsed = () => ((S.games || {}).xp || {})[today()] || 0;
const xpLeft = () => Math.max(0, XP_CAP - xpUsed());
function record(id, score) {
  const g = (S.games = S.games || {});
  g.best = g.best || {}; g.xp = g.xp || {};
  const record = score > (g.best[id] || 0);
  if (record) g.best[id] = score;
  const xp = Math.min(xpLeft(), Math.floor(score / PER_XP));
  if (xp) { g.xp[today()] = xpUsed() + xp; addXP(xp); } else save();
  return { xp, record };
}

// ---------- the Games tile and page ----------
const playable = () => Object.keys(GAMES).filter(id => id !== "rush" || C.content.words.some(canGender));
export function gamesSummary() {
  if (!playable().some(id => pools[id]().length >= GAMES[id].need)) return "Learn words first";
  return xpLeft() ? `${xpLeft()} XP left today` : "Play for your best";
}
export function gamesCard() {
  if (!learned().length) return "";
  const rows = playable().map(id => {
    const g = GAMES[id], have = pools[id]().length, locked = have < g.need;
    const sub = locked ? `Learn ${g.need - have} more ${g.unit} to open it` : best(id) ? `Best: ${bestLabel(id)}` : "Not played yet";
    return `<div class="quest game-row"><span class="game-ic">${g.icon}</span><div class="grow"><b>${g.name}</b><div class="muted small">${sub}</div></div>
      <button class="btn blue sm" data-game="${id}" ${locked ? "disabled" : ""}>${locked ? "🔒" : "Play"}</button></div>`;
  }).join("");
  return `<div class="card games-card">
    <div class="muted small">${xpLeft() ? `Up to ${xpLeft()} XP left today` : "Today's game XP is complete. Play for your best score."}</div>${rows}</div>`;
}
export const wireGames = root => root.querySelectorAll("[data-game]").forEach(b => (b.onclick = () => (location.hash = "#/game/" + b.dataset.game)));

// ---------- one run ----------
let G = null;   // the game on screen
export const gameOn = id => !!G && G.id === id && G.root.isConnected;
export function stopGame() {
  if (!G) return;
  cancelAnimationFrame(G.raf); clearTimeout(G.timer); G = null; stopAudio();
}
const close = () => goBack("#/games");
const alive = g => G === g && g.root.isConnected;

/** the start page of a game (route #/game/<id>) */
export function openGame(id) {
  stopGame();
  const info = GAMES[id];
  if (!info || pools[id]().length < info.need) return location.replace("#/games");
  document.body.classList.add("in-lesson");
  const how = id === "rush"
    ? `A noun falls. Choose its article before it lands: tap a button, or swipe the screen toward that button.`
    : id === "speed" ? `Match each word with its meaning. Clear ${SPEED_PAIRS} pairs in ${SPEED_MS / 1000} seconds. A wrong pair costs ${SPEED_COST / 1000} seconds.`
    : `Hear a word. Tap the card with its meaning.`;
  const noSound = id === "sound" && S.settings.sound === false;
  view().innerHTML = `<div class="lesson-top"><button class="x" id="gx" aria-label="Close">✕</button></div>
    <div class="done-wrap game-intro"><div style="font-size:56px">${info.icon}</div><h1>${info.name}</h1>
    <p>${how}</p>
    <p class="muted small">${id === "speed" ? `${SPEED_PAIRS} pairs · ${SPEED_MS / 1000} seconds · your weak words come first<br>
      Up to 2 XP a round · ${xpLeft()} XP left today<br>` : `All your words · ${LIVES} lives · your weak words come first<br>
      1 XP for each ${PER_XP} right answers · ${xpLeft()} XP left today<br>`}Games do not change your review dates.</p>
    ${noSound ? `<p class="warn-line">Sound is off. Turn it on in Settings to play.</p>` : ""}
    <button class="btn" id="go" ${noSound ? "disabled" : ""}>Start</button></div>`;
  view().querySelector("#gx").onclick = close;
  view().querySelector("#go").onclick = () => start(id);
}

function start(id) {
  if (id === "speed") return speedStart();
  stopGame();
  view().innerHTML = `<div class="lesson-top"><button class="x" id="gx" aria-label="Close">✕</button><div class="grow game-count" id="gc"></div><div id="gl" class="game-lives"></div></div><div id="gb"></div>`;
  view().querySelector("#gx").onclick = close;
  G = { id, root: view().querySelector("#gb"), words: queue(pools[id]()), i: 0, score: 0, lives: LIVES, missed: new Map(), raf: 0, timer: 0 };
  (id === "rush" ? rushRound : soundRound)(G);
}
function hud(g) {
  view().querySelector("#gc").textContent = `${g.i + 1}/${g.words.length} · ✔ ${g.score}`;
  view().querySelector("#gl").innerHTML = `<span aria-label="${g.lives} lives left">${"❤️".repeat(g.lives)}${"🤍".repeat(LIVES - g.lives)}</span>`;
}
// count the answer, then the next round (or the result)
function settle(g, w, ok, wait, round) {
  if (ok) g.score++; else { g.lives--; g.missed.set(w.id, w); }
  blip(ok); hud(g);
  g.timer = setTimeout(() => {
    if (!alive(g)) return;
    g.i++;
    if (!g.lives || g.i >= g.words.length) return result(g);
    round(g);
  }, wait);
}

function result(g) {
  const { xp, record: isBest } = record(g.id, g.score), info = GAMES[g.id], id = g.id;
  stopGame();
  const missed = [...g.missed.values()];
  view().innerHTML = `<div class="done-wrap"><div style="font-size:56px">${info.icon}</div>
    <h1>${g.lives ? "Finished!" : "No lives left"}</h1>
    <div class="tiles"><div class="tile"><b>${g.score}</b><span>Right</span></div><div class="tile"><b>${best(id)}</b><span>Best</span></div><div class="tile"><b>+${xp}</b><span>XP</span></div></div>
    ${isBest ? `<p><b>New best score!</b></p>` : ""}${!xp && !xpLeft() ? `<p class="muted small">Today's game XP is complete.</p>` : ""}
    ${missed.length ? `<div class="card" style="text-align:left"><div class="sys-h">Look at these again</div>${missed.map(w => `<div class="row game-miss"><button class="spk sm" data-w="${w.id}" aria-label="Play">🔊</button>
      <div class="grow"><div><b>${deHTML(w)}</b></div><div class="muted small">${esc(w.en)}</div></div></div>`).join("")}</div>` : ""}
    <button class="btn" id="again">Play again</button><button class="btn ghost" id="home">Back to games</button></div>`;
  view().querySelectorAll("[data-w]").forEach(b => (b.onclick = () => play(C.word[b.dataset.w].a, C.word[b.dataset.w].de)));
  view().querySelector("#again").onclick = () => start(id);
  view().querySelector("#home").onclick = close;
  window.scrollTo(0, 0);
}

// ---------- Article Rush ----------
const paused = () => document.hidden || !!document.querySelector("#sheet-root > *, #bug-root > *");
function rushRound(g) {
  const w = g.words[g.i], q = L.genderQ(w), noun = (L.splitArt(w.de) || [0, w.de])[1];
  const fall = Math.max(FALL_TO, FALL_FROM - g.i * FALL_STEP);
  hud(g);
  g.root.innerHTML = `<div class="rush-sky"><div class="rush-noun card"><b>${esc(noun)}</b><div class="muted small">${esc(w.en)}</div></div></div>
    <div class="opts rush-opts ${q.opts.length === 3 ? "g3" : q.opts.length === 4 ? "g2 g4" : "g2"}">${q.opts.map((o, i) => `<button class="opt" data-o="${o}"><span class="art ${q.cls[i]}">${o}</span></button>`).join("")}</div>`;
  const sky = g.root.querySelector(".rush-sky"), card = g.root.querySelector(".rush-noun"), btns = [...g.root.querySelectorAll(".opt")];
  let done = false, spent = 0, last = null, x0 = null, y0 = 0;
  const answer = pick => {
    if (done || !alive(g)) return;
    done = true; cancelAnimationFrame(g.raf);
    const ok = pick === q.ans;
    btns.forEach(b => b.classList.add(b.dataset.o === q.ans ? "right" : b.dataset.o === pick ? "wrong" : "dim"));
    card.classList.add(ok ? "ok" : "bad");
    card.querySelector("b").innerHTML = deHTML(w);
    if (q.note && !ok) card.insertAdjacentHTML("beforeend", `<div class="small">${esc(q.note)}</div>`);
    play(w.a, w.de);
    settle(g, w, ok, ok ? 800 : 1800, rushRound);
  };
  btns.forEach(b => (b.onclick = () => answer(b.dataset.o)));
  // swipe: left = first article, right = last, down = the middle one (German)
  sky.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; sky.setPointerCapture(e.pointerId); };
  sky.onpointerup = e => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) answer(q.opts[dx < 0 ? 0 : q.opts.length - 1]);
    else if (dy > 50 && q.opts.length === 3) answer(q.opts[1]);
  };
  const tick = t => {
    if (done || !alive(g)) return;
    if (last != null && !paused()) spent += Math.min(100, t - last);
    last = t;
    card.style.transform = `translateY(${Math.min(1, spent / fall) * (sky.clientHeight - card.offsetHeight)}px)`;
    if (spent >= fall) return answer(null);
    g.raf = requestAnimationFrame(tick);
  };
  g.raf = requestAnimationFrame(tick);
}

// ---------- Sound Match ----------
function soundRound(g) {
  const w = g.words[g.i];
  const others = shuffle(pools.sound().filter(x => x.id !== w.id && x.de !== w.de && !overlaps(x.en, w.en))).slice(0, CARDS - 1);
  const cards = shuffle([w, ...others]);
  hud(g);
  g.root.innerHTML = `<div class="sound-top"><button class="spk xl" id="hear" aria-label="Play the word again">🔊</button><div class="muted small" id="said">Tap to hear it again</div></div>
    <div class="opts sound-opts">${cards.map(c => `<button class="opt" data-id="${c.id}">${esc(c.en)}</button>`).join("")}</div>`;
  const btns = [...g.root.querySelectorAll(".opt")];
  let done = false;
  g.root.querySelector("#hear").onclick = () => play(w.a, w.de);
  btns.forEach(b => (b.onclick = () => {
    if (done || !alive(g)) return;
    done = true;
    const ok = b.dataset.id === w.id;
    btns.forEach(x => x.classList.add(x.dataset.id === w.id ? "right" : x === b ? "wrong" : "dim"));
    g.root.querySelector("#said").innerHTML = `<b class="sound-word">${deHTML(w)}</b>`;
    settle(g, w, ok, ok ? 900 : 2200, soundRound);
  }));
  playSoon(w.a, w.de, 250);
}

// ---------- Speed Match ----------
// 8 pairs on a board (words left, meanings right, both shuffled), 45 seconds. A wrong pair costs 2 seconds and breaks the combo.
// Every word gets a time (from the last pair that was cleared). Slow, missed or never matched words become weak for 14 days:
// they come first in the next round, in the other games and in Practice. No review dates change.
const secs = ms => (ms / 1000).toFixed(1);
function speedStart(first = []) {
  stopGame();
  view().innerHTML = `<div class="lesson-top"><button class="x" id="gx" aria-label="Close">✕</button>
    <div class="speed-timer" id="st" role="img" aria-label="Time left"><i></i></div><div class="speed-sec" id="ss"></div></div><div id="gb"></div>`;
  view().querySelector("#gx").onclick = close;
  const pool = pools.speed(), pick = [];
  for (const w of [...first.map(id => C.word[id]).filter(Boolean), ...shuffle(pool.slice(0, SPEED_PAIRS + 6))]) {
    if (pick.length >= SPEED_PAIRS) break;
    if (!pool.some(p => p.id === w.id) || pick.some(o => o.id === w.id || overlaps(o.en, w.en) || o.de === w.de)) continue;
    pick.push(w);
  }
  const g = G = { id: "speed", root: view().querySelector("#gb"), words: pick, left: pick.length, times: new Map(), missed: new Set(), misses: 0, combo: 0, raf: 0, timer: 0, spent: 0, penalty: 0, mark: 0 };
  const L1 = shuffle(pick), R1 = shuffle(pick);
  g.root.innerHTML = `<div class="speed-head"><div class="lbl-s">Match the pairs</div><div class="small" id="sc"></div></div>
    <div class="speed-cols"><div>${L1.map(w => `<button class="opt" data-s="L" data-id="${w.id}">${deHTML(w)}</button>`).join("")}</div>
    <div>${R1.map(w => `<button class="opt" data-s="R" data-id="${w.id}">${esc(w.en)}</button>`).join("")}</div></div>
    <p class="muted small" style="text-align:center;margin-top:10px">A wrong pair costs ${SPEED_COST / 1000} seconds and breaks the combo.</p>`;
  const bar = view().querySelector("#st i"), sec = view().querySelector("#ss"), info = g.root.querySelector("#sc");
  const draw = () => {
    const left = Math.max(0, SPEED_MS - g.spent - g.penalty);
    bar.style.width = (100 * left / SPEED_MS) + "%"; sec.textContent = Math.ceil(left / 1000);
    view().querySelector("#st").setAttribute("aria-label", `${Math.ceil(left / 1000)} seconds left`);
    info.textContent = `${g.combo >= 2 ? `Combo x${g.combo} · ` : ""}${pick.length - g.left} of ${pick.length}`;
  };
  let sel = null, last = null;
  const flash = (els, cls, ms) => { els.forEach(x => x.classList.add(cls)); setTimeout(() => els.forEach(x => x.classList.remove(cls)), ms); };
  g.root.querySelectorAll(".opt").forEach(b => (b.onclick = () => {
    if (!alive(g) || b.classList.contains("done")) return;
    if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
    const a = sel; sel = null; a.classList.remove("sel");
    if (a.dataset.id === b.dataset.id) {
      [a, b].forEach(x => x.classList.add("done"));
      setTimeout(() => [a, b].forEach(x => x.classList.add("gone")), 300);
      g.times.set(a.dataset.id, g.spent - g.mark); g.mark = g.spent; g.combo++; g.left--; blip(true); draw();
      if (!g.left) speedEnd(g, true);
    } else {
      g.misses++; g.combo = 0; g.penalty += SPEED_COST; g.missed.add(a.dataset.id); g.missed.add(b.dataset.id);
      blip(false); flash([a, b], "wrong", 500); draw();
    }
  }));
  const tick = t => {
    if (!alive(g)) return;
    if (last != null && !paused()) g.spent += Math.min(100, t - last);
    last = t; draw();
    if (g.spent + g.penalty >= SPEED_MS) return speedEnd(g, false);
    g.raf = requestAnimationFrame(tick);
  };
  draw(); g.raf = requestAnimationFrame(tick);
}
function speedEnd(g, finished) {
  cancelAnimationFrame(g.raf);
  const ms = Math.min(SPEED_MS, g.spent + g.penalty), info = GAMES.speed;
  // mark weak words, release the quick clean ones
  const sl = ((S.games = S.games || {}).slow = (S.games || {}).slow || {}), now = dayNo();
  const rows = g.words.map(w => {
    const t = g.times.get(w.id), miss = g.missed.has(w.id), un = t == null;
    const grade = un || miss || t >= SLOW_MS ? "bad" : t >= OKAY_MS ? "mid" : "good";
    if (grade === "bad") sl[w.id] = now; else if (grade === "good") delete sl[w.id];
    return { w, t, miss, un, grade };
  }).sort((a, b) => (a.un - b.un) || ((a.t || 0) - (b.t || 0)));
  for (const id of Object.keys(sl)) if (now - sl[id] > SLOW_DAYS * 2) delete sl[id];
  // XP and best time
  const gm = S.games; gm.best = gm.best || {}; gm.xp = gm.xp || {};
  const saved = finished ? Math.max(1, Math.round((SPEED_MS - ms) / 100)) : 0, isBest = saved > (gm.best.speed || 0);
  if (isBest) gm.best.speed = saved;
  const xp = Math.min(xpLeft(), finished ? (g.misses <= 2 ? 2 : 1) : 0);
  if (xp) { gm.xp[today()] = xpUsed() + xp; addXP(xp); } else save();
  stopGame();
  const weak = rows.filter(r => r.grade === "bad").map(r => r.w.id), cleared = g.words.length - g.left;
  const tag = r => r.un ? `<span class="spd-t bad">not matched</span>` : `<span class="spd-t ${r.grade}">${secs(r.t)} s${r.miss ? " · miss" : r.grade === "bad" ? " · slow" : ""}</span>`;
  view().innerHTML = `<div class="lesson-top"><button class="x" id="gx" aria-label="Close">✕</button></div>
    <div class="done-wrap"><div class="sysbanner">${finished ? "Round done" : "Time is up"}</div>
    <div class="speed-big">${finished ? secs(ms) + " s" : `${cleared} of ${g.words.length}`}</div>
    <p class="muted small">${g.words.length} pairs · ${g.misses} miss${g.misses === 1 ? "" : "es"}${best("speed") ? ` · best ${bestLabel("speed")}` : ""}${isBest && finished ? " · new best!" : ""}</p>
    <div class="card" style="text-align:left">${rows.map(r => `<div class="row spd-row"><span>${deHTML(r.w)} <span class="muted small">${esc(r.w.en)}</span></span>${tag(r)}</div>`).join("")}</div>
    ${weak.length ? `<p class="muted small">Slow and missed words are on your weak list for ${SLOW_DAYS} days. They come first in the next round and in Practice.</p>` : `<p class="muted small">All quick. Fast right answers show a word you really know.</p>`}
    <p class="small"><b>+${xp} XP</b> ${!xp && !xpLeft() ? "· today's game XP is complete" : `· ${xpLeft()} left today`}</p>
    ${weak.length ? `<button class="btn ghost" id="weak">Play the weak ones</button>` : ""}<button class="btn" id="again">Again</button></div>`;
  view().querySelector("#gx").onclick = close;
  view().querySelector("#again").onclick = () => speedStart();
  const wk = view().querySelector("#weak"); if (wk) wk.onclick = () => speedStart(weak);
  window.scrollTo(0, 0);
}
