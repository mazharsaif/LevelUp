// Word-by-word gloss for the translator (feedback taha-08c6, option A: a token trie).
// The trie holds the course's words, phrases and example sentences. A typed text is cut into known pieces,
// longest piece first. This is a gloss, not a translation: word order and grammar are not changed.
// Pure code (no DOM, no store), so it runs in node tests.

export const newTrie = () => ({ c: new Map(), r: null });

/** add one key (a list of normalised tokens) that points at `ref` */
export function addKey(trie, keys, ref) {
  if (!keys.length) return;
  let n = trie;
  for (const k of keys) {
    let m = n.c.get(k);
    if (!m) n.c.set(k, (m = newTrie()));
    n = m;
  }
  (n.r || (n.r = [])).push(ref);
}

/**
 * Cut `tokens` ([{t: shown text, k: key}]) into pieces.
 * Returns [{text, ref, form}]: `ref` is null when nothing matches; `form` is "guess" when the piece
 * matched only after its ending was removed (a form of a known word).
 * `stems(key)` lists base-form keys to try for one unknown token.
 */
export function glossTokens(trie, tokens, stems) {
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    let n = trie, best = null;
    for (let j = i; j < tokens.length; j++) {
      n = n.c.get(tokens[j].k);
      if (!n) break;
      if (n.r) best = { len: j - i + 1, ref: n.r[0] };
    }
    if (best) {
      out.push({ text: tokens.slice(i, i + best.len).map(x => x.t).join(" "), ref: best.ref, form: null });
      i += best.len;
      continue;
    }
    const tok = tokens[i];
    let found = null;
    for (const s of stems ? stems(tok.k) : []) {
      const m = trie.c.get(s);
      if (m && m.r) { found = m.r[0]; break; }
    }
    out.push({ text: tok.t, ref: found, form: found ? "guess" : null });
    i++;
  }
  return out;
}

const DE_END = ["en", "es", "er", "em", "st", "e", "n", "s", "t"];
const FR_END = ["aient", "ons", "ez", "ent", "es", "e", "s", "x"];
const EN_END = ["ing", "ed", "es", "s"];

/** possible base forms of an unknown word, as keys (endings removed, infinitive endings added) */
export function stemKeys(k, code, toEn) {
  const out = [];
  const add = s => { if (s.length >= 2 && s !== k && !out.includes(s)) out.push(s); };
  if (!toEn) {   // English text: plural, -ing, -ed
    if (k.endsWith("ies")) add(k.slice(0, -3) + "y");
    for (const e of EN_END) if (k.endsWith(e) && k.length - e.length >= 3) { const b = k.slice(0, -e.length); add(b); add(b + "e"); }
    return out;
  }
  const ends = code === "fr" ? FR_END : code === "de" ? DE_END : [];
  for (const e of ends) {
    if (!k.endsWith(e) || k.length - e.length < 2) continue;
    const b = k.slice(0, -e.length);
    add(b);
    add(b + (code === "fr" ? "er" : "en"));
    if (code === "de") add(b + "e");
  }
  return out;
}
