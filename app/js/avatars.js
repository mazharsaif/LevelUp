// Party avatars: hand-built SVG characters (feedback 12-02: the emoji avatars looked bad).
// An avatar = one character (id) on a colour disc, inside a rank frame (iron at E up to gold at S). Art is drawn on a 64x64 grid.
// avatarSvg(id, { color, rank, size, letter, bare }) returns an inline <svg> string.

const SK = "#f1c8a0", SKD = "#d9a77c", INK = "#1b1f2a", STEEL = "#aeb7c4", STEELD = "#7d8a9a";
const eyes = (y = 35, c = INK) => `<circle cx="27" cy="${y}" r="1.7" fill="${c}"/><circle cx="37" cy="${y}" r="1.7" fill="${c}"/>`;
const body = c => `<path d="M7 64 Q9 49 32 47 Q55 49 57 64Z" fill="${c}"/><rect x="28" y="41" width="8" height="9" fill="${SKD}"/>`;
const head = `<ellipse cx="32" cy="33" rx="12" ry="13" fill="${SK}"/>`;
const smile = `<path d="M28 41 Q32 44 36 41" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;

export const AV_CLASSES = ["fighter", "mage", "assassin", "tank", "healer", "archer"];
export const AV_ANIMALS = ["dragon", "wolf", "eagle", "fox", "tiger", "lion", "owl", "bear"];
export const AV_SYMBOLS = ["moon", "bolt", "flame", "crown", "skull", "clover"];
export const AV_IDS = [...AV_CLASSES, ...AV_ANIMALS, ...AV_SYMBOLS];
export const AV_NAMES = { fighter: "Fighter", mage: "Mage", assassin: "Assassin", tank: "Tank", healer: "Healer", archer: "Archer",
  dragon: "Dragon", wolf: "Wolf", eagle: "Eagle", fox: "Fox", tiger: "Tiger", lion: "Lion", owl: "Owl", bear: "Bear",
  moon: "Moon", bolt: "Bolt", flame: "Flame", crown: "Crown", skull: "Skull", clover: "Clover" };

const ART = {
  fighter: `<g transform="rotate(32 53 30)"><rect x="51.5" y="6" width="3" height="28" rx="1" fill="#e4e9f1"/><rect x="48" y="33" width="10" height="3" rx="1" fill="#c9962b"/><rect x="51.5" y="36" width="3" height="8" fill="#7a4a21"/></g>
    ${body("#8d98a8")}<path d="M22 56 L32 50 L42 56" stroke="#d1383d" stroke-width="3" fill="none"/>${head}${eyes(36)}${smile}
    <path d="M19.5 34 V29 Q19.5 14 32 14 Q44.5 14 44.5 29 V34 H40 V31 H24 V34Z" fill="${STEEL}"/><rect x="30.5" y="26" width="3" height="11" fill="${STEELD}"/>
    <path d="M28.5 14.5 Q32 1 35.5 14.5Z" fill="#d1383d"/>`,
  mage: `${body("#5b3fb5")}<path d="M25 49 L32 56 L39 49" fill="#fff" opacity=".85"/>${head}${eyes(37)}${smile}
    <path d="M26 41 Q32 56 38 41 Q32 46 26 41Z" fill="#f2f2f6"/>
    <path d="M14 30 Q32 22 50 30 L38 4 Q34 -1 29 6Z" fill="#6c4fd0"/><path d="M14 30 Q32 25 50 30 L49 33 Q32 28 15 33Z" fill="#c9962b"/>
    <path d="M32 11 l1.8 3.7 4 .5 -3 2.8 .8 4 -3.6 -2 -3.6 2 .8 -4 -3 -2.8 4 -.5Z" fill="#ffd84d"/>`,
  assassin: `${body("#2a2f3d")}<path d="M20 52 L32 47 L44 52 L40 60 L32 54 L24 60Z" fill="#d1383d"/>
    <path d="M17 36 Q15 14 32 13 Q49 14 47 36 Q47 47 32 49 Q17 47 17 36Z" fill="#232838"/>
    <path d="M22 31 Q32 27 42 31 L42 37 Q32 40 22 37Z" fill="${SK}"/><path d="M20 38 Q32 44 44 38 L44 46 Q32 51 20 46Z" fill="#232838"/>
    <circle cx="27.5" cy="34" r="2" fill="#fff"/><circle cx="36.5" cy="34" r="2" fill="#fff"/><circle cx="28" cy="34" r="1" fill="#d1383d"/><circle cx="36" cy="34" r="1" fill="#d1383d"/>
    <path d="M26 31 L30 32.5 M38 31 L34 32.5" stroke="${INK}" stroke-width="1.4"/>`,
  tank: `${body("#4a6fa5")}<path d="M10 42 H30 V56 Q30 63 20 66 Q10 63 10 56Z" fill="#3b82f6" stroke="#e4e9f1" stroke-width="2"/><path d="M20 46 V62 M13 53 H27" stroke="#e4e9f1" stroke-width="2"/>
    ${head}${eyes(36)}${smile}<path d="M18.5 35 V28 Q18.5 12 32 12 Q45.5 12 45.5 28 V35 H41 V29 H23 V35Z" fill="${STEEL}"/><path d="M18.5 28 Q32 21 45.5 28" stroke="${STEELD}" stroke-width="1.6" fill="none"/>
    <rect x="30.5" y="24" width="3" height="13" fill="${STEELD}"/><circle cx="32" cy="12" r="2.4" fill="#c9962b"/>`,
  healer: `${body("#f3efe6")}<path d="M32 50 v9 M27.5 54.5 h9" stroke="#2fb36b" stroke-width="3" stroke-linecap="round"/>
    <path d="M15 40 Q13 13 32 12 Q51 13 49 40 Q42 36 32 36 Q22 36 15 40Z" fill="#f3efe6"/>${head}
    <path d="M20 29 Q32 18 44 29 Q32 25 20 29Z" fill="#f3efe6"/>${eyes(35)}${smile}
    <ellipse cx="32" cy="9" rx="10" ry="3" fill="none" stroke="#ffd84d" stroke-width="2.4"/>`,
  archer: `<path d="M50 8 Q64 32 50 56" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 8 L50 56" stroke="#e4e9f1" stroke-width="1"/>
    ${body("#3d7a4a")}${head}${eyes(36)}${smile}
    <path d="M16 38 Q12 12 32 11 Q52 12 48 38 Q46 30 40 26 Q32 20 24 26 Q18 30 16 38Z" fill="#3d7a4a"/><path d="M40 12 Q52 3 56 8 Q48 8 44 16Z" fill="#d1383d"/>`,

  dragon: `<path d="M14 24 L9 8 L22 18Z M50 24 L55 8 L42 18Z" fill="#e8d9a8"/><path d="M26 14 L32 5 L38 14Z" fill="#1f7a4a"/>
    <path d="M12 34 Q12 12 32 12 Q52 12 52 34 Q52 52 32 56 Q12 52 12 34Z" fill="#2fb36b"/>
    <path d="M20 40 Q32 34 44 40 Q44 54 32 56 Q20 54 20 40Z" fill="#7fe0a8"/><circle cx="27" cy="46" r="1.6" fill="#1f7a4a"/><circle cx="37" cy="46" r="1.6" fill="#1f7a4a"/>
    <path d="M18 29 Q25 24 29 30 Q23 33 18 29Z M46 29 Q39 24 35 30 Q41 33 46 29Z" fill="#ffd84d"/><path d="M22 29 l2 2 M42 29 l-2 2" stroke="${INK}" stroke-width="1.6"/>`,
  wolf: `<path d="M13 30 L12 6 L28 17Z M51 30 L52 6 L36 17Z" fill="#6b7482"/><path d="M16 24 L16 12 L24 18Z M48 24 L48 12 L40 18Z" fill="#c78a8a"/>
    <path d="M12 34 Q12 14 32 14 Q52 14 52 34 Q50 52 32 58 Q14 52 12 34Z" fill="#8a94a3"/><path d="M21 42 Q32 33 43 42 Q40 56 32 58 Q24 56 21 42Z" fill="#e9edf2"/>
    <ellipse cx="32" cy="45" rx="4.2" ry="3" fill="${INK}"/><path d="M32 48 V52 M28 53 Q32 55 36 53" stroke="${INK}" stroke-width="1.3" fill="none"/>
    <path d="M18 31 Q25 27 28 32 Q23 35 18 31Z M46 31 Q39 27 36 32 Q41 35 46 31Z" fill="#ffd84d"/><circle cx="25" cy="31.5" r="1.2" fill="${INK}"/><circle cx="39" cy="31.5" r="1.2" fill="${INK}"/>`,
  eagle: `<path d="M8 64 Q10 46 32 44 Q54 46 56 64Z" fill="#7a4a21"/><path d="M20 50 Q32 58 44 50" stroke="#a8743a" stroke-width="2" fill="none"/>
    <path d="M14 34 Q14 11 32 11 Q50 11 50 34 Q48 46 32 48 Q16 46 14 34Z" fill="#f4f1ea"/>
    <path d="M23 36 Q32 33 41 36 L32 56 Z" fill="#ffc23d"/><path d="M23 36 Q32 33 41 36 Q32 41 23 36Z" fill="#e0a020"/>
    <circle cx="25" cy="29" r="3.2" fill="#fff"/><circle cx="39" cy="29" r="3.2" fill="#fff"/><circle cx="25.5" cy="29.5" r="1.8" fill="${INK}"/><circle cx="38.5" cy="29.5" r="1.8" fill="${INK}"/>
    <path d="M18 24 L29 28 M46 24 L35 28" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  fox: `<path d="M12 32 L11 6 L28 18Z M52 32 L53 6 L36 18Z" fill="#e8742a"/><path d="M15 24 L15 12 L23 18Z M49 24 L49 12 L41 18Z" fill="${INK}"/>
    <path d="M10 34 Q10 16 32 16 Q54 16 54 34 Q50 50 32 58 Q14 50 10 34Z" fill="#f08a3c"/>
    <path d="M10 36 Q22 34 32 46 Q42 34 54 36 Q50 50 32 58 Q14 50 10 36Z" fill="#fff6ea"/>
    <ellipse cx="32" cy="48" rx="3.6" ry="2.8" fill="${INK}"/><circle cx="23" cy="34" r="2" fill="${INK}"/><circle cx="41" cy="34" r="2" fill="${INK}"/>`,
  tiger: `<circle cx="14" cy="16" r="7" fill="#f0a030"/><circle cx="50" cy="16" r="7" fill="#f0a030"/><circle cx="14" cy="16" r="3.5" fill="#fff6ea"/><circle cx="50" cy="16" r="3.5" fill="#fff6ea"/>
    <path d="M10 34 Q10 12 32 12 Q54 12 54 34 Q54 54 32 58 Q10 54 10 34Z" fill="#f0a030"/>
    <path d="M32 12 V22 M24 13 L26 22 M40 13 L38 22 M10 32 H19 M10 40 L18 38 M54 32 H45 M54 40 L46 38" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="32" cy="46" rx="11" ry="9" fill="#fff6ea"/><path d="M28 42 H36 L32 47Z" fill="#e0607a"/><path d="M32 47 V51 M27 52 Q32 55 37 52" stroke="${INK}" stroke-width="1.3" fill="none"/>
    <circle cx="24" cy="32" r="2.2" fill="${INK}"/><circle cx="40" cy="32" r="2.2" fill="${INK}"/>`,
  lion: `<circle cx="32" cy="34" r="29" fill="#b8651c"/><circle cx="32" cy="34" r="23" fill="#d98a2b"/>
    <circle cx="16" cy="18" r="5" fill="#f0b45a"/><circle cx="48" cy="18" r="5" fill="#f0b45a"/>
    <ellipse cx="32" cy="35" rx="15" ry="17" fill="#f6c878"/><ellipse cx="32" cy="45" rx="9" ry="7" fill="#fff0d6"/>
    <path d="M28 40 H36 L32 45Z" fill="#7a3a1a"/><path d="M32 45 V49 M27 50 Q32 53 37 50" stroke="#7a3a1a" stroke-width="1.3" fill="none"/>
    <circle cx="25" cy="32" r="2" fill="${INK}"/><circle cx="39" cy="32" r="2" fill="${INK}"/>`,
  owl: `<path d="M12 28 L16 8 L28 18Z M52 28 L48 8 L36 18Z" fill="#6d4c2f"/>
    <path d="M10 34 Q10 12 32 12 Q54 12 54 34 Q54 56 32 58 Q10 56 10 34Z" fill="#8a6a45"/><path d="M18 50 Q32 62 46 50 Q32 56 18 50Z" fill="#d8c7a8"/>
    <circle cx="23" cy="33" r="10" fill="#f6ecd2"/><circle cx="41" cy="33" r="10" fill="#f6ecd2"/><circle cx="23" cy="33" r="5.5" fill="#ffc23d"/><circle cx="41" cy="33" r="5.5" fill="#ffc23d"/>
    <circle cx="23" cy="33" r="2.8" fill="${INK}"/><circle cx="41" cy="33" r="2.8" fill="${INK}"/><path d="M28 40 H36 L32 49Z" fill="#e0a020"/>`,
  bear: `<circle cx="13" cy="17" r="8" fill="#6b4423"/><circle cx="51" cy="17" r="8" fill="#6b4423"/><circle cx="13" cy="17" r="4" fill="#c79a6a"/><circle cx="51" cy="17" r="4" fill="#c79a6a"/>
    <path d="M9 36 Q9 12 32 12 Q55 12 55 36 Q55 56 32 58 Q9 56 9 36Z" fill="#8a5a2e"/><ellipse cx="32" cy="45" rx="12" ry="10" fill="#d8b488"/>
    <ellipse cx="32" cy="41" rx="4.6" ry="3.4" fill="${INK}"/><path d="M32 44 V49 M27 50 Q32 54 37 50" stroke="${INK}" stroke-width="1.4" fill="none"/>
    <circle cx="23" cy="31" r="2.4" fill="${INK}"/><circle cx="41" cy="31" r="2.4" fill="${INK}"/>`,

  moon: `<circle cx="32" cy="32" r="18" fill="#ffe27a"/><circle cx="40" cy="26" r="16" fill="#1d2440"/><circle cx="46" cy="42" r="1.8" fill="#fff"/><circle cx="50" cy="20" r="1.4" fill="#fff"/><circle cx="14" cy="14" r="1.5" fill="#fff"/><circle cx="52" cy="34" r="1" fill="#fff"/>`,
  bolt: `<path d="M37 5 L16 36 H29 L24 59 L48 25 H34Z" fill="#ffd84d" stroke="#e0a020" stroke-width="2" stroke-linejoin="round"/><path d="M36 11 L23 33 H31" stroke="#fff6c2" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  flame: `<path d="M32 4 Q42 18 46 28 Q52 40 44 51 Q38 59 32 59 Q22 59 17 50 Q12 40 20 28 Q22 36 27 36 Q24 20 32 4Z" fill="#f2561d"/><path d="M33 26 Q40 36 41 44 Q42 55 32 56 Q23 56 23 47 Q23 40 33 26Z" fill="#ffa733"/><path d="M33 40 Q38 46 36 52 Q34 56 31 55 Q27 53 29 47 Q31 44 33 40Z" fill="#ffe27a"/>`,
  crown: `<path d="M10 46 L8 20 L22 32 L32 14 L42 32 L56 20 L54 46Z" fill="#f5b700" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="46" width="44" height="8" rx="2" fill="#e0a020"/><circle cx="8" cy="19" r="3.2" fill="#ff5a7a"/><circle cx="32" cy="12" r="3.4" fill="#4aa8ff"/><circle cx="56" cy="19" r="3.2" fill="#2fe08a"/><circle cx="32" cy="38" r="3.2" fill="#ff5a7a"/>`,
  skull: `<path d="M12 30 Q12 8 32 8 Q52 8 52 30 Q52 40 45 44 V54 H19 V44 Q12 40 12 30Z" fill="#eef0f4"/><ellipse cx="23" cy="31" rx="6" ry="6.6" fill="${INK}"/><ellipse cx="41" cy="31" rx="6" ry="6.6" fill="${INK}"/><path d="M32 38 L28.5 46 H35.5Z" fill="${INK}"/><path d="M26 54 V47 M32 54 V49 M38 54 V47" stroke="${INK}" stroke-width="1.8"/><circle cx="23" cy="31" r="2" fill="#d1383d"/><circle cx="41" cy="31" r="2" fill="#d1383d"/>`,
  clover: `<g fill="#2fb36b"><path d="M32 30 C20 28 18 12 29 12 C36 12 34 24 32 30Z"/><path d="M32 30 C34 18 46 16 48 24 C50 32 38 32 32 30Z"/><path d="M32 30 C44 32 46 48 35 48 C28 48 30 36 32 30Z"/><path d="M32 30 C30 42 18 44 16 36 C14 28 26 28 32 30Z"/></g><path d="M32 30 L36 58" stroke="#1f7a4a" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M32 30 L29 14 M32 30 L47 24 M32 30 L35 47 M32 30 L17 36" stroke="#1f7a4a" stroke-width="1.2" opacity=".5"/>`,
};

// Class masks (feedback 12-03, mazhar): the six classes cover their faces. Fighter, healer and archer show eyes and nose (mouth and chin
// hidden); mage, assassin and tank show eyes only. Mask designs and the other options: docs/design/avatars/masks.html.
const nose = y => `<path d="M32 ${y} Q30.4 ${y + 3} 31.2 ${y + 3.6} Q32 ${y + 4.1} 32.8 ${y + 3.6} Q33.6 ${y + 3} 32 ${y}" fill="none" stroke="${SKD}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
const lower = (e, dip = 2.4) => `M20.5 ${e} Q32 ${e + dip} 43.5 ${e} V43 Q43.5 50.5 32 51 Q20.5 50.5 20.5 43Z`;   // mask below the edge line e
const trim = (e, c, w = 1.1, dip = 2.4) => `<path d="M20.5 ${e} Q32 ${e + dip} 43.5 ${e}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const swap = (art, from, to) => { if (!art.includes(from)) throw new Error("avatar art changed: " + from.slice(0, 30)); return art.replace(from, to); };
const FACE = (ey) => `${eyes(ey)}${smile}`;
{
  const below = 36 + 5.8;   // edge of a "nose visible" mask (eyes at y 36)
  ART.fighter = swap(ART.fighter, FACE(36), `${nose(37.6)}${eyes(36)}<path d="${lower(below)}" fill="${STEEL}"/>${trim(below, STEELD, 1.3)}
    <path d="M27 46 H37 M28 48.3 H36" stroke="${STEELD}" stroke-width="1.3" stroke-linecap="round"/><circle cx="22.5" cy="44" r="1" fill="${STEELD}"/><circle cx="41.5" cy="44" r="1" fill="${STEELD}"/>`);
  const beard = `<path d="M26 41 Q32 56 38 41 Q32 46 26 41Z" fill="#f2f2f6"/>`;   // the mage's veil replaces the beard
  ART.mage = swap(swap(ART.mage, FACE(37), ""), beard, "");
  ART.mage = swap(ART.mage, head, `${head}<path d="${lower(39)}" fill="#e9e3ff"/>${trim(39, "#c9962b", 1.2)}<path d="M26 47 Q32 49 38 47" stroke="#b9acf0" stroke-width="1" fill="none"/>
    <circle cx="27" cy="36.5" r="2.3" fill="#5ee7ff" opacity=".35"/><circle cx="37" cy="36.5" r="2.3" fill="#5ee7ff" opacity=".35"/>${eyes(36.5, "#5ee7ff")}`);
  const assEyes = `<circle cx="27.5" cy="33.8" r="2" fill="#fff"/><circle cx="36.5" cy="33.8" r="2" fill="#fff"/><circle cx="28" cy="33.8" r="1" fill="#d1383d"/><circle cx="36" cy="33.8" r="1" fill="#d1383d"/><path d="M26 30.8 L30 32.3 M38 30.8 L34 32.3" stroke="${INK}" stroke-width="1.4"/>`;
  ART.assassin = `${ART.assassin.slice(0, ART.assassin.indexOf(`<path d="M22 31 Q32 27`))}<path d="M19 36 Q32 40.5 45 36 L45 46 Q32 51 19 46Z" fill="#2e3445"/><path d="M24 42 Q32 45 40 42" stroke="#d1383d" stroke-width="1" fill="none" opacity=".8"/>
    <path d="M22.5 31.2 Q32 28.4 41.5 31.2 L41.5 36.4 Q32 34.6 22.5 36.4Z" fill="${SK}"/>${assEyes}`;
  ART.tank = swap(ART.tank, FACE(36), `<path d="${lower(28, 0.01)}" fill="${STEEL}"/><path d="M26 45 H29 M26 47.5 H29 M35 45 H38 M35 47.5 H38 M30.5 42 V51" stroke="${STEELD}" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="22.5" y="33.4" width="19" height="5" rx="2" fill="#10141c"/>${eyes(36, "#ffffff")}`);
  const loops = e => `<path d="M20.5 ${e} Q17 ${e + 3} 19.8 ${e + 8} M43.5 ${e} Q47 ${e + 3} 44.2 ${e + 8}" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  const hb = 35 + 5.8, cap = `<path d="M20 29 Q32 18`;
  ART.healer = swap(swap(ART.healer, FACE(35), ""), cap, `${nose(36.8)}<path d="${lower(hb)}" fill="#7fd6c2"/>${loops(hb)}${trim(hb, "#4fb7a2", 1.1)}<path d="M32 43.5 v5.6 M29.2 46.3 h5.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>${eyes(35)}${cap}`);
  const ab = 36 + 5.8, hood = `<path d="M16 38 Q12 12`;
  ART.archer = swap(swap(ART.archer, FACE(36), ""), hood, `${nose(37.8)}<path d="${lower(ab)}" fill="#2f5f3a"/><path d="M22 ${ab + 7} L42 ${ab + 10.5} M22 ${ab + 11} L40 ${ab + 14}" stroke="#244b2e" stroke-width="1.1" opacity=".8"/>${trim(ab, "#d1383d", 1.5)}${eyes(36)}${hood}`);
}

const RK = "EDCBAS";
// avatars saved before 12-02 held an emoji; show the nearest new character
const LEGACY = { "⚔️": "fighter", "🔮": "mage", "🗡️": "assassin", "🛡️": "tank", "✨": "healer", "🏹": "archer", "🐉": "dragon", "🐺": "wolf", "🦅": "eagle", "🦊": "fox", "🐯": "tiger", "🦁": "lion",
  "🌙": "moon", "⚡": "bolt", "🔥": "flame", "👑": "crown", "💀": "skull", "🍀": "clover", "🌸": "owl", "🎯": "bear" };
export const avId = sym => (AV_IDS.includes(sym) ? sym : LEGACY[sym] || "");

const pt = (r, k, n = 6, a0 = -90) => { const a = ((a0 + (360 / n) * k) * Math.PI) / 180; return [40 + r * Math.cos(a), 40 + r * Math.sin(a)]; };
const crown = y => `<path d="M27 ${y + 9} L29 ${y + 1} L34 ${y + 6} L40 ${y - 2} L46 ${y + 6} L51 ${y + 1} L53 ${y + 9}Z" fill="#f5b700" stroke="#fff3b0" stroke-width=".9" stroke-linejoin="round"/><circle cx="40" cy="${y + 5}" r="1.9" fill="#ff5a7a"/>`;

// the rank frame: a round ring whose material improves with rank: iron, bronze, silver, sapphire, ruby, gold
const METAL = { E: ["#c3cad3", "#7b848f", "#454c56"], D: ["#ffd2a0", "#c4793a", "#7a3f16"], C: ["#ffffff", "#aab5c3", "#6a7686"], B: ["#a9ceff", "#3f78e8", "#1a3a95"], A: ["#ffb3bd", "#e0304e", "#8a0f2c"], S: ["#fff6c2", "#f5b700", "#b87800"] };
function frame(rk, u) {
  const i = RK.indexOf(rk), [a, b, c] = METAL[rk], gid = `m${u}`;
  const defs = `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
    + `<radialGradient id="a${u}"><stop offset=".62" stop-color="#ffb400"/><stop offset="1" stop-color="#ffb400" stop-opacity="0"/></radialGradient>`;
  const ring = w => `<circle cx="40" cy="40" r="32" fill="none" stroke="url(#${gid})" stroke-width="${w}"/><circle cx="40" cy="40" r="${32 + w / 2 - 0.5}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/><circle cx="40" cy="40" r="${32 - w / 2 + 0.6}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`;
  const studs = Array.from({ length: 4 }, (_, k) => pt(32, k, 4, -45)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${a}" stroke="#000" stroke-opacity=".4" stroke-width=".6"/>`).join("");
  let back = "", front = "";
  if (i <= 2) front = ring(5 + i * 0.6) + studs;
  if (i === 3) front = ring(6)
    + Array.from({ length: 16 }, (_, k) => { const [x1, y1] = pt(29.4, k, 16), [x2, y2] = pt(34.6, k, 16); return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>`; }).join("")
    + [0, 1, 2, 3].map(k => { const [x, y] = pt(32, k, 4); return `<path d="M${x} ${y - 4.5} l3.6 4.5 l-3.6 4.5 l-3.6 -4.5Z" fill="${a}" stroke="${c}" stroke-width=".9"/>`; }).join("");
  if (i === 4) {
    back = [0, 1, 2, 3].map(k => `<path d="M${pt(33.5, k, 4, -45 - 14)} L${pt(41.5, k, 4, -45)} L${pt(33.5, k, 4, -45 + 14)}Z" fill="#ff6a3d"/>`).join("");
    front = ring(6.4) + [0, 1, 2, 3].map(k => { const [x, y] = pt(32, k, 4, -45); return `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffe0a0" stroke="#8a0f2c" stroke-width="1"/>`; }).join("");
  }
  if (i === 5) {
    back = `<circle cx="40" cy="40" r="39" fill="url(#a${u})" opacity=".6"/>`
      + Array.from({ length: 12 }, (_, k) => { const [x, y] = pt(34, k, 12), [x2, y2] = pt(39.5, k + 0.5, 12), [x3, y3] = pt(34, k + 1, 12); return `<path d="M${x} ${y} L${x2} ${y2} L${x3} ${y3}Z" fill="#ffd84d"/>`; }).join("");
    front = ring(7) + studs + crown(-1);
  }
  return { defs, back, front };
}

let seq = 0;
// letter = the learner's initial, shown when no character is chosen; bare = the character on its disc without a frame (picker buttons)
export function avatarSvg(id, { color = "#1c7cd6", rank = "E", size = 52, letter = "", bare = false, uid = ++seq } = {}) {
  const rk = RK.includes(rank) ? rank : "E", u = `${uid}`, f = bare ? { defs: "", back: "", front: "" } : frame(rk, u);
  const lite = `color-mix(in srgb, ${color} 55%, white)`, dark = `color-mix(in srgb, ${color} 70%, black)`;
  const inner = ART[id] ? `<g transform="translate(13 13) scale(.84375)">${ART[id]}</g>` : `<text x="40" y="49.5" text-anchor="middle" font-size="26" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">${letter.replace(/[<>&"']/g, "")}</text>`;
  return `<svg class="avsvg" viewBox="${bare ? "12 12 56 56" : "0 0 80 80"}" width="${size}" height="${size}" role="img" aria-label="${AV_NAMES[id] || "Initial"}, ${rk}-rank" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="b${u}" cx=".35" cy=".25" r=".95"><stop offset="0" style="stop-color:${lite}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" style="stop-color:${dark}"/></radialGradient>${f.defs}
<clipPath id="c${u}"><circle cx="40" cy="40" r="27"/></clipPath></defs>
${f.back}<circle cx="40" cy="40" r="27" fill="url(#b${u})"/>
<g clip-path="url(#c${u})">${inner}<ellipse cx="32" cy="20" rx="22" ry="10" fill="#fff" opacity=".12"/></g>
${f.front}</svg>`;
}
