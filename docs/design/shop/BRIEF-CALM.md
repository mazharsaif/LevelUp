# Calm redesign brief (11-28, round 2)

Read `BRIEF.md` first. This file adds to it. The owner rejected the **Calm** look of all five first designs:
"The colours are not good. They seem awkward. Recreate the designs." The Hunter look stays as it is.

## Your task

Redo the Calm look of your area. Rebuild the Calm part of `mockup.html` from scratch. Do not patch the old Calm CSS.
Keep the Hunter part working. Keep the item list (ids, prices, rules) unless a Calm look cannot work; then say why.
Update the README sections on Calm (and Classic, if you touched it).

## What went wrong in round 1 (do not repeat)

- Purple haze or glow blobs on cream paper. On light paper a glow looks like a stain.
- Colours that fight the Calm palette: bright violet, neon, cold blue next to the warm teal.
- Bought colours that barely show (a thin ring only), so the item feels like nothing.
- Text that spills out of cards, labels that sit under the card edge, cramped two-column cards.
- Many small mismatched shape glyphs (● ◆ ✚ ▲ ★ ○ ⬟) next to names. They look busy.
- Gradients and shadows copied from Hunter and toned down. Calm needs its own idea, not a weaker Hunter.

## The Calm idea: paper, ink and craft

Calm is a quiet book on warm paper. Items should feel like **stationery and print**: ink colours, foil stamping,
letterpress, wax seals, embroidery thread, bookbinding cloth, pressed flowers, a fountain-pen signature.
- Flat colour, hairline rules (1–1.5 px), solid fills. No glow, no blur, no neon, no drop shadows beyond `--shadow`.
- Colour comes from a small set of **muted pigments** that sit well on `#f6f3ee` paper next to teal `#2f6f73`:
  e.g. ink blue `#2f4a7a`, forest `#3f6b4a`, oxblood `#8a3b36`, ochre `#b5832a`, plum `#6a4a78`, slate `#56606b`,
  terracotta `#c8704f`. Pick per item; make the dark-mode pair lighter, not neon.
- Premium items get richness from **material**, not light: a foil-gold hairline, a double rule, a stitched border,
  a small engraved pattern, a two-ink print. Legendary can have a slow (≥ 3 s) shimmer of a thin line, never a halo.
- Typography: Calm headings use the serif (`"Iowan Old Style","Palatino Linotype",Georgia,serif`). Use it for names and
  titles where it helps.
- One cue besides colour: a pattern, a line style, a shape of the corner, or the item name. Not a row of glyphs.
- Layout: one-column item rows (or roomy cards) at 390 px. Every text fits inside its card. Generous padding (14–16 px).

## Real Calm tokens (from `app/styles.css`, `body.theme-calm`)

Light: `--bg:#f6f3ee --card:#fffdf9 --ink:#22303c --muted:#6b7682 --line:#e4ddd2 --green:#2f6f73 --green-d:#24575a
--green-l:#dcecea --blue:#3d5a98 --red:#c0533d --amber:#c98f2e --amber-l:#f8eed8 --pl:#7a5a9c --terra:#c8704f`.
Dark: `--bg:#1b2026 --card:#232a31 --ink:#e8e3da --muted:#9aa3ad --line:#353e48 --green:#5fb3ac --green-l:#22393a
--blue:#8aa6e0 --amber:#e2b35e --pl:#b79ad8 --terra:#e0906f`.
Cards: radius 14 px, 1 px `--line` border. Buttons: flat, radius 12 px, `--green` fill, white text. Rank letter tile
in Calm: 44 px, radius 12 px, 2 px border, flat, rank colours E `#7d8792`, D `#3f7d4e`, C `--blue`, B `--pl`, A `--terra`, S `--amber`.
Copy these so the mockup looks like the real app. Show Calm light **and** Calm dark.

## Check your own work (required)

Render screenshots and look at them before you finish. Fix what looks awkward.
```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
cd /tmp/claude-1000/-home-mazhar-Projects-LevelUp/773e8208-2554-4c62-8931-3697b98a3490/scratchpad/pt
node shot.mjs <abs path to mockup.html> <abs out.png> "<optional JS to run first, e.g. click the Calm toggle>"
```
Save screenshots in that scratchpad folder only (e.g. `calm2_<area>_light.png`). Read the PNG to see it.
Check: contrast (text ≥ 4.5:1), nothing overflows, every item is clearly different in light and dark, it feels calm.

Reply with: what you changed for Calm, the final Calm colours per item, and the screenshot paths.
