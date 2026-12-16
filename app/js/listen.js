// More listening for German A1: finished stories come back after 3, 10 and 30 days, a hands-free list, and noise behind exam clips.
import { S, save, today, addDays } from "./store.js";
import { esc } from "./lesson.js";
import { hush } from "./speak.js";

const view = () => document.getElementById("view");

// ---------- three speeds ----------
const SPEED = { s: "🐢 Slow", a: "Normal", f: "🐇 Fast" };
export const firstSpeed = x => (x.quick ? "f" : "a");
export const speedSeg = (x, now) => `<div class="seg" role="group" aria-label="Speed" style="justify-content:center">${Object.entries(SPEED).filter(([k]) => x.lines.some(l => l[k]))
  .map(([k, name]) => `<button data-sp="${k}" aria-pressed="${k === now}" class="${k === now ? "on" : ""}">${name}</button>`).join("")}</div>`;
export function wireSpeed(box, set) {
  const all = [...box.querySelectorAll("[data-sp]")];
  all.forEach(b => (b.onclick = () => { all.forEach(o => { o.classList.toggle("on", o === b); o.setAttribute("aria-pressed", o === b); }); set(b.dataset.sp); }));
}

// ---------- listen again ----------
const GAPS = [3, 10, 30];
/** the day when a finished story comes back, or null. r = S.stories[id]: st = times that it came back, last = the day of the last step */
export const againOn = r => (!r || (r.st || 0) >= GAPS.length || !(r.last || r.at) ? null : addDays(r.last || r.at, GAPS[r.st || 0]));
export const againDue = () => Object.entries(S.stories || {}).map(([id, r]) => [id, againOn(r)]).filter(([, d]) => d && d <= today()).sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => id);
/** the learner heard the story to the end: move to the next date. before = the record before this time */
export function heardAgain(r, before) {
  const due = before && againOn(before);
  if (!before) { r.st = 0; r.last = today(); } else if (due && due <= today()) { r.st = (before.st || 0) + 1; r.last = today(); } else r.last = before.last || before.at;
}

// ---------- hands-free: all finished stories, one after the other ----------
const player = new Audio();
let list = [], at = [0, 0], speed = "";
const stop = () => { player.onended = player.onerror = null; player.pause(); };
window.addEventListener("hashchange", stop);
export function radio(x, head) {
  const done = S.stories || {};
  list = [...x.tales, ...x.dialogues].filter(d => done[d.id]);
  stop(); at = [0, 0]; speed = "";
  if (!list.length) { view().innerHTML = head("Listen on the go", "#/extra") + `<p class="muted">Finish one story or dialogue first. Then you can hear it here.</p><a class="btn" href="#/stories">Stories and dialogues ›</a>`; return; }
  const lines = list.reduce((n, d) => n + d.lines.length, 0);
  view().innerHTML = head("Listen on the go", "#/extra") + `<p class="muted small">All ${list.length} stories that you finished, one after the other. No taps necessary: good for the bus or the kitchen.</p>
    <div style="text-align:center"><button class="playbig" id="pl" aria-label="Play or pause">▶</button><b id="ti" lang="de"></b><div class="tiny muted" id="pos">${lines} lines, about ${Math.max(1, Math.round(lines * 3.8 / 60))} minutes</div></div>
    <div class="seg" style="justify-content:center">${[["", "As in the story"], ["a", "Normal"], ["f", "🐇 Fast"]].map(([k, n]) => `<button data-k="${k}" class="${k ? "" : "on"}">${n}</button>`).join("")}</div>
    <div class="row" style="gap:8px;margin:12px 0"><button class="btn ghost grow" id="pv" style="margin:0">‹ Earlier</button><button class="btn ghost grow" id="nx" style="margin:0">Next ›</button></div>
    ${list.map((d, i) => `<button class="card storyrow" data-i="${i}"><span class="sc">${d.scene}</span><span class="grow"><b>${esc(d.title)}</b><div class="tiny muted">${esc(d.titleEn)}</div></span></button>`).join("")}`;
  const $ = s => view().querySelector(s), btn = $("#pl");
  const show = () => { const d = list[at[0]]; if (!$("#ti")) return; $("#ti").textContent = d.title; $("#pos").textContent = `story ${at[0] + 1} of ${list.length} · line ${at[1] + 1} of ${d.lines.length}`; btn.textContent = player.paused ? "▶" : "⏸"; };
  // no timer between the clips: a phone with the screen off slows timers down, but it still tells us that a clip has ended
  const next = () => { const d = list[at[0]]; at = at[1] + 1 < d.lines.length ? [at[0], at[1] + 1] : [(at[0] + 1) % list.length, 0]; if (!at[0] && !at[1]) { stop(); return show(); } run(); };
  const run = () => {
    const d = list[at[0]], l = d.lines[at[1]], k = speed || (d.quick ? "f" : "a");
    player.onended = next; player.onerror = next; player.src = `audio/${l[k] || l.a}.mp3`;
    player.play().then(show).catch(e => { if (e.name === "NotAllowedError") show(); });
    if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: d.title, artist: d.titleEn, album: "German A1" });
  };
  const go = i => { hush(); at = [(i + list.length) % list.length, 0]; run(); };
  const toggle = () => { if (!player.paused) player.pause(); else if (player.onended && player.src) player.play().catch(() => {}); else run(); setTimeout(show, 60); };
  btn.onclick = toggle; $("#nx").onclick = () => go(at[0] + 1); $("#pv").onclick = () => go(at[0] - 1);
  view().querySelectorAll("[data-i]").forEach(b => (b.onclick = () => { go(+b.dataset.i); window.scrollTo(0, 0); }));
  view().querySelectorAll("[data-k]").forEach(b => (b.onclick = () => { speed = b.dataset.k; view().querySelectorAll("[data-k]").forEach(o => o.classList.toggle("on", o === b)); }));
  if (navigator.mediaSession) for (const [a, f] of [["play", toggle], ["pause", toggle], ["nexttrack", () => go(at[0] + 1)], ["previoustrack", () => go(at[0] - 1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch { /* not on this phone */ }
}

// ---------- real noise: made in the browser, so there is nothing to download ----------
let ac = null, live = null;
const KIND = { 1: "cafe", 2: "station", 3: "phone" };
/** noise behind the exam clips of part 1 (people), 2 (station), 3 (phone line) */
export function noiseOn(part) {
  noiseOff();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = ac || new AC(); ac.resume();
  const kind = KIND[part] || "cafe", n = ac.sampleRate * 4, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  let low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / ac.sampleRate, w = Math.random() * 2 - 1;
    low = (low + 0.02 * w) / 1.02;
    // a slow swell sounds like many people who talk or a train that passes. It repeats after 4 s, so each wave has whole cycles.
    const swell = 0.7 + 0.3 * Math.sin(2 * Math.PI * t / 4) * Math.sin(2 * Math.PI * 3 * t / 4);
    d[i] = kind === "phone" ? w * 0.25 : low * 3.2 * swell;
  }
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; src.loop = true;
  f.type = "bandpass"; f.frequency.value = { cafe: 500, station: 220, phone: 1800 }[kind]; f.Q.value = kind === "phone" ? 1.2 : 0.5;
  g.gain.value = 0; g.gain.linearRampToValueAtTime({ cafe: 0.5, station: 0.6, phone: 0.14 }[kind], ac.currentTime + 0.3);
  src.connect(f).connect(g).connect(ac.destination); src.start();
  live = { src, g };
}
export function noiseOff() { if (!live) return; const { src, g } = live; live = null; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, 0.08); src.stop(ac.currentTime + 0.5); }
window.addEventListener("hashchange", noiseOff);
export const noisy = () => !!(S.settings || {}).noise;
export const setNoise = on => { S.settings.noise = on; save(); if (!on) noiseOff(); };
