// Music helpers with no DOM and no audio: note names, chords, scales.
// Used by the piano keyboard now, and later by the staff drawing and the lessons.
// A note is a MIDI number: 60 = middle C (C4), 69 = A4 = 440 Hz.

// Names for the 12 notes of an octave, starting at C. Fixed Do: Do = C.
export const PC_LETTER = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
export const PC_SOLFEGE = ["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];
// Sargam with Sa = C. A flat note is "komal", the raised Ma is "tivra"; here they are written ♭ and ♯.
export const PC_SARGAM = ["Sa", "Re♭", "Re", "Ga♭", "Ga", "Ma", "Ma♯", "Pa", "Dha♭", "Dha", "Ni♭", "Ni"];
export const LABEL_STYLES = { solfege: PC_SOLFEGE, letters: PC_LETTER, sargam: PC_SARGAM };

const pc = m => ((m % 12) + 12) % 12;
export const isBlack = m => [1, 3, 6, 8, 10].includes(pc(m));
/** octave number: C4 = 60 is middle C */
export const octaveOf = m => Math.floor(m / 12) - 1;
export const midiFreq = m => 440 * 2 ** ((m - 69) / 12);

/** name of a note in a label style ("solfege" | "letters" | "sargam" | "none"); withOctave adds the octave number */
export function noteName(m, style = "solfege", withOctave = false) {
  const names = LABEL_STYLES[style];
  if (!names) return "";
  return names[pc(m)] + (withOctave ? octaveOf(m) : "");
}

const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C4", "F#3", "Bb2", "A" (octave defaults to 4) to a MIDI number; null when it is not a note */
export function parseNote(s, defaultOctave = 4) {
  const m = /^([A-Ga-g])([#♯b♭]?)(-?\d)?$/.exec(String(s).trim());
  if (!m) return null;
  const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
  const oct = m[3] === undefined ? defaultOctave : +m[3];
  return 12 * (oct + 1) + LETTER_PC[m[1].toUpperCase()] + acc;
}

// ---------- chords ----------
// quality -> semitones above the root
export const CHORD_TYPES = {
  "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], sus4: [0, 5, 7], sus2: [0, 2, 7],
};
/** "Am", "F#m", "G7", "Cmaj7" to {root: pitch class, type, name}; null when it is not a chord we know */
export function parseChord(s) {
  const m = /^([A-G])([#♯b♭]?)(maj7|m7|sus4|sus2|dim|m|7)?$/.exec(String(s).trim());
  if (!m) return null;
  const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
  const type = m[3] || "";
  return { root: pc(LETTER_PC[m[1]] + acc), type, name: m[1] + (acc > 0 ? "♯" : acc < 0 ? "♭" : "") + type };
}
/** The notes of a chord in root position. The root sits between G3 (55) and F#4 (66), so every chord is played near the middle of the keyboard. */
export function chordNotes(name, low = 55) {
  const c = parseChord(name);
  if (!c) return [];
  let root = low + pc(c.root - low);
  if (root > low + 11) root -= 12;
  return CHORD_TYPES[c.type].map(i => root + i);
}
/** "C G Am F" or "C | G | Am | F" to ["C","G","Am","F"]; an unknown chord is an error */
export function parseProgression(text) {
  const names = String(text).split(/[\s|,-]+/).filter(Boolean);
  const bad = names.find(n => !parseChord(n));
  if (bad) throw new Error(`Unknown chord: ${bad}`);
  return names;
}
/** the bass note of a chord: its root, in the octave from C2 (36) to B2 (47) */
export function bassNote(name) {
  const c = parseChord(name);
  return c ? 36 + c.root : null;
}

// ---------- scales ----------
export const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
export function scaleNotes(rootMidi, type = "major") {
  const s = SCALES[type];
  return s ? [...s.map(i => rootMidi + i), rootMidi + 12] : [];
}
