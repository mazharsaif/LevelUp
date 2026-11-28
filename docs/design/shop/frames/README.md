# 💎 Shop: emblem frames (design, 11-28; Calm redone in round 2)

A frame is a cosmetic border around the rank letter (E … S) in the rank emblem.
The learner buys a frame with 💎. The learner equips one frame at a time.
The frame changes only the look. It does not change XP, lives, streaks, gates or rank.

Mockup: `mockup.html` (390 px phones, Hunter / Calm / Calm dark toggle, reduced-motion toggle).

## Design rules

- The **letter keeps its rank colour** (E grey, D green, C blue, B violet, A pink, S gold). The frame never hides the rank.
- The frame replaces only the border of `.rank`. It adds small ornaments around it.
- **Hunter**: the purple aura halo stays behind the frame, as today. The frame sits between the halo and the letter.
- **Calm**: there is **no halo**. Frames are ink, foil, cloth and thread on paper. Each frame looks like bookbinding, a foil stamp, a stitch or an engraved border.
- Each frame has its **own shape**, so colour is never the only cue.
- Motion is small and slow. In Hunter, Ember and Crystal move. In Calm, only the thin foil line of Crystal moves (one slow pass in 6 s).

## Items

| id | Name | Price | Rarity | Unlock rule | Look (shape cue) |
|---|---|---|---|---|---|
| `frame.default` | Standard | free | – | – | Today's plain square border in the rank colour. |
| `frame.bronze` | Bronze Rivets | 120 💎 | Common | – | Warm bronze border with **4 round rivets** on the corners. |
| `frame.silver` | Silver Double | 300 💎 | Rare | – | Cool silver border with a **second thin ring** outside it. |
| `frame.gold` | Gold Crest | 700 💎 | Epic | needs **C-Rank** | Thick gold border with a **diamond crest** at top and bottom centre. |
| `frame.ember` | Ember | 1000 💎 | Epic | needs **B-Rank** | Orange-red border with **3 flame tips** on the top edge. The tips flicker softly in Hunter. |
| `frame.crystal` | Crystal Facet | 1500 💎 | Legendary | needs **A-Rank** | **Octagon** cut, ice-blue gradient. A slow light sheen moves across it in Hunter. |

### Calm look (round 2)

The ids, names, prices and rules do not change. Only the Calm drawing changes.
Each Calm frame keeps the same shape cue as in Hunter (corners, double line, top and bottom crest, top tips, octagon).

| id | Calm look | Light | Dark |
|---|---|---|---|
| `frame.default` | Plain 2 px ink rule in the rank colour, radius 12 px. | rank colour | rank colour |
| `frame.bronze` | **Cloth-bound book**: square corners (4 px), four triangular leather corner pieces, a small paper rivet in each. | umber `#7a5230` | `#c8935f` |
| `frame.silver` | **Letterpress double rule**: a 2 px rule and a 1 px rule outside it, with a paper gap. | slate `#56606b` | `#aab4bf` |
| `frame.gold` | **Foil stamp**: thick ochre rule, a fine inner hairline, a stamped lozenge at top and bottom. Radius 8 px. | ochre `#a8781f` | `#dcae58` |
| `frame.ember` | **Stitched binding**: oxblood rule, a dashed running stitch inside it, three printed flame tips on top. | oxblood `#8a3b36` + terracotta `#c0613f` | `#d98a80` + `#e8a27f` |
| `frame.crystal` | **Engraved octagon**, two-ink print: an ink-blue band, a paper gap, an ochre foil hairline. A slow light passes along the hairline (6 s). | ink blue `#2f4a7a` + ochre `#a8781f`, light `#f1dca4` | `#93acdf` + `#dcae58`, light `#fff1c9` |

Calm descriptions in the shop also change. They speak of cloth, ink, foil and thread, not of metal and ice.
Example: "Cloth-bound corners in umber leather, with a rivet in each."

### Why these prices

A steady learner earns about 150–250 💎 a month. A keen learner earns about 300–500 💎 a month.

- **Bronze 120**: a steady learner gets it in 2–3 weeks. This is the first "I bought something" moment.
- **Silver 300**: about 6 weeks for a steady learner, 3 weeks for a keen one. The second goal.
- **Gold 700**: about 3 months steady, under 2 months keen. The rank rule (C) makes it a sign of progress too.
- **Ember 1000**: about 2–3 months for a keen learner. It moves, so it costs more.
- **Crystal 1500**: about 3–5 months for a keen learner, plus A-Rank. This is the long goal.
- The full set costs 3620 💎. That is about a year of steady play. Gift boxes make it shorter.

### Unlock rule

- The rule uses the learner's **best rank ever, in any course** (Hunter's Path or any language or skill tree).
- Reason: one wallet and one frame for all courses. A per-course rule would confuse the learner.
- "Best ever" means a frame stays usable when the rank drops (forgotten words can lower a language rank).
- A locked frame is visible in the shop. It shows grey, with "🔒 Needs A-Rank". The learner can try it on but not buy it.

## Where it shows

The equipped frame shows on **every** rank emblem of the learner's **current** rank:

| Place | Code | Size |
|---|---|---|
| Hunter's Path › Today header card | `app.js` `hcard`, `rankEmblem(…, "sm")` | sm (46 px) |
| Hunter's Path › License / stats page | `app.js` `lifeHunter()`, `"big"` | big (120 px) |
| Language course player bar (Hunter + Calm) | `app.js` `playerBar()`, `"sm"` | sm (46 px) |
| Course Status card | `app.js` ~line 1728, `"big"` | big (120 px) |
| Ranks page: current-rank card | `app.js` `ranksView()`, `"md"` | md (54 px) |
| Ranks page: ladder row of the current rank only | `ranksView()` rows | md (54 px) |
| Lesson complete, level-up | `lesson.js` `finish()`, `"big"` | big (120 px) |
| Shop: try-on preview and item rows | new | big + md |

Not framed: the other ladder rows (E … S) on the Ranks page. They show what each rank looks like. They keep the Standard frame.

### Small sizes

All ornaments scale with one variable `--u` (1 at sm/md, 2 at big).
At 46 px every shape cue stays visible: rivets 7 px, crest 10 px, flame tips 10 px, octagon cut.
No frame needs a separate "small" version.

### Party

The rank emblem is not on any party screen today. The party sees the **avatar** (34 px) with a rank-coloured outline.
Proposal (option A, in the mockup): a **15 px frame badge** on the avatar's bottom-right corner.
The badge shows the frame's shape: rivet dot, double ring, diamond, flame tip, octagon.
In Calm the badge uses the Calm pigments. The Bronze badge shows a book corner, not a rivet dot.
The avatar outline keeps the rank colour, so the rank stays clear.
The badge has a `title` with the frame name ("Crystal Facet frame").
See open question 1.

### Hunter vs Calm

- **Hunter (all 3 Hunter themes)**: the frame colour glows (`box-shadow` in the frame colour). The aura glow stays. Ember flickers. Crystal has a sheen. No change from round 1.
- **Calm**: see "Calm look" above. Flat pigments, hairline rules, solid fills. No glow, no blur, no gradient fills, no halo.
  The tile has the Calm card colour as its fill, so the frame reads as print on paper.
- **Eurozeit, Classic**: I did not redesign them in round 2. Proposal: they use the Calm frame rules with the Calm pigments, but no halo removal unless the owner wants it there too.

## Accessibility

- **Colour-blind**: each frame has a unique shape. The mockup's "Shape cues" card lists them. The shop row also shows the name and rarity as text.
- **Contrast**: frame lines are at least 3:1 against the card in every theme. Calm light on `#fffdf9`: umber 6.7, slate 6.3, ochre 3.9, oxblood 7.5, terracotta 4.1, ink blue 8.7. Calm dark on `#232a31`: all pigments are 5.4 to 7.1. The letter colour does not change, so the letter contrast stays as today.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, Ember and Crystal are still (Hunter), and the Crystal foil line is still (Calm). The shape is the same, so the frame is still recognisable.
- **Note (existing bug)**: today the halo `auraPulse` animation in `app/styles.css` ignores `prefers-reduced-motion`. It runs on `.emblem .halo` and on the `body.theme-sl` backgrounds. The frame CSS should stop the emblem halo too (one line, below).
- **Screen readers**: the emblem link label adds the frame name, for example "B-Rank, Gold Crest frame: see all ranks".
- Shop buttons are at least 44 px high. State is in text, not only in colour: "✓ Equipped", "Owned", "💎 300", "🔒 B-Rank".

## Implementation notes

### Data

```js
// one wallet per learner (shared with the other shop areas)
wallet: {
  gems: 820,
  owned: ["frame.bronze", "frame.gold"],   // frame.default is always owned, not stored
  equip: { frame: "frame.gold" },          // missing = frame.default
  bestRank: "B"                            // highest rank ever, any course (for unlock rules)
}
```

Party (option A): `saveAvatar({ frame: "gold" })` sends the equipped frame. The server keeps it in `avatar.frame`, next to `avatar.rank`.
Validate it on the server against the item list.

### `app/js/hero.js`

```js
let FRAME = "";                                  // "", "bronze", "silver", "gold", "ember", "crystal"
export const setFrame = f => { FRAME = f || ""; };
export function rankEmblem(lv, size = "big", r = STAGES[stageFor(lv)].r, frame = FRAME) {
  const f = frame ? ` f-${frame}` : "";
  return `<div class="emblem ${size}${f}" style="--a:…">…</div>`;
}
```

- `app.js` calls `setFrame()` at start and after equip.
- `ranksView()` ladder rows pass `frame: ""` for every rank except the current one.

### `app/styles.css` (one block after `.emblem.md .rank`, about 30 lines)

- Hunter tokens: `--fr-bronze`, `--fr-silver`, `--fr-gold`, `--fr-ember`, `--fr-ember2`, `--fr-ice`, `--fr-ice2`, `--fr-ice3`, `--fr-fill`. Values: `.phone` in `mockup.html`.
- Calm tokens: `--c-bronze`, `--c-slate`, `--c-ochre`, `--c-oxblood`, `--c-terra`, `--c-ink`, `--c-foil`. Set them in `body.theme-calm` and its dark block. Values: `.phone.calm` and `.phone.calm.dark` in `mockup.html`.
- The mockup has two blocks: "HUNTER frames" (scoped to Hunter) and "CALM frames". In the app, scope them as `body.theme-sl…` and `body.theme-calm …`.
- Calm: `body.theme-calm .emblem .halo{display:none}`. This removes the purple haze behind every Calm emblem, framed or not. See open question 6.
- Calm Crystal uses `clip-path: polygon(evenodd, …)` to draw two octagon rings. Chrome and Android WebView support it.
- `.emblem.big{--u:2}`, `.emblem{--u:1}`.
- `.emblem.f-<id> .rank` sets `border-color: var(--fc)` and the glow. `::before` / `::after` draw the ornaments. Copy the rules from the mockup ("NEW: frames" block).
- `@media (prefers-reduced-motion: reduce){.emblem .halo,.emblem .rank::before,.emblem .rank::after{animation:none}}`
- All rules are scoped to `.emblem.f-*`. The gate `.rank` boxes elsewhere do not change.

### Party badge (option A)

`avatar()` in `app.js` adds `<i class="fb gold" title="Gold Crest frame"></i>` inside `.av` when `a.frame` is set. `.av` needs `position:relative`. CSS for `.fb.*` is in the mockup.

### Shop

The shop screen itself (tabs, buy flow, wallet) belongs to the shared shop design. The frames tab needs:
a big try-on preview (current rank letter + chosen frame), and one row per frame with a md preview and its state.
Buying asks once ("Pay 💎 300") and then equips the frame at once.

## Open questions for the owner

1. **Party**: show the frame to the party as a small badge on the avatar (option A, mockup), or keep frames private (option B, less work)? A third option: draw the frame shape as the avatar outline. That would hide the rank colour, so I do not recommend it. This also touches the avatar shop area, if one exists.
2. **Unlock rule source**: best rank in **any** course (my proposal), or only the Hunter's Path rank? Hunter-only fits the "Hunter" feel, but many learners do not use Hunter's Path.
3. **Rank drop**: I propose that a bought frame stays usable after the rank drops ("best ever"). OK?
4. **Prices** depend on the other shop areas. If auras or effects cost much more, the frames may need a small rise so the shop feels consistent.
5. A 6th frame for **S-Rank** (for example "Sovereign", 2500 💎) could be a far goal later. I left it out to keep the set small.
6. **Calm halo**: the Calm design removes the purple halo behind the rank tile in Calm, for all learners (not only with a frame). Today the app shows it in Calm too. This also touches the aura area. OK to remove it in Calm? Eurozeit and Classic: remove it there too?
