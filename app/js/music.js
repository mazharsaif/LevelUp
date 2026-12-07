// Piano course: progress, review dates and grading. No DOM and no audio, so tools/piano_test.mjs can test it.
// Design: docs/music/piano-plan.md. State lives in S.music = {items, done, set}.
//   items: id -> {ivl, ef, reps, lapses, due, last}   (a note or chord the learner has met)
//   done:  lesson id -> {date, score}
import { today, addDays, nextIvl } from "./store.js";
import { parseNote, parseChord, chordNotes, noteName } from "./notes.js";

export const GOAL_MIN = 15, REVIEW_SIZE = 10, PASS = 0.6;
const REVIEWED = ["find", "name", "hear", "chord", "quality"];

export function ensureMusic(S) {
  const m = S.music || (S.music = {});
  m.items = m.items || {}; m.done = m.done || {};
  m.set = { labels: "solfege", ...(m.set || {}) };
  return m;
}

export const pcOf = m => ((m % 12) + 12) % 12;
const hasOctave = s => /\d$/.test(s);
/** is the tapped key the asked note? "C" is any Do, "C5" is only that Do */
export const noteMatches = (asked, midi) => (hasOctave(asked) ? parseNote(asked) === midi : pcOf(parseNote(asked)) === pcOf(midi));
export const noteLabel = (asked, style) => noteName(parseNote(asked), style === "none" ? "solfege" : style, hasOctave(asked));
export const chordPcs = name => chordNotes(name).map(pcOf);
export const chordTitle = name => parseChord(name).name;
export const isMinor = name => parseChord(name).type === "m";

// ---------- ear training ----------
// A beginner cannot pick one note from a whole keyboard. Ear questions light only a few keys, and a miss costs no score.
export const isEar = step => step.t === "hear" || step.t === "echo";
/** the lit keys when a review asks for a note: Do and Sol as fixed points, plus the note itself */
export const earChoices = note => [...new Set(["C", note, "G"])].sort((a, b) => parseNote(a) - parseNote(b));

// ---------- review items ----------
/** the review item of a lesson step, or null for steps that are not reviewed */
export function itemOf(step) {
  if (!REVIEWED.includes(step.t)) return null;
  return `${step.t}:${step.note ? step.note.replace(/\d$/, "") : step.chord}`;
}
/** the question that reviews an item (always without help) */
export function stepOf(id) {
  const [t, x] = id.split(":");
  return t === "chord" || t === "quality" ? { t, chord: x } : { t, note: x };
}
export function dueItems(m, d = today()) {
  return Object.keys(m.items).filter(id => m.items[id].due <= d).sort((a, b) => m.items[a].due.localeCompare(m.items[b].due));
}
export function gradeItem(m, id, right, d = today()) {
  const s = m.items[id] || (m.items[id] = { ivl: 0, ef: 2.5, reps: 0, lapses: 0, due: d });
  const ivl = Math.min(365, nextIvl(s, right ? 3 : 1));
  if (right) s.reps++;
  else { s.reps = 0; s.lapses++; s.ef = Math.max(1.3, s.ef - 0.2); }
  Object.assign(s, { ivl, due: addDays(d, ivl), last: d });
}
/** a finished lesson: mark it, and schedule its new items. `missed` = item ids answered wrong at the first try. */
export function finishLesson(m, lesson, score, missed = new Set(), d = today()) {
  if (score < PASS) return false;
  const best = Math.max(score, (m.done[lesson.id] || {}).score || 0);
  m.done[lesson.id] = { date: (m.done[lesson.id] || {}).date || d, score: best };
  for (const step of lesson.steps) {
    const id = itemOf(step);
    if (id && !m.items[id]) m.items[id] = { ivl: 1, ef: 2.5, reps: 0, lapses: missed.has(id) ? 1 : 0, due: addDays(d, 1), last: d };
  }
  return true;
}
export const nextLesson = (m, content) => content.lessons.find(l => !m.done[l.id]) || null;
export const unlocked = (m, content, id) => !!m.done[id] || (nextLesson(m, content) || {}).id === id;

// ---------- practice time (S.time[date] = [seconds in the app, seconds on exercise screens]) ----------
export const practiceMin = (S, d = today()) => Math.floor((((S.time || {})[d] || [0, 0])[1]) / 60);
export function practiceStreak(S, d = today()) {
  let n = 0, day = practiceMin(S, d) >= GOAL_MIN ? d : addDays(d, -1);   // today may still be in progress
  while (practiceMin(S, day) >= GOAL_MIN) { n++; day = addDays(day, -1); }
  return n;
}

// ---------- timing (seconds on the audio clock) ----------
export const TAP_WINDOW = 0.22;
/** how many beats got a tap close enough. One tap counts for one beat only. */
export function tapHits(beats, taps, window = TAP_WINDOW) {
  const free = [...taps];
  return beats.filter(b => {
    const i = free.findIndex(t => Math.abs(t - b) <= window);
    if (i >= 0) free.splice(i, 1);
    return i >= 0;
  }).length;
}
/** was the chord played for the bar that starts at `start`? Every note of the chord, from half a beat early to two beats late. */
export function chordInTime(name, presses, start, spb) {
  const got = new Set(presses.filter(p => p.t >= start - spb * 0.5 && p.t <= start + spb * 2).map(p => pcOf(p.midi)));
  return chordPcs(name).every(pc => got.has(pc));
}
