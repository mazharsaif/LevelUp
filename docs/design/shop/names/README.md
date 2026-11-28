# 💎 Shop: party name styles

This area covers how your name looks to other learners in your party.
A name style changes how your name looks. It never changes what your name says.
Mockup: `mockup.html` (open it in a browser; toggles for Hunter / Calm / Calm dark, reduced motion and "no colour").
Round 2 (11-28): the Calm look is new. The ids, prices and rules did not change. The "Look" column below is the Hunter look. See "Calm look" for Calm.

## Items

There are two slots. You equip one **name style** and one **title** at a time. You can use both together.

| id | Name | Price | Rarity | Unlock rule | Look |
|---|---|---|---|---|---|
| `name.sig` | Signature colour | 100 💎 | Common | none | Your name in your avatar colour (contrast-tuned), with a small ● before it. |
| `name.brush` | Brush stroke | 150 💎 | Common | none | A hand-drawn wavy line under your name, in your avatar colour. |
| `title.bookworm` | Title: 📖 Bookworm | 200 💎 | Rare | 50 lessons or skills done (any course) | An outlined pill after your name. |
| `title.steady` | Title: 🔥 Steady | 200 💎 | Rare | best streak 30 days or more | An outlined pill after your name. |
| `name.duo` | Two-tone | 350 💎 | Rare | none | Your name fades between two colours. You pick **Ember** (warm) or **Tide** (cool). A ◐ goes before it. |
| `title.gatebreaker` | Title: ⚔ Gatebreaker | 300 💎 | Epic | one rank B (or harder) gate cleared | An outlined pill after your name. |
| `name.shim` | Shimmer | 700 💎 | Epic | best streak 30 days or more | Your avatar colour. A soft band of light crosses the name once every 8 s. A ✧ goes before it. |
| `name.star` | Starlight | 1500 💎 | Legendary | best streak 90 days or more | Gold to violet. A slow band of light every 12 s. A ✦ goes before it. |

### Why these prices

- A steady learner earns about 150–250 💎 a month (5–8 a day). A keen learner earns 300–500.
- **100 / 150 (Common):** the first item is 2–3 weeks away for a steady learner. This answers the guest's question fast.
- **200 (Rare titles):** about a month. The 30-day gift box (Epic, 100–180 💎) pays most of `title.steady`. That feels like a reward for the streak itself.
- **300 / 350:** 1–2 months. Gatebreaker also needs a B gate, which pays 50 💎.
- **700 (Shimmer):** about 3 months steady, 1.5–2 months keen. The first item that moves, so it costs more.
- **1500 (Starlight):** the long goal. It needs a 90-day streak. The 90-day Legendary box gives 250–400 💎. A keen learner gets there in 4–5 months, a steady one in 6+.

### Unlock rules

- A rule controls **buying** only. After you buy an item, you keep it, also when your streak breaks later.
- The rules use numbers that all courses have (streak, lessons or skills). Only Gatebreaker needs Hunter's Path. That is correct for its name.
- Locked items stay visible in the shop with 🔒 and the rule ("Needs a 30-day best streak · yours: 12"). They are goals, not secrets.

## Where it shows

| Place | Name style | Title | Note |
|---|---|---|---|
| Party page, member list (`partyView`, `.pmem`) | yes | yes | Main place. |
| Party comparison table header (`fillCompare`, `treeCompare`, `lifeCompare`) | yes | no | No room for a pill in a narrow column. |
| Party gate rows (`pgateCard`, `.pgm`) | yes | yes | Pill wraps under the name on a small phone. |
| Nudge banner (`nudgeBanner`) | yes | no | Uses `n.from` to find the sender. |
| Switch learner / Account sheet (`.who`) | yes | yes | Your own family device list. |
| Shop preview ("Your name in the party") | yes | yes | Shows you what others see. |
| Failed gate line ("X's run broke"), join requests, toasts, push notifications | **no** | **no** | A style must not decorate bad news or sway a yes / no. Toasts and pushes are plain text. |
| Top bar `userChip` | no change | no change | It shows the avatar only. |

Everyone in your party sees your style. People outside your party do not see your name at all today, so nothing changes there.

**Hunter themes (all three):** coloured names use the dark-surface colours. Titles are square-cornered, uppercase, with a thin violet edge. That is different from the blue, centred, filled `.sys-h` System headers.
**Classic and Eurozeit:** they keep the round-1 light look (light-surface colours, soft round pills). Classic dark uses the dark-surface colours. I did not change them in round 2. See open question 6.
**Calm (light and dark):** a separate look. See the next section.

## Calm look (round 2): paper, ink and craft

In Calm, a name style is a print or craft technique. There is no glow, no gradient, no blur and no glyph mark (● ◐ ✧ ✦ are hidden).
All Calm names use the serif (`"Iowan Old Style","Palatino Linotype",Georgia,serif`). A name without a style stays in the app's bold sans.
So even the cheapest style is clearly different from a plain name.

| id | Calm name | Calm look | Cue besides colour |
|---|---|---|---|
| `name.sig` | Ink | Bold serif in your ink colour. | Serif, not sans. |
| `name.brush` | Pen stroke | Italic serif in your ink. A tapered fountain-pen stroke under the name, in the same ink. | The pen stroke. |
| `name.duo` | Two inks | The first letter is 1.3× larger and in a second ink (a rubricated initial). The rest is in the first ink. | The large initial. |
| `name.shim` | Stitched | Small capitals in your ink. A line of running stitches (dashed, 1.5 px) under the name. It does not move. | Small capitals and stitches. |
| `name.star` | Gold foil | Small capitals in foil gold. A double hairline rule under the name. A thin bright line runs along the rule once every 6 s. | Double rule. |
| titles | Printed label | Serif capitals, letter-spaced, 1 px frame, 2 px corners, no fill, no emoji. Rare titles: single rule. Gatebreaker (Epic): double rule. | The word, and the double rule for Epic. |

### Calm colours

Your ink comes from your avatar colour. The app maps it to the nearest muted pigment. Every value passes 4.5:1 on `#fffdf9` and `#f6f3ee` (light) and on `#232a31` and `#1b2026` (dark). The lowest ratio is 5.07:1.

| Avatar colour | Pigment | Light | Dark |
|---|---|---|---|
| `#1c7cd6` | ink blue | `#2f4a7a` | `#9db2dc` |
| `#ce4fa0` | mulberry | `#7a3d66` | `#d6a0c4` |
| `#2f9e6b` | forest | `#3f6b4a` | `#92c09e` |
| `#e8590c` | terracotta | `#a3502f` | `#e3a183` |
| `#7048e8` | plum | `#6a4a78` | `#c3a6d6` |
| `#0c8599` | deep teal | `#2a6266` | `#7fc1c0` |
| `#d6336c` | madder | `#8e3f5a` | `#e0a0b4` |
| `#5c940d` | olive | `#5b6a24` | `#b8c27a` |
| `#f08c00` | umber | `#85602a` | `#d8b27a` |
| `#495057` / other | slate | `#56606b` | `#aab3bd` |

Fixed inks (they do not use your avatar colour):
- Two inks, **Ember**: initial terracotta `#a3502f` / `#e3a183`, rest umber-brown `#6e4a26` / `#d8b27a`.
- Two inks, **Tide**: initial forest `#3f6b4a` / `#92c09e`, rest ink blue `#2f4a7a` / `#9db2dc`.
- Gold foil: text `#7d5a12` / `#dcb766`. Rule `#b5832a` / `#c9a24e` (decoration only). Moving line `#f1dc9e` / `#fff3cf`.
- Titles: Bookworm forest `#3f6b4a` / `#92c09e`. Steady terracotta `#a3502f` / `#e3a183`. Gatebreaker ink blue `#2f4a7a` / `#9db2dc`.

No Calm ink is the app's failure red `#c0533d` or warning amber `#c98f2e`. Terracotta and gold foil are browner and darker than both.

### Calm shop rows

The shop uses one column in Calm. Each row shows the name preview (20 px), then name, rarity and price, then the Calm description, then the button on its own line. No text sits next to the button, so nothing gets cramped at 390 px.

## Rules: readable, not "official", no impersonation

- The name text always comes from the account. A style cannot add, hide or change letters.
- Titles come from a fixed list in the app. There is no free text. The server stores ids only. The client ignores an unknown id and shows the plain name.
- Titles never use these words or looks: Admin, Mod, Staff, System, Official, Team, Dev, LevelUp, Verified, ✓ check marks, 🛡 shields, 👑 crowns. Titles are never filled badges (the app uses filled badges for counts and gate ranks).
- No style uses red or amber as the main colour. Those mean "failed" and "warning" in the app.
- Developer accounts (`_…`) get no special look.
- Two people may pick the same style. The avatar and the name still tell them apart.

## Accessibility

- **Contrast.** Every colour has a light value and a dark value. Each value passes 4.5:1 against every card and page background of all 6 themes (checked against `#fff`, `#fffdf9`, `#f6f3ee`, `#f1f2f8`, `#f7f7f5` and `#1c1f24`, `#232a31`, Hunter card `≈#091022`, `#121417`, `#1b2026`). Avatar colour pairs (light / dark):
  `#1c7cd6` → `#196fbf` / `#4498e6`; `#ce4fa0` → `#bb348a` / `#d76fb1`; `#2f9e6b` → `#247b53` / `#31a670`; `#e8590c` → `#bc480a` / `#f3661a`; `#7048e8` → `#7048e8` / `#9e83ef`; `#0c8599` → `#0b7586` / `#0fa2ba`; `#d6336c` → `#cc2962` / `#e16a94`; `#5c940d` → `#4b780b` / `#65a20e`; `#f08c00` → `#9e5c00` / `#f08c00`; `#495057` → `#495057` / `#8c959e`.
  Gradient stops: Ember `#a33f12 → #8a3a8f` / `#ffb27a → #e0a3ff`; Tide `#2b5f8a → #0b5f6e` / `#9ad2ff → #7fe0d0`; Starlight `#8a5a00 → #5a2ea6` / `#ffd36b → #c7a8ff`.
  The light band in Shimmer and Starlight is darker on light themes and lighter on dark themes, so contrast goes up, never down.
- **Colour-blind cue.** Hunter: each style has a shape as well as a colour: ● Signature, the wave for Brush, ◐ Two-tone, ✧ Shimmer, ✦ Starlight. Titles are text with an icon.
  Calm: the cue is the type and the line: serif (Ink), italic + pen stroke, large initial, small capitals + stitches, small capitals + double rule. Titles are words; Epic has a double frame. The mockup's "No colour" toggle shows that each style is still clear.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, nothing moves. Hunter: the light band stays still at 70 % of the name (a sheen), and the ✧ / ✦ mark stays.
  Calm: only Gold foil moves (a thin line on the rule, every 6 s). With reduced motion, the line is gone and the double rule stays.
- **Screen readers.** The marks are `aria-hidden`. A screen reader reads the name, then the title text ("Sam, Bookworm").
- **Text size.** Marks and pills use `em` and `--fs`, so they scale with the text-size setting.

## Implementation notes

### Data

Private (the wallet; the wallet design decides where it lives):
```json
"wallet": { "gems": 420, "owned": ["name.sig", "title.bookworm"] }
```
Public (in `users.json`, inside the existing `avatar` object, next to `sym`, `color`, `rank`):
```json
"avatar": { "sym": "⚔️", "color": "#0c8599", "rank": "C", "look": { "name": "duo", "pal": "tide", "title": "steady" } }
```

### What the server must send

- **Nothing new for display.** `GET /api/users` already returns each learner's `avatar`. The client already draws avatars from `USERS` (`userInfo(id)`) on the Party page, gate rows and sheets. `look` rides along in `avatar`.
- The party routes (`party_view`, `pg_view`) do not change. They send ids; the client finds the look by id.
- `server_fastapi/main.py`, `AvatarIn`: add one optional field `look` with `name` (`^(sig|brush|duo|shim|star)$` or `""`), `pal` (`^(ember|tide)$`) and `title` (`^(bookworm|steady|gatebreaker)$` or `""`). In `auth_avatar`, refuse (403 "you don't own that") an id that is not in the learner's `wallet.owned`. `""` removes it. This stops a learner from equipping an item they did not buy by calling the API.
- Freshness: `USERS` loads at app start. So others see a new style after their next app start. If that is too slow, option A: `refreshParty()` (runs every 5 min, and every 15 s on the Party page) also reloads `/api/users`. Option B: add `"look"` to each member in `party_view` and `pg_view` (one expression each). A is client-only; B is fresher but touches two server functions. I suggest A.

### Client (`app/js/app.js`)

- One helper, `nameTag(id, name, {title, you})`, next to `avatar()`. It returns `<span class="nm sig" style="--uc-l:…;--uc-d:…"><span class="nmk" aria-hidden="true">●</span><span class="t">Sam</span></span>` plus an optional `<span class="ntitle">…</span>`. It escapes the name with `esc()`. It falls back to `esc(name)` for no style or an unknown id.
- Replace `esc(x.name)` with `nameTag(…)` in: `partyView` member list, the three compare tables (no title), `pgateCard` member rows, `nudgeBanner` (no title, use `n.from`), the switch-learner and account sheets.
- Keep plain: `failedByName`, join requests, `toast()` texts, notification texts.
- `NAME_COLS`: a map from the 10 `AV_COLORS` to their light / dark pair (table above). For a colour that is not in the map, use `#495057` / `#8c959e`.
- The shop screen itself (list, buy, equip) belongs to the shared shop design. This area adds two sections there: "Name style" and "Title", plus the live preview. See the mockup.

### CSS (`app/styles.css`)

Copy the block marked `NAME STYLES` from `mockup.html`. The parts:
- `.nm` sets `--uc`, `--g1`, `--g2`, `--hi` from the light values. Dark surfaces switch them to the dark values: `body.theme-sl .nm`, `@media (prefers-color-scheme: dark) { .nm, body.theme-calm .nm }`. `body.theme-ez .nm` keeps the light values (Eurozeit has no dark mode).
- `.nm.sig`, `.nm.brush`, `.nm.duo.ember`, `.nm.duo.tide`, `.nm.shim`, `.nm.star`, `.nmk`, `.ntitle`, `body.theme-sl .ntitle`.
- One new keyframe, `nmsweep` (background-position only; cheap). The reduced-motion rule stops it.
- Calm block (marked `CALM (round 2)` in the mockup; in the app use `body.theme-calm` for `.calm`, and the dark media query for `.calm.dark`):
  `.nm` sets `--ci` from `--ci-l` / `--ci-d` and the serif. `.nmk` is hidden. `.nm .t` gets plain `color:var(--ci)` and no background or animation.
  Pen stroke: `.t::after`, filled with `--ci`, masked by a small inline SVG stroke. Two inks: `nameTag` wraps the first letter in `<span class="ini">` (only for `duo`; use `Array.from` so an emoji or accent stays whole).
  Stitched: `text-decoration: underline dashed`. Gold foil: `::before` draws the double rule, `::after` is the moving line (keyframe `foil`, 6 s).
  Titles: `.ntitle.<id>` sets `--ti-l` / `--ti-d`. The emoji span gets `class="ic"`, hidden in Calm.
- `nameTag` sends four inline variables: `--uc-l`, `--uc-d` (Hunter / Classic) and `--ci-l`, `--ci-d` (Calm, from a new `NAME_INKS` map, table above). Two inks and Gold foil set their own `--ci` in CSS, so the avatar ink does not apply to them.
- Shimmer and Starlight use two background layers clipped to the text: a moving light band over a fixed colour. Browsers without `background-clip: text` show the plain `--uc` colour.

## Open questions for the owner

1. **Titles: buy, or earn for free?** I made them cost 💎 *and* need a rule. Option: titles are free once the rule is met, and only name styles cost 💎. Free titles reward learning more directly. Paid titles give more to spend on.
2. **Rank-based items?** I did not gate anything on Hunter rank. The rank in `avatar.rank` comes from the client, so the server cannot trust it. Also many learners never use Hunter's Path. OK?
3. **Freshness:** option A (client reloads `/api/users`) or option B (server adds `look` to party members)? I suggest A.
4. **Same display names.** Two learners can have the same display name today. A style does not cause this, but it could make one look "more real". Should the Party page show the user id when two names match?
5. **Light themes and motion.** In Calm, only Gold foil moves now (a thin line on the rule, every 6 s). Shimmer (Stitched) does not move in Calm. Classic still has the round-1 motion. OK?
6. **Classic and Eurozeit.** They keep the round-1 light look. Should they use the Calm look (serif ink, stitches, foil) too? It is a CSS-only change.
7. **Calm names differ from Hunter names.** "Shimmer" looks like stitches in Calm, and "Starlight" looks like gold foil. Should the shop show the Calm name ("Stitched", "Gold foil") as the item name in Calm? The mockup shows the shop name and the Calm description.
