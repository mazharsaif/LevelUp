"""Build the "German A1 · Los geht's!" course: content/de-los/lessons/NN.md -> app/data/de-los.json
(+ tools/audio_manifest_los.json).

Run:  uv run tools/build_los_extra.py              (first: the unit checks name its tasks)
      uv run tools/build_los_content.py            (then: uv run tools/fetch_audio.py --lang los)
      uv run tools/build_los_content.py --check    (only validate and print counts)

One file per lesson, in teaching order. Each lesson gives one vocabulary lesson and (if it has questions)
one practice chapter.

content/de-los/plan.md lists every unit ("== title | goal") and lesson of the course ("number | title"). A listed lesson without a file is
"coming soon". Each lesson is worth the same share of A1 %, so progress stays valid while lessons are added.

  # Lesson N | German title | English title
  goal: I can ...                        the "I can" check after the vocabulary lesson
  needs: 3                               this lesson opens after lesson 3 is done (it builds on it)
  tip: heading | text                    teaching card in the first part of the vocabulary lesson
  tip: heading | text | at=German        teaching card right after the card of this word (a word of this lesson)
  tip> German example | English          an example with audio for the tip above it
  ## Section name                        for the reader of this file only
  German | English | type | pronunciation | hi=Hindi; note=when to use it; alt=a, b; senses=1; pl=die ...; topic=Words page group
                                         (every noun:m/f/n needs pl=; "pl=-" = no plural in use)
    > German example | English           (2 per item)
  ## Practice | chapter title
  intro: ...
  ### Heading                            a heading in the chapter text (the app can split long text here)
  Plain text with **bold**.              one paragraph per line
  | Situation | Say |                    a table; a blank line or other line ends it (several are allowed)
  ## Questions
  ? question
  + right answer
  - wrong answer
  ? question                             a typed question: no + / - lines
  > right answer / other right answer    checked strictly (a wrong ending is wrong)
  ## Notes                               last section, for the study document only (tools/build_los_docs.py);
                                         the app build stops here. Use ### headings: Situations, Mini dialogue, Remember.

German clip ids are sha1(text)[:12], the same as the other German course, so equal texts share one clip.

content/de-los/cards.md adds verb forms, "usually with", pictures and the word groups "off path" and "later".
patterns.md, frames.md, hunts.md and families.md make app/data/de-los-patterns.json (tools/build_los_patterns.py).
A lesson with a "split: PARTS DATE" line becomes two path items (l48v, l48v2): the first PARTS parts of 4 words,
then the rest. Never change a split line: saved progress points at these parts (store.js moveSplit).
sheets.md corrects the "fill the sheet" questions of the practice pages (tools/build_los_sheet.py).

The teaching order is the line order of plan.md. The file number only makes ids (l67w1, g67), so it never changes.
The app shows the place in plan.md as the lesson number ("n" of a path item, "num" of a practice chapter).
"""
import hashlib
import html
import json
import re
import sys
from pathlib import Path
from typing import Any

import build_los_patterns
import build_los_sheet

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "de-los" / "lessons"
PLAN = ROOT / "content" / "de-los" / "plan.md"
SHARES = {"vocab": 70, "grammar": 30, "phrases": 0}  # percent of one lesson (and so of the course)
OUT = ROOT / "app" / "data" / "de-los.json"
MANIFEST = ROOT / "tools" / "audio_manifest_los.json"
CARDS = ROOT / "content" / "de-los" / "cards.md"
EXTRA = ROOT / "app" / "data" / "de-los-extra.json"
SPLITS: dict[int, tuple[int, str]] = {}  # file number -> (parts in the first half, date)
LAYOUT = 5  # change this number when lessons get other words: the app then works out the finished parts again (store.js relayout)
# announced once to learners who already have progress (app.js levelWatch)
ADDED = {"v": "2026-12-15-speak", "title": "New in German A1: more speaking, more stories",
         "text": "Each lesson part now asks you a question that you only hear. You answer aloud. There are 39 stories now, and a "
                 "finished story comes back after 3, 10 and 30 days.",
         "note": "Your words are safe. Your A1 % can be a little lower, because the course is longer now."}
TYPES = {"noun", "verb", "adj.", "adv.", "number", "prep.", "pron.", "phrase", "question", "exclam.", "conj.", "det.", "article"}

ERRORS: list[str] = []
AUDIO: dict[str, str] = {}


def say(text: str) -> str | None:
    """Register a clip for this German text and return its id."""
    clean = re.sub(r"\s*\([^()]*\)", "", text)
    clean = re.sub(r"\s+", " ", clean.replace("…", " ")).strip(" ,;/")
    if not re.search(r"[A-Za-zÄÖÜäöüß]", clean):
        return None
    clip = hashlib.sha1(clean.encode("utf-8")).hexdigest()[:12]
    AUDIO[clip] = clean
    return clip


def bold(text: str) -> str:
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(text, quote=False))


def table(rows: list[str]) -> str:
    if not rows:
        return ""
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    head, body = cells[0], [r for r in cells[1:] if not r[0].startswith("--")]
    return ("<table><thead><tr>" + "".join(f"<th>{bold(c)}</th>" for c in head) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{bold(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table>")


def parse_item(line: str, where: str, ident: str, topic: str) -> dict[str, Any] | None:
    cols = [c.strip() for c in line.split("|")]
    if len(cols) < 4:
        ERRORS.append(f"{where}: needs German | English | type | pronunciation")
        return None
    de, en, kind, hint = cols[:4]
    extra: dict[str, str] = {}
    if len(cols) > 4:
        for pair in re.split(r";\s*(?=\w+=)", cols[4]):
            key, _, value = pair.partition("=")
            extra[key.strip()] = value.strip()
    base, _, gender = kind.partition(":")
    if base not in TYPES:
        ERRORS.append(f"{where}: unknown type {kind}")
    word: dict[str, Any] = {"id": ident, "de": de, "en": en, "type": base, "topic": extra.get("topic", topic), "core": True,
                            "hint": hint, "hintHi": extra.get("hi", ""), "type_ans": None if "…" in de else de, "a": say(de), "ex": []}
    if base == "noun":
        if gender == "name":  # a country or language name: no article, so no gender
            pass
        elif gender not in ("m", "f", "n", "pl") or not re.match(r"^(der|die|das) ", de):
            ERRORS.append(f"{where}: a noun needs noun:m/f/n/pl and der / die / das, or noun:name")
        else:
            word["g"] = gender
            if gender != "pl":
                if not extra.get("pl") or not re.match(r"^(-|die .+)$", extra["pl"]):
                    ERRORS.append(f"{where}: a noun needs pl=die ... or pl=-")
                elif extra["pl"] != "-":
                    word["pl"] = extra["pl"]
    if extra.get("note"):
        word["notes"] = [extra["note"]]
    if extra.get("senses"):  # shown split: meaning N of "A / B" goes with example N
        word["senses"] = True
    if extra.get("alt"):
        word["alt"] = [a.strip() for a in extra["alt"].split(",")]
    return word


def parse_lesson(path: Path) -> tuple[int, str, list[dict[str, Any]], list[dict[str, Any]], dict[str, Any] | None, int, str]:
    """Return (lesson number, English title, words, teaching cards, practice chapter or None, needed lesson or 0, goal)."""
    number, title, needs, goal = 0, "", 0, ""
    words: list[dict[str, Any]] = []
    cards: list[dict[str, Any]] = []
    chapter: dict[str, Any] | None = None
    blocks: list[str] = []  # chapter text, as HTML
    rows: list[str] = []  # rows of the table that is open
    mode = "words"
    for k, raw in enumerate(path.read_text(encoding="utf-8").split("\n"), 1):
        line, where = raw.strip(), f"{path.name}:{k}"
        if rows and not line.startswith("|"):
            blocks.append(table(rows))
            rows = []
        if not line:
            continue
        if line.startswith("# "):
            head = re.match(r"^# Lesson (\d+) \| .+ \| (.+)$", line)
            if head:
                number, title = int(head[1]), head[2].strip()
            continue
        if line == "## Notes":
            break
        if line.startswith("split:"):
            parts, date = line[6:].split()
            SPLITS[number] = (int(parts), date)
            continue
        if line.startswith("## Practice"):
            mode = "practice"
            chapter = {"title": line.partition("|")[2].strip(), "intro": "", "q": []}
        elif line == "## Questions":
            if chapter is None:  # a word section with this name silently dropped every word after it (lesson 47)
                ERRORS.append(f"{where}: '## Questions' must come after '## Practice'")
            mode = "questions"
        elif mode == "practice" and line.startswith("### "):
            blocks.append(f"<h3>{bold(line[4:])}</h3>")
        elif line.startswith("goal:"):
            goal = line[5:].strip()
        elif line.startswith("## "):
            continue
        elif line.startswith("needs:"):
            value = line[6:].strip()
            if not value.isdigit():
                ERRORS.append(f"{where}: needs takes one lesson number")
                continue
            needs = int(value)
        elif line.startswith("tip:"):
            heading, _, text = line[4:].partition("|")
            text, _, anchor = text.partition("| at=")
            cards.append({"h": heading.strip(), "p": text.strip(), "at": anchor.strip()})
        elif line.startswith("tip>"):
            de, _, en = line[4:].partition("|")
            if not cards or not en.strip():
                ERRORS.append(f"{where}: a tip example needs a tip before it and an English part")
                continue
            cards[-1].setdefault("ex", []).append([de.strip(), en.strip(), say(de.strip())])
        elif mode == "practice" and chapter is not None:
            if line.startswith("intro:"):
                chapter["intro"] = line[6:].strip()
            elif line.startswith("|"):
                rows.append(line)
            elif line.startswith(("#", ">", "?", "+ ", "- ", "tip:")):
                ERRORS.append(f"{where}: unknown practice line")
            else:
                blocks.append(f"<p>{bold(line)}</p>")
        elif mode == "questions" and chapter is not None:
            if line.startswith("? "):
                chapter["q"].append({"q": line[2:], "a": "", "opts": []})
            elif line.startswith("= ") and chapter["q"]:       # a matching question: "= left | right" (feedback taha-6a8a)
                left, _, right = line[2:].partition("|")
                if not right.strip():
                    ERRORS.append(f"{where}: a match line needs 'left | right'")
                chapter["q"][-1].setdefault("pairs", []).append([left.strip(), right.strip()])
            elif line.startswith("> ") and chapter["q"]:
                chapter["q"][-1].update(a=line[2:].strip(), strict=True)
            elif line[:2] in ("+ ", "- ") and chapter["q"]:
                chapter["q"][-1]["opts"].append(line[2:])
                if line[0] == "+":
                    chapter["q"][-1]["a"] = line[2:]
            else:
                ERRORS.append(f"{where}: unknown question line")
        elif line.startswith(">"):
            de, _, en = line[1:].partition("|")
            if not words or not en.strip():
                ERRORS.append(f"{where}: an example needs a word before it and an English part")
                continue
            words[-1]["ex"].append({"de": de.strip(), "en": en.strip(), "a": say(de.strip())})
        elif mode == "words":
            word = parse_item(line, where, f"l{number}w{len(words) + 1}", title)
            if word:
                words.append(word)
    if not number:
        ERRORS.append(f"{path.name}: first line must be '# Lesson N | German | English'")
    for w in words:
        if w.get("senses") and not 2 <= len(w["en"].split(" / ")) <= len(w["ex"]):
            ERRORS.append(f"{path.name}: {w['de']} with senses needs 'A / B' in English and one example per meaning")
        if len(w["ex"]) < 2:
            ERRORS.append(f"{path.name}: {w['de']} needs 2 examples")
    if chapter is not None:
        for q in chapter["q"]:
            if q.get("pairs"):
                if len(q["pairs"]) < 3 or q["opts"]:
                    ERRORS.append(f"{path.name}: a matching question needs 3 or more '=' lines and no +/- lines: {q['q']}")
                # the app places a question in a part by the words of 'a' and 'opts', so give it the pair texts
                q["a"] = q["pairs"][0][0]
                q["opts"] = [x for pair in q["pairs"] for x in pair]
                continue
            if q.get("strict"):
                if q["opts"]:
                    ERRORS.append(f"{path.name}: a typed question has no +/- lines: {q['q']}")
                del q["opts"]
                continue
            if not q["a"] or len(q["opts"]) < 2:
                ERRORS.append(f"{path.name}: question needs one + answer and a wrong option: {q['q']}")
        chapter["body"] = "".join(blocks) + table(rows)
    return number, title, words, cards, chapter, needs, goal


def note_groups(cards: list[dict[str, Any]], words: list[dict[str, Any]], name: str) -> list[dict[str, Any]]:
    """Group the teaching cards by place: "start" or the id of the word they follow."""
    ids = {w["de"]: w["id"] for w in words}
    groups: dict[str, list[dict[str, Any]]] = {}
    for card in cards:
        anchor = card.pop("at")
        if anchor and anchor not in ids:
            ERRORS.append(f"{name}: tip '{card['h']}' points to a word that is not in this lesson: {anchor}")
        groups.setdefault(ids.get(anchor, "start"), []).append(card)
    return [{"at": at, "cards": group} for at, group in groups.items()]


TEACH: dict[int, list[str]] = {}  # lesson -> the "+" line of plan.md: the words that it teaches ("*" = its own other words)


def move_words(path: list[dict[str, Any]]) -> None:
    """Apply the "+" lines of plan.md. A word keeps its id, and its teaching cards go with it."""
    named = [w for ids in TEACH.values() for w in ids if w != "*"]
    home = {w: it for it in path if it["kind"] == "vocab" for w in it["words"]}
    ERRORS.extend(f"plan.md: the word {w} is named twice or is not on the path" for w in sorted(set(named)) if named.count(w) > 1 or w not in home)
    moved = {w for w in named if w in home}
    notes: dict[str, list[dict[str, Any]]] = {}
    for it in path:
        if it["kind"] != "vocab":
            continue
        for g in it.get("notes", []):
            if g["at"] in moved:
                notes[g["at"]] = g["cards"]
        it["notes"] = [g for g in it.get("notes", []) if g["at"] not in moved]
        it["words"] = [w for w in it["words"] if w not in moved]
    for number, ids in TEACH.items():
        it = next(i for i in path if i["id"] == f"l{number}v")
        own = it["words"]
        it["words"] = [x for w in ids for x in (own if w == "*" else [w])]
        it["notes"] += [{"at": w, "cards": notes[w]} for w in it["words"] if w in notes]
        if own and "*" not in ids:
            ERRORS.append(f"plan.md: lesson {number} loses its own words {own}")
    for it in path:
        if it["kind"] == "vocab":
            if not it["notes"]:
                del it["notes"]
            if len(it["words"]) < 3:
                ERRORS.append(f"{it['id']}: fewer than 3 words are left in this lesson")


def parse_plan() -> tuple[dict[int, str], list[dict[str, Any]]]:
    """Return file number -> title for the whole course, in teaching order, and the units."""
    plan: dict[int, str] = {}
    # the app reads "sections". Do not rename it to "units": that field resets saved progress (store.js roadmapReset)
    sections: list[dict[str, Any]] = []
    for k, line in enumerate(PLAN.read_text(encoding="utf-8").split("\n"), 1):
        if not line.strip() or line.startswith("#"):
            continue
        if line.startswith("== "):
            cols = [c.strip() for c in line[3:].split("|")]
            if len(cols) != 4 or not all(cols) or cols[2] in {s["key"] for s in sections}:
                ERRORS.append(f"plan.md:{k}: a unit needs title | goal | its own id | writing task")
                continue
            sections.append({"n": len(sections) + 1, "key": cols[2], "title": cols[0], "cando": cols[1], "write": cols[3], "lessons": []})
            continue
        if line.startswith("+ "):
            if not plan:
                ERRORS.append(f"plan.md:{k}: a word line before the first lesson")
            else:
                TEACH[list(plan)[-1]] = [w if w == "*" else "l" + w for w in line[2:].split()]
            continue
        number, _, title = line.partition("|")
        if not number.strip().isdigit() or int(number) in plan or not title.strip():
            ERRORS.append(f"plan.md:{k}: expected a new lesson number | title")
            continue
        plan[int(number)] = title.strip()
        if not sections:
            ERRORS.append(f"plan.md:{k}: a lesson before the first unit")
            continue
        sections[-1]["lessons"].append(int(number))
    if sorted(plan) != list(range(1, len(plan) + 1)):
        ERRORS.append("plan.md: the lesson numbers must be 1 to N, each once")
    return plan, sections


def card_data(words: list[dict[str, Any]]) -> None:
    """Add the data of cards.md to the words. Every line must name a word of the course."""
    by_de = {w["de"]: w for w in words}
    section = ""
    for k, line in enumerate(CARDS.read_text(encoding="utf-8").split("\n"), 1):
        line = line.strip()
        if line.startswith("## "):
            section = line[3:]
            continue
        if not line or line.startswith("#"):
            continue
        if section == "pictures":
            entries = [(part.strip().partition(" ")[2], {"pic": part.strip().partition(" ")[0]}) for part in line.split(";")]
        elif section in ("off path", "later"):
            mark = {"off": True, "opt": True} if section == "off path" else {"later": True}
            entries = [(part.strip(), mark) for part in line.split(";")]
        else:
            cols = [c.strip() for c in line.split("|")]
            if section == "verbs" and len(cols) == 4:
                forms = ("es " + cols[2] if cols[1] == "-" else f"du {cols[1]} · er {cols[2]}") + ("" if cols[3] == "-" else f" · {cols[3]}")
                entries = [(cols[0], {"vf": forms})]
            elif section == "with" and len(cols) == 2:
                entries = [(cols[0], {"with": cols[1]})]
            elif section == "hooks" and len(cols) == 2:
                entries = [(cols[0], {"hook": cols[1]})]
            else:
                ERRORS.append(f"cards.md:{k}: bad line")
                continue
        for de, extra in entries:
            if de not in by_de:
                ERRORS.append(f"cards.md:{k}: no word {de!r}")
            else:
                by_de[de].update(extra)
    for w in words:
        past = w["de"].startswith(("hat ", "ist ")) or w["de"] in {"war", "hatte", "musste"}
        if w["type"] == "verb" and not past and "vf" not in w:
            ERRORS.append(f"cards.md: no forms for the verb {w['de']!r}")
        if w["type"] == "verb" and re.fullmatch(r"[a-zäöüß]{3,}en", w["de"]):
            stem = w["de"][:-2]
            if not re.search(r"([tdsßxz]|[bcdfgkmnpqvw][mn])$", stem):
                m = re.match(r"du (\S+) · er (\S+)", w.get("vf", ""))
                if m and m.group(1) == stem + "st" and m.group(2) == stem + "t":
                    w["labels"] = ["regular"]


def drop_off_path(item: dict[str, Any], off: set[str]) -> None:
    """Take the words "off path" out of a lesson. A teaching card of such a word moves to the word before it."""
    ids: list[str] = item["words"]
    item["words"] = [i for i in ids if i not in off]
    groups: dict[str, list[dict[str, Any]]] = {}
    for g in item.pop("notes", []):
        at = g["at"]
        if at in off:
            before = [i for i in ids[:ids.index(at)] if i not in off]
            at = before[-1] if before else "start"
        groups.setdefault(at, []).extend(g["cards"])
    if groups:
        item["notes"] = [{"at": at, "cards": cards} for at, cards in groups.items()]
    if len(item["words"]) < 3:
        ERRORS.append(f"{item['id']}: fewer than 3 words are left in this lesson")


def split_item(item: dict[str, Any], number: int) -> list[dict[str, Any]]:
    """Cut a lesson with a split line into two items on a part boundary (counted with all the words of the lesson)."""
    ids: list[str] = item["words"]
    if number not in SPLITS:
        return [item]
    parts, date = SPLITS[number]
    if not 0 < parts * 4 <= len(ids) - 3:
        ERRORS.append(f"lesson {number}: the split leaves no second half")
    first, second = ids[:parts * 4], ids[parts * 4:]
    groups = item.pop("notes", [])
    halves: list[dict[str, Any]] = []
    for k, chunk in enumerate((first, second)):
        half = {**item, "id": item["id"] + ("2" if k else ""), "words": chunk, "title": f"{item['title']} ({k + 1})",
                "weight": item["weight"] * len(chunk) / len(ids)}
        notes = [g for g in groups if g["at"] in chunk or (g["at"] == "start" and k == 0)]
        if notes:
            half["notes"] = notes
        halves.append(half)
    halves[0].pop("goal", None)  # the "I can" check comes after the last half
    halves[1]["after"] = item["id"]
    halves[1]["split"] = {"from": item["id"], "at": parts, "date": date}
    return halves


def main() -> None:
    plan, sections = parse_plan()
    unit_of = {number: s["n"] for s in sections for number in s["lessons"]}
    built: set[int] = set()
    words: list[dict[str, Any]] = []
    grammar: list[dict[str, Any]] = []
    path: list[dict[str, Any]] = []
    last_id: dict[int, str] = {}  # lesson number -> its last vocabulary item
    order = {number: place for place, number in enumerate(plan, 1)}
    sources = {int(p.stem): p for p in SRC.glob("*.md")}
    for extra in sorted(set(sources) - set(plan)):
        ERRORS.append(f"{sources[extra].name}: the lesson is not in plan.md")
    for file_number in (n for n in plan if n in sources):
        source = sources[file_number]
        number, title, lesson_words, cards, chapter, needs, goal = parse_lesson(source)
        if number != file_number:
            ERRORS.append(f"{source.name}: the first line says lesson {number}")
        built.add(number)
        words += lesson_words
        place = order.get(number, number)
        day = place - 1
        when = {"week": day // 7 + 1, "day": day}
        share = 100 / max(1, len(plan))
        vocab_weight = share * SHARES["vocab"] / 100 if chapter is not None else share
        item: dict[str, Any] = {"id": f"l{number}v", "kind": "vocab", "n": place, "title": title,
                                "words": [w["id"] for w in lesson_words], "weight": vocab_weight, "sec": unit_of.get(number, 0), **when}
        if goal:
            item["goal"] = goal
        if needs:
            if needs not in built or needs == number:
                ERRORS.append(f"{source.name}: needs must name an earlier lesson that has a file")
            item["after"] = last_id.get(needs, f"l{needs}v")
        if cards:
            item["notes"] = note_groups(cards, lesson_words, source.name)
        halves = split_item(item, number)
        path += halves
        last_id[number] = halves[-1]["id"]
        if chapter is not None:
            ident = f"g{number}"
            grammar.append({"id": ident, "num": place, "title": chapter["title"], "intro": chapter["intro"],
                            "body": chapter["body"], "after": "", "ex": [], "mist": [], "q": chapter["q"]})
            # "after": the app opens this practice only when the words of the lesson are done
            path.append({"id": ident, "kind": "grammar", "title": f"Practice {place}: {chapter['title']}", "after": last_id[number],
                         "weight": share - vocab_weight, "sec": unit_of.get(number, 0), **when})

    card_data(words)
    off = {w["id"] for w in words if w.get("off")}
    for entry in path:
        if entry["kind"] == "vocab":
            drop_off_path(entry, off)
    move_words(path)
    seen: set[str] = set()
    for w in words:
        if w["de"] in seen:
            ERRORS.append(f"duplicate word: {w['de']}")
        seen.add(w["de"])
    build_los_patterns.build(words, order, say, ERRORS, "--check" not in sys.argv)
    sheets = build_los_sheet.build(grammar, say, ERRORS)
    print(f"lessons {len(built)} of {len(plan)} · words {len(words)} · practice chapters {len(grammar)} · "
          f"path items {len(path)} · sheet questions {sheets} · audio clips {len(AUDIO)}")
    print(f"words to say first {sum(not w.get('later') and not w.get('off') for w in words)} · later {sum(bool(w.get('later')) for w in words)} · off the path {len(off)}")
    if ERRORS:
        print(f"{len(ERRORS)} problem(s):", *ERRORS, sep="\n  - ")
        sys.exit(1)
    if "--check" in sys.argv:
        return
    # "ordered": keep the lessons in playlist order (the app does not spread topics apart)
    planned = [{"lesson": order[n], "title": t} for n, t in plan.items() if n not in built]
    for s in sections:
        places = [order[n] for n in s.pop("lessons")]
        s["from"], s["to"] = min(places), max(places)
    # the unit check: the last dialogue and workbook exercise of the unit, and its writing task (build the extras first)
    extras = json.loads(EXTRA.read_text(encoding="utf-8"))
    hunts = json.loads((OUT.parent / "de-los-patterns.json").read_text(encoding="utf-8"))["hunts"]
    for s in sections:
        inside = {k: [x["id"] for x in sorted(extras[k], key=lambda x: x["lesson"]) if s["from"] <= x["lesson"] <= s["to"]]
                  for k in ("dialogues", "workbook")}
        if not inside["dialogues"] or not inside["workbook"] or s["write"] not in {w["id"] for w in extras["writing"]}:
            sys.exit(f"unit {s['n']}: the unit check needs a dialogue, a workbook exercise and the writing task {s['write']}")
        tale = [x["id"] for x in extras["tales"] if x.get("main") and s["from"] <= x["lesson"] <= s["to"]]
        talk = [x["id"] for x in extras["talks"] if x["key"] == s["key"]]
        if len(tale) != 1 or len(talk) != 1:
            sys.exit(f"unit {s['n']}: needs one long story (tales.md) and one guided talk (talks.md), not {tale} and {talk}")
        s["check"] = {"dialogue": inside["dialogues"][-1], "workbook": inside["workbook"][-1], "write": s.pop("write"), "hunt": next(h["id"] for h in hunts if h["unit"] == s["n"]),
                      "tale": tale[0], "talk": talk[0]}
    data = {"version": 1, "lang": "de", "ordered": True, "planStart": "2026-11-30", "goals": [], "words": words,
            "grammar": grammar, "phrases": [], "path": path, "roadmap": [], "lessons": len(plan), "planned": planned,
            "shares": SHARES, "grammarLabel": "Practice", "added": ADDED, "layout": LAYOUT, "patterns": "data/de-los-patterns.json", "sections": sections,
            "asks": extras["asks"]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    MANIFEST.write_text(json.dumps(AUDIO, ensure_ascii=False, indent=0), encoding="utf-8")
    print("wrote", OUT.relative_to(ROOT), "and", MANIFEST.relative_to(ROOT))


if __name__ == "__main__":
    main()
