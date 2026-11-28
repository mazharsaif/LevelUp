# 💎 Shop area: aura colours

Design only. No app code changes. Mockup: `mockup.html` (open it in a browser).

## The idea

Today the aura is always violet. It grows from 0 to 1 with the level (`aura(lv)` in `app/js/hero.js`).
A learner can now buy a different aura colour with 💎.
The colour changes. The growth rule does not change: a level-90 aura is still much stronger than a level-5 aura.
In Hunter themes each colour also has its own particle shape. The shape is the colour-blind cue.
In Calm the aura is an **ink**, not a light. Each ink has its own **finish** (an edge style). The finish is the cue.
See "Calm look (round 2)".

## Items

| id | Name | Price | Rarity | Unlock rule | Hunter look | Hunter particle | Calm ink · finish |
|---|---|---|---|---|---|---|---|
| `aura.violet` | Violet | free | Default | none | Today's purple. No change. | ● dot | Plum ink · plain edge |
| `aura.emerald` | Emerald | 150 💎 | Common | none | Clear green, fresh. | ◆ small diamond | Forest ink · stitched edge |
| `aura.frost` | Frost | 150 💎 | Common | none | Pale ice blue, almost white at the core. | ✚ four-point spark | Ink blue · bookplate frame |
| `aura.crimson` | Crimson | 300 💎 | Rare | none | Deep red with a warm rim. | ▲ ember | Oxblood · wax seal |
| `aura.solar` | Solar | 600 💎 | Epic | needs rank C | Warm gold, sun light. | ★ star | Ochre · gold-foil double rule |
| `aura.shadow` | Shadow | 600 💎 | Epic | needs rank C | Dark smoke with a pale lilac rim. | ○ hollow ring | Graphite · engraved lines |
| `aura.prism` | Prism | 1500 💎 | Legendary | needs rank B | Pink, violet and cyan. The hue turns slowly. | ⬟ shard | Plum and terracotta · two-ink print |

Rarity also has a text label and pips (● to ●●●●), so it never uses colour alone.

### Why these prices

- A steady learner earns about 150–250 💎 a month. A keen learner earns about 300–500.
- **150 (Common):** about 3 weeks for a steady learner, 1–2 weeks for a keen one. The 7-day gift box (15–30) helps.
  This is the "first item in 2–4 weeks" goal.
- **300 (Rare):** about 6 weeks steady, 3 weeks keen. A second, clear goal.
- **600 (Epic):** about 3 months steady, 6 weeks keen. The rank C rule makes it a sign of real progress, not only saving.
- **1500 (Legendary):** about 6 months steady, 3–4 months keen. One Legendary gift box (250–400) gives a big step.
  Rank B makes it rare to see.
- All 6 colours cost 3300 💎. That is a goal of about one year for a steady learner. Other shop areas also compete
  for the same 💎, so I kept aura prices moderate.

### Unlock rule

- "Needs rank C" uses the **highest rank the learner holds in any course** (language rank or Hunter's Path rank).
  Reason: one wallet, so one rule across courses.
- A locked item shows the rule ("🔒 Needs rank C · you are D"). The learner can preview it but cannot buy it.
- After the learner buys it, it stays owned. A rank never goes down today, but if it ever does, the item stays.

## How the colour recolours the aura

The aura has three places today:

1. **Theme tint** (`body.theme-sl` block, `styles.css` ~line 381): accent, glow, bars, buttons, tabs, page glow `::before`.
2. **Particles and edge glow** (`#aura-fx`, `styles.css` ~line 727, built in `hero.js particles()`).
3. **Emblem halo** (`.emblem .halo` and the outer shadow on `.emblem .rank`, `styles.css` ~line 415).

All three use hard-coded purple values today (`#a066ff`, `rgba(140,80,255,…)`, `#b48cff`, …).
The plan: replace each purple with one of four tokens. Each aura is a body class that sets the tokens.

| Token | Use | Violet value |
|---|---|---|
| `--aura-1` | main glow colour (accent end point, halo, edge glow) | `#a066ff` |
| `--aura-2` | deep colour (bar start, outer halo, page glow) | `#7a3cf0` |
| `--aura-3` | light core (particle centre, text tint end point) | `#f1e8ff` |
| `--aura-ink` | solid shade for light themes (Calm, Eurozeit, Classic light) | `#7a5a9c` |

Alpha: use `color-mix(in srgb, var(--aura-1) 42%, transparent)` in place of `rgba(140,80,255,.42)`.
The app already uses `color-mix`, so the browser support is the same.

Shadow is special. A dark colour does not glow on a dark page. So Shadow sets `--aura-1` to a pale lilac rim
(`#b9a8e6`), `--aura-2` to near black (`#120c20`) and `--aura-3` to a dim grey core. The halo draws dark in the centre
and pale at the edge, like an eclipse.

Prism sets `--aura-1:#ff6bd5; --aura-2:#6b8bff; --aura-3:#e9fbff` and turns the hue of the halo and `#aura-fx`
slowly (`filter: hue-rotate`, 24 s loop). With reduced motion, the turn stops and the halo shows a still three-colour ring.

## Low level and high level

- The strength `--a` still comes from the level: 0 at level 1, 1 at level 100.
- **Floor (new):** when a bought colour is equipped, the strength is at least **0.20**.
  Reason: a level-3 learner who pays 150 💎 sees nothing today (`--a` = 0.02). That feels like a broken purchase.
  At 0.20 the learner sees a faint ring on the emblem, a light tint and 2–9 particles. It is still clearly "Faint/Awakening".
- The default Violet keeps no floor, so today's look does not change for anyone who does not buy.
- Hunter's Path and skill-tree courses call `applyAura(1)` today, so their theme aura is 0. With a bought colour,
  the floor makes the colour show faintly there too. The emblems on Hunter's Path cards use the Hunter level, as today.
- Aura names (Faint … Sovereign) do not change. The caption adds the colour name and shape: `Aura: Rising · Emerald ◆`. In Calm it adds the name, and the ink and finish on a second line, with no glyph.

Mockup: the level slider (1, 10, 25, 50, 100) shows each colour faint and full.

## Where it shows, per theme

Today the theme tint and particles are Hunter-only. The emblem halo shows in every theme.

| Theme | Theme tint | Particles `#aura-fx` | Emblem halo |
|---|---|---|---|
| ⚔️ Hunter System | yes, in the colour | yes, in the colour and shape | full glow |
| 🛡️ Hunter Mid | yes, softer (as today) | yes, at 55% (as today) | full glow |
| 🗡️ Hunter Simple | yes | no (as today) | full glow |
| 🌿 Calm | no | no | **no halo: the ink prints the tile** (see below) |
| 🎓 Eurozeit, 🟢 Classic | no | no | **quiet halo** (round 1, not changed) |

**Quiet halo** (Eurozeit and Classic only): the halo uses `--aura-ink`, blur 6 px, opacity at most 0.55, no pulse.
A thin 2 px ring in `--aura-ink` sits around the rank tile when a bought colour is equipped.
I did not redesign Classic in round 2. The Calm ink look can replace the quiet halo there too. See open questions.

## Calm look (round 2)

The owner rejected the round-1 Calm look (a soft halo on paper). It looked like a stain, and the colour barely showed.
The new idea: **the aura is an ink colour the learner wears.** It is print on paper, not light.

What the ink does in Calm:

- **Rank tile:** the 2 px border and the rank letter use the ink. The letter uses the serif.
- **Paper tint:** the tile has a soft fill of the ink, 7 % at level 1 to 16 % at level 100. This is the only place the
  level shows. The ink itself never fades, so a level-1 buyer sees the colour at full strength.
- **Printed band:** an 8 px band of the ink runs across the top of the Status card (like book cloth on a spine).
  The default Violet has no band.
- **Finish (the cue besides colour):** each ink has one edge style. The shop row names it under the item name.

| Item | Ink (light) | Ink (dark) | Letter (light / dark) | Finish on the tile | Band on the Status card |
|---|---|---|---|---|---|
| Violet | plum `#6a4a78` | `#b79ad8` | `#6a4a78` / `#c9b0e4` | plain solid edge | none |
| Emerald | forest `#3f6b4a` | `#7fb98d` | `#355c3f` / `#93c7a0` | stitched: dashed edge + inner hairline | solid + dashed stitch line |
| Frost | ink blue `#2f4a7a` | `#8fa8d8` | `#2f4a7a` / `#a5bae2` | bookplate: square corners + outer hairline frame | double rule |
| Crimson | oxblood `#8a3b36` | `#d98a80` | paper `#fffdf9` / `#1b2026` | wax seal: round, solid fill, dashed inner ring | solid |
| Solar | ochre `#b5832a` | `#e2b35e` | `#8a6118` / `#e9c47e` | gold foil: 5 px double rule in foil `#b5832a` (dark `#d9ad5c`) | solid + foil hairline |
| Shadow | graphite `#3c434b` | `#b4bcc6` | `#3c434b` / `#c9d0d8` | engraved: 3 px edge, fine diagonal hatching | hatched |
| Prism | plum `#6a4a78` + terracotta `#c8704f` | `#c3a4de` + `#e0906f` | plum with a terracotta offset print | two-ink print: second frame offset 4 px in terracotta | two stripes + a foil line that moves slowly (5 s) |

Rules I kept: flat colour, hairline rules, no glow, no blur, no extra shadow. Names and titles use the Calm serif.
The shop list is one column. Each row has the tile (with the learner's own rank letter), the name, the ink and finish,
the rarity in words, and the price or state.

Only Prism moves in Calm: its offset frame fades a little (4 s) and its band has a thin foil line (5 s).
With reduced motion both stop. The two inks still show.

Screens with the aura:

- **Hunter themes:** every screen (tint + particles), the top bar emblem, Status card, Ranks page, lesson-complete
  screen (`hero-done`), Hunter's Path cards.
- **Calm and Classic:** Status card emblem, Ranks page, Hunter's Path cards. (Calm hides `hero-done` and `hero-cap` today.)
- **Shop:** each card shows a small live preview emblem in that colour.
- **Party:** in v1 the party does not see it. See open questions.

## Accessibility

- **Colour-blind:** every colour has a name. In Hunter it also has a particle shape (● ◆ ✚ ▲ ★ ○ ⬟). In Calm it has
  a finish (plain, stitched, bookplate, wax seal, double rule, hatching, offset print), and the row names it in words.
  Calm shows no glyphs. Emerald and Crimson differ in shape (◆ vs ▲) and in
  lightness, not only hue.
- **Contrast:** the rank letter must not depend on the halo. Give `.emblem .rank` an opaque background
  (`background: var(--card)`), so the S-rank gold letter stays readable on the Solar halo. The aura never sits behind
  body text. In Calm the tint is off, so body text does not change. Calm letter contrast on the tinted tile is 4.5:1 or more
  in light and dark (lowest: Solar letter `#8a6118` at full tint, 4.5:1; the letter is also large, 27–50 px).
- **Reduced motion:** particles hide (as today). The pulse stops. Prism stops turning and shows a still ring.
  The colour, the edge glow and the halo stay, so the item is still clear.
- **Light and dark:** Hunter themes are always dark. Calm uses the ink pairs in the table above (dark = lighter,
  not neon). Classic uses `--aura-ink`, with a lighter value in the dark media query.

## Implementation notes (small)

Data (one learner wallet, shared with the other shop areas):

```js
wallet.owned = ["aura.emerald", "aura.solar"];   // ids bought
wallet.equip = { aura: "aura.solar" };           // missing or "aura.violet" = default
```

Catalogue (one list, for example `app/js/shop.js` or next to `AURA_NAMES` in `hero.js`):

```js
export const AURAS = [
  { id: "aura.violet",  name: "Violet",  price: 0,    rarity: "default",   shape: "●" },
  { id: "aura.emerald", name: "Emerald", price: 150,  rarity: "common",    shape: "◆" },
  { id: "aura.frost",   name: "Frost",   price: 150,  rarity: "common",    shape: "✚" },
  { id: "aura.crimson", name: "Crimson", price: 300,  rarity: "rare",      shape: "▲" },
  { id: "aura.solar",   name: "Solar",   price: 600,  rarity: "epic",      shape: "★", needRank: "C" },
  { id: "aura.shadow",  name: "Shadow",  price: 600,  rarity: "epic",      shape: "○", needRank: "C" },
  { id: "aura.prism",   name: "Prism",   price: 1500, rarity: "legendary", shape: "⬟", needRank: "B" },
];
```

Changes, by file:

- `app/styles.css`
  - Add the four tokens on `:root` (Violet values) and one block per colour: `body.aura-emerald{--aura-1:…}` (7 short blocks).
  - Replace the hard-coded purples in the aura block (~381–410), the emblem halo (~415–421) and `#aura-fx` (~734–741)
    with the tokens. Violet values equal today's values, so the default look stays the same.
  - Particle shapes: `.pt` keeps its size and animation. A `::before` draws the shape with `clip-path`
    (diamond, plus, star, triangle) or `border` (ring). Per class: `body.aura-solar #aura-fx .pt::before{clip-path:…}`.
    Put the glow as `filter: drop-shadow` on `.pt`, not `box-shadow`, so `clip-path` does not cut it.
  - Calm: add `--pig`, `--pigt` (letter), `--pig2` (second ink) per aura class, light and dark.
    `body.theme-calm .emblem .halo{display:none}`. `body.theme-calm .emblem .rank` takes border, letter and
    `color-mix(in srgb,var(--pig) calc(7% + var(--aura)*9%),var(--card))` as fill. One rule per finish
    (`border-style:dashed`, `border:5px double`, `border-radius:50%`, `outline` frame, hatching, `::after` offset frame).
    A `.aura-band` div on the Status card shows the band. Copy the rules from `mockup.html` (block "CALM").
  - Quiet halo (Eurozeit, Classic): `body:not(.theme-sl):not(.theme-calm) .emblem .halo{…}` with `--aura-ink`.
  - `.emblem .rank{background:var(--card)}`.
  - Prism: `body.aura-prism #aura-fx, body.aura-prism .emblem .halo{animation:prism 24s linear infinite}`, off under reduced motion.
- `app/js/hero.js`
  - `applyAura(lv, id = "aura.violet")`: set `body.className` aura class (remove the old one), and set
    `--aura` to `id === "aura.violet" ? a : Math.max(a, 0.2)`. Pass the same floor to `particles()` and `rankEmblem()`.
  - `auraName()` stays. Add `auraLabel(lv, id)` → `"Rising · Emerald ◆"` for captions.
- `app/js/app.js`
  - The `applyAura(...)` call in `applyTheme()` (~line 1581) passes `wallet.equip.aura`.
  - The Status caption (~line 1728) and the Ranks page (~line 1667) use `auraLabel`.
  - The shop "Auras" tab (shared shop screen): cards with preview, price, lock reason, Buy / Equip / Equipped.
- Server: none special. The wallet store (owned + equip) is shared with other shop areas.
- `app/sw.js`: bump the version, as for any CSS/JS change.

Buy flow: tap card → preview sheet (big emblem + tint at the learner's real level) → "Buy for 150 💎" → confirm →
"Owned" → "Equip". Equipping is free and instant. Switching back to Violet is always free.

## Open questions for the owner

1. **Floor 0.20 for bought colours.** I recommend it (else a low-level buyer sees nothing). It makes a bought aura
   slightly stronger than a free one at low level. Is that OK? Option B: no floor, but the shop says "shows from level 16".
2. **Default Violet in Calm.** In round 2, the free Violet prints the tile in plum ink (plain edge, no band). Today the
   Calm tile uses the rank colour (E grey … S amber). So the default Calm tile changes from rank colour to plum for
   everyone. Option B: keep the rank colour for the default, and print in ink only after a purchase. B keeps today's
   look, but then "Violet" shows no violet in Calm.
3. **Party view.** Should party members see each other's aura colour (for example a small coloured ring around the
   member's rank letter on the Party page)? It is a nice social reason to buy. It needs the equip in the party data.
4. **Unlock rank across courses.** I use the highest rank in any course. Do you prefer "rank in Hunter's Path only"?
5. **Prism movement.** A slow hue turn is the only moving colour. Keep it, or make Prism a still three-colour aura?
6. **Classic and Eurozeit.** Should they get the same ink look as Calm (and drop the quiet halo)? I think yes: they are
   also light themes, and the halo has the same "stain" problem there.
