// Aura + rank emblem. There is no character: the learner's rank letter (E → D → C → B → A → S) is the emblem.
// The aura belongs to the rank you are in (12-05, design D, feedback from the owner: the old purple aura grew too slowly):
// inside each rank it fills from 0 to 1 in that rank's own colour, and starts again at the next rank in the new colour.
// A faint trace of the previous rank's colour stays at the bottom of the screen.
export const RANK_COLOR = { E: "#8a9bb5", D: "#57e3a0", C: "#ff9f43", B: "#b48cff", A: "#ff6b8a", S: "#ffe066" };

/** rank, progress through it (0 → 1), the next rank's first level, and the colours of this and the previous rank */
export function auraInfo(lv) {
  const i = stageFor(lv), cur = STAGES[i], nx = STAGES[i + 1];
  return { r: cur.r, p: nx ? Math.max(0, Math.min(1, (lv - cur.min) / (nx.min - cur.min))) : 1, nextAt: nx ? nx.min : null,
    col: RANK_COLOR[cur.r], prev: i > 0 ? RANK_COLOR[STAGES[i - 1].r] : "transparent" };
}
export const aura = lv => auraInfo(lv).p;
/** the highest glow strength (owner, 12-07: 75%). It scales the glow and the particles, not the colour or the progress. */
export const GLOW = 0.75;

export function applyAura(lv) {
  const o = auraInfo(lv), st = document.body.style;
  st.setProperty("--aura", o.p.toFixed(3));
  st.setProperty("--rk", o.col);
  st.setProperty("--rkp", o.prev);
  st.setProperty("--k", GLOW);
  particles(o.p * GLOW);
}

// Particles in the rank's colour: a few at the start of a rank, more as it fills.
// Drawn on a click-through layer above the content so they are actually visible.
let fxCount = -1;
function particles(a) {
  let fx = document.getElementById("aura-fx");
  if (!fx) { fx = document.createElement("div"); fx.id = "aura-fx"; fx.setAttribute("aria-hidden", "true"); document.body.appendChild(fx); }
  const n = a < 0.05 ? 0 : 2 + Math.round(a * 10);
  fx.style.setProperty("--a", a.toFixed(3));
  if (n === fxCount) return;
  fxCount = n;
  let h = "";
  for (let i = 0; i < n; i++) {
    const r = (k) => { const x = Math.sin((i + 1) * 12.9898 * (k + 1)) * 43758.5453; return x - Math.floor(x); }; // stable pseudo-random
    const size = 3 + r(1) * 6 * (0.6 + a * 0.6);
    const dur = 9 + r(2) * 10;
    const op = (0.35 + r(3) * 0.5) * (0.5 + a * 0.5);
    h += `<span class="pt" style="left:${(r(0) * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;--o:${op.toFixed(2)};--dx:${((r(4) - 0.5) * 80).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(r(5) * dur).toFixed(1)}s"></span>`;
  }
  fx.innerHTML = h;
}

export const AURA_NAMES = ["Faint", "Awakening", "Rising", "Strong", "Overflowing", "Sovereign"]; // one per rank, E → S
export const auraName = lv => AURA_NAMES[stageFor(lv)];

// Ranks by level: E 1, D 10, C 25, B 45, A 70, S 95+ (matches rank() in store.js, which works on A1 %)
export const STAGES = [{ r: "E", min: 1 }, { r: "D", min: 10 }, { r: "C", min: 25 }, { r: "B", min: 45 }, { r: "A", min: 70 }, { r: "S", min: 95 }];
export const stageFor = lv => { let s = 0; STAGES.forEach((x, i) => { if (lv >= x.min) s = i; }); return s; };

// The rank letter in its frame, with a purple aura behind it that grows with the level (--a 0 → 1).
// size: "big" (Status card, level-up screen) or "sm" (top bar). r defaults to the rank for that level.
export function rankEmblem(lv, size = "big", r = STAGES[stageFor(lv)].r, pOverride = null) {
  return `<div class="emblem ${size}" style="--a:${((pOverride ?? aura(lv)) * GLOW).toFixed(3)};--rc:${RANK_COLOR[r]}"><div class="halo"></div><div class="rank ${r}">${r}</div></div>`;
}
