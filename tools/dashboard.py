#!/usr/bin/env python3
"""Usage and health dashboard for the live app (read-only).

    uv run tools/dashboard.py            # fetch from the droplet, write private/dashboard.html, open it
    uv run tools/dashboard.py --no-open

`dashboard_collect.py` runs on the droplet over ssh. It brings back counts, dates, track titles and feedback
text (no password hashes, no session tokens, no IP addresses, no private-track titles). Dev accounts (`_...`)
are left out. Last login = newest session cookie's start (session expiry minus 90 days) if not recorded.
"""
import datetime as dt
import html
import json
import subprocess
import sys
import time
import urllib.request
import webbrowser
from collections import Counter
from collections.abc import Sequence
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "private" / "dashboard.html"
COLLECT = ROOT / "tools" / "dashboard_collect.py"
HEALTH = "https://levelrise.org/api/health"
SESSION_DAYS = 90
e = html.escape


def fetch() -> dict[str, Any]:
    r = subprocess.run(["ssh", "levelup-droplet", "python3", "-"], input=COLLECT.read_text(), text=True, capture_output=True)
    if r.returncode:
        sys.exit("ssh failed (see the deploy skill, step 3: ssh-add):\n" + r.stderr)
    return json.loads(r.stdout)


def ping() -> tuple[bool, str]:
    """Ask the public address, as a phone does."""
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(HEALTH, timeout=10) as r:
            r.read()
    except OSError as err:
        return False, str(err)
    return True, f"answers in {int((time.perf_counter() - t0) * 1000)} ms"


def course_names() -> dict[str, str]:
    c = json.loads((ROOT / "app/data/courses.json").read_text())
    return {x["id"]: x["title"] for x in (c if isinstance(c, list) else c["courses"])}


def ago(sec: float | None) -> str:
    if sec is None:
        return "never"
    if sec < 3600:
        return "just now"
    if sec < 86400:
        return f"{int(sec // 3600)} h ago"
    d = sec / 86400
    return f"{int(d)} d ago" if d < 60 else f"{int(d // 30)} mo ago"


def last_days(now: int, n: int) -> list[str]:
    today = dt.datetime.fromtimestamp(now).date()
    return [(today - dt.timedelta(days=i)).isoformat() for i in range(n - 1, -1, -1)]


def chart(title: str, days: list[str], values: list[int], unit: str) -> str:
    top = max(max(values), 1)
    bars = "".join(
        f'<span title="{d}: {v} {unit}"><i style="height:{max(2, round(72 * v / top)) if v else 0}px"></i></span>'
        for d, v in zip(days, values))
    return (f'<div class="box"><div class="bh"><b>{e(title)}</b><span>max {max(values)} · total {sum(values)}</span></div>'
            f'<div class="chart">{bars}</div><div class="ax"><span>{days[0][5:]}</span><span>{days[-1][5:]}</span></div></div>')


def table(head: list[str], rows: Sequence[Sequence[object]], empty: str = "Nothing here.") -> str:
    if not rows:
        return f'<p class="sub">{e(empty)}</p>'
    return ('<div class="scroll"><table><tr>' + "".join(f"<th>{e(h)}</th>" for h in head) + "</tr>"
            + "".join("<tr>" + "".join(f"<td>{e(str(v))}</td>" for v in r) + "</tr>" for r in rows) + "</table></div>")


def tile(value: object, label: str) -> str:
    return f"<div><b>{e(str(value))}</b><span>{e(label)}</span></div>"


def per_day(courses: list[dict[str, Any]], key: str, days: list[str]) -> list[int]:
    """Sum one number per day over courses. `time` holds [seconds in the app, seconds in lessons]."""
    return [sum((c[key].get(d) or [0])[0] if key == "time" else c[key].get(d, 0) for c in courses) for d in days]


def learners(data: dict[str, Any]) -> list[dict[str, Any]]:
    now = data["now"]
    d7, d30 = last_days(now, 7), last_days(now, 30)
    rows: list[dict[str, Any]] = []
    for u in data["users"]:
        cs = u["courses"]
        act = max((c["updated"] / 1000 for c in cs if c.get("updated")), default=None)
        xp, sec = per_day(cs, "xp", d30), per_day(cs, "time", d30)
        used7 = any(per_day(cs, "xp", d7))
        status = "active" if used7 else "never started" if not act else "idle" if now - act < 30 * 86400 else "dormant"
        login = u.get("last_login") or ((u["last_exp"] - SESSION_DAYS * 86400) if u["last_exp"] else None)
        rows.append({**u, "act": act, "status": status, "login": login, "xp30": xp, "sec30": sec,
                     "x7": sum(per_day(cs, "xp", d7)), "min7": round(sum(per_day(cs, "time", d7)) / 60),
                     "days30": sum(bool(x or s) for x, s in zip(xp, sec))})
    order = {"active": 0, "idle": 1, "dormant": 2, "never started": 3}
    rows.sort(key=lambda r: (order[r["status"]], -(r["act"] or 0)))
    return rows


def health_section(data: dict[str, Any]) -> str:
    s, log, now = data["server"], data["log"], data["now"]
    up, answer = ping()
    week = last_days(now, 7)
    count: Counter[str] = Counter()
    for d in week:
        count.update(log["days"].get(d, {}))
    head = subprocess.run(["git", "rev-parse", "origin/main"], cwd=ROOT, text=True, capture_output=True).stdout.strip()
    errors7 = [x for x in log["errors"] if x["t"][:10] in week]
    backup_age = now - s["last_backup"] if s["last_backup"] else None
    checks = [
        (up, "Public site", answer),
        (s["app"] == "active", "App service", f'{s["app"]} since {s["since"]} · {s["restarts"]} automatic restarts'),
        (s["caddy"] == "active", "Web proxy (Caddy)", s["caddy"]),
        (s["commit"] == head, "Version", f'live {s["commit"][:7]}' + ("" if s["commit"] == head else f" · origin/main {head[:7]}")),
        (not count["5xx"] and not errors7, "Errors, 7 d", f'{count["5xx"]} failed requests · {len(errors7)} server errors'),
        (not count["audio_404"], "Missing audio, 7 d", f'{count["audio_404"]} requests'),
        ((log["p95_ms"] or 0) < 500, "Speed, 30 d", f'95% of app requests under {log["p95_ms"]} ms'),
        (s["disk_pct"] < 80 and s["mem_pct"] < 85, "Disk and memory", f'disk {s["disk_pct"]}% · memory {s["mem_pct"]}%'),
        (backup_age is not None and backup_age < 2 * 86400, "Last progress backup", ago(backup_age)),
    ]
    items = "".join(f'<div class="chk {"ok" if ok else "bad"}"><span>{"✓ OK" if ok else "⚠ Look"}</span><b>{e(name)}</b>'
                    f"<em>{e(text)}</em></div>" for ok, name, text in checks)
    days = last_days(now, 30)
    return (f"<h2>Is the app working?</h2>{items}"
            + chart("App requests per day (server time, UTC)", days, [log["days"].get(d, {}).get("api", 0) for d in days], "requests")
            + f'<p class="sub">The log starts {e(str(log["from"]))}. {count["probe"]} requests in 7 days asked for pages '
              "that do not exist. Most are internet bots.</p>"
            + "<h3>Latest server errors (30 d)</h3>"
            + table(["Time (UTC)", "Error"], [[x["t"].replace("T", " "), x["text"]] for x in reversed(log["errors"])], "No errors."))


def usage_section(data: dict[str, Any], rows: list[dict[str, Any]]) -> str:
    now = data["now"]
    days, d7 = last_days(now, 30), last_days(now, 7)
    names = course_names()
    active = [sum(bool(r["xp30"][i] or r["sec30"][i]) for r in rows) for i in range(len(days))]
    minutes = [round(sum(r["sec30"][i] for r in rows) / 60) for i in range(len(days))]
    xp = [sum(r["xp30"][i] for r in rows) for i in range(len(days))]
    by_course: dict[str, list[dict[str, Any]]] = {}
    for r in rows:
        for c in r["courses"]:
            by_course.setdefault(c["course"], []).append(c)
    course_rows = sorted(
        ((names.get(cid, cid), len(cs), sum(any(per_day([c], "xp", d7)) for c in cs),
          round(sum(per_day(cs, "time", d7)) / 60), sum(per_day(cs, "xp", d7))) for cid, cs in by_course.items()),
        key=lambda r: (-r[4], -r[1]))
    calls = [h for h in data["helper"] if str(h["t"])[:10] in days and not str(h["user"]).startswith("_")]
    modes: dict[str, list[dict[str, Any]]] = {}
    for h in calls:
        modes.setdefault(h["mode"] or "ask", []).append(h)
    helper_rows: list[list[object]] = [
        [mode, len(hs), len({h["user"] for h in hs}), sum(bool(h["cached"]) for h in hs),
         round(sum(h["ms"] or 0 for h in hs) / len(hs))] for mode, hs in sorted(modes.items())]
    return ("<h2>Usage</h2>"
            + chart("Learners active per day", days, active, "learners")
            + chart("Minutes in the app per day", days, minutes, "min")
            + chart("XP per day", days, xp, "XP")
            + "<h3>Courses</h3>" + table(["Course", "Learners", "Active 7 d", "Minutes 7 d", "XP 7 d"], course_rows)
            + "<h3>Study helper (30 d)</h3>"
            + table(["Kind", "Calls", "Learners", "From cache", "Average ms"], helper_rows, "No calls."))


def learner_section(data: dict[str, Any], rows: list[dict[str, Any]]) -> str:
    now = data["now"]
    names, days14 = course_names(), last_days(now, 14)
    summary = table(
        ["Learner", "Status", "Last opened", "Last activity", "Active days 30 d", "Minutes 7 d", "XP 7 d", "Reports"],
        [[f'{r["name"] or r["id"]} (@{r["id"]})', r["status"], ago(now - r["last_seen"]) if r.get("last_seen") else "–",
          ago(now - r["act"]) if r["act"] else "never", r["days30"], r["min7"], r["x7"],
          sum(b["user"] == r["id"] for b in data["reports"])] for r in rows])
    cards: list[str] = []
    for r in rows:
        crs = ""
        for c in sorted(r["courses"], key=lambda c: -(c.get("updated") or 0)):
            gates = ", ".join(t["title"] or "🔒 private" for t in c["tracks"])
            crs += (f'<div class="crs"><b>{e(names.get(c["course"], c["course"]))}</b> <span>{c["words"]} words · '
                    f'{c["done"]} items done · used {ago(now - c["updated"] / 1000) if c.get("updated") else "never"}'
                    f'{e(" · gates: " + gates) if gates else ""}</span></div>')
        cs = r["courses"]
        history: list[list[object]] = [
            [d, round(sec / 60), x, parts, rev] for d, sec, x, parts, rev in zip(
                days14, per_day(cs, "time", days14), per_day(cs, "xp", days14),
                per_day(cs, "parts", days14), per_day(cs, "reviews", days14)) if sec or x or parts or rev]
        login = ago(now - r["login"]) + ("" if r.get("last_login") else " (estimate)") if r["login"] else "no valid session"
        cards.append(
            f'<details class="box"><summary><span class="dot" style="background:{e(r["color"] or "#888")}"></span>'
            f'<b>{e(r["name"] or r["id"])}</b> <span class="sub">@{e(r["id"])} · {r["status"]} · last login {login}</span></summary>'
            f'{crs or "<p class=sub>No course started.</p>"}<h3>Last 14 days</h3>'
            + table(["Day", "Minutes", "XP", "Lesson parts", "Reviews"], history[::-1], "No activity.") + "</details>")
    return "<h2>Learners</h2>" + summary + "".join(cards)


def report_section(data: dict[str, Any]) -> str:
    open_ = [b for b in data["reports"] if b["status"] not in ("fixed", "hold")]
    by_status = Counter(b["status"] for b in data["reports"])
    return ("<h2>Feedback reports</h2>"
            + f'<p class="sub">{e(" · ".join(f"{n} {s}" for s, n in by_status.most_common()))}</p>'
            + table(["Day", "From", "Open report"], [[f'{b["day"][4:6]}-{b["day"][6:]}', b["user"], b["text"]]
                                                    for b in reversed(open_)], "No open reports."))


CSS = """
:root{color-scheme:light dark;--bg:#f9f9f7;--card:#fcfcfb;--ink:#0b0b0b;--mut:#6b6b66;--ln:#e4e4df;--bar:#2a78d6;--ok:#006300;--bad:#b42318}
@media(prefers-color-scheme:dark){:root{--bg:#0d0d0d;--card:#1a1a19;--ink:#fff;--mut:#a5a49c;--ln:#32322f;--bar:#3987e5;--ok:#0ca30c;--bad:#f26b6b}}
body{margin:0;font:15px/1.45 system-ui,sans-serif;background:var(--bg);color:var(--ink)}main{max-width:880px;margin:0 auto;padding:24px 16px 48px}
h1{margin:0 0 4px}h2{margin:32px 0 10px}h3{margin:16px 0 6px;font-size:15px}.sub{color:var(--mut);font-size:13px}
.kpi{display:flex;gap:10px;flex-wrap:wrap}.kpi div,.box,.chk{background:var(--card);border:1px solid var(--ln);border-radius:10px}
.kpi div{padding:10px 14px;min-width:130px}.kpi b{display:block;font-size:24px}.kpi span{color:var(--mut);font-size:13px}
.box{padding:12px 14px;margin-top:10px}.bh{display:flex;justify-content:space-between;gap:10px}.bh span,.ax{color:var(--mut);font-size:12px}
.chart{display:flex;gap:2px;align-items:flex-end;height:76px;margin-top:8px;border-bottom:1px solid var(--ln)}
.chart span{flex:1;height:100%;display:flex;align-items:flex-end}.chart span:hover{background:var(--ln)}
.chart i{display:block;width:100%;background:var(--bar);border-radius:4px 4px 0 0}.ax{display:flex;justify-content:space-between}
.chk{display:flex;gap:12px;padding:7px 14px;margin-bottom:4px;flex-wrap:wrap}.chk span{width:60px;font-weight:700}.chk b{width:170px}
.chk em{font-style:normal;color:var(--mut)}.ok span{color:var(--ok)}.bad span{color:var(--bad)}.bad{border-color:var(--bad)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:5px 10px 5px 0;border-bottom:1px solid var(--ln);vertical-align:top}th{color:var(--mut);font-weight:600}
summary{cursor:pointer}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.crs{border-top:1px solid var(--ln);padding:6px 0;margin-top:6px}.crs span{color:var(--mut);font-size:13px}
"""


def build(data: dict[str, Any]) -> str:
    rows = learners(data)
    status = Counter(r["status"] for r in rows)
    tiles = (tile(len(rows), "learners signed up") + tile(status["active"], "active: XP in the last 7 days")
             + tile(status["idle"], "idle: used in the last 30 days") + tile(status["dormant"], "dormant: no use for 30 days")
             + tile(status["never started"], "never started a course"))
    stamp = dt.datetime.fromtimestamp(data["now"]).strftime("%d %b %Y %H:%M")
    return (f'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f"<title>LevelUp dashboard</title><style>{CSS}</style><main><h1>LevelUp dashboard</h1>"
            f'<p class="sub">Live app · generated {stamp} · dev accounts and guests left out · private data, keep this file local</p>'
            f'<div class="kpi">{tiles}</div>' + health_section(data) + usage_section(data, rows)
            + learner_section(data, rows) + report_section(data) + "</main>")


if __name__ == "__main__":
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(build(fetch()), encoding="utf-8")
    print("wrote", OUT)
    if "--no-open" not in sys.argv:
        webbrowser.open(OUT.as_uri())
