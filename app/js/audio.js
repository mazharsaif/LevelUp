// Plays the pre-downloaded neural voice clips; falls back to the phone's speech engine in the course language.
import { S } from "./store.js";
import { L } from "./lang.js";

const player = new Audio();
player.preload = "auto";
let voice = null;

function pickVoice() {
  if (!("speechSynthesis" in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(L.code));
  return vs.find(v => /google/i.test(v.name)) || vs[0] || null;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => (voice = pickVoice());

function tts(text, slow = false) {
  if (!("speechSynthesis" in window) || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = L.bcp; u.rate = slow ? 0.6 : 0.9;
  if (voice && !voice.lang.toLowerCase().startsWith(L.code)) voice = null; // course switched language
  voice = voice || pickVoice();
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

// feedback taha-4ac0: with no internet the clip cannot load and the Android app has no German voice, so nothing played and nothing said why.
const speakable = () => {
  if (!("speechSynthesis" in window)) return false;
  if (voice && !voice.lang.toLowerCase().startsWith(L.code)) voice = null;
  return !!(voice || pickVoice());
};
const failed = () => window.dispatchEvent(new CustomEvent("a1:audio-failed", { detail: { offline: navigator.onLine === false } }));

/** Download clips ahead (when a lesson starts) so a lesson keeps its sound if the connection drops. Skips clips already stored,
 *  does nothing offline or with Data Saver on, and stops at a cap. The service worker serves the stored copy first (sw.js). */
export async function prefetch(ids, cap = 120) {
  const conn = navigator.connection || {};
  if (!("caches" in window) || navigator.onLine === false || conn.saveData) return;
  try {
    const c = await caches.open("a1-audio-v1"), todo = [...new Set(ids)].filter(Boolean).slice(0, cap);
    const worker = async () => {
      for (let id; (id = todo.shift()); ) {
        const url = `audio/${id}.mp3`;
        try { if (await c.match(url, { ignoreSearch: true })) continue; const r = await fetch(url); if (r.status === 200) await c.put(url, r); }
        catch { return; }   // offline now: stop quietly
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  } catch { /* storage blocked */ }
}

// Every call gets a token; a clip that was interrupted by a newer word is ignored instead of
// falling back to speech (that fallback used to read out the *previous* word – the "one word behind" lag).
let token = 0;
export function play(aid, fallbackText, slow = false) {
  if (S && S.settings.sound === false) return;
  const my = ++token;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (!aid) {
    if (speakable()) tts(fallbackText, slow);
    else failed();
    return;
  }
  player.pause();
  // the turtle button of the dictation exercise. Setting src reloads the element and resets playbackRate to the
  // default, so the default is set too (feedback taha-5fe4: the turtle played at normal speed)
  const rate = slow ? 0.65 : 1;
  player.defaultPlaybackRate = rate;
  player.onerror = () => { if (my === token) { tts(fallbackText, slow); if (!speakable()) failed(); } };
  player.src = `audio/${aid}.mp3`;
  player.playbackRate = rate;
  const p = player.play();
  if (p && p.catch) p.catch(err => {
    if (my !== token || (err && err.name === "AbortError")) return; // superseded by a newer clip
    if (err && err.name === "NotAllowedError") { window.dispatchEvent(new Event("a1:audio-blocked")); return; }  // autoplay blocked: the 🔊 button still works
    tts(fallbackText, slow);
    if (!speakable()) failed();
  });
}

// Stop whatever is playing (moving to the next exercise, leaving a lesson). Bumping the token also cancels
// clips scheduled with playSoon() and any late speech fallback from the old clip.
export function stopAudio() {
  token++;
  player.pause();
  player.onerror = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
// play after a short delay, unless the learner has moved on by then
export function playSoon(aid, fallbackText, ms = 250) {
  const my = token;
  setTimeout(() => { if (my === token) play(aid, fallbackText); }, ms);
}

// little UI sounds made with WebAudio (no files needed)
let ctx = null;
export function blip(ok) {
  if (S && S.settings.sound === false) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [220, 180];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = ok ? "sine" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.18);
    });
  } catch { /* no audio context */ }
}
