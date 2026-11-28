# 💎 Shop area: celebration effects

Design only. Status: proposal for the owner (11-28). Round 2 (11-28): the Calm look is new (section 4). The Hunter look
is the same as in round 1. Mockup: `mockup.html` (open it in a browser; it has replay buttons; it opens in Calm).

A celebration effect is a short animation. It plays on top of the screen at a big moment. The learner buys an effect once.
The effect then plays in every course. It changes nothing in XP, lives, streaks, gates or quests.

## 1. What plays today

| Moment | Code | What the learner sees today | Sound |
|---|---|---|---|
| Lesson part done, lesson complete, perfect, review done | `lesson.js` `finish()` | `.done-wrap` screen. The cheer emoji pops (`@keyframes pop`, 0.5 s). Hunter themes add the `.sysbanner` "Quest cleared". | None |
| Level up (course level) | `lesson.js` `finish()`, `lvAfter > lvBefore` | `.levelup` "LEVEL UP!" text. Hunter themes animate it (`@keyframes lvl`, 1.2 s). Calm and Eurozeit show it still. Classic hides it. | None |
| Rank up (course rank, new stage) | `lesson.js` `evolveCard()` | `.evolve` "✦ Rank up ✦" text with `lvl` (1 s) and the big rank emblem. | None |
| Gate cleared | `life.js` `clear()` writes data only. `app.js` Hunter Today shows `.endcard.cleared` (gold border, "🏆 Gate cleared") until the learner taps ✕. | A still card. No animation. | None |
| Hunter's Path level up | `life.js` `award()` | Nothing. Only the number on the Hunter card changes. | None |
| Skill learned / branch complete | `app.js` reader `#rn` (search `learned!`) | A `toast()` for 2.2 s. The practice quiz often opens at once. | None |
| All daily quests done | `life.js` `dailyAll()` | A toast at most. | None |

The app has one UI sound today: `blip()` in `audio.js` (WebAudio, no files). It follows `S.settings.sound`.

Gaps: gate cleared, Hunter level up and skill learned have almost no feedback. These are the biggest wins in the app.

## 2. Items

Slot name: `celebrate`. The learner equips one effect. That effect plays at every moment in the table in section 3.

| id | Name | Price | Rarity | Unlock rule | Look | Sound |
|---|---|---|---|---|---|---|
| `fx.std` | Standard | Free | Free | none | Today's screens, plus one thin ring that grows from the trophy. The gate card and the skill toast get the same ring. | None (as today) |
| `fx.off` | Quiet | Free | Free | none | No effect at all. The screens stay as today. | None |
| `fx.bloom` | Calm Bloom | 120 💎 | ● Common | none | Soft petals open from the trophy like a flower, and two quiet rings spread out. Made for Calm. | Two soft bell notes |
| `fx.confetti` | Confetti | 150 💎 | ● Common | none | Paper squares, circles, triangles and strips burst up from the trophy and fall. | Small pop and a rising note |
| `fx.runes` | Rising Runes | 400 💎 | ◆ Rare | none | Original glyphs (invented shapes, no real alphabet) rise from the bottom. A thin circle draws round the trophy. | Low hum, then two clear pings |
| `fx.bolt` | Lightning | 750 💎 | ▲ Epic | none | One bolt strikes the trophy. One soft flash. Sparks spray out. | Short crack and a low rumble |
| `fx.ascend` | Ascension | 1500 💎 | ★ Legendary | needs rank B (any course or Hunter's Path) | A column of gold light comes down on the trophy. Small gold diamonds rise. A shock ring spreads. | Four-note chord that rises |

Why these prices (steady learner: 150–250 💎 a month; keen learner: 300–500):
- **120 and 150 (Common).** A steady learner gets one in 2–4 weeks. The first gift box (15–30 at 7 days) helps. Bloom is the cheapest. Calm learners often do only a language, so they earn less.
- **400 (Rare).** About 2 months for a steady learner, about 1 month for a keen one. A clear "next goal" after the first buy.
- **750 (Epic).** About 3–5 months steady, 2 months keen. An Epic gift box (100–180) or an A-rank gate (80) moves it on a lot.
- **1500 (Legendary).** A 6-month goal for a steady learner, 3–5 months for a keen one. The rank B rule makes it a mark of real progress, not only of saved 💎.
- The ids, prices and rules did not change in round 2. Only the Calm look and the Calm display name changed (section 4).
- I did not lock Lightning by rank. A language-only learner moves rank slowly. A rank lock on Epic would shut out Calm and Classic users.

## 3. Moments and size

Each effect has three sizes. The moment picks the size. Only one effect plays at a time. When two moments come together
(for example lesson complete and level up), the effect plays once, at the larger size.

| Moment | Size |
|---|---|
| Lesson part done, all daily quests done, skill learned, E- or D-rank gate cleared | small |
| Lesson complete, perfect lesson, review done, course level up, Hunter level up, C- or B-rank gate cleared | big |
| Rank up, A- or S-rank gate cleared, branch complete | huge |
| Party gate cleared | one size up from its rank (max huge) |
| Lesson failed ("Nice try"), level down, gate failed | **no effect, ever** |

| Size | Length | Particles (normal / low-end) |
|---|---|---|
| small | 0.7 s | 8 / 4 |
| big | 1.2 s | 16 / 8 |
| huge | 1.6 s | 24 / 12 |

Rules for every effect:
- It never blocks. The layer has `pointer-events:none`. The buttons work at once.
- A tap anywhere skips it (fade out in 0.15 s). The tap also does its normal job.
- It plays once per event. A re-render does not replay it (the gate uses `tr.fxShown`).
- It does not play when the page is hidden (`document.hidden`).

Where each moment plays:
- Lesson / level / rank: on the `.done-wrap` screen. Anchor: `.cheer-art` (or the rank emblem on rank up).
- Gate cleared: on Hunter Today, the first time the `.endcard.cleared` card shows. Anchor: the card's 🏆.
- Hunter level up: on Hunter Today, when the level on the Hunter card is higher than at the last render. Anchor: the emblem. (New. Save `H().fxLv`.)
- Skill learned / branch complete: over the tree, at the toast. Anchor: the toast. The quiz can open at the same time; the effect stays on top for its short time.

**The party does not see it** in this first version. Each learner sees their own equipped effect. See open question 3.

## 4. Look in each theme

### Hunter themes and Classic (as round 1)

Each effect takes three colour tokens: `--fx1`, `--fx2`, `--fx3`, plus `--fxflash`. Each theme sets them.

| Theme | `--fx1 / --fx2 / --fx3` | Feel |
|---|---|---|
| ⚔️ Hunter System | `#7cc4ff` / `#b78cff` / `#ffd36b` | Blue glow, as the system window. Glow comes from a second wide, faint stroke, not from `filter`. With a strong aura, `--fx2` moves to purple (`color-mix` with `--aura`). |
| 🛡️ Hunter Mid, 🗡️ Hunter Simple | same, glow stroke at half strength / none | Less glow, as those themes. |
| 🎓 Eurozeit | its `--green` / `--blue` / `--amber` | Flat. |
| 🟢 Classic | `--green` / `--blue` / `--amber` | Flat, bright. Not changed in round 2. |

### 🌿 Calm (round 2): paper, ink and craft

Calm does not use the Hunter shapes. Each item has its own Calm effect, made from print and stationery ideas.
The id, price and rule stay the same. In Calm the shop shows the Calm name. A small line says the Hunter name
("Hunter themes: Lightning").

Rules for every Calm effect:
- Flat colour and hairlines (1–2.4 px). No glow, no blur, no flash, no gradient, no shadow.
- Colour comes from muted ink pigments. Dark mode uses a lighter pair of the same pigment, never neon.
- It is slower and quieter than Hunter: small 1.1 s, big 1.6 s, huge 2.1 s. Fewer particles: 6 / 10 / 14 (half on a weak phone).
- **Marks stay, particles leave.** A pen line, a stamp, a laurel or a seal stays on the screen as a quiet printed mark
  until the learner leaves the screen. Leaves and paper fall away and are removed. (See open question 7.)
- A mark sits round the anchor (the trophy, the rank tile, the cleared gate's 🏆, or the skill node that was just
  learned). It never covers text. The seal goes to the upper-left of the anchor, away from the title.

| id | Calm name | Calm look | Light pigments | Dark pigments |
|---|---|---|---|---|
| `fx.std` | Standard | A loose pen circle draws itself round the trophy (0.9 s) and stays. | teal `#2f6f73` | `#5fb3ac` |
| `fx.off` | Quiet | Nothing. | – | – |
| `fx.bloom` | Falling Leaves | Pressed leaves (with a pale midrib) and round petals drift down slowly and sway. | forest `#3f6b4a`, ochre `#b5832a`, terracotta `#c8704f` | `#86b592`, `#dcb062`, `#e0906f` |
| `fx.confetti` | Paper Confetti | Small cut papers (strip, square, slip) rise a little, turn over (thin, then wide) and float down. | ink blue `#2f4a7a`, oxblood `#8a3b36`, ochre `#b5832a`, teal `#2f6f73` | `#9db3e6`, `#d68a82`, `#dcb062`, `#5fb3ac` |
| `fx.runes` | Ink Stamp | A round rubber stamp presses down (scale 1.45 → 0.97 → 1, tilted −9°). Double ring, "WELL DONE" round the edge, a speckled letterpress texture. The ink then spreads a little (a faint second print at 35%). The print stays. | plum `#6a4a78` | `#b79ad8` |
| `fx.bolt` | Pen Laurel | A fountain pen draws two swashes round the trophy, then small pen leaves, then a second ink line inside. Two ink dots land at the ends. | ink blue `#2f4a7a` + ochre `#b5832a` hairline | `#9db3e6` + `#dcb062` |
| `fx.ascend` | Ribbon & Seal | A cloth bookmark ribbon unrolls from the top of the screen (or of the gate card). Two foil hairlines run along it. A wax seal with a foil ring and a check mark presses on at its end. A thin foil line then runs slowly round the seal ring (3.4 s, Legendary only). In the skill tree only the seal shows, so the ribbon does not cover nodes. | ribbon and wax oxblood `#8a3b36`, foil `#b5832a`, shine `#f3dfa6` | `#a9514a`, `#e2b35e`, `#fff3cf` |

Calm sounds are quieter desk and paper sounds (gain 0.08 or less): two far chime notes (leaves), a paper rustle (confetti),
a soft thud (stamp), a nib scratch and one note (laurel), a thud and two warm notes (seal).

Calm shop rows (one column, padding 14–16 px, serif name, the 60 px thumbnail shows the final mark):
- The rarity has a word and a line style on the card. No glyphs.
  Common: plain 1 px border. Rare: double rule (inner 1 px line). Epic: stitched edge (inner dashed line).
  Legendary: foil edge (1 px foil border and inner foil line). The rarity word is in small capitals, for example "RARE · DOUBLE RULE".
- The equipped item has a 2 px teal border, an "In use" tag and a "✓ Equipped" button.
- Buttons are flat, radius 12 px, teal fill. Disabled buttons have a dashed border and muted text.
- Legendary text uses `#8a6420` (5.9:1 on the card), not the lighter foil colour.

Calm small changes on the moment screens (mockup only, for room round the mark):
- Gate card: the 🏆 sits in a 56 px box, gap 14 px.
- Rank-up screen: the Calm rank tile is 68 px, with 20 px space above and below.

## 5. Accessibility

- **Reduced motion, Calm.** Marks (pen circle, stamp, laurel, ribbon and seal) fade in by opacity (0.5 s) and stay. Leaves
  and paper show as a still scatter above the title that fades in and out (1.1 s). The foil shine is off.
- **Reduced motion** (`prefers-reduced-motion: reduce`), Hunter. Nothing moves. The effect shows one still picture of its shapes
  round the trophy (petal ring, confetti scatter, rune circle, still bolt, gold rays). The picture fades in and out by
  opacity only (0.9 s in all). Each effect stays easy to know by its shapes. The Lightning flash is off.
- **Flashes.** Lightning has one flash only. Its opacity is 0.28 or less. It is never red. This is far below 3 flashes a
  second (WCAG 2.3.1). No other effect flashes.
- **Contrast.** No effect puts a solid colour over text. Calm marks stay beside the text, never on it. Calm shop text is
  4.5:1 or more (muted `#6b7682` on `#fffdf9` is 4.6:1). In Calm dark the teal button has dark text `#10201f`, because white
  on `#5fb3ac` is too weak (2.4:1). Particles are small and leave in 1.6 s or less. The page text
  keeps its normal contrast.
- **Colour-blind.** Each effect is known by its shape, not by its colour: petals, paper shapes, glyphs, bolt, column with
  diamonds. In Calm: pen circle, leaves, paper slips, round stamp with text, laurel, ribbon with seal. Calm rarity is a word
  and a line style (plain, double, stitched, foil). Shop rarity shows a word and a shape (● Common, ◆ Rare, ▲ Epic, ★ Legendary), not only a colour.
- **Sound.** Effects play sound only when Settings → Sounds is on (`S.settings.sound !== false`). Sounds are short
  (0.6 s or less) and quiet (gain 0.1 or less). No effect needs sound to make sense.
- **Screen readers.** The layer has `aria-hidden="true"`. The screen text already says what happened.

## 6. Performance (low-end Android)

- CSS and a little JS only. No libraries, no canvas loop, no image files. Glyphs and the bolt are inline SVG paths.
- One layer `<div class="fx-layer">` (`position:fixed`, `pointer-events:none`). The layer and all its children go away
  when the effect ends.
- Animate `transform` and `opacity` only. No `box-shadow`, `filter` or `blur` on particles.
- 24 particles at most. On a weak phone (`navigator.hardwareConcurrency <= 4` or `navigator.deviceMemory <= 2`) the count
  is half.
- Sound uses WebAudio oscillators and a tiny noise buffer, as `blip()` does. No audio files to download.

## 7. Implementation notes

Data (part of the one learner wallet that the shop brief describes):

```js
wallet: { gems: 640, owned: ["fx.bloom", "fx.confetti"], equip: { celebrate: "fx.bloom" } }
```

`fx.std` and `fx.off` are always owned. No `equip.celebrate` means `fx.std`.

Files (small changes):
- **New `app/js/fx.js`** (about 150 lines). `export function celebrate(size, anchorEl)`. It reads
  `wallet.equip.celebrate`, checks reduced motion and `document.hidden`, builds the layer, plays the sound, and cleans up.
  Also `export function preview(id, size, anchorEl)` for the shop. Move the WebAudio context from `audio.js` to a shared
  helper there, or export it.
- **`app/styles.css`**: `.fx-layer`, `.fx-p` and the keyframes `fxConf`, `fxPetal`, `fxRing`, `fxRise`, `fxDraw`,
  `fxSpark`, `fxPillar`, `fxFlash`, `fxFade`. `--fx1…--fxflash` on `:root`, `body.theme-sl`, `body.theme-calm` (and its dark
  query), `body.theme-ez`. One `@media (prefers-reduced-motion: reduce)` block.
- **`app/js/lesson.js` `finish()`**: after `view().innerHTML = …`, call `celebrate(size, anchor)`. Not in the `r.failed`
  branch. Size: big for a finished lesson or level up, small for a part, huge for a stage change.
- **`app/js/app.js`**: Hunter Today (search `endcard`): for each cleared card without `tr.fxShown`, call `celebrate` and
  set `tr.fxShown = true`. Hunter level check with `H().fxLv`. Reader finish (search `learned!`): call `celebrate` next
  to the toast. Shop section: a list of cards with Preview, Buy, Equip.
- **`life.js` `clear()`**: no change. The card on Hunter Today is the moment.
- **Calm** (round 2): a second effect table `FXC` in `fx.js`, picked when `body.theme-calm` is set. CSS: `.cfx` (layer),
  `.cp` (particle), `.leaf`, `.paper`, `.stamp`, `.seal`, `.ribbon`, `.draw` (stroke-dash pen line), `.blot`, `.shine`,
  and keyframes `cLeaf`, `cPaper`, `cStamp`, `cSeal`, `cUnroll`, `cDraw`, `cBlot`, `cShine`, `cIn`, `cStill`. Pigment tokens
  `--c-teal --c-blue --c-forest --c-ox --c-ochre --c-plum --c-terra --foil --foil-t --shine --wax --on-wax --ribbon` on
  `body.theme-calm` and its dark query. The Calm layer is not removed at the end; particles (`.cp:not(.keep)`) are. The
  layer goes when the view re-renders. A tap finishes all finite animations (`getAnimations().finish()`). The Calm display
  name is `cname` on the item. The SVG marks use `pathLength="100"` so one dash rule fits every size.
- `sw.js`: bump the version and add `js/fx.js` to the cache list.

Shop card states (see mockup): Equipped ✓, Owned (Equip), Buy (price), Not enough 💎 ("Need 110 more"), Locked ("Needs
rank B"). **Preview is free and works in every state**, also when locked.

## 8. Open questions for the owner

1. **Ascension lock.** Rank B in any course or in Hunter's Path? Or no lock, only the price?
2. **Free default.** I propose that Standard adds a thin ring at gate cleared and skill learned, for everyone. This changes
   the app for learners who buy nothing. Is that OK? Or should Standard be exactly today's look?
3. **Party.** Should party members see a short effect when a party gate clears (each with their own effect)? Or a line on
   the Party page like "Taha cleared it ⚡"? I left both out of version 1.
4. **Sound.** Use the one Sounds setting, or add a separate "Celebration sound" switch? Some learners want word audio but
   no effect sounds.
5. **One slot or one per moment?** I chose one equipped effect for all moments. Per-moment choice is more to build and
   more to explain.
6. **Rarity shapes.** Hunter uses rarity words with shapes (● ◆ ▲ ★). Calm uses words with card line styles (plain,
   double rule, stitched, foil). Other shop areas should use the same cues. Please align the areas.
7. **Calm marks stay.** In Calm the pen line, stamp, laurel and seal stay on the screen until the learner leaves it. Is
   that OK? The other choice: they fade out after 3 s, as in Hunter.
8. **Calm names.** In Calm the shop shows the Calm name (Ink Stamp) and a line with the Hunter name (Rising Runes). Or
   should every item keep one neutral name in every theme?
