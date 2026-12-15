"""Make the "fill the sheet" questions of the German A1 practice pages (used by build_los_content.py).

A practice page has tables. The learner gets one question for a row, and the right answer fills the row.
This file makes the questions from the tables: one bold (German) part of the row is the answer, the other cells are the clue,
and the wrong answers come from the same column. content/de-los/sheets.md corrects or replaces them by hand:

  == g1                        the practice page
  skip: 2                      no questions for table 2 (it is open from the start). "skip: 1.3" does it for row 3 of table 1
  ? 1.3 | clue | question      the question for row 3 of table 1 (the clue can be empty)
  scene: rise                  optional: a picture band above the question (rise, sun, set, moon, meet, leave, phone, south)
  + right answer
  - wrong answer | hint        two of these; the app shows the hint after this wrong answer
  say: German                  optional: the German to play (normally the right answer)

One entry of "sheet": t, r = table and row (from 0); c = the column that stays open before the answer (-1 = none); k = clue; q = question; ok = answer; o = [wrong, hint]; say, a = text and clip.
"""
import html
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

SRC = Path(__file__).resolve().parent.parent / "content" / "de-los" / "sheets.md"
MAX = 10  # questions on one page; the other rows are open from the start, as examples
GAP = "___"
# a column head that says nothing about the answer, so the question does not show it
DULL = re.compile(r"^(example|sentence|answer|question|word|say|german|pattern|verb.*|text|article|infinitive|ordinal|with am|past|answers|you can say)$", re.I)
# a second clue helps only when it explains: a meaning, a rule, a sentence (not one more form of the word)
HELPS = re.compile(r"^(english|meaning|rule|use|asks for|with|example|word|say|word for word|like|subject|accusative|positive|ending|stem|rest)$", re.I)
# a column head as a question
ASKS = {"Letter": "Which letter has this name?", "Opposite": "What is the opposite?", "Pack": "Which pack?", "Ask": "Which question fits this answer?",
        "Field": "Which field of the form is it?", "Say": "What do you say?", "You can say": "What do you say?", "Patient": "What does the patient say?",
        "Informal (du)": "Say it to a friend (du)"}


def plain(cell: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", cell)).strip()


def tables(body: str) -> list[tuple[list[str], list[list[str]]]]:
    out = []
    for t in re.findall(r"<table>.*?</table>", body, re.S):
        head = [plain(x) for x in re.findall(r"<th>(.*?)</th>", t, re.S)]
        rows = [re.findall(r"<td>(.*?)</td>", r, re.S) for r in re.findall(r"<tr>(.*?)</tr>", t, re.S)]
        out.append((head, [r for r in rows if r]))
    return out


def answer(cell: str) -> tuple[str, str] | None:
    """(the German part to ask for, the cell with a gap) or None. Of "a / b" only the first one counts."""
    first = re.split(r"\s+/\s+|</b>,\s*<b>|</b> or <b>", cell)[0]
    first += "</b>" if first.count("<b>") > first.count("</b>") else ""
    parts = re.findall(r"<b>(.*?)</b>", first)
    if not parts or "…" in plain(first):
        return None
    gap = plain(re.sub(r"<b>.*?</b>", GAP, first))
    if len(set(parts)) == 1:
        parts = parts[:1]
    return " … ".join(html.unescape(p) for p in parts), "" if re.sub(r"\([^)]*\)", "", gap).strip() == GAP else gap


def hide(text: str, word: str) -> str:
    return re.sub(rf"(?<!\w){re.escape(word)}(?!\w)", GAP, text, flags=re.I)


def question(head: list[str], rows: list[list[str]], r: int, c: int) -> dict[str, Any] | None:
    row = rows[r]
    found = answer(row[c])
    if not found:
        return None
    ok, gap = found
    half = len(head) // 2
    twin = len(head) > 2 and len(head) % 2 == 0 and head[:half] == head[half:]  # Letter | Say | Letter | Say
    near = range(half * (c // half), half * (c // half) + half) if twin else range(len(row))
    whole = plain(re.split(r"\s+/\s+", row[c])[0])

    def clue_of(line: list[str], col: int, word: str) -> list[str]:
        found = [(i, hide(plain(line[i]), word)) for i in near if i != col and i < len(line) and plain(line[i]) and "<b>" not in line[i]]
        if len(found) > 1:
            found = [x for x in found if x[1] != GAP]
        return [plain(line[i]) if x == GAP else x for n, (i, x) in enumerate(found) if not n or GAP in x or HELPS.match(head[i])]

    clues = [x for x in clue_of(row, c, ok) if not gap or not whole.lower().startswith(x.lower())]
    if not clues and not gap and c and plain(row[0]):  # only German cells: the first one is the clue
        clues = [plain(row[0])]
    name = "" if DULL.match(head[c]) or (len(head) == 2 and "<b>" not in row[0]) else head[c]
    wrong: list[list[str]] = []

    def add(i: int, j: int) -> None:
        other = answer(rows[i][j]) if j < len(rows[i]) else None
        if not other or bool(other[1]) != bool(gap):
            return
        text = other[0]
        if gap.startswith(GAP) and ok[0].isupper():
            text = text[0].upper() + text[1:]
        elif gap and other[1].startswith(GAP):
            text = text[0].lower() + text[1:]
        if text.lower() == ok.lower() or text in [w[0] for w in wrong] or text in clues:
            return
        label = " · ".join(x for x in (clue_of(rows[i], j, text)[:1] or ([plain(rows[i][0])] if j else [])) + ([head[j]] if j != c else []) if x)
        wrong.append([text, f"“{text}” is for: {label}" if label and GAP not in label else ""])

    for step in range(1, len(rows)):
        for i in (r + step, r - step):
            if 0 <= i < len(rows) and (c == 0 or plain(rows[i][0]) != plain(row[0])):
                add(i, c)
    for j in range(len(row)):
        if j != c:
            add(r, j)
    if len(wrong) < 2:
        for i in range(len(rows)):
            for j in range(len(rows[i])):
                add(i, j)
    if not wrong:
        return None
    if gap:
        k, q = " · ".join([*clues, name] if name else clues), gap
    elif len(clues) > 1 and not name and any(GAP in x for x in clues):
        k, q = " · ".join(x for x in clues if GAP not in x), " · ".join(x for x in clues if GAP in x)
    else:
        k, q = name or (head[c] if head[c] in ASKS else ""), " · ".join(clues) or name
        k = ASKS.get(k, k)
    return {"k": "" if k == q else k, "q": q, "ok": ok, "o": wrong[:2], "say": (whole if gap else ok).split("→")[-1].strip()}


def open_column(row: list[str], x: dict[str, Any]) -> int:
    """The cell that the learner sees before the answer: the clue of the question, or else the first cell that does not give the answer."""
    word = re.compile(rf"(?<!\w){re.escape(x['ok'])}(?!\w)", re.I)
    safe = [(c, plain(cell)) for c, cell in enumerate(row) if plain(cell) and not word.search(plain(cell))]
    clue = [c for c, text in safe if x["q"] == text or x["q"].startswith(text + " · ") or x["k"].startswith(text)]
    return next(iter(clue + [c for c, _ in safe if "<b>" not in row[c]]), -1)


def fill(text: str, ok: str) -> str:
    """The question with the answer in its gaps, or only the answer when there is no gap."""
    if GAP not in text:
        return ok
    for part in ok.split(" … ") if text.count(GAP) > 1 and " … " in ok else [ok] * text.count(GAP):
        text = text.replace(GAP, part, 1)
    return text


def hand_made(errors: list[str]) -> dict[str, dict[str, Any]]:
    pages: dict[str, dict[str, Any]] = {}
    page: dict[str, Any] = {}
    for n, line in enumerate(SRC.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("# "):
            continue
        if line.startswith("== "):
            page = pages.setdefault(line[3:].split()[0], {"skip": set(), "q": {}})
        elif line.startswith("skip:"):
            page["skip"].update(x.strip() for x in line[5:].split(","))
        elif line.startswith("? "):
            place, k, q = [x.strip() for x in line[2:].split("|")]
            page["q"][place] = {"k": k, "q": q, "o": []}
        elif line.startswith("+ "):
            last(page)["ok"] = line[2:].strip()
        elif line.startswith("- "):
            wrong, _, hint = line[2:].partition("|")
            last(page)["o"].append([wrong.strip(), hint.strip()])
        elif line.startswith(("scene:", "say:")):
            key, _, value = line.partition(":")
            last(page)[key] = value.strip()
        else:
            errors.append(f"sheets.md line {n}: not understood: {line}")
    return pages


def last(page: dict[str, Any]) -> dict[str, Any]:
    return page["q"][list(page["q"])[-1]]


def build(grammar: list[dict[str, Any]], say: Callable[[str], str | None], errors: list[str]) -> int:
    pages = hand_made(errors)
    for unknown in set(pages) - {g["id"] for g in grammar}:
        errors.append(f"sheets.md: no practice page {unknown}")
    total = 0
    for g in grammar:
        hand = pages.get(g["id"], {"skip": set(), "q": {}})
        groups: list[list[dict[str, Any]]] = []
        used = set()
        for t, (head, rows) in enumerate(tables(g["body"])):
            group = []
            turn = 0
            for r, row in enumerate(rows):
                place = f"{t + 1}.{r + 1}"
                if place in hand["q"]:
                    used.add(place)
                    group.append({"t": t, "r": r, **hand["q"][place]})
                    continue
                if str(t + 1) in hand["skip"] or place in hand["skip"]:
                    continue
                # ask a different column in each row, and the first column only when it is the only German one
                order = [c for c in range(1, len(row))]
                order = order[turn % max(1, len(order)):] + order[:turn % max(1, len(order))] + [0]
                made = next((q for q in (question(head, rows, r, c) for c in order) if q), None)
                if made:
                    group.append({"t": t, "r": r, **made})
                    turn += 1
            if group:
                groups.append(group)
        errors.extend(f"sheets.md: {g['id']} has no row {x}" for x in set(hand["q"]) - used)
        # a long page: take the same number from each table, spread over its rows
        room, sheet = MAX, []
        for left, group in sorted(enumerate(groups), key=lambda x: len(x[1])):
            take = min(len(group), max(1, room // (len(groups) - [len(x) for x in sorted(groups, key=len)].index(len(group)))))
            take = min(take, room)
            room -= take
            sheet += [group[i * len(group) // take] for i in range(take)]
        sheet.sort(key=lambda x: (x["t"], x["r"]))
        for x in sheet:
            texts = [x.get("ok", ""), *[w[0] for w in x["o"]]]
            if not all(texts) or not x["o"] or len(set(texts)) != len(texts):
                errors.append(f"sheet of {g['id']}, row {x['t'] + 1}.{x['r'] + 1}: needs one + and different - answers: {texts}")
            if not x.get("say"):
                x["say"] = fill(x["q"], x["ok"])
            x["a"] = say(x["say"])
            x["c"] = open_column(tables(g["body"])[x["t"]][1][x["r"]], x)
        g["sheet"] = sheet
        total += len(sheet)
    return total
