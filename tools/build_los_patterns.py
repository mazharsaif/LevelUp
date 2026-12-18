"""Build the pattern data of German A1: patterns.md, frames.md, hunts.md and families.md (content/de-los/)
-> app/data/de-los-patterns.json. build_los_content.py calls build(); do not run this file alone.

The data is a separate file, because the Android core reads de-los.json and does not know patterns.
The practice questions are not here: app/js/patgen.js makes them.
"""
import html
import json
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "de-los"
OUT = ROOT / "app" / "data" / "de-los-patterns.json"
GROUPS = {"A": "Sounds and free words", "B": "The sentence engine", "C": "Nouns", "D": "The cases", "E": "The past"}
Say = Callable[[str], str | None]


def marked(text: str) -> tuple[str, str]:
    """'Mein W*ei*n' -> (plain text, HTML with the pattern in <b>)."""
    return text.replace("*", ""), re.sub(r"\*(.+?)\*", r"<b>\1</b>", html.escape(text, quote=False))


def rows(name: str, src: Path = SRC) -> list[str]:
    return [line.rstrip() for line in (src / name).read_text(encoding="utf-8").split("\n")
            if line.strip() and not line.startswith("# ")]


def patterns(say: Say, errors: list[str], src: Path = SRC, groups: dict[str, str] = GROUPS, number: Callable[[str], Any] = int) -> list[dict[str, Any]]:
    """number: how to read a lesson. German A1 has file numbers, French has ids of path items."""
    out: list[dict[str, Any]] = []
    for line in rows("patterns.md", src):
        if line.startswith("## "):
            cols = [c.strip() for c in line[3:].split("|")]
            lessons = [number(x.strip()) for x in ",".join(cols[3:]).split(",") if x.strip()]
            out.append({"id": cols[0], "group": groups[cols[1]], "title": cols[2], "lessons": lessons, "ex": [], "vs": [], "table": []})
            continue
        p = out[-1]
        if line.startswith("|"):
            cells = [marked(c.strip().replace("**", "*"))[1].replace(" ;; ", "<br>") for c in line.strip().strip("|").split("|")]   # " ;; " = a new line in a cell
            if not cells[0].startswith("--"):
                p["table"].append(cells)
            continue
        key, _, value = line.partition(":")
        cols = [c.strip() for c in value.split("|")]
        if key == "ex" and len(cols) == 2:
            plain, shown = marked(cols[0])
            p["ex"].append({"de": plain, "html": shown, "en": cols[1], "a": say(re.sub(r"[+=→]", ",", plain))})
        elif key == "calm":   # short lines above the examples of the first look (optional)
            p["calm"] = [marked(c)[1] for c in cols if c]
        elif key == "ask" and len(cols) >= 3:
            p["ask"] = {"q": cols[0], "a": cols[1], "opts": cols[1:]}
        elif key == "vs" and len(cols) >= 4:
            p["vs"].append({"q": cols[0], "a": cols[1], "opts": cols[1:-1], "note": cols[-1]})
        elif key == "chant" and len(cols) == 2:
            p["chant"] = {"de": cols[0], "en": cols[1], "a": say(cols[0])}
        elif key == "but" and len(cols) == 1:
            p.setdefault("but", []).append(marked(value.strip())[1])
        elif key in ("rule", "hook", "hi"):
            p[key] = marked(value.strip())[1]
        else:
            errors.append(f"patterns.md: bad line in {p['id']}: {line}")
    for p in out:
        if not all(p.get(k) for k in ("rule", "hook", "hi", "ask", "vs", "table")) or len(p["ex"]) < 3:
            errors.append(f"patterns.md: {p['id']} is not complete")
        for q in [p.get("ask", {"opts": [1]}), *p["vs"]]:
            if len(set(q["opts"])) != len(q["opts"]) or len(q["opts"]) < 2:
                errors.append(f"patterns.md: {p['id']}: options in {q.get('q')}")
    if src == SRC and [p["id"] for p in out] != [f"p{n}" for n in range(1, len(out) + 1)]:
        errors.append("patterns.md: the ids must be p1, p2, … in order")
    return out


def frames(say: Say, errors: list[str], src: Path = SRC, number: Callable[[str], Any] = int) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for line in rows("frames.md", src):
        if line.startswith("## "):
            cols = [c.strip() for c in line[3:].split("|")]
            out.append({"id": cols[0], "de": cols[1], "en": cols[2], "lesson": number(cols[3]), "items": []})
            continue
        frame = out[-1]
        for pair in line.split(";"):
            de, sep, en = pair.partition(" = ")
            if not sep:
                errors.append(f"frames.md: {frame['id']}: {pair}")
                continue
            full, meaning = frame["de"].replace("…", de.strip()), frame["en"].replace("…", en.strip())
            full, meaning = (x if re.search(r"[.!?](?: \([^)]*\))?$", x) else x + "." for x in (full, meaning))
            frame["items"].append({"de": full[0].upper() + full[1:], "en": meaning[0].upper() + meaning[1:], "w": de.strip(), "a": say(full)})
    return out


def hunts(say: Say, errors: list[str]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for line in rows("hunts.md"):
        if line.startswith("## "):
            cols = [c.strip() for c in line[3:].split("|")]
            out.append({"id": cols[0], "unit": int(cols[1]), "title": cols[2], "titleEn": cols[3], "pid": cols[4], "ask": cols[5], "lines": [], "q": []})
        elif line.startswith("? "):
            q, *opts = [c.strip() for c in line[2:].split("|")]
            out[-1]["q"].append({"q": q, "a": opts[0], "opts": opts})
        else:
            who, _, rest = line.partition(":")
            de, _, en = rest.strip().partition(" | ")
            if not en:
                errors.append(f"hunts.md: {out[-1]['id']}: {line}")
            # "[im Park]" -> one target; the app cuts the sentence into words and targets
            out[-1]["lines"].append({"sp": "" if who == "-" else who, "parts": [x for x in re.split(r"(\[[^\]]+\])", de) if x],
                                     "en": en, "a": say(de.replace("[", "").replace("]", ""))})
    for h in out:
        if sum(x.startswith("[") for line in h["lines"] for x in line["parts"]) < 6 or len(h["q"]) < 2:
            errors.append(f"hunts.md: {h['id']} needs 6 targets and 2 questions")
    return out


def families(ids: dict[str, str], errors: list[str]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for line in rows("families.md"):
        root, sep, rest = line.partition(":") if ":" in line.split(";")[0] else ("", "", line)
        members = [m.strip() for m in rest.split(";")]
        errors += [f"families.md: no word {m!r}" for m in members if m not in ids]
        out.append({"root": root.strip() if sep else "", "ids": [ids[m] for m in members if m in ids]})
    return out


def lego(words: list[dict[str, Any]]) -> dict[str, list[str]]:
    """Word id -> its two parts, when both parts are words of the course and the article agrees."""
    nouns = {w["de"].split(" ", 1)[1]: w for w in words if w.get("g") and w["de"].count(" ") == 1}
    heads = {n.lower(): w["de"] for n, w in nouns.items()}
    heads |= {w["pl"].split(" ", 1)[1].lower(): w["pl"] for w in words if w.get("pl", "").count(" ") == 1 and w["pl"].split(" ", 1)[1].lower() not in heads}
    heads |= {w["de"][:-2]: w["de"] for w in words if w["type"] == "verb" and re.fullmatch(r"[a-zäöüß]{4,}en", w["de"]) and w["de"][:-2] not in heads}
    out: dict[str, list[str]] = {}
    for name, w in nouns.items():
        for tail, t in sorted(nouns.items(), key=lambda x: -len(x[0])):
            if len(tail) < 3 or not name.endswith(tail.lower()) or t["g"] != w["g"]:
                continue
            head = name[:-len(tail)].lower()
            found = heads.get(head) or (heads.get(head[:-1]) if head.endswith("s") else None)
            if found and len(head) >= 3 and name != "Passwort":  # Passwort does not come from passen
                out[w["id"]] = [found, t["de"]]
                break
    return out


def build(words: list[dict[str, Any]], order: dict[int, int], say: Say, errors: list[str], write: bool) -> None:
    pats = patterns(say, errors)
    for p in pats:
        errors += [f"patterns.md: {p['id']}: no lesson {n}" for n in p["lessons"] if n not in order]
    fr = frames(say, errors)
    data = {"patterns": pats, "frames": fr, "hunts": hunts(say, errors),
            "families": families({w["de"]: w["id"] for w in words}, errors), "lego": lego(words)}
    print(f"patterns {len(pats)} · frames {len(fr)} with {sum(len(f['items']) for f in fr)} sentences · stories {len(data['hunts'])} · "
          f"families {len(data['families'])} · long words with parts {len(data['lego'])}")
    if write and not errors:
        OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print("wrote", OUT.relative_to(ROOT))
