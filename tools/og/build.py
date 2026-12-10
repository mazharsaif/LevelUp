"""Build the link-preview card app/icons/og-card.png (1200x630, no transparency).

WhatsApp fills transparent pixels with white. The old preview used the rounded
app icon, so the four corners showed white. This card is full-bleed.
Run: uv run --with resvg-py python tools/og/build.py
"""
import re
from pathlib import Path
import resvg_py  # type: ignore[import-not-found]

root = Path(__file__).resolve().parents[2]
icon = (root / "app/icons/icon.svg").read_text()
m = re.search(r"<defs>(.*?)</defs>", icon, re.S)
assert m is not None
defs = m.group(1)
body = icon.split("</defs>", 1)[1].replace("</svg>", "")

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>{defs}
<linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1d70"/><stop offset=".55" stop-color="#121945"/><stop offset="1" stop-color="#070a1c"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7b5cff" stop-opacity=".55"/><stop offset="1" stop-color="#7b5cff" stop-opacity="0"/></radialGradient>
<linearGradient id="word" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb627"/></linearGradient>
</defs>
<rect width="1200" height="630" fill="url(#card)"/>
<circle cx="330" cy="315" r="330" fill="url(#glow)"/>
<g transform="translate(110 95) scale(.8)">{body}</g>
<text x="590" y="300" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="112" fill="url(#word)">LevelUp</text>
<text x="594" y="372" font-family="DejaVu Sans, sans-serif" font-size="40" fill="#ffffff">Learn it before you forget it</text>
<text x="594" y="432" font-family="DejaVu Sans, sans-serif" font-size="28" fill="#b9b4ff">Spaced-repetition lessons and reviews</text>
<text x="594" y="520" font-family="DejaVu Sans, sans-serif" font-size="26" fill="#8f8ac8">levelrise.org</text>
</svg>"""
(root / "tools/og/og-card.svg").write_text(svg)
png = bytes(resvg_py.svg_to_bytes(svg_string=svg, font_dirs=["/usr/share/fonts/truetype/dejavu"]))
(root / "app/icons/og-card.png").write_bytes(png)
print(len(png))
