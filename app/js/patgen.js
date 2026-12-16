// The pattern questions of the course that is open: one file for each language (patgen-de.js, patgen-fr.js).
// No DOM and no app state in those files, so node can test them: node tools/patterns_test.mjs
import * as de from "./patgen-de.js";
import * as fr from "./patgen-fr.js";
import { L } from "./lang.js";

const now = () => ({ de, fr }[L.code] || de);
export const make = (...a) => now().make(...a);
export const genderClue = w => now().genderClue(w);
/** [[word, English cousin, rule]] */
export const cousins = () => now().COUSINS;
/** [[word, meaning, trap, the right word for the trap]] */
export const falseFriends = () => now().FALSE_FRIENDS;
