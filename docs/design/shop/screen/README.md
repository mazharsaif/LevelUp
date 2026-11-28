# 💎 Shop: screen, buy and equip flow, wallet move (design 11-28)

Scope: where the shop lives, the shop layout, the buy and equip flow, the "not enough 💎" state, and the move to one wallet.
Other designers design the items (auras, frames, name styles, celebrations). This design uses placeholder items.
Mockup: `mockup.html` (390 px, theme button cycles Hunter → Calm light → Calm dark, reduced-motion toggle, balance and rank buttons).
Calm round 2 (11-28): the Calm look is rebuilt from scratch. See section 2a. The Hunter look did not change.

## 1. Entry points

| Where | Today | After |
|---|---|---|
| Top-bar chip `⚡ XP · 💎 n` (every course, `gemChip()`) | Opens the "XP & Diamonds" sheet (`treasureSheet()`) | Same sheet. The 💎 number is the **wallet** balance. A small "NEW" tag shows until the first shop visit. |
| "XP & Diamonds" sheet | Balance, gift boxes, recent | A **🛍️ Diamond shop** card at the top: "Looks for your profile. Cosmetic only. N items you can buy now." "Recent" shows all courses (course icon) and buys. |
| Hunter's Path Today chips (`hchips`) | `💎 n` is a plain `<span>` | `💎 n ›` is a button. It opens the shop directly. |
| License / stats page (Hunter) | — | One row "Looks: ✨ Aura A · 🖼️ Default …  Change ›". It opens the shop. |
| After a gift box "Collect" | "New balance: n 💎" | Adds a quiet link "See shop ›", only when a new item became affordable. No toast, no pop-up. |

No bottom-tab entry. The shop is a reward corner, not a main task. It must not pull time from learning.

## 2. Shop layout (390 px)

The shop is a **full-height sheet** (the app's `sheet()` pattern, ~100% height, ✕ closes, Android back closes).
Top to bottom:

1. **Header**: ✕, "Shop", wallet pill `💎 340` (Calm adds a small "WALLET" label). If the balance is negative, the pill has an amber border.
2. **Preview stage** (150 px, stays at the top): the learner's avatar, name, level and rank.
   It shows all equipped items. A tapped item shows on top of them. The label says "Wearing now" or "Trying on · not bought".
   Celebration items get a "▶ Play preview" button (no autoplay).
3. **Category tabs**: ✨ Auras · 🖼️ Frames · 🔤 Name styles · 🎉 Celebrations. Hunter: pills that scroll sideways. Calm: text tabs without emoji, all four fit at 390 px. The last tab opened is remembered on this device (`localStorage`, try/catch).
4. **Item list**: Hunter uses a 2-column grid. Calm uses one-column rows (see 2a). The first card in each category is **Default** (free, "the look you have today").
   Card: swatch, name, rarity (◆ count + word), state.
5. **Action bar** (fixed at the bottom): text and the one main action for the tapped item.

### Card states (each has a word and an icon, not only a colour)

| State | Card line | Action bar |
|---|---|---|
| Equipped | `✓ Wearing`, green border, `✓ ON` badge | `✓ Wearing` (disabled) + `Wear default` |
| Owned | `Owned · tap to wear` | `Wear it` |
| Affordable | `💎 300` | `Buy · 💎 300` |
| Too expensive | `💎 700 · 360 more` | `How to earn 360 more 💎` (opens the earn panel) |
| Locked by rule | `🔒 Needs rank C`, swatch greyed | `🔒 Needs rank C` (disabled) + the rule in words |

A locked item can still be previewed. Lock wins over price: a locked item never shows "X more 💎".

### 2a. The Calm look (round 2): a catalogue page

The owner rejected the round-1 Calm colours. Calm is now rebuilt as a well-set catalogue page on warm paper.
It uses flat colour, hairline rules and the serif. It has no glow, no gradient and no blur.
Hunter keeps its own look. Calm is not a weaker Hunter.

**Tokens.** The mockup copies the real Calm tokens from `body.theme-calm` (`--bg #f6f3ee`, `--card #fffdf9`, `--ink #22303c`,
`--muted #6b7682`, `--line #e4ddd2`, `--green #2f6f73`, dark pair as in the app). It adds four small tokens:

| Token | Light | Dark | Use |
|---|---|---|---|
| `--rule` | `#cfc5b5` | `#4a5563` | Dotted leaders, double rules, empty ◇ marks |
| `--amber-t` | `#87590f` | `#e2b35e` | Amber text ("Trying on", negative balance) |
| `--dis` | `#4f5965` | `#c2c9d1` | Text on a disabled button (≥ 5:1, the 🔒 rule must be readable) |
| `--on-green` | `#fff` | `#0f2322` | Text on a teal button. In dark, white on `#5fb3ac` is only 2.3:1, so dark text is used. |

**Rarity inks.** One ink colour per rarity. The word, the ◆ marks and the placeholder swatch use this ink.
Empty marks (◇) use `--rule`, so the count reads at a glance.

| Rarity | Light | Contrast on card | Dark | Contrast on card |
|---|---|---|---|---|
| Common ◆ | slate `#56606b` | 6.3:1 | `#aab3bd` | 6.8:1 |
| Rare ◆◆ | ink blue `#2f4a7a` | 8.7:1 | `#9fb5e0` | 7.0:1 |
| Epic ◆◆◆ | plum `#6a4a78` | 7.2:1 | `#c4a8d6` | 6.9:1 |
| Legendary ◆◆◆◆ | dark ochre `#8a6418` | 5.3:1 | `#e2b35e` | 7.5:1 |

The ochre `#b5832a` from the brief is too light for text (2.9:1). It stays as the **foil** colour (`--foil`):
a Legendary swatch gets a 3 px double rule in foil. An Epic swatch gets a 1.5 px rule in its ink. Common and Rare have a plain hairline.

**Each part in Calm:**
- **Header**: "Shop" in the serif, 24 px. Wallet: a flat card-colour tag, 1 px `--line` border, radius 12, "WALLET" in small caps, tabular numbers.
  Negative balance: 1.5 px amber border, `--amber-l` fill, the number in `--amber-t`.
- **Preview stage**: a printed plate. Card colour, 1 px border, and an inner hairline 6 px inside (double rule).
  The tag "WEARING NOW" / "TRYING ON · NOT BOUGHT" sits top left in small caps; "Trying on" is in `--amber-t`.
  The name is in the serif, 24 px. Placeholder looks: aura = a flat tint band plus a 1.5 px ink ring; frame = a 5 px double rule; name style = italic serif in the ink with a 1.5 px underline.
- **Tabs**: text tabs like a book's section index. The open tab is ink, bold, with a 2 px teal underline. Others are muted. No pills, no emoji.
- **Item rows**: one column, gap 10 px, padding 14 × 16 px, min height 80 px, radius 14, card colour.
  Left: a 52 px swatch plate. Middle: the name in the serif (17 px), and under it the rarity word and ◆ marks.
  Right: the state, right-aligned, max 118 px wide, so text never leaves the card.
- **Buy confirm**: a receipt. Each line has a dotted leader to the amount. A double rule sits above "After". Cancel (outline) on the left, Buy (teal) on the right.
- **Success**: a round stamped seal "Yours" (serif italic, teal double ring, turned −10°) appears top right on the plate for about 2 s. It replaces the Hunter ✨ burst.
  "▶ Play preview" on a celebration shows the same seal with "Well done". (The celebrations designer owns the real preview.)
- **Toast**: ink background, paper text, radius 10. No shadow beyond `--shadow`.
- **Earn panel and "one wallet" notice**: hairline or dotted row rules. Emoji icons in the earn list are greyed (like the app's Calm tab bar).

**Card states in Calm** (each has a word; colour only helps):

| State | Row look |
|---|---|
| Equipped | 1.5 px teal border, 4 px teal bar on the left edge, "✓ Wearing" in teal |
| Selected (tapped) | 1.5 px ink outline, 2 px outside the row |
| Owned | "Owned" in ink, "tap to wear" in muted under it |
| Affordable | "💎 300" in ink, 16 px |
| Too expensive | "💎 700" in ink, "360 more" in muted under it |
| Locked | "🔒 Needs rank C" in muted; the name is muted; fine diagonal hatching over the swatch |

**For the developer**: put the Calm shop rules under `body.theme-calm .shop …` in `app/styles.css`. Use the same HTML as Hunter; only CSS changes the grid to rows. The mockup's `.phone.calm` block is the source to copy.

**Classic** is not touched in this round. Classic can use the Calm rules with its own tokens, or the Hunter rules without the glow. (Open question 7.)

## 3. Buy flow

1. Tap a card → preview + action bar `Buy · 💎 300`. Nothing is spent.
2. Tap `Buy` → the action bar turns into a **confirm panel** in the same sheet (no `confirm()`):
   "Buy Aura B?" · Price 💎 300 · You have 💎 340 · After 💎 40 · `[Cancel] [Buy for 💎 300]`.
   - The confirm button is **disabled for 400 ms** and sits in a different place from the first button. A double tap cannot buy.
   - Cancel is on the left and is the safe default.
3. **Success**: "✓ Aura B is yours · 💎 40 left. It stays yours, in every course." · `[Not now] [Wear it now]`.
   Hunter: a short ✨ burst plays on the preview. Calm: a stamped "Yours" seal shows on the preview. Reduced motion: both show still, with no movement. The wallet number updates at once.
4. **Equip / unequip**: `Wear it` on an owned card. `Wear default` (or the Default card) takes the item off. One item per category.
   Equip is free and instant. A small toast says "Wearing Aura B" or "Back to default".

No refunds and no "sell". Reason: it keeps the log simple, and a cheap mistake costs little. (Open question 3.)

## 4. "Not enough 💎" panel

Opened from `How to earn N more 💎`. Tone: calm, no timers, no red.

- "260 more 💎 for Frame B. No rush. Diamonds never expire, and prices stay the same."
- "At your pace (about 9 💎 a day) that is about 5 weeks." Pace = wallet earnings in the last 30 days / 30. Hide the line when there is less than 7 days of history.
- A short list, with today's status where known: 🗓️ language daily quest +5 (`✓ today`), ⚔️ all Hunter daily quests +2, 🎁 next gift box in N days (tier and range), 🌀 gates E 5 … S 150, 👥 party gate +20.
  Show only the sources that apply to this learner (no Hunter lines if they never opened Hunter's Path; then add one line "Hunter's Path gates also pay 💎").
- One button: `OK`.

## 5. The wallet move (per course → one per learner)

### Today
Each course state `S` has `gems` (number) and `gemLog` (`{d, n, why}`). It is saved per course on the server as
`progress/<uid>.json` (German A1) or `progress/<uid>@<course>.json`, by `PUT /api/state/{uid}?c=<course>`.
The server rejects stale writes (409) and keeps a daily backup. The client merges two copies with `merge.js` (`balance()`:
newer balance + the other side's log lines it lacks). `store.js addGems` trims `gemLog` to 100 lines; `life.js gems()` does not trim.

### Proposed data shape: a learner-level file, synced like a course

```js
// progress/<uid>@wallet.json   (localStorage key a1.state.<uid>@wallet, guest: a1.state.guest@wallet)
{
  v: 1,
  updated: 1764300000000, syncBase: 0,           // same sync fields as a course state
  log: [                                           // the only source of truth for the balance
    { id: "from:de-a1", n: 210, d: "2026-11-30", why: "Moved from German A1" },
    { id: "from:hunter",  n: 130, d: "2026-11-30", why: "Moved from Hunter's Path" },
    { id: "e:k3f9x2",   n: 5,   d: "2026-12-01", why: "Daily quest cleared", c: "de-a1" },
    { id: "buy:aura.b", n: -300, d: "2026-12-02", why: "Bought Aura B", item: "aura.b" }
  ],
  equip: { aura: { id: "aura.b", at: 1764300000000 } },   // per slot; missing slot = default
  seenShop: true, movedNote: true                             // one-time UI flags
}
// derived, never stored: gems = sum(log.n); owned = log ids "buy:*" → item ids
```

Why a derived balance: no number can drift from its log. Merging two devices is a union of log lines by `id`.

### Merge rules (new `mergeWallet(a, b)` in `merge.js`)
- `log`: union by `id`.
  - `from:<course>` lines: keep the **larger** `n` (see the move below).
  - Every other id is unique (`e:` + random id; `buy:` + item id), so the same line never counts twice.
- `equip`: per slot, the entry with the later `at`.
- flags: `true` wins.
- Same item bought on two devices → one `buy:aura.b` line → charged once.
- Two **different** items bought offline on two devices from the same diamonds → the balance can go **below 0** after the merge.
  The learner keeps both items. The pill turns amber, an explanation shows, and buying waits until the balance is ≥ 0. New earnings fill the gap.
  (Simple and honest. The other choice, taking an item back, feels bad and needs more code.)

### The one-time move (idempotent, safe on two devices)
The move is not one event. It is a rule that the client applies every time it loads a course:

> For each course state `S` the client loads: upsert the wallet line `from:<course>` with `n = max(existing n, S.gems)`.

- Runs twice → same line, same `n`. No double count.
- Two devices run it with different course balances → the merge keeps the larger `n`. After the course states merge (existing `balance()`), the next load raises `n` again if needed.
- An old app version (before the service-worker update) still adds 💎 to `S.gems` → the next new-app load sweeps the increase into `from:<course>`.
- After the move, new code **never** writes `S.gems` / `S.gemLog` again. They stay frozen as history (do not delete them; daily backups and old app versions still read them).
- A course reset (`resetAll`) sets `S.gems` to 0. The `from:` line keeps its max, so a course reset no longer removes diamonds. (Open question 2.)

The client only loads one course at a time. So the **server** seeds the wallet once: on the first `GET` of a wallet that does not exist,
it reads every `progress/<uid>[@course].json`, writes one `from:<course>` line per course with `gems > 0`, and saves the file.
Later client loads then raise any line that was behind. The "One wallet now" notice lists these lines (mockup phone 2).

### Server (small)
- Option A (recommended): reuse `GET/PUT /api/state/{uid}?c=wallet`. It already gives the lock, the 409 for stale writes, the daily backup and the file layout.
  Two changes: (1) `put_state` checks `"settings" in new and "words" in new`; let `c == "wallet"` pass with `"log" in new` instead.
  (2) `get_state` with `c == "wallet"` and no file → build the seed (above). `/api/states?c=wallet` must **not** return other members' wallets (privacy: logs show buys); return `{}` for it.
- Option B: new endpoints `/api/wallet/{uid}` with the server as the only judge of buys (no negative balance ever).
  Cleaner money rules, but buys and earnings then need the network, and today all 💎 are earned offline in the client. More work. Not recommended now.

### Client (where things change)
- `store.js`: load the wallet once after login (`switchUser`), not on each course switch. Keep it in a module variable `WAL` with its own `save()` / `push()` / `pick()` (copy the course pattern; same `updated` / `syncBase` rules). Replace `addGems` with `walletAdd(n, why)`, which adds an `e:` line with `c: COURSE`. Apply the `from:` rule in `normalize()` after a course loads. `claimGuest()` regex (`a1\.(state|hero|course)\.guest(@.*)?`) already moves `a1.state.guest@wallet`.
- `life.js gems()`: call `walletAdd`.
- `merge.js`: add `mergeWallet`. Leave the course `balance()` for the frozen fields.
- `app.js`: `gemChip()`, `treasureSheet()`, the Hunter `hchips`, the `summary()` export (`diamonds`) and the widget use `walletGems()`. Add `shopSheet()`. Change the reset text "your lessons, words, XP, 💎 and streak start again" → drop "💎".
- Log size: keep every line. About 2–3 lines a day is about 60 KB a year. Compaction can come later.

### What the old per-course chips show afterwards
Every 💎 chip shows the **same wallet number** in every course. The sheet tile says "Diamonds · all courses".
The Party comparison row "Diamonds" (per course) is dropped, or shows the wallet only if the owner wants it (open question 4).

### Risks
| Risk | Effect | Mitigation |
|---|---|---|
| Old app version on one device keeps earning into `S.gems` | Wallet lags | `from:` sweep on next new-app load; bump `sw.js` version |
| Two devices buy different items offline | Balance < 0 | Allowed, shown in amber, buys wait; no items removed |
| Server seed and a client both write the new wallet | 409 | Normal 409 → merge path; `from:` max rule makes it converge |
| Course reset or restored backup | Before: 💎 lost with the course. After: 💎 kept | Intended (confirm, Q2) |
| Bug in the move | Learner sees a wrong balance | Course `gems` stay frozen, never deleted, so the wallet can be rebuilt. Test on `_test_user1…` and the local scratch server first |
| Guest signs up | Wallet must follow | `claimGuest` already renames `a1.state.guest@*` keys, so `@wallet` moves too |
| Cheating by editing localStorage | Free cosmetics | Accepted: cosmetics only, no leaderboard of 💎 |

## 6. Accessibility
- Every state has a word and an icon (✓, 🔒, "Owned", "X more"). Rarity = word + ◆ count. Never colour alone.
- Calm: every text colour is ≥ 4.5:1 on its background, in light and dark (table in 2a; muted text 4.55:1 light, 5.7:1 dark). Disabled buttons use `--dis` (5.3:1 light, 6.5:1 dark), because the 🔒 rule on them must be readable.
- Calm locked items have a second cue besides the word: diagonal hatching over the swatch. Equipped rows have a teal bar on the left edge as well as "✓ Wearing".
- Touch targets ≥ 44 px. Tabs use `role="tab"` / `aria-selected`. The wallet pill has `aria-label="Your diamonds"`.
- `prefers-reduced-motion`: no burst animation (static ✨ in Hunter, static seal in Calm), no sheet slide, no glow transition. Celebration previews show a still frame.
- Text sizes use `calc(… * var(--fs))` like the rest of the app.

## 7. Prices (placeholders)
The mockup uses Common 120 · Rare 300 · Epic 700 · Legendary 1500. Reason: a steady learner (~200 💎 a month) buys a first
Common in 2–3 weeks; a Legendary is a goal of 5–8 months. The item designers set the real prices.

## 8. Open questions for the owner
1. Shop as a full-height sheet (recommended: same pattern as today, back closes it) or a full page route (`#shop`, more room, own URL)?
2. A course reset no longer removes diamonds. OK? (Simplest. The other choice needs per-course tracking in the wallet.)
3. No refunds. Or allow "return within 24 h for a full refund"?
4. Party comparison: drop the "Diamonds" row, or show each member's wallet total (needs a small server field)?
5. Does the party see equipped items? If yes, `equip` must be public. Proposal: copy `equip` to `users.json` (like `avatar`, via a small `POST /api/auth/looks`) so the wallet file stays private.
6. Optional "⭐ Save as goal" on a too-expensive item (shows progress in the 💎 sheet)? Nice, but it adds a little pressure. Not in this mockup.
7. Classic theme: use the Calm shop rules (flat, one-column rows) with Classic tokens? Recommended, because Classic is also a light, flat theme.
8. Calm dark buttons: the app today puts white text on `#5fb3ac` (2.3:1). The shop mockup uses dark text `#0f2322` (6.6:1). Change it app-wide, or only in the shop?
