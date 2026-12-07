"""Build app/data/piano.json from content/piano/lessons.md. Run: uv run tools/build_music_content.py

Format:
  # Stage title
  ## id | title | what you can do after it [| check]
  card: title | text [| show: C4 E4 | chord: Am]
  find C D     (one question per note; "find+" shows the labels; "C5" asks for that octave)
  name C D     (a key lights up, pick its name)
  hear C G | C E G   (one question per note: which of the lit keys sounds? Choices after the bar)
  echo C D E   (hear the notes, play them back on the lit keys: one question)
  chord C Am   (build the chord)
  quality C Am (hear a chord: major or minor)
  highlow C4 C5
  loud quiet|loud
  switch C G Am F | 60   (change chords in time, at this tempo)
  tap 70       (tap with the beat)
  quiz question | right answer | wrong | wrong
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "piano" / "lessons.md"
OUT = ROOT / "app" / "data" / "piano.json"

NOTE = re.compile(r"^[A-G]#?([4-6])?$")
CHORD = re.compile(r"^[A-G]#?m?$")

Step = dict[str, object]


def check(ok: bool, where: str, msg: str) -> None:
    if not ok:
        raise SystemExit(f"{SRC.name} {where}: {msg}")


def notes(words: list[str], where: str, octave: bool = False) -> list[str]:
    for word in words:
        m = NOTE.match(word)
        check(bool(m), where, f"bad note {word!r}")
        check(not octave or (m is not None and m[1] is not None), where, f"{word!r} needs an octave")
        # the lesson keyboard runs from C4 to C6
        check(not (word.endswith("6") and word != "C6"), where, f"{word!r} is off the keyboard")
    check(bool(words), where, "no notes")
    return words


def chords(words: list[str], where: str) -> list[str]:
    for word in words:
        check(bool(CHORD.match(word)), where, f"bad chord {word!r}")
    check(bool(words), where, "no chords")
    return words


def card(rest: str, where: str) -> Step:
    parts = [p.strip() for p in rest.split("|")]
    check(len(parts) >= 2, where, "a card needs a title and a text")
    step: Step = {"t": "card", "title": parts[0], "text": parts[1]}
    for extra in parts[2:]:
        key, _, value = extra.partition(":")
        if key == "show":
            step["show"] = notes(value.split(), where, octave=True)
        elif key == "chord":
            step["chord"] = chords(value.split(), where)[0]
        else:
            check(False, where, f"unknown card field {key!r}")
    return step


def steps_of(line: str, where: str) -> list[Step]:
    if line.startswith("card:"):
        return [card(line[5:], where)]
    kind, _, rest = line.partition(" ")
    words = rest.split()
    if kind == "hear":
        asked, _, among = rest.partition("|")
        choices = notes(among.split(), where)
        targets = notes(asked.split(), where)
        check(len(choices) >= 2 and set(targets) <= set(choices), where, "hear needs choices that hold each note")
        return [{"t": "hear", "note": n, "choices": choices} for n in targets]
    if kind in ("find", "find+", "name"):
        base = kind.rstrip("+")
        extra: Step = {"labels": True} if kind == "find+" else {}
        return [{"t": base, "note": n, **extra} for n in notes(words, where)]
    if kind == "echo":
        return [{"t": "echo", "notes": notes(words, where)}]
    if kind in ("chord", "quality"):
        return [{"t": kind, "chord": c} for c in chords(words, where)]
    if kind == "highlow":
        pair = notes(words, where, octave=True)
        check(len(pair) == 2 and pair[0] != pair[1], where, "highlow needs two different notes")
        return [{"t": "highlow", "notes": pair}]
    if kind == "loud":
        check(rest in ("loud", "quiet"), where, "loud or quiet")
        return [{"t": "loud", "answer": rest}]
    if kind == "switch":
        loop, _, bpm = rest.partition("|")
        check(bpm.strip().isdigit(), where, "switch needs a tempo")
        return [{"t": "switch", "chords": chords(loop.split(), where), "bpm": int(bpm)}]
    if kind == "tap":
        check(rest.isdigit(), where, "tap needs a tempo")
        return [{"t": "tap", "bpm": int(rest)}]
    if kind == "quiz":
        parts = [p.strip() for p in rest.split("|")]
        check(len(parts) >= 3, where, "quiz needs a question, the answer and a wrong choice")
        return [{"t": "quiz", "q": parts[0], "options": parts[1:]}]
    check(False, where, f"unknown line {line!r}")
    return []


def build() -> dict[str, object]:
    stages: list[dict[str, object]] = []
    lessons: list[dict[str, object]] = []
    current: list[Step] | None = None
    seen: set[str] = set()
    for number, raw in enumerate(SRC.read_text(encoding="utf-8").splitlines(), 1):
        line, where = raw.strip(), f"line {number}"
        if not line:
            continue
        if line.startswith("## "):
            parts = [p.strip() for p in line[3:].split("|")]
            check(bool(stages) and len(parts) >= 3, where, "lesson needs a stage, an id, a title and a goal")
            check(parts[0] not in seen, where, f"lesson id {parts[0]!r} is used twice")
            seen.add(parts[0])
            current = []
            lessons.append({"id": parts[0], "title": parts[1], "can": parts[2],
                            "check": parts[3:] == ["check"], "stage": len(stages) - 1, "steps": current})
        elif line.startswith("# "):
            stages.append({"title": line[2:].strip()})
            current = None
        else:
            check(current is not None, where, "a step outside a lesson")
            if current is not None:
                current.extend(steps_of(line, where))
    check(all(lesson["steps"] for lesson in lessons), "file", "an empty lesson")
    return {"title": "Piano", "stages": stages, "lessons": lessons}


if __name__ == "__main__":
    data = build()
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {OUT.stat().st_size} bytes")
