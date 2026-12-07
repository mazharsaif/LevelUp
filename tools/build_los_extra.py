"""Build the extras of German A1: content/de-los/{dialogues,exam,sounds,why}.md -> app/data/de-los-extra.json.

Run:  uv run tools/build_los_extra.py            (JSON only)
      uv run tools/build_los_extra.py --audio    (also fetch missing clips with edge-tts)

Each file explains its line format at the top. Lines that start with "# " are comments.
Clip id = sha1("voice|rate|text")[:12], the same rule as tools/build_stories.py.
Clips are in app/audio/ (not in git: copy them to the server after a fetch).
"""
import asyncio
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "de-los"
OUT = ROOT / "app" / "data" / "de-los-extra.json"
AUDIO = ROOT / "app" / "audio"
VOICES = {"A": "de-DE-KatjaNeural", "B": "de-DE-ConradNeural"}
RATE, SLOW, WORD = "-8%", "-30%", "-12%"

CLIPS: dict[str, tuple[str, str, str]] = {}
ERRORS: list[str] = []


def clip(text: str, rate: str = RATE, voice: str = VOICES["A"]) -> str:
    ident = hashlib.sha1(f"{voice}|{rate}|{text}".encode()).hexdigest()[:12]
    CLIPS[ident] = (voice, rate, text)
    return ident


def lines_of(name: str) -> list[tuple[str, str]]:
    """Return (place, line) for every line that is not empty and not a comment."""
    text = (SRC / name).read_text(encoding="utf-8").split("\n")
    return [(f"{name}:{k}", s.strip()) for k, s in enumerate(text, 1) if s.strip() and not s.startswith("# ")]


def cols(line: str) -> list[str]:
    return [c.strip() for c in line.split("|")]


def dialogues() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    names: dict[str, str] = {}
    for where, line in lines_of("dialogues.md"):
        if line.startswith("## "):
            ident, lesson, scene, title, title_en = cols(line[3:])
            out.append({"id": ident, "lesson": int(lesson), "scene": scene, "title": title, "titleEn": title_en,
                        "pre": [], "lines": [], "q": []})
        elif line.startswith("who:"):
            names = {k.strip(): v.strip() for k, _, v in (p.partition("=") for p in line[4:].split(","))}
        elif line.startswith(("A:", "B:")):
            speaker, (de, en) = line[0], cols(line[2:])
            out[-1]["lines"].append({"sp": names[speaker], "you": speaker == "B", "de": de, "en": en,
                                     "a": clip(de, RATE, VOICES[speaker]), "s": clip(de, SLOW, VOICES[speaker])})
        elif line.startswith("? "):
            question, *options, number = cols(line[2:])
            if len(options) < 2 or not 1 <= int(number) <= len(out[-1]["lines"]):
                ERRORS.append(f"{where}: bad question")
            # the right answer is first in the source; the app shuffles the options
            out[-1]["q"].append({"t": "mc", "q": question, "o": options, "a": 0, "line": int(number) - 1})
        else:
            ERRORS.append(f"{where}: unknown line")
    return out


def exam() -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    reading: list[dict[str, Any]] = []
    forms: list[dict[str, Any]] = []
    writing: list[dict[str, Any]] = []
    kind = ""
    for where, line in lines_of("exam.md"):
        if line.startswith("## "):
            head = cols(line[3:])
            kind = head[0]
            if kind == "read":
                reading.append({"title": head[1], "text": [], "q": []})
            elif kind == "form":
                forms.append({"title": head[1], "task": "", "text": [], "fields": []})
            elif kind == "write":
                writing.append({"id": head[1], "lesson": int(head[2]), "title": head[3], "task": "", "checks": [], "model": ""})
            else:
                ERRORS.append(f"{where}: unknown block")
        elif kind == "read" and line.startswith("? "):
            statement, answer = cols(line[2:])
            reading[-1]["q"].append({"q": statement, "a": answer == "true"})
        elif kind == "read":
            reading[-1]["text"].append(line)
        elif kind == "form" and line.startswith("= "):
            field, answer = cols(line[2:])
            forms[-1]["fields"].append({"f": field, "a": answer})
        elif kind == "form" and line.startswith("task:"):
            forms[-1]["task"] = line[5:].strip()
        elif kind == "form" and line.startswith("text:"):
            forms[-1]["text"].append(line[5:].strip())
        elif kind == "write" and line.startswith("task:"):
            writing[-1]["task"] = line[5:].strip()
        elif kind == "write" and line.startswith("check:"):
            writing[-1]["checks"].append(line[6:].strip())
        elif kind == "write" and line.startswith("model:"):
            writing[-1]["model"] = line[6:].strip()
        else:
            ERRORS.append(f"{where}: unknown line")
    for w in writing:
        if not w["task"] or len(w["checks"]) < 2 or not w["model"]:
            ERRORS.append(f"exam.md: writing task {w['id']} needs task, 2 checks and a model")
    return reading, forms, writing


def sounds() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for where, line in lines_of("sounds.md"):
        if line.startswith("## "):
            ident, title, how = cols(line[3:])
            out.append({"id": ident, "title": title, "how": how, "pairs": [], "say": []})
        elif line.startswith("say:"):
            de, en = cols(line[4:])
            out[-1]["say"].append({"de": de, "en": en, "a": clip(de), "s": clip(de, SLOW)})
        elif "||" in line:
            pair = [cols(side) for side in line.split("||")]
            out[-1]["pairs"].append([{"de": de, "en": en, "a": clip(de, WORD)} for de, en in pair])
        else:
            ERRORS.append(f"{where}: unknown line")
    return out


def why() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for where, line in lines_of("why.md"):
        parts = cols(line)
        if len(parts) != 3 or not re.match(r"^\d+$", parts[1]):
            ERRORS.append(f"{where}: needs question | lesson | answer")
            continue
        out.append({"q": parts[0], "lesson": int(parts[1]), "a": parts[2]})
    return out


async def fetch() -> None:
    import edge_tts

    AUDIO.mkdir(exist_ok=True)
    limit = asyncio.Semaphore(6)
    failed: list[str] = []
    new = 0

    async def one(ident: str, voice: str, rate: str, text: str) -> None:
        nonlocal new
        path = AUDIO / f"{ident}.mp3"
        if path.exists() and path.stat().st_size > 500:
            return
        async with limit:
            part = path.with_suffix(".part")
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate).save(str(part))
                    part.replace(path)
                    new += 1
                    return
                except Exception:  # network errors of many types: wait and try again
                    await asyncio.sleep(2 * (attempt + 1))
            failed.append(text)

    await asyncio.gather(*(one(i, *c) for i, c in CLIPS.items()))
    print(f"audio: {new} new clips, {len(failed)} failed", *failed[:10])


def places() -> dict[int, int]:
    """File number -> place in the course (the line order of plan.md). The sources here use file numbers."""
    rows = (SRC / "plan.md").read_text(encoding="utf-8").split("\n")
    numbers = [int(r.split("|")[0]) for r in rows if r.strip() and not r.startswith("#")]
    return {number: place for place, number in enumerate(numbers, 1)}


def main() -> None:
    talks = dialogues()
    reading, forms, writing = exam()
    drills = sounds()
    questions = why()
    place = places()
    for entry in [*talks, *writing, *questions]:
        number = entry["lesson"]
        if number:
            entry["g"], entry["lesson"] = f"g{number}", place[number]
    print(f"dialogues {len(talks)} · reading {len(reading)} · forms {len(forms)} · writing {len(writing)} · "
          f"sound drills {len(drills)} · why {len(questions)} · audio clips {len(CLIPS)}")
    if ERRORS:
        print(*ERRORS, sep="\n  - ")
        sys.exit(1)
    data = {"dialogues": talks, "reading": reading, "forms": forms, "writing": writing, "sounds": drills, "why": questions}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    if "--audio" in sys.argv:
        asyncio.run(fetch())


if __name__ == "__main__":
    main()
