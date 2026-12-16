"""Build the French pilot: patterns.md, frames.md, sounds.md and pilot.md (content/fr-a1/) -> app/data/fr-a1-patterns.json.
build_fr_content.py calls build(); do not run this file alone. Only developer accounts see the pilot (app/js/store.js, pilotOn).
"""
import json
from pathlib import Path
from typing import Any

import build_los_patterns as los

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "fr-a1"
OUT = ROOT / "app" / "data" / "fr-a1-patterns.json"
GROUPS = {"A": "Sounds and free words", "B": "The sentence engine", "C": "Nouns"}


def sounds(say: los.Say, errors: list[str]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for line in los.rows("sounds.md", SRC):
        if line.startswith("## "):
            ident, title, how = (c.strip() for c in line[3:].split("|"))
            out.append({"id": ident, "title": title, "how": how, "pairs": [], "say": []})
        elif line.startswith("say:"):
            de, en = (c.strip() for c in line[4:].split("|"))
            out[-1]["say"].append({"de": de, "en": en, "a": say(de)})
        elif "||" in line:
            pair = [[c.strip() for c in side.split("|")] for side in line.split("||")]
            out[-1]["pairs"].append([{"de": de, "en": en, "a": say(de)} for de, en in pair])
        else:
            errors.append(f"sounds.md: {line}")
    return out


def order(path: list[dict[str, Any]], errors: list[str]) -> list[str]:
    """The path items of the first units. An item must come after the item that opens it."""
    ids = [x for line in los.rows("pilot.md", SRC) for x in line.split("|")[2].split()]
    after = {p["id"]: p.get("after") for p in path}
    for k, x in enumerate(ids):
        if x not in after or x in ids[:k]:
            errors.append(f"pilot.md: {x} is unknown or comes two times")
        elif after[x] and after[x] not in ids[:k]:
            errors.append(f"pilot.md: {x} must come after {after[x]}")
    return ids


def build(path: list[dict[str, Any]], say: los.Say, errors: list[str]) -> dict[str, Any]:
    ids = order(path, errors)
    pats = los.patterns(say, errors, SRC, GROUPS, str)
    fr = los.frames(say, errors, SRC, str)
    errors += [f"patterns.md: {p['id']}: {x} is not in pilot.md" for p in pats for x in p["lessons"] if x not in ids]
    errors += [f"frames.md: {f['id']}: {f['lesson']} is not in pilot.md" for f in fr if f["lesson"] not in ids]
    drills = sounds(say, errors)
    print(f"French pilot: patterns {len(pats)} · frames {len(fr)} with {sum(len(f['items']) for f in fr)} sentences · ear drills {len(drills)} · path items {len(ids)}")
    return {"patterns": pats, "frames": fr, "hunts": [], "families": [], "lego": {}, "sounds": drills, "order": ids}


def write(data: dict[str, Any]) -> None:
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
