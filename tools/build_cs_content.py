"""Build the Czech A1 course: content/cs-a1/*.md  ->  app/data/cs-a1.json (+ tools/audio_manifest_cs.json).

Run:  uv run tools/build_cs_content.py            (then: uv run tools/fetch_audio.py --lang cs)
      uv run tools/build_cs_content.py --check    (only validate and print counts)

Structure = German A1 roadmap v2 (situation units): each unit has a can-do goal, key phrases, all its words, and grammar chapters.
Sources (hand-written study material; the word lists come from the AFS booklet "Beginner's Guide to Czech Language", 2012,
plus our own additions; see docs/czech/a1-plan.md):
  content/cs-a1/units.md          stages (S), units (U): title, can-do goal, grammar chapters (G), revisit chapters (R)
  content/cs-a1/words/NN-*.md     the words of unit NN
  content/cs-a1/phrases.md        one phrase topic per unit ("# NN | title")
  content/cs-a1/grammar/NN.md     one file per grammar chapter (format as in French; see content/fr-a1/grammar)

The app engine reads the target language from the field `de` (German came first), so the Czech text is stored in `de` too;
`lang: "cs"` at the top of the file switches the app's language profile (app/js/lang.js).

Audio ids: sha1("cs-CZ-VlastaNeural|" + text)[:12], so a Czech clip never collides with a German or French one.

Word line format (one word, then its examples indented with "> "):
  maminka | mum | noun:f | note=…; pl=…; forms=…; perf=…; alt=a, b; core=no; hi=…; say=…
    > Moje maminka vaří dobře. | My mum cooks well.
  type: noun:ma (masculine, living) / noun:mi (masculine, thing) / noun:f / noun:n / noun:pl (plural only), verb, adj., adv., number,
        prep., pron., phrase, question, exclam., conj., det.
  The pronunciation hint (Latin respelling, first syllable in CAPITALS: Czech always stresses the first syllable) and the
  Devanagari hint are made from the spelling. Every word needs 1 example; core words need 2.
A teaching card goes right before a word (or at the start of the file):  @ heading | text | cs1 = en1 ; cs2 = en2
"""
import hashlib, html, json, math, os, re, sys
from typing import Any

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "content", "cs-a1")
OUT = os.path.join(ROOT, "app", "data", "cs-a1.json")
MANIFEST = os.path.join(ROOT, "tools", "audio_manifest_cs.json")
VOICE = "cs-CZ-VlastaNeural"
CHECK = "--check" in sys.argv
ERR: list[str] = []

def typo(s):
    return s

# ---------------------------------------------------------------- audio
AUDIO = {}
def clean_speech(t):
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t).replace("…", " ").replace("___", " ")
    t = re.sub(r"\s*\([^()]*\)", "", t)          # "(polite)", "(friends)", "(f.)"
    t = re.sub(r"\s+", " ", t).strip(" ,;/")
    return t
def say(text):
    t = clean_speech(text)
    if not t or not re.search(r"[A-Za-zÀ-ž]", t):
        return None
    i = hashlib.sha1(f"{VOICE}|{t}".encode("utf-8")).hexdigest()[:12]
    AUDIO[i] = t
    return i

# ---------------------------------------------------------------- hints: Czech spelling -> Latin respelling and Devanagari
V_ALL = "aáeéěiíoóuúůyý"
RESPELL = {"χ": "kh", "a": "ah", "á": "aah", "e": "eh", "é": "ehh", "i": "ih", "y": "ih", "í": "ee", "ý": "ee", "o": "oh", "ó": "ohh", "u": "u", "ú": "oo", "ů": "oo",
           "c": "ts", "č": "ch", "š": "sh", "ž": "zh", "ř": "rzh", "j": "y", "ď": "dy", "ť": "ty", "ň": "ny", "q": "kv", "w": "v", "x": "ks"}
SYLLABIC_M = {"sedm", "osm"}
def _nuclei(w):
    """Positions (start, end) of the syllable nuclei of a lower-case Czech word."""
    out, i = [], 0
    while i < len(w):
        c = w[i]
        if c in V_ALL:
            if w[i:i + 2] in ("ou", "au", "eu"):
                out.append((i, i + 2)); i += 2; continue
            out.append((i, i + 1))
        elif c in "rl" and (i == 0 or w[i - 1] not in V_ALL) and (i + 1 == len(w) or w[i + 1] not in V_ALL):
            out.append((i, i + 1))   # syllabic r / l: vlk, prst, krk
        elif c == "m" and w in SYLLABIC_M and i == len(w) - 1:
            out.append((i, i + 1))
        i += 1
    return out
ONSET1, ONSET2 = set("bpdtkgfvszšž"), set("rlvj")
def _syllables(w):
    nuc = _nuclei(w)
    if len(nuc) < 2:
        return [w]
    cuts = []
    for (a0, a1), (b0, b1) in zip(nuc, nuc[1:]):
        k = b0 - a1                       # consonants between two nuclei
        if k <= 1:
            cuts.append(a1)
        elif w[b0 - 2] in ONSET1 and w[b0 - 1] in ONSET2:
            cuts.append(b0 - 2)           # do-brý, ot-ro-ky: an obstruent + r/l/v starts the next syllable
        else:
            cuts.append(a1 + 1)           # kar-ta
    parts, start = [], 0
    for c in cuts:
        parts.append(w[start:c]); start = c
    parts.append(w[start:])
    return [p for p in parts if p]
def _respell(s, prev_char=""):
    out, i = "", 0
    while i < len(s):
        two, c = s[i:i + 2], s[i]
        if two == "ch": out += "kh"; i += 2; continue
        if two == "ou": out += "ohw"; i += 2; continue
        if two == "au": out += "aw"; i += 2; continue
        if two == "eu": out += "ehoo"; i += 2; continue
        nxt = s[i + 1] if i + 1 < len(s) else ""
        if c in "dtn" and nxt and nxt in "ií":                  # soft: di ti ni
            out += c + "y"; i += 1; continue
        if c == "m" and nxt == "ě":                     # mě = mnye
            out += "mn"; i += 1; continue
        if c == "ě":
            out += "yeh"; i += 1; continue
        out += RESPELL.get(c, c); i += 1
    return out
def cz_hint(text):
    """'dobrý den' -> 'DOH-bree DEN'. Stress is always on the first syllable of a word."""
    res = []
    for tok in re.split(r"(\s+|/|,)", text):
        low = tok.lower()
        if not re.search(r"[a-zá-ž]", low) or not any(ch in V_ALL or ch in "rl" for ch in low):
            res.append(tok); continue
        low = re.sub(r"[^a-zá-ž]", "", low).replace("ch", "χ")   # ch is one consonant
        syl = [re.sub(r"([aeo])h(?=y)", r"\1", _respell(x)) for x in _syllables(low)]   # oj -> oy
        if len(low) == 1 or (len(syl) == 1 and not any(ch in V_ALL for ch in low)):
            res.append(syl[0]); continue          # v, s, z, k: no vowel, no stress mark
        syl[0] = syl[0].upper()
        res.append("-".join(syl))
    return "".join(res)

DV = {  # token: (independent, matra)
    "aah": ("आ", "ा"), "ah": ("अ", ""), "ehh": ("ए", "े"), "eh": ("ए", "े"), "ih": ("इ", "ि"), "ee": ("ई", "ी"), "ohh": ("ओ", "ो"), "ohw": ("ओउ", "ोउ"),
    "oh": ("ओ", "ो"), "oo": ("ऊ", "ू"), "ay": ("अय", "य"), "ey": ("एय", "ेय"), "oy": ("ओय", "ोय"), "aw": ("आउ", "ाउ"), "u": ("उ", "ु"), "yeh": ("ये", "्ये"), "ehoo": ("एउ", "ेउ"),
}
DC = {"kh": "ख", "ts": "त्स", "ch": "च", "sh": "श", "zh": "ज़्ह", "rzh": "र्ज़्ह", "dy": "द्य", "ty": "त्य", "ny": "न्य", "kv": "क्व", "ks": "क्स",
      "b": "ब", "d": "द", "f": "फ़", "g": "ग", "h": "ह", "k": "क", "l": "ल", "m": "म", "n": "न", "p": "प", "r": "र", "s": "स", "t": "त", "v": "व",
      "y": "य", "z": "ज़"}
DTOK = sorted(list(DV) + list(DC), key=len, reverse=True)
def deva_word(w):
    toks, i = [], 0
    while i < len(w):
        if w[i] == "-":
            toks.append("-"); i += 1; continue
        for t in DTOK:
            if w.startswith(t, i):
                toks.append(t); i += len(t); break
        else:
            i += 1
    out, prev_con = "", False
    for t in toks:
        if t == "-":
            out += "-"; prev_con = False
        elif t in DC:
            if prev_con:
                out += "्"
            out += DC[t]; prev_con = True
        else:
            ind, mat = DV[t]
            out += mat if prev_con else ind
            prev_con = False
    return out
def to_deva(hint):
    parts = re.split(r"(\s+|/|,)", hint.lower())
    return "".join(deva_word(p) if re.search(r"[a-z]", p) else p for p in parts)

# ---------------------------------------------------------------- tiny markdown -> HTML (grammar reader)
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\{say:([^}]+)\}", lambda m: f'<button class="spk sm" data-a="{say(html.unescape(m.group(1))) or ""}" data-t="{m.group(1)}">🔊</button> {m.group(1)}', s)
    s = re.sub(r"\{hi:([^}]+)\}", r'<span class="hi">\1</span>', s)
    s = re.sub(r"\{(ma|mi|m|f|n|pl):([^}]+)\}", lambda m: f'<span class="a{m.group(1)}">{m.group(2)}</span>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<i>\1</i>", s)
    return s
def ex_html(fr, en):
    return (f'<div class="ex"><button class="spk sm" data-a="{say(fr) or ""}" data-t="{html.escape(fr)}">🔊</button>'
            f'<div class="t"><div>{inline(fr)}</div><div class="muted small">{inline(en)}</div></div></div>')
def md(text):
    out, lines, i = [], text.split("\n"), 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            i += 1; continue
        if ln.startswith("### "):
            out.append(f"<h3>{inline(ln[4:])}</h3>"); i += 1; continue
        m = re.match(r"^\[\[(.+?)\s*\|\s*(.+?)\]\]$", ln.strip())
        if m:
            out.append(ex_html(m.group(1), m.group(2))); i += 1; continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")]); i += 1
            head, body = rows[0], [r for r in rows[1:] if not re.match(r"^:?-{2,}", r[0] or "--")]
            out.append("<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table>")
            continue
        if ln.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i][1:].strip()); i += 1
            t = " ".join(buf)
            kind = ""
            mk = re.match(r"^(tip|warn|new):\s*(.*)$", t)
            if mk:
                kind, t = " " + mk.group(1), mk.group(2)
            out.append(f'<div class="box{kind}">{inline(t)}</div>'); continue
        if ln.startswith("- "):
            buf = []
            while i < len(lines) and lines[i].startswith("- "):
                buf.append(f"<li>{inline(lines[i][2:])}</li>"); i += 1
            out.append("<ul>" + "".join(buf) + "</ul>"); continue
        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(### |\||>|- |\[\[)", lines[i]):
            buf.append(lines[i].strip()); i += 1
        out.append(f"<p>{inline(' '.join(buf))}</p>")
    return "".join(out)

# ---------------------------------------------------------------- words
TYPES = {"noun", "verb", "adj.", "adv.", "number", "prep.", "pron.", "phrase", "question", "exclam.", "conj.", "det."}
GENDERS = {"ma", "mi", "f", "n", "pl"}
UNIT_WORDS: dict[int, list[dict[str, Any]]] = {}    # unit number -> words (file order)
UNIT_CARDS: dict[int, list[dict[str, Any]]] = {}    # unit number -> [{"at": word id | "start", "cards": [...]}]

def parse_card(line, where):
    parts = [x.strip() for x in line[1:].split("|")]
    if len(parts) < 2:
        ERR.append(f"{where}: card needs  @ heading | text [| cs = en ; cs = en]"); return None
    card: dict[str, Any] = {"h": parts[0], "p": parts[1]}
    if len(parts) > 2 and parts[2]:
        ex = []
        for pair in parts[2].split(";"):
            cz, _, en = pair.partition("=")
            if not en.strip():
                ERR.append(f"{where}: card example needs cs = en"); continue
            ex.append([cz.strip(), en.strip(), say(cz.strip())])
        card["ex"] = ex
    return card

def parse_words():
    words, n = [], 0
    wdir = os.path.join(SRC, "words")
    for fn in sorted(os.listdir(wdir)):
        if not fn.endswith(".md"):
            continue
        unit = int(fn.split("-")[0])
        cur: dict[str, Any] | None = None
        pending: list[dict[str, Any]] = []
        UNIT_WORDS.setdefault(unit, [])
        for k, raw in enumerate(open(os.path.join(wdir, fn), encoding="utf-8").read().split("\n"), 1):
            line = raw.rstrip()
            where = f"{fn}:{k}"
            if not line.strip() or line.lstrip().startswith("<!--") or line.startswith("# "):
                continue
            if line.startswith("@"):
                c = parse_card(line, where)
                if c:
                    pending.append(c)
                continue
            if line.lstrip().startswith(">"):
                if not cur:
                    ERR.append(f"{where}: example before a word"); continue
                cz, _, en = line.lstrip()[1:].partition("|")
                cz, en = cz.strip(), en.strip()
                if not en:
                    ERR.append(f"{where}: example without English")
                cur["ex"].append(dict(de=typo(cz), en=en, a=say(cz)))
                continue
            cols = [c.strip() for c in line.split("|")]
            if len(cols) < 3:
                ERR.append(f"{where}: needs  cs | en | type [| extras]"); continue
            cz, en, typ = cols[:3]
            extra = {}
            if len(cols) > 3 and cols[3]:
                for kv in re.split(r";\s*(?=\w+=)", cols[3]):
                    kk, _, vv = kv.partition("=")
                    extra[kk.strip()] = vv.strip()
            base, _, g = typ.partition(":")
            if base not in TYPES:
                ERR.append(f"{where}: unknown type {typ}")
            hint = cz_hint(cz)
            w: dict[str, Any] = {"id": f"w{n}", "de": cz, "en": en, "type": base, "topic": f"unit {unit}", "core": extra.get("core") != "no",
                                 "hint": hint, "hintHi": extra.get("hi") or to_deva(hint)}
            n += 1
            if base == "noun":
                if g not in GENDERS:
                    ERR.append(f"{where}: noun needs :ma / :mi / :f / :n / :pl")
                else:
                    w["g"] = g
            elif g:
                ERR.append(f"{where}: only nouns take a gender")
            for kk in ("fem", "forms", "perf", "pl"):
                if extra.get(kk):
                    w[kk] = extra[kk]
            if extra.get("note"):
                w["notes"] = [extra["note"]]
            alt = [a.strip() for a in extra.get("alt", "").split(",") if a.strip()]
            if w.get("fem"):
                alt.append(w["fem"])
            if alt:
                w["alt"] = alt
            w["ex"] = []
            ta = re.sub(r"\s*\([^)]*\)", "", cz).strip()
            if ta and "/" not in ta and "…" not in ta and "," not in ta:
                w["type_ans"] = ta
            w["a"] = say(extra.get("say") or cz)
            if pending:
                UNIT_CARDS.setdefault(unit, []).append({"at": w["id"] if UNIT_WORDS[unit] else "start", "cards": pending}); pending = []
            cur = w
            words.append(w); UNIT_WORDS[unit].append(w)
        if pending:
            ERR.append(f"{fn}: a card at the end of the file has no word after it")
    for w in words:
        need = 2 if w["core"] else 1
        if len(w["ex"]) < need:
            ERR.append(f"{w['de']}: needs {need} example(s) (has {len(w['ex'])})")
    return words

# ---------------------------------------------------------------- grammar
def parse_grammar():
    out = []
    files = sorted(f for f in os.listdir(os.path.join(SRC, "grammar")) if f.endswith(".md"))
    for fn in files:
        num = int(fn.split(".")[0])
        text = open(os.path.join(SRC, "grammar", fn), encoding="utf-8").read()
        secs = re.split(r"^---(\w*)\s*$", text, flags=re.M)
        head, rest = secs[0], dict(zip(secs[1::2], secs[2::2]))
        heading = re.search(r"^# (.+)$", head, re.M)
        assert heading, f"{fn}: no title"
        title = heading.group(1).strip()
        meta = dict(re.findall(r"^(\w+):\s*(.+)$", head, re.M))
        g: dict[str, Any] = {"id": f"g{num}", "num": num, "title": title, "intro": meta.get("intro", ""), "body": "", "after": "", "ex": [], "mist": [], "q": []}
        body = rest.get("", "")
        if meta.get("gap"):
            g["gap"] = int(meta["gap"])
        # manual parts: "## Part: title" headings
        chunks = re.split(r"^## Part:\s*(.+)$", body, flags=re.M)
        if len(chunks) > 1:
            g["parts"] = [{"t": t.strip(), "html": md(h), "q": []} for t, h in zip(chunks[1::2], chunks[2::2])]
            g["body"] = "".join(f"<h3>{html.escape(p['t'])}</h3>" + p["html"] for p in g["parts"])
        else:
            g["body"] = md(body)
        for ln in rest.get("examples", "").strip().split("\n"):
            if ln.startswith("- "):
                fr, _, en = ln[2:].partition("|")
                g["ex"].append(dict(de=typo(fr.strip()), en=en.strip(), a=say(fr.strip())))
        for ln in rest.get("mistakes", "").strip().split("\n"):
            if ln.startswith("- "):
                c = [x.strip() for x in ln[2:].split("|")]
                if len(c) != 3:
                    ERR.append(f"{fn}: mistake needs wrong | right | why: {ln}")
                    continue
                g["mist"].append(dict(wrong=c[0], right=c[1], why=c[2]))
        q = None
        for ln in rest.get("questions", "").split("\n"):
            if ln.startswith("- "):
                qq, _, a = ln[2:].partition("::")
                if not a.strip():
                    ERR.append(f"{fn}: question without answer: {ln}")
                q = {"q": qq.strip(), "a": a.strip()}
                g["q"].append(q)
            elif ln.strip() and q is not None:
                k, _, v = ln.strip().partition(":")
                v = v.strip()
                if k == "opts":
                    opts = [o.strip() for o in v.split(";") if o.strip()]
                    if q["a"] not in opts:
                        opts = [q["a"]] + opts
                    q["opts"] = opts
                elif k == "note":
                    q["note"] = v
                elif k == "say":
                    q["audio"] = say(v); q["say"] = v
                elif k == "part":
                    q["_part"] = int(v) - 1
                else:
                    ERR.append(f"{fn}: unknown question field {k}")
        if g.get("parts"):
            for i, x in enumerate(g["q"]):
                p = x.pop("_part", None)
                if p is None or p >= len(g["parts"]):
                    ERR.append(f"{fn}: question {i + 1} needs a valid part:")
                    continue
                g["parts"][p]["q"].append(i)
        else:
            for x in g["q"]:
                x.pop("_part", None)
        if len(g["q"]) < 5:
            ERR.append(f"{fn}: only {len(g['q'])} questions")
        out.append(g)
    return out

# ---------------------------------------------------------------- phrases
def parse_phrases():
    out: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    grp = None
    for k, ln in enumerate(open(os.path.join(SRC, "phrases.md"), encoding="utf-8").read().split("\n"), 1):
        if ln.startswith("# "):
            key, title = [x.strip() for x in ln[2:].split("|")]
            cur = {"id": f"p{len(out)}", "key": key, "title": title, "tip": "", "items": []}
            out.append(cur); grp = None
        elif ln.startswith("tip:"):
            assert cur, f"phrases.md:{k}: tip before a heading"
            cur["tip"] = ln[4:].strip()
        elif ln.startswith("## "):
            grp = ln[3:].strip()
        elif ln.startswith("- "):
            fr, _, en = ln[2:].partition("|")
            fr, en = fr.strip(), en.strip()
            if not en:
                ERR.append(f"phrases.md:{k}: no English")
            it = {"de": typo(fr), "en": en, "grp": grp, "a": say(fr)}
            if not grp:
                del it["grp"]
            assert cur, f"phrases.md:{k}: phrase before a heading"
            cur["items"].append(it)
    return out

# ---------------------------------------------------------------- units and path
STAGES: dict[int, str] = {}
UNITS: dict[int, dict[str, Any]] = {}

def parse_units():
    for k, ln in enumerate(open(os.path.join(SRC, "units.md"), encoding="utf-8").read().split("\n"), 1):
        ln = ln.split("#")[0].strip() if not ln.startswith("S ") and not ln.startswith("U ") else ln.strip()
        if not ln:
            continue
        kind, _, rest = ln.partition(" ")
        cols = [c.strip() for c in rest.split("|")]
        if kind == "S" and len(cols) == 2:
            STAGES[int(cols[0])] = cols[1]
        elif kind == "U" and len(cols) >= 4:
            n = int(cols[0])
            def nums(s, tag):
                return [int(x) for x in re.findall(r"\d+", s)] if s.startswith(tag) else None
            g = next((nums(c, "G") for c in cols[4:] if c.startswith("G")), []) or []
            r = next((nums(c, "R") for c in cols[4:] if c.startswith("R")), []) or []
            UNITS[n] = dict(n=n, stage=int(cols[1]), title=cols[2], cando=cols[3], g=g, r=r)
        else:
            ERR.append(f"units.md:{k}: bad line {ln}")

def calendar(nunits, weeks):
    """Reference template: 6 learning days + 1 checkpoint day a week, units spread evenly."""
    days = [d for d in range(7 * weeks) if d % 7 != 6]
    per = len(days) / nunits
    start: dict[int, int] = {}
    for i, d in enumerate(days):
        start.setdefault(min(nunits, int(i / per) + 1), d)
    return start

def build_all(grammar, phrases):
    by_num = {g["num"]: g for g in grammar}
    secs = {int(p["key"]): p for p in phrases}
    weeks = max(8, math.ceil(len(UNITS) / 2.5))
    start = calendar(len(UNITS), weeks)
    week = lambda u: start[u] // 7 + 1
    path, units, first_use, new_phr = [], [], {}, []
    for u in sorted(UNITS):
        U = UNITS[u]
        ws = UNIT_WORDS.get(u, [])
        sec = secs.get(u)
        if not ws:
            ERR.append(f"unit {u}: no words file")
        if not sec:
            ERR.append(f"unit {u}: no phrase topic in phrases.md"); continue
        sec["id"], sec["title"] = f"u{u}p", U["title"]
        new_phr.append(sec)
        order = [w["id"] for w in sorted(ws, key=lambda w: (0 if w["core"] else 1, ws.index(w)))]
        items: list[dict[str, Any]] = [dict(id=f"u{u}v", kind="vocab", n=u, title=U["title"], words=order),
                 dict(id=f"u{u}p", kind="phrases", title=f"{U['title']} · phrases")]
        for num in U["g"]:
            g = by_num.get(num)
            if not g:
                ERR.append(f"unit {u}: no grammar chapter {num}"); continue
            first_use[num] = u
            items.append(dict(id=g["id"], kind="grammar", title=f"Ch {num}: {g['title']}"))
        notes = {}
        for card in UNIT_CARDS.get(u, []):
            notes.setdefault(f"u{u}v", []).append(card)
        for it in items:
            it["unit"], it["week"], it["day"] = u, week(u), start[u]
            if it["id"] in notes:
                it["notes"] = notes[it["id"]]
            path.append(it)
        for num in U["r"]:
            if first_use.get(num, 10 ** 6) >= u:
                ERR.append(f"unit {u}: revisits chapter {num}, which is not taught earlier")
        units.append(dict(n=u, stage=U["stage"], stageTitle=STAGES.get(U["stage"], ""), title=U["title"], cando=U["cando"], week=week(u),
                          day=start[u], revisit=[f"g{n}" for n in U["r"]], items=[i["id"] for i in items],
                          keys=list(range(min(5, len(sec["items"])))), nWords=len(ws), nCore=sum(1 for w in ws if w["core"]),
                          nPhrases=len(sec["items"])))
    for num in by_num:
        if num not in first_use:
            ERR.append(f"grammar chapter {num} is not in any unit")
    for un in units:
        if not (4 <= un["nCore"] <= 40) or un["nWords"] > 60:
            ERR.append(f"unit {un['n']} badly sized: {un['nCore']} core / {un['nWords']} words")
    goals = []
    for w in range(1, weeks + 1):
        us = [un["title"] for un in units if un["week"] == w]
        goals.append(" · ".join(us) if us else "Review, weak spots and a final sweep (no new words).")
    by_unit_ids = {u: [w["id"] for w in UNIT_WORDS.get(u, [])] for u in UNITS}
    checks = []
    for k in range(1, len(UNITS) // 3 + 1):
        a, b = 3 * k - 2, 3 * k
        checks.append({"n": k, "from": a, "after": b, "words": [i for u in range(a, b + 1) for i in by_unit_ids[u]]})
    return path, units, new_phr, goals, checks

def lint(words, phrases, grammar):
    seen: dict[str, int] = {}
    for w in words:
        if w["de"] in seen:
            ERR.append(f"duplicate word: {w['de']}")
        seen[w["de"]] = 1
    for p in phrases:
        for it in p["items"]:
            if re.search(r"\s[?!:;]", it["de"]):
                ERR.append(f"phrase: no space before ? ! : ; in Czech: {it['de']}")

# ---------------------------------------------------------------- main
def main():
    words = parse_words()
    grammar = parse_grammar()
    phrases = parse_phrases()
    parse_units()
    path, units, phr, goals, checks = build_all(grammar, phrases)
    lint(words, phr, grammar)
    for p in phr:
        p.pop("key", None)
    data = {"version": 2, "lang": "cs", "planStart": "2026-12-03", "goals": goals, "words": words, "grammar": grammar, "phrases": phr,
            "path": path, "units": units, "checkpoints": checks, "roadmap": []}
    nphr = sum(len(p["items"]) for p in phr)
    print(f"words {len(words)} ({sum(1 for w in words if w['core'])} core) · units {len(units)} · grammar {len(grammar)} · "
          f"phrase topics {len(phr)} ({nphr} phrases) · path items {len(path)} · audio clips {len(AUDIO)}")
    if ERR:
        print(f"{len(ERR)} problem(s):")
        for e in ERR[:80]:
            print("  -", e)
        sys.exit(1)
    if CHECK:
        return
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(AUDIO, f, ensure_ascii=False, indent=0)
    print("wrote", os.path.relpath(OUT, ROOT), "and", os.path.relpath(MANIFEST, ROOT))

if __name__ == "__main__":
    main()
