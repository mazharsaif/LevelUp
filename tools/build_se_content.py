#!/usr/bin/env python3
"""Turn the Software Engineering guide (content/se/<branch>/NN.md) into bite-sized reading cards for the app.

Output: app/data/se/<branch>/NN.json  ->  {"title", "cards": [{"s", "sub", "html", "words"}], "parts": [{"t", "a", "b"}]}
        plus <branch>/index.json (sizes), and each skill node in app/data/se-path.json gets the same "parts"
        (3-4 sub-topics split at section boundaries, so a long skill can be done in pieces).
Each card is one idea: roughly 60-150 words of text, or one table, or one code example with its lead-in.
Standard library only.  Run:  uv run tools/build_se_content.py [--tree math]
Other skill-tree courses use the same layout: --tree X reads content/X/, writes app/data/X/ and app/data/X-path.json.
"""
import html
import json
import os
import re
import sys
from typing import Any

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TREE = sys.argv[sys.argv.index("--tree") + 1] if "--tree" in sys.argv else "se"   # se = Software Engineering, math = Mathematics
SRC = os.path.join(ROOT, "content", TREE)
OUT = os.path.join(ROOT, "app", "data", TREE)
TARGET, MIN_FLUSH = 130, 45
IMG_BASE = ""                         # set per branch: images live in app/data/se/<branch>/img/          # words per card: aim, and the least we flush before a big block


def inline(text: str) -> str:
    """Escape, then apply `code`, **bold**, *italic*, [links](url). Code spans may sit inside bold/italic."""
    codes = []

    def keep(m):
        codes.append("<code>" + html.escape(m.group(0)[1:-1]) + "</code>")
        return f"\x00{len(codes) - 1}\x00"
    p = re.sub(r"`[^`]+`", keep, text)
    p = html.escape(p, quote=False)
    p = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', p)
    p = re.sub(r"(?<![\w\"'>])(https?://[^\s<)\x00]+[^\s<).,;:\x00])", r'<a href="\1" target="_blank" rel="noopener">\1</a>', p)
    p = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", p)
    p = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", p)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], p)


def words(s: str) -> int:
    return len(re.findall(r"\w+", re.sub(r"<[^>]+>", " ", s)))


def parse_blocks(md: str):
    """Yield (kind, data) blocks: h2/h3/h4, p, ul, ol, table, code."""
    lines = md.splitlines()
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        m = re.match(r"^(#{2,4})\s+(.*)", line)
        if m:
            yield ("h%d" % len(m.group(1)), m.group(2).strip())
            i += 1
            continue
        if line.startswith("```"):
            lang = line[3:].strip()
            body = []
            i += 1
            while i < n and not lines[i].startswith("```"):
                body.append(lines[i])
                i += 1
            i += 1
            yield ("code", (lang, "\n".join(body)))
            continue
        m = re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)\s*$", line.strip())
        if m:
            yield ("img", (m.group(1), m.group(2)))
            i += 1
            continue
        if line.lstrip().startswith(">"):
            paras, cur_q = [], []
            while i < n and lines[i].lstrip().startswith(">"):
                txt = re.sub(r"^\s*>\s?", "", lines[i]).strip()
                if txt:
                    cur_q.append(txt)
                elif cur_q:
                    paras.append(" ".join(cur_q))
                    cur_q = []
                i += 1
            if cur_q:
                paras.append(" ".join(cur_q))
            yield ("quote", paras)
            continue
        if line.lstrip().startswith("|"):
            rows = []
            while i < n and lines[i].lstrip().startswith("|"):
                rows.append(lines[i].strip())
                i += 1
            yield ("table", rows)
            continue
        if re.match(r"^\s*([-*]|\d+\.)\s+", line):
            number = re.match(r"^\s*(\d+)\.", line)
            ordered = bool(number)
            start = int(number.group(1)) if number else 1
            items = []
            while i < n and lines[i].strip() and (re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]) or lines[i].startswith("    ")):
                if re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]) and not lines[i].startswith("    "):
                    items.append(re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i]))
                else:
                    items[-1] += " " + lines[i].strip()
                i += 1
            yield ("ol" if ordered else "ul", (items, start))
            continue
        para = [line.strip()]
        i += 1
        while i < n and lines[i].strip() and not re.match(r"^(#{2,4}\s|```|\s*\||\s*([-*]|\d+\.)\s|\s*>)", lines[i]):
            para.append(lines[i].strip())
            i += 1
        yield ("p", " ".join(para))


def render(kind, data) -> str:
    if kind == "p":
        return "<p>" + inline(data) + "</p>"
    if kind == "quote":
        return "<blockquote>" + "".join("<p>" + inline(p) + "</p>" for p in data) + "</blockquote>"
    if kind in ("ul", "ol"):
        items, start = data
        attr = f' start="{start}"' if kind == "ol" and start != 1 else ""
        return f"<{kind}{attr}>" + "".join("<li>" + inline(x) + "</li>" for x in items) + f"</{kind}>"
    if kind == "code":
        lang, body = data
        return f'<pre class="code" data-lang="{html.escape(lang)}"><code>{html.escape(body)}</code></pre>'
    if kind == "img":
        cap, src = data
        return (f'<figure class="rfig"><img src="{html.escape(IMG_BASE + src)}" alt="{html.escape(cap)}" loading="lazy">'
                + (f"<figcaption>{inline(cap)}</figcaption>" if cap else "") + "</figure>")
    if kind == "table":
        cells = [[c.strip() for c in r.strip("|").split("|")] for r in data if not re.match(r"^\|[\s:|-]+\|$", r)]
        head, body = cells[0], cells[1:]
        return ('<div class="tablewrap"><table><thead><tr>' + "".join("<th>" + inline(c) + "</th>" for c in head) +
                "</tr></thead><tbody>" + "".join("<tr>" + "".join("<td>" + inline(c) + "</td>" for c in r) + "</tr>" for r in body) +
                "</tbody></table></div>")
    raise ValueError(kind)


def block_weight(kind, data, rendered) -> int:
    if kind == "code":
        return 25 + 4 * data[1].count("\n")            # code reads slowly: count lines heavily
    if kind == "table":
        return 20 + words(rendered)
    if kind == "img":
        return 80                                      # a diagram fills most of a card
    return words(rendered)


def split_big(blocks):
    """Long lists split into groups of items; long tables split into row groups (header repeated)."""
    for kind, data in blocks:
        if kind in ("ul", "ol"):
            items, start = data
            group, gw = [], 0
            for it in items:
                w = words(inline(it))
                if group and gw + w > TARGET:
                    yield (kind, (group, start)); start += len(group); group, gw = [], 0
                group.append(it); gw += w
            if group:
                yield (kind, (group, start))
        elif kind == "table":
            rows = [r for r in data]
            head, sep, body = rows[0], rows[1] if len(rows) > 1 else "|---|", rows[2:]
            group, gw = [], 0
            for r in body:
                w = words(inline(r))
                if group and (gw + w > TARGET + 40 or len(group) >= 8):
                    yield ("table", [head, sep] + group); group, gw = [], 0
                group.append(r); gw += w
            yield ("table", [head, sep] + group)
        else:
            yield (kind, data)


def chapter_cards(md: str):
    title, cards = "", []
    section, sub, cur, cur_w, in_answers = None, None, [], 0, False

    def flush():
        nonlocal cur, cur_w
        if cur:
            h = "".join(cur)
            cards.append({"s": section or title, "sub": sub, "html": h, "words": words(h)})
        cur, cur_w = [], 0

    for kind, data in split_big(parse_blocks(md)):
        if kind == "h2":
            assert isinstance(data, str)
            title = re.sub(r"^\d+\.\s*", "", data)
            in_answers = False
            continue
        if kind == "h3":
            flush()
            section, sub, in_answers = data, None, False
            continue
        if kind == "h4":
            flush()
            sub, in_answers = data, False
            continue
        rendered = render(kind, data)
        if kind == "p" and rendered.startswith("<p><b>Answers.</b>"):
            in_answers = True
        w = block_weight(kind, data, rendered)
        big = kind in ("code", "table", "img")
        follows_answer = kind == "code" and cur and cur[-1].startswith("<p><b>Answers.</b>")   # solution code stays with its answer
        if cur and not in_answers and not follows_answer and (cur_w + w > TARGET and cur_w >= MIN_FLUSH or (big and cur_w + w > TARGET * 1.6)):
            # a lead-in ending with ":" belongs on the same card as the block it introduces
            lead = cur.pop() if len(cur) > 1 and kind != "p" and re.search(r":</p>$", cur[-1]) else None
            if lead:
                cur_w -= words(lead)
            flush()
            if lead:
                cur.append(lead)
                cur_w += words(lead)
        cur.append(rendered)
        cur_w += w
        if big and not in_answers and cur_w >= TARGET:          # a code block or table closes its card
            flush()
    flush()
    # merge tiny tail cards into the previous card of the same section
    merged = []
    for c in cards:
        if merged and c["words"] < 25 and merged[-1]["s"] == c["s"] and merged[-1]["sub"] == c["sub"]:
            merged[-1]["html"] += c["html"]
            merged[-1]["words"] += c["words"]
        else:
            merged.append(c)
    return title, merged


def split_parts(cards, chapter_title=""):
    """Group a chapter's cards into 3-4 parts at section boundaries, balanced by words.
    Returns [{"t": [section titles], "a": first card, "b": last card}] (indices inclusive)."""
    n = len(cards)
    if n == 0:
        return []
    starts = [i for i in range(n) if i == 0 or cards[i]["s"] != cards[i - 1]["s"]]   # section boundaries
    want = 1 if n < 4 else 2 if n < 6 else 3 if n < 15 else 4
    k = min(want, len(starts))
    weights = [max(c["words"], 20) for c in cards]
    total = sum(weights)
    best, best_cost = None, None
    from itertools import combinations
    for cut in combinations(starts[1:], k - 1):
        bounds = [0, *cut, n]
        sizes = [sum(weights[bounds[j]:bounds[j + 1]]) for j in range(k)]
        cost = sum((x - total / k) ** 2 for x in sizes)
        if best_cost is None or cost < best_cost:
            best, best_cost = bounds, cost
    parts = []
    assert best is not None   # combinations() always gives at least one cut
    for j in range(k):
        a, b = best[j], best[j + 1] - 1
        titles = []
        for c in cards[a:b + 1]:
            if c["s"] not in titles:
                titles.append(c["s"])
        # the cards before the first ### heading carry the chapter title: call them "Introduction"
        named = [t for t in titles if t != chapter_title]
        titles = named if named else ["Introduction"]
        parts.append({"t": titles, "a": a, "b": b})
    return parts


ANSWERS = re.compile(r"<p><b>Answers\.</b>\s*(.*?)</p>((?:\s*(?:<ol[^>]*>.*?</ol>|<ul>.*?</ul>|<p>.*?</p>|<pre class=\"code\".*?</pre>))*)", re.S)


def hide_answers(h: str) -> str:
    return ANSWERS.sub(lambda m: f'<details class="ans"><summary>🔒 Answers: try the questions first, then tap to show</summary>{f"<p>{m.group(1)}</p>" if m.group(1).strip() else ""}{m.group(2)}</details>', h)
QTYPES = {"mc", "tf", "mf", "num", "asn", "step", "wr"}


def check_quiz(qs, where):
    """Practice questions for one skill (content/<tree>/<branch>/NN.q.json), a list of:
         {"t": "mc",  "q": "...", "o": ["option", ...], "a": <index of the right option>, "why": "..."}
         {"t": "tf"|"mf", "q": "statement", "a": true|false, "why": "..."}     (mf = shown as Myth / Fact)
         {"t": "num", "q": "...", "a": <number>, "tol": <optional>, "unit": "<optional>", "why": "..."}
       Concept checks (NN.c.json) may also use
         {"t": "asn", "q": "statement", "a": "always"|"sometimes"|"never", "why": "..."}
         {"t": "step", "q": "...", "lines": ["worked line", ...], "a": <index of the first wrong line>, "why": "..."}
         {"t": "wr", "q": "task", "rubric": ["what a good answer does", ...], "a": "model answer", "why": "..."}
           (write it: the learner types an answer; the study helper checks it against the rubric, or they self-check)
       and any question may carry "gap": "<node id>" = the earlier skill a wrong answer points back to.
       Refuses broken entries so the app never shows a question without a right answer."""
    for i, q in enumerate(qs, 1):
        bad = q.get("t") not in QTYPES or not q.get("q") or "a" not in q or not q.get("why")
        if q.get("t") == "mc":
            bad = bad or not isinstance(q.get("o"), list) or len(q["o"]) < 2 or not (isinstance(q["a"], int) and 0 <= q["a"] < len(q["o"]))
        if q.get("t") in ("tf", "mf"):
            bad = bad or not isinstance(q["a"], bool)
        if q.get("t") == "num":
            bad = bad or isinstance(q["a"], bool) or not isinstance(q["a"], (int, float))
        if q.get("t") == "asn":
            bad = bad or q["a"] not in ("always", "sometimes", "never")
        if q.get("t") == "step":
            bad = bad or not isinstance(q.get("lines"), list) or not (isinstance(q["a"], int) and 0 <= q["a"] < len(q["lines"]))
        if q.get("t") == "wr":
            r = q.get("rubric")
            bad = bad or not isinstance(q["a"], str) or not isinstance(r, list) or not 2 <= len(r) <= 5 or not all(isinstance(x, str) and x for x in r)
        if q.get("gap") and q["gap"] not in NODE_IDS:
            raise SystemExit(f"{where}: question {i} points to unknown skill {q['gap']}")
        if bad:
            raise SystemExit(f"{where}: question {i} is malformed: {q}")
    return qs


NODE_IDS = set()


def sync_tree_parts(parts_by_chapter, quiz_by_chapter=None, concept_by_chapter=None):
    """Copy each chapter's parts (and its number of practice questions) onto its skill node in app/data/<tree>-path.json."""
    p = os.path.join(ROOT, "app", "data", f"{TREE}-path.json")
    raw = open(p, encoding="utf-8").read()
    d = json.loads(raw)
    changed = 0
    for node in d.get("nodes", []):
        parts = parts_by_chapter.get((node["branch"], node["chapter"]))
        if parts is not None and node.get("parts") != parts:
            node["parts"] = parts
            changed += 1
        nq = (quiz_by_chapter or {}).get((node["branch"], node["chapter"]), 0)
        if nq and node.get("quiz") != nq:
            node["quiz"] = nq
            changed += 1
        elif not nq and "quiz" in node:
            del node["quiz"]
            changed += 1
        nc = (concept_by_chapter or {}).get((node["branch"], node["chapter"]), 0)
        if nc and node.get("cc") != nc:
            node["cc"] = nc
            changed += 1
        elif not nc and "cc" in node:
            del node["cc"]
            changed += 1
    if changed:
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, ensure_ascii=False, indent=2) + ("\n" if raw.endswith("\n") else ""))
    print(f"{TREE}-path.json: parts updated on {changed} skill(s)")


def main():
    """One small file per chapter (downloaded only when a learner opens that skill) + a tiny index."""
    import shutil
    os.makedirs(OUT, exist_ok=True)
    parts_by_chapter, quiz_by_chapter, concept_by_chapter = {}, {}, {}
    NODE_IDS.update(n["id"] for n in json.load(open(os.path.join(ROOT, "app", "data", f"{TREE}-path.json"), encoding="utf-8")).get("nodes", []))
    for branch in sorted(os.listdir(SRC)):
        bdir = os.path.join(SRC, branch)
        if not os.path.isdir(bdir):
            continue
        odir = os.path.join(OUT, branch)
        shutil.rmtree(odir, ignore_errors=True)
        os.makedirs(odir)
        global IMG_BASE
        IMG_BASE = f"data/{TREE}/{branch}/"
        if os.path.isdir(os.path.join(bdir, "img")):                           # diagrams referenced as ![caption](img/x.svg)
            shutil.copytree(os.path.join(bdir, "img"), os.path.join(odir, "img"))
        index: dict[str, dict[str, Any]] = {}
        for name in sorted(os.listdir(bdir)):
            m = re.match(r"^(\d+)\.md$", name)
            if not m:
                continue
            with open(os.path.join(bdir, name), encoding="utf-8") as f:
                title, cards = chapter_cards(f.read())
            for c in cards:                                                    # self-check answers: hidden until tapped
                c["html"] = hide_answers(c["html"])
            n = str(int(m.group(1)))
            parts = split_parts(cards, title) if int(n) > 0 else []           # 00 = the branch's About: no parts
            parts_by_chapter[(branch, int(n))] = parts
            doc = {"title": title, "cards": cards, "parts": parts}
            qf = os.path.join(bdir, f"{int(n):02d}.q.json")                   # practice questions (optional), see check_quiz()
            if os.path.exists(qf):
                doc["quiz"] = check_quiz(json.load(open(qf, encoding="utf-8")), qf)
            quiz_by_chapter[(branch, int(n))] = len(doc.get("quiz", []))
            cf = os.path.join(bdir, f"{int(n):02d}.c.json")                   # concept check (optional), same format
            if os.path.exists(cf):
                doc["concept"] = check_quiz(json.load(open(cf, encoding="utf-8")), cf)
            concept_by_chapter[(branch, int(n))] = len(doc.get("concept", []))
            body = json.dumps(doc, ensure_ascii=False, separators=(",", ":"))
            with open(os.path.join(odir, f"{int(n):02d}.json"), "w", encoding="utf-8") as f:
                f.write(body)
            index[n] = {"title": title, "cards": len(cards), "bytes": len(body.encode()), "parts": len(parts), "quiz": quiz_by_chapter[(branch, int(n))], "cc": concept_by_chapter[(branch, int(n))]}
            print(f"{branch}/{name}: {len(cards):3d} cards in {len(parts) or 1} part(s), {len(body.encode()) // 1024:3d} KB")
        with open(os.path.join(odir, "index.json"), "w", encoding="utf-8") as f:
            json.dump({"chapters": index}, f, ensure_ascii=False, separators=(",", ":"))
        old = os.path.join(OUT, branch + ".json")          # the earlier all-in-one file
        if os.path.exists(old):
            os.remove(old)
        print(f"-> app/data/{TREE}/{branch}/  ({sum(c['cards'] for c in index.values())} cards, {sum(c['bytes'] for c in index.values()) // 1024} KB total)")
    sync_tree_parts(parts_by_chapter, quiz_by_chapter, concept_by_chapter)


if __name__ == "__main__":
    main()
