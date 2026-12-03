// Mini games for the language courses: Article Rush (gender) and Sound Match (listening).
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

const GAMES = {
  rush: { icon: "⚡", name: "Article Rush", need: 5, unit: "nouns" },
  sound: { icon: "🎧", name: "Sound Match", need: CARDS, unit: "words" },
};
const view = () => document.getElementById("view");

// ---------- word pools ----------
const learned = () => Object.keys(S.words).map(id => C.word[id]).filter(Boolean);
// weak first: forgotten, then faded (overdue), then hard (low ease), then young (short interval)
function weakFirst(ws) {
  const key = w => { const s = S.words[w.id]; return [s.lapsed ? 0 : 1, health(s), s.ef || 2.5, s.ivl || 0]; };
  return shuffle(ws).map(w => [w, key(w)]).sort((a, b) => { for (let i = 0; i < a[1].length; i++) if (a[1][i] !== b[1][i]) return a[1][i] - b[1][i]; return 0; }).map(x => x[0]);
}
/** ids of the n weakest learned words (for Practice on the home page) */
export const weakWords = (n = 10) => weakFirst(learned()).slice(0, n).map(w => w.id);
const pools = {
  rush: () => learned().filter(w => w.g !== "pl" && canGender(w)),
  // one card per meaning, so two cards are never both right
  sound: () => weakFirst(learned()).reduce((out, w) => (out.some(o => overlaps(o.en, w.en) || o.de === w.de) ? out : [...out, w]), []),
};
// the weakest words of the pool in random order; a small pool is repeated, never the same word twice in a row
function queue(pool) {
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
    const sub = locked ? `Learn ${g.need - have} more ${g.unit} to open it` : best(id) ? `Best: ${best(id)}/${ROUNDS}` : "Not played yet";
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
    : `Hear a word. Tap the card with its meaning.`;
  const noSound = id === "sound" && S.settings.sound === false;
  view().innerHTML = `<div class="lesson-top"><button class="x" id="gx" aria-label="Close">✕</button></div>
    <div class="done-wrap game-intro"><div style="font-size:56px">${info.icon}</div><h1>${info.name}</h1>
    <p>${how}</p>
    <p class="muted small">${ROUNDS} rounds · ${LIVES} lives · your weak words come first<br>
      1 XP for each ${PER_XP} right answers · ${xpLeft()} XP left today<br>Games do not change your review dates.</p>
    ${noSound ? `<p class="warn-line">Sound is off. Turn it on in Settings to play.</p>` : ""}
    <button class="btn" id="go" ${noSound ? "disabled" : ""}>Start</button></div>`;
  view().querySelector("#gx").onclick = close;
  view().querySelector("#go").onclick = () => start(id);
}

function start(id) {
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
