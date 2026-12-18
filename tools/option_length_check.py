"""List the multiple-choice questions of German A1 where the right option is the longest one.

Run:  uv run tools/option_length_check.py [--worst N]
A learner can win these by size alone. The review of 2026-12-18 said 45%. This script finds 25% (58% if ties count), so the claim did not hold.
Use it to see which lessons are worst, and with --list to see each question.
It only reads content/de-los/lessons/*.md. It changes nothing.
Question format: "? question", then "+ right option" and "- wrong option" lines.
"""
import re
import sys
from pathlib import Path

LESSONS = Path(__file__).resolve().parent.parent / "content" / "de-los" / "lessons"


def questions(text: str) -> list[tuple[str, str, list[str]]]:
    """(question, right option, wrong options) for each question that has one right and two or more wrong options."""
    out: list[tuple[str, str, list[str]]] = []
    q = ""
    right: list[str] = []
    wrong: list[str] = []

    def close() -> None:
        if q and len(right) == 1 and len(wrong) >= 2:
            out.append((q, right[0], wrong))

    for line in text.split("\n"):
        if line.startswith("? "):
            close()
            q, right, wrong = line[2:].strip(), [], []
        elif line.startswith("+ "):
            right.append(line[2:].strip())
        elif line.startswith("- "):
            wrong.append(line[2:].strip())
    close()
    return out


def main() -> None:
    worst = int(sys.argv[sys.argv.index("--worst") + 1]) if "--worst" in sys.argv else 10
    total = longest = 0
    per: list[tuple[float, int, str]] = []
    for f in sorted(LESSONS.glob("*.md")):
        qs = questions(f.read_text(encoding="utf-8"))
        hit = [x for x in qs if len(x[1]) > max(len(w) for w in x[2])]
        total += len(qs)
        longest += len(hit)
        if len(qs) >= 4:
            per.append((len(hit) / len(qs), len(qs), f.stem))
    chance = 100 / 3
    print(f"{longest} of {total} questions ({100 * longest / max(1, total):.0f}%) have the longest option as the right one. Chance is about {chance:.0f}%.")
    print(f"Worst {worst} lessons (with 4 or more questions):")
    for share, n, name in sorted(per, reverse=True)[:worst]:
        print(f"  lesson {name}: {100 * share:.0f}% of {n}")
    if re.search(r"--list", " ".join(sys.argv)):
        for f in sorted(LESSONS.glob("*.md")):
            for q, r, w in questions(f.read_text(encoding="utf-8")):
                if len(r) > max(len(x) for x in w):
                    print(f"{f.stem}: {q} -> {r}  (others: {', '.join(w)})")


if __name__ == "__main__":
    main()
