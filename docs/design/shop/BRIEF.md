# 💎 Diamond shop: shared design brief (11-28)

Read this first. You design ONE area of the shop (your task says which). Design only: write files in your own folder
`docs/design/shop/<your-area>/` and nowhere else. Do not edit app code, do not commit.

## Why

Feedback 5f92 (11-27, a guest): "Should I remove the diamond system? Is there anything meaningful in earning diamonds?"
They are right: since 11-26 diamonds (💎) can be earned but not spent. The owner decided: **diamonds buy cosmetics only.**

## Fixed decisions (do not reopen)

- Cosmetic only. Nothing bought changes XP, lives, streaks, gates, quests or learning. No pay-to-win, no real money.
- **One wallet per learner.** Today 💎 are saved per course; they will be added together into one learner wallet. An item
  bought once applies in every course.
- **All themes stay free.** Do not design paid themes.
- Original art only. No copyrighted characters or look-alikes (no Solo Leveling art, names or logos).
- Every item must work in **all 6 themes** (see below), in light and dark, at phone width (390 px), with
  `prefers-reduced-motion` (motion off or reduced, still recognisable) and for colour-blind users (never colour alone).

## The app

LevelUp (https://levelrise.org) is a learning app, phone first (Android WebView + web). Courses: German A1, French A1,
skill trees (Software Engineering, Data Science, Maths), and **Hunter's Path** (habits as an RPG: "gates" are challenges
of rank E, D, C, B, A, S; a learner has a level and a rank letter E → S; parties of friends share gates).

Files worth reading (read only the parts you need):
- `app/styles.css`: theme tokens at the top (`:root`, dark media query), Hunter theme `body.theme-sl` (~line 225),
  `@keyframes` (`lvl`, `pulse`, `gate`, `auraPulse`, `rise`, `gpop`).
- `app/js/hero.js`: the **aura** (`applyAura(lv)`: CSS var `--aura` 0 → 1 tints the Hunter theme purple as the level
  grows; overlay `#aura-fx`; names Faint … Sovereign) and the **rank emblem** (`rankEmblem(lv, size)`: `.emblem > .halo + .rank.E…S`).
- `app/js/app.js`: `THEMES` (~line 1585); Hunter's Path Today header with chips (search `hchips`); the License/stats page
  (search `Lives</b><div class="small muted">`); `partyView` (Party page); the 💎 sheet (search `Diamonds</span>`);
  `gemchip` (top bar ⚡ XP · 💎 count).
- `app/js/lesson.js`: `finish()` (lesson complete screen). `app/js/life.js`: `clear()` (gate cleared).
- Mockup style to copy: `docs/design/chatbot/05-older-chats.html` (phone frames, Hunter / Calm toggle, theme variables).

Themes (`THEMES` in app.js): ⚔️ Hunter System (`system`, dark sci-fi "system window", blue glow, `body.theme-sl`),
🛡️ Hunter Mid, 🗡️ Hunter Simple, 🌿 Calm (light, warm, quiet), 🎓 Eurozeit, 🟢 Classic. Many learners use Calm or Classic,
so items must also look good, and stay tasteful, outside the Hunter look.

## Economy (what a learner earns)

| Source | 💎 |
|---|---|
| Language daily quest cleared | +5 a day |
| Hunter's Path: all daily quests done | +2 a day |
| Streak gift boxes (at 7/14/21/30/45/60/75/90/120/150/180/365 days) | Common 15–30 (7 d), Rare 40–80 (14–21 d), Epic 100–180 (30–75 d), Legendary 250–400 (90+ d) |
| Gate cleared, by rank | E 5, D 10, C 25, B 50, A 80, S 150 |
| Party gate cleared together | +20 |

Rough guide: a steady learner (one language, daily) earns about 150–250 💎 a month plus gift boxes; a keen learner doing a
language and Hunter's Path earns about 300–500 a month. Prices should make a first item reachable in 2–4 weeks, and the
best items a goal of several months. Say why you chose each price.

## Deliverables (in `docs/design/shop/<your-area>/`)

1. `README.md`, in plain, short sentences (ASD-STE100 style: one idea per sentence, active voice):
   - the item list: id, name, price, rarity, any unlock rule (e.g. "needs rank C"), one line on its look;
   - where it shows (which screens; does the party see it?) and how it looks in Hunter and in Calm;
   - accessibility (reduced motion, contrast, colour-blind cue);
   - implementation notes for the developer: CSS variables/classes, the data shape (e.g. `wallet.owned: ["aura.gold"]`,
     `wallet.equip: {aura: "aura.gold"}`), what changes in which file; keep it small;
   - open questions for the owner, if any.
2. One self-contained HTML mockup (`mockup.html`) at 390 px phone width, with a Hunter / Calm toggle, showing every item
   (and its locked / owned / equipped states where it matters). Inline CSS/JS only, no external files. Respect
   `prefers-reduced-motion`.

Keep the scope to your area. When you finish, reply with a short summary: the items with prices, and any open question.
