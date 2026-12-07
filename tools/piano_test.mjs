// Tests for the pure music helpers (app/js/notes.js). Run: node --test tools/piano_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { noteName, parseNote, midiFreq, isBlack, octaveOf, parseChord, chordNotes, parseProgression, bassNote, scaleNotes } from "../app/js/notes.js";

test("note names in every style", () => {
  assert.equal(noteName(60, "solfege"), "Do");
  assert.equal(noteName(61, "solfege"), "Do♯");
  assert.equal(noteName(67, "solfege"), "Sol");
  assert.equal(noteName(71, "solfege"), "Si");
  assert.equal(noteName(62, "letters"), "D");
  assert.equal(noteName(64, "sargam"), "Ga");
  assert.equal(noteName(60, "solfege", true), "Do4");
  assert.equal(noteName(59, "letters", true), "B3");
  assert.equal(noteName(60, "none"), "");
});
test("black keys and octaves", () => {
  assert.deepEqual([60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71].map(isBlack), [false, true, false, true, false, false, true, false, true, false, true, false]);
  assert.equal(octaveOf(60), 4); assert.equal(octaveOf(59), 3); assert.equal(octaveOf(72), 5);
});
test("parse notes and frequencies", () => {
  assert.equal(parseNote("C4"), 60); assert.equal(parseNote("A4"), 69); assert.equal(parseNote("F#3"), 54);
  assert.equal(parseNote("Bb2"), 46); assert.equal(parseNote("C"), 60); assert.equal(parseNote("H4"), null);
  assert.equal(midiFreq(69), 440); assert.ok(Math.abs(midiFreq(60) - 261.6256) < 0.001);
});
test("chords in root position, near the middle", () => {
  assert.deepEqual(chordNotes("C"), [60, 64, 67]);
  assert.deepEqual(chordNotes("G"), [55, 59, 62]);
  assert.deepEqual(chordNotes("F"), [65, 69, 72]);
  assert.deepEqual(chordNotes("Am"), [57, 60, 64]);
  assert.deepEqual(chordNotes("F#m"), [66, 69, 73]);
  assert.deepEqual(chordNotes("G7"), [55, 59, 62, 65]);
  assert.deepEqual(chordNotes("Cmaj7"), [60, 64, 67, 71]);
  assert.deepEqual(chordNotes("Xm"), []);
  for (const r of ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"]) { const root = chordNotes(r)[0]; assert.ok(root >= 55 && root <= 66, r); }
});
test("parse chords and progressions", () => {
  assert.deepEqual(parseChord("Cmaj7"), { root: 0, type: "maj7", name: "Cmaj7" });
  assert.deepEqual(parseChord("Cm7"), { root: 0, type: "m7", name: "Cm7" });
  assert.equal(parseChord("F#m").name, "F♯m"); assert.equal(parseChord("H"), null);
  assert.deepEqual(parseProgression("C G Am F"), ["C", "G", "Am", "F"]);
  assert.deepEqual(parseProgression("A | F#m | D | E"), ["A", "F#m", "D", "E"]);
  assert.throws(() => parseProgression("C Xm"), /Unknown chord: Xm/);
});
test("bass note and scales", () => {
  assert.equal(bassNote("C"), 36); assert.equal(bassNote("G"), 43); assert.equal(bassNote("Q"), null);
  assert.deepEqual(scaleNotes(60), [60, 62, 64, 65, 67, 69, 71, 72]);
  assert.deepEqual(scaleNotes(57, "minor"), [57, 59, 60, 62, 64, 65, 67, 69]);
});

// ---------- the course (app/js/music.js) ----------
import { readFileSync } from "node:fs";
import * as M from "../app/js/music.js";
import { mergeStates } from "../app/js/merge.js";

const content = JSON.parse(readFileSync(new URL("../app/data/piano.json", import.meta.url), "utf8"));

test("a note name matches any octave, a note with a number only that key", () => {
  assert.ok(M.noteMatches("C", 60)); assert.ok(M.noteMatches("C", 72)); assert.ok(!M.noteMatches("C", 62));
  assert.ok(M.noteMatches("C5", 72)); assert.ok(!M.noteMatches("C5", 60));
});
test("tap timing: one tap counts for one beat", () => {
  assert.equal(M.tapHits([1, 2, 3], [1.1, 2.2, 3.5]), 2);
  assert.equal(M.tapHits([1, 1.2], [1.1]), 1);
  assert.equal(M.tapHits([1, 2], []), 0);
});
test("a chord counts only when every note is in the window", () => {
  const play = t => [60, 64, 67].map(midi => ({ midi, t }));
  assert.ok(M.chordInTime("C", play(10), 10, 1));
  assert.ok(M.chordInTime("C", play(9.6), 10, 1));
  assert.ok(!M.chordInTime("C", play(9.4), 10, 1));
  assert.ok(!M.chordInTime("C", play(12.1), 10, 1));
  assert.ok(!M.chordInTime("C", play(10).slice(0, 2), 10, 1));
});
test("lessons unlock in order, a low score does not pass", () => {
  const m = M.ensureMusic({}), [a, b] = content.lessons;
  assert.ok(M.unlocked(m, content, a.id)); assert.ok(!M.unlocked(m, content, b.id));
  assert.equal(M.finishLesson(m, a, 0.4), false); assert.equal(M.nextLesson(m, content).id, a.id);
  assert.equal(M.finishLesson(m, a, 0.8), true); assert.equal(M.nextLesson(m, content).id, b.id);
});
test("review items come back the next day and move later when right", () => {
  const m = M.ensureMusic({}), lesson = content.lessons[1];
  M.finishLesson(m, lesson, 1, new Set(), "2026-01-01");
  assert.deepEqual(M.dueItems(m, "2026-01-01"), []);
  const ids = M.dueItems(m, "2026-01-02");
  assert.ok(ids.includes("find:C"));
  M.gradeItem(m, "find:C", true, "2026-01-02"); assert.ok(m.items["find:C"].due > "2026-01-03");
  M.gradeItem(m, "find:C", false, "2026-01-10"); assert.equal(m.items["find:C"].due, "2026-01-11");
});
test("merge keeps lessons from both devices and the latest review", () => {
  const mk = (updated, done, last) => ({ updated, music: { done: { [done]: {} }, items: { "find:C": { last } }, set: {} } });
  const m = mergeStates(mk(2, "s1l1", "2026-01-01"), mk(1, "s1l2", "2026-01-05")).music;
  assert.deepEqual(Object.keys(m.done).sort(), ["s1l1", "s1l2"]);
  assert.equal(m.items["find:C"].last, "2026-01-05");
});
test("ear questions light a few keys that hold the answer", () => {
  assert.deepEqual(M.earChoices("C"), ["C", "G"]);
  assert.deepEqual(M.earChoices("E"), ["C", "E", "G"]);
  assert.deepEqual(M.earChoices("A"), ["C", "G", "A"]);
  for (const s of content.lessons.flatMap(l => l.steps).filter(s => s.t === "hear")) assert.ok(s.choices.includes(s.note) && s.choices.length <= 3);
});
