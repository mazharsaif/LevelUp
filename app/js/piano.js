// The piano: a small synth, a backing beat and an on-screen keyboard. No audio files: all sound is made with Web Audio.
// Design: docs/music/piano-plan.md. Sound sits behind noteOn / noteOff, so recorded samples can replace the synth later.
import { midiFreq, noteName, isBlack, bassNote } from "./notes.js";

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// A piano note is a sine plus a few overtones. Each overtone is quieter.
const PARTIALS = [[1, 1], [2, 0.42], [3, 0.24], [4, 0.12], [5, 0.06], [6, 0.03]];
const MAX_VOICES = 16;

export class Synth {
  /** ctx: an AudioContext. Leave it out in the browser (it is made on the first sound, after a tap).
   *  A test passes an OfflineAudioContext, so the sound can be rendered and checked without a speaker. */
  constructor(ctx = null) {
    this.ctx = ctx; this.out = null; this.voices = new Map(); this.seq = 0; this.noise = null;
  }
  /** Make the audio graph on first use. It must run inside a tap or click handler (browser rule). */
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ latencyHint: "interactive" });
    }
    const ctx = this.ctx;
    if (!this.out) {
      const master = ctx.createGain(); master.gain.value = 0.8;
      const comp = ctx.createDynamicsCompressor();   // keeps a three-note chord and a drum from clipping
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      master.connect(comp); comp.connect(ctx.destination);
      this.out = master;
      const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = n;
    }
    if (!("startRendering" in ctx) && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  get now() { return this.ensure().currentTime; }

  /** Start a note. Returns an id for noteOff. `when` is an audio-clock time (default: now). */
  noteOn(midi, o = {}) {
    const ctx = this.ensure(), t = Math.max(o.when ?? ctx.currentTime, ctx.currentTime);
    const vel = o.vel ?? 0.8, f = midiFreq(midi), level = vel * 0.2;
    const env = ctx.createGain(), rel = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = Math.min(9000, f * 7 + 1500);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + 0.004);
    // low notes ring longer than high notes; a held note slowly fades to 5 percent, like a real string
    env.gain.setTargetAtTime(level * 0.05, t + 0.004, clamp(1.4 - (midi - 48) * 0.012, 0.35, 1.6));
    lp.connect(env); env.connect(rel); rel.connect(this.out);
    const oscs = [];
    for (const [mult, amp] of PARTIALS) {
      if (f * mult > 12000) break;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = f * mult; osc.detune.value = (Math.random() - 0.5) * 4;
      g.gain.value = amp; osc.connect(g); g.connect(lp);
      osc.start(t); osc.stop(t + 9);
      oscs.push(osc);
    }
    const id = ++this.seq;
    this.voices.set(id, { midi, rel, oscs, t });
    while (this.voices.size > MAX_VOICES) this.noteOff(this.voices.keys().next().value);
    return id;
  }
  /** Release a note (a soft, quick fade). */
  noteOff(id, when) {
    const v = this.voices.get(id);
    if (!v) return;
    this.voices.delete(id);
    const ctx = this.ctx, t = Math.max(when ?? ctx.currentTime, ctx.currentTime);
    v.rel.gain.setTargetAtTime(0, t, 0.06);
    for (const o of v.oscs) try { o.stop(t + 0.5); } catch { /* already stopped */ }
  }
  /** A note that lasts `dur` seconds. */
  play(midi, dur = 0.6, o = {}) {
    const ctx = this.ensure(), when = Math.max(o.when ?? ctx.currentTime, ctx.currentTime);
    const id = this.noteOn(midi, { ...o, when });
    this.noteOff(id, when + dur);
    return id;
  }
  /** Several notes together (a chord). */
  playChord(midis, dur = 1.2, o = {}) { return midis.map(m => this.play(m, dur, o)); }
  stopAll() { for (const id of [...this.voices.keys()]) this.noteOff(id); }

  // ---------- drums, bass and a click (for the backing beat and the timing test) ----------
  kick(t) {
    const ctx = this.ensure(), o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.32);
  }
  snare(t) {
    const ctx = this.ensure(), src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise; bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8;
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp); bp.connect(g); g.connect(this.out); src.start(t); src.stop(t + 0.2);
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.frequency.value = 190; og.gain.setValueAtTime(0.3, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og); og.connect(this.out); o.start(t); o.stop(t + 0.12);
  }
  hat(t, vol = 0.18) {
    const ctx = this.ensure(), src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise; hp.type = "highpass"; hp.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(hp); hp.connect(g); g.connect(this.out); src.start(t); src.stop(t + 0.07);
  }
  bass(midi, t, dur = 0.45) {
    const ctx = this.ensure(), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = midiFreq(midi);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  }
  click(t, hi = false) {
    const ctx = this.ensure(), o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = hi ? 1500 : 1000;
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.06);
  }
}

// ---------- backing beat: drums and bass under a chord loop, 4/4, one chord per bar ----------
export class Backing {
  constructor(synth) {
    this.synth = synth; this.bpm = 80; this.chords = ["C", "G", "Am", "F"];
    this.running = false; this.onBeat = null; this.timer = null; this.next = 0; this.beat = 0;
  }
  setChords(list) { this.chords = list.length ? list : ["C"]; }
  /** which chord plays in this beat of the loop, and the beat within its bar (0 to 3) */
  at(beat) { return { chord: this.chords[Math.floor(beat / 4) % this.chords.length], inBar: beat % 4, bar: Math.floor(beat / 4) }; }
  /** Put the sounds of one beat on the audio clock. The live timer and the tests both call this. */
  scheduleBeat(t, beat) {
    const s = this.synth, { chord, inBar } = this.at(beat), spb = 60 / this.bpm;
    if (inBar === 0 || inBar === 2) s.kick(t);
    if (inBar === 1 || inBar === 3) s.snare(t);
    s.hat(t, 0.16); s.hat(t + spb / 2, 0.1);
    if (inBar === 0 || inBar === 2) { const b = bassNote(chord); if (b !== null) s.bass(b, t, spb * 1.6); }
  }
  start() {
    if (this.running) return;
    const ctx = this.synth.ensure();
    this.running = true; this.beat = 0; this.next = ctx.currentTime + 0.15;
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
  }
  pump() {
    const ctx = this.synth.ctx;
    while (this.next < ctx.currentTime + 0.15) {   // look ahead: the audio clock is exact, the JavaScript timer is not
      this.scheduleBeat(this.next, this.beat);
      const beat = this.beat, wait = Math.max(0, (this.next - ctx.currentTime) * 1000);
      if (this.onBeat) setTimeout(() => this.running && this.onBeat(this.at(beat), beat), wait);
      this.next += 60 / this.bpm; this.beat++;
    }
  }
  stop() { clearInterval(this.timer); this.timer = null; this.running = false; }
}

// ---------- the on-screen keyboard ----------
/** Make a keyboard strip inside `el`.
 *  opts: from (MIDI of the first key, must be a white key), whites (number of white keys), label ("solfege" | "letters" | "sargam" | "none"),
 *        onDown(midi), onUp(midi).
 *  Returns {press, release, setLabel, setHighlight, setRange, destroy, held}. Several fingers work at once (multi-touch),
 *  and sliding a finger from key to key plays each key. */
// computer keyboard: semitones above the first Do. Two rows give two octaves, with the black keys on the row above.
// `code` is the place of a key, so the layout is the same on a QWERTZ or AZERTY keyboard.
export const COMPUTER_KEYS = {
  KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
  KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23, KeyI: 24,
};
const keyCap = Object.fromEntries(Object.entries(COMPUTER_KEYS).map(([code, n]) => [n, code.slice(-1)]));

export function createKeyboard(el, opts = {}) {
  let from = opts.from ?? 60, whites = opts.whites ?? 8, label = opts.label ?? "solfege";
  const down = new Map();       // pointer id -> midi
  const lit = new Set();        // midi numbers shown as pressed
  const heard = new Set();      // keys that the app plays now: they look pressed
  const hl = new Map();         // midi -> css class (target, ok, bad)
  const root = document.createElement("div");
  root.className = "pk"; root.style.touchAction = "none";
  el.innerHTML = ""; el.appendChild(root);

  // every key from `from` up to the last white key (no black key after it: there is no white key to sit beside)
  const keysOf = () => { const out = []; let m = from, w = 0; while (w < whites) { out.push(m); if (!isBlack(m)) w++; m++; } return out; };
  function build() {
    root.innerHTML = "";
    const W = 100 / whites; let wi = 0;
    for (const m of keysOf()) {
      const k = document.createElement("div");
      k.dataset.m = m;
      if (isBlack(m)) {
        k.className = "pk-k pk-b"; k.style.left = `${wi * W - W * 0.3}%`; k.style.width = `${W * 0.6}%`;
      } else {
        k.className = "pk-k pk-w"; k.style.left = `${wi * W}%`; k.style.width = `${W}%`; wi++;
      }
      const t = document.createElement("span"); t.className = "pk-t"; k.appendChild(t);
      if (opts.keys && keyCap[m - from] !== undefined) { const c = document.createElement("kbd"); c.className = "pk-key"; c.textContent = keyCap[m - from]; k.appendChild(c); }
      root.appendChild(k);
    }
    paint();
  }
  function paint() {
    for (const k of root.children) {
      const m = +k.dataset.m;
      k.classList.toggle("on", lit.has(m) || heard.has(m));
      k.classList.remove("hl", "ok", "bad"); if (hl.has(m)) k.classList.add(hl.get(m));
      k.firstChild.textContent = noteName(m, label, false);
    }
  }
  const keyAt = (x, y) => { const e = document.elementFromPoint(x, y), k = e && e.closest && e.closest(".pk-k"); return k && root.contains(k) ? +k.dataset.m : null; };
  function press(m) { if (lit.has(m)) return; lit.add(m); paint(); opts.onDown && opts.onDown(m); }
  function release(m) { if (!lit.has(m)) return; lit.delete(m); paint(); opts.onUp && opts.onUp(m); }
  const onDown = e => {
    e.preventDefault();
    const m = keyAt(e.clientX, e.clientY); if (m === null) return;
    try { root.setPointerCapture(e.pointerId); } catch { /* not supported */ }
    down.set(e.pointerId, m); press(m);
  };
  const onMove = e => {
    if (!down.has(e.pointerId)) return;
    const m = keyAt(e.clientX, e.clientY), old = down.get(e.pointerId);
    if (m === null || m === old) return;
    down.set(e.pointerId, m);
    if (![...down.values()].includes(old)) release(old);   // another finger may still hold the old key
    press(m);
  };
  const onUp = e => {
    if (!down.has(e.pointerId)) return;
    const m = down.get(e.pointerId); down.delete(e.pointerId);
    if (![...down.values()].includes(m)) release(m);   // another finger may still hold the same key
  };
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("contextmenu", e => e.preventDefault());
  const typed = new Map();      // key code -> midi, while the computer key is held
  const keyDown = e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select")) return;
    const step = COMPUTER_KEYS[e.code];
    if (step === undefined || !root.offsetParent || !keysOf().includes(from + step)) return;
    e.preventDefault(); typed.set(e.code, from + step); press(from + step);
  };
  const keyUp = e => { if (typed.has(e.code)) { release(typed.get(e.code)); typed.delete(e.code); } };
  const letGo = () => { typed.forEach(release); typed.clear(); };   // the window lost focus: no key-up will come
  if (opts.keys) { addEventListener("keydown", keyDown); addEventListener("keyup", keyUp); addEventListener("blur", letGo); }
  build();

  return {
    press, release,
    get held() { return [...lit]; },
    setLabel(s) { label = s; paint(); },
    /** show a key as pressed while the app plays it (no sound, no onDown) */
    show(m, down) { if (down) heard.add(m); else heard.delete(m); paint(); },
    /** mark keys: setHighlight([60, 64, 67], "hl"); an empty list clears them */
    setHighlight(midis, cls = "hl") { for (const [m, c] of [...hl]) if (c === cls) hl.delete(m); for (const m of midis) hl.set(m, cls); paint(); },
    setRange(f, w = whites) { from = f; whites = w; for (const m of [...lit]) release(m); down.clear(); build(); },
    get range() { return { from, whites }; },
    destroy() {
      removeEventListener("keydown", keyDown); removeEventListener("keyup", keyUp); removeEventListener("blur", letGo);
      for (const m of [...lit]) release(m); root.remove();
    },
  };
}

