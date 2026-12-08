"""Collect usage and health numbers on the droplet (read-only). Prints one JSON object.

`tools/dashboard.py` sends this file to the droplet over ssh. Do not run it on the laptop.
It returns no password hashes, no session tokens, no IP addresses and no private-track titles.
"""
import glob, json, os, re, shutil, subprocess, time
from collections import Counter
from typing import Any

D = os.path.expanduser("~/levelup-data")
APP = os.path.expanduser("~/LevelUp")
REQUEST = re.compile(r" (GET|HEAD|POST|PUT|DELETE) (/\S*) -> (\d{3}) \((\d+) ms\)")


def load(name: str, default: Any) -> Any:
    try:
        with open(os.path.join(D, name)) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def run(*cmd: str) -> str:
    return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()


def courses(uid: str) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    # <user>.json and @de-los are the names from before 11-30
    for path in sorted(glob.glob(os.path.join(D, uid + ".json")) + glob.glob(os.path.join(D, uid + "@*.json"))):
        name = os.path.basename(path)[:-5]
        cid = name.split("@", 1)[1] if "@" in name else "de-a1-classic"
        st = load(os.path.basename(path), None)
        if st is None:
            continue
        parts: Counter[str] = Counter(entry.get("d") for entry in st.get("log") or [])
        tracks = [{"title": None if t.get("private") else (t.get("title") or "")}
                  for t in (st.get("tracks") or {}).values() if t.get("status") == "active"]
        out.append({"course": {"de-los": "de-a1-core"}.get(cid, cid), "updated": st.get("updated"),
                    "xp": st.get("xp") or {}, "time": st.get("time") or {}, "reviews": st.get("reviews") or {},
                    "parts": parts, "words": len(st.get("words") or {}), "done": len(st.get("done") or {}),
                    "tracks": tracks})
    return out


def users() -> list[dict[str, Any]]:
    activity = load("activity.json", {})
    expiry: dict[str, int] = {}
    for s in load("sessions.json", {}).values():
        expiry[s["uid"]] = max(expiry.get(s["uid"], 0), s.get("exp", 0))
    out: list[dict[str, Any]] = []
    for u in load("users.json", []):
        uid = u["id"]
        if uid.startswith("_"):   # developer accounts
            continue
        seen = activity.get(uid) or {}
        out.append({"id": uid, "name": u.get("name"), "color": u.get("color"), "last_exp": expiry.get(uid),
                    "last_login": seen.get("last_login"), "last_seen": seen.get("last_seen"), "courses": courses(uid)})
    return out


def reports() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for path in sorted(glob.glob(os.path.join(D, "bugs", "*.json"))):
        b = load(os.path.join("bugs", os.path.basename(path)), None)
        if b is None:
            continue
        name = os.path.basename(path)[:-5]
        bits = name.split("-")   # date-time-user-code
        out.append({"id": name, "day": bits[0], "user": b.get("user") or (bits[2] if len(bits) > 3 else "?"),
                    "status": b.get("status") or "new", "text": str(b.get("text") or b.get("message") or "")[:300]})
    return out


def helper() -> list[dict[str, Any]]:
    """Study helper calls: time, user, mode and speed only. No questions or answers."""
    out: list[dict[str, Any]] = []
    for path in sorted(glob.glob(os.path.join(D, "ask", "*.jsonl"))):
        with open(path) as f:
            for line in f:
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                if "feedback" not in r:
                    out.append({k: r.get(k) for k in ("t", "user", "mode", "ms", "cached")})
    return out


def server_log() -> dict[str, Any]:
    """Count the requests and errors of the last 30 days. The service runs as this user, so it can read them."""
    days: dict[str, Counter[str]] = {}
    slow: list[int] = []
    errors: list[dict[str, str]] = []
    first = None
    log = run("journalctl", "-u", "levelup", "--since", "-30d", "-o", "short-iso", "--no-pager", "-q")
    for line in log.splitlines():
        day = line[:10]
        first = first or day
        m = REQUEST.search(line)
        if not m:
            # the last line of a traceback names the error
            err = re.search(r"\]: ((?:[\w.]+\.)?\w*(?:Error|Exception)\b: .*)", line)
            if err and not err[1].startswith("ERROR:"):
                errors.append({"t": line[:19], "text": err[1][:200]})
            continue
        path, status = m[2].split("?")[0], int(m[3])
        c = days.setdefault(day, Counter())
        if path.startswith("/api/") and status < 400:
            c["api"] += 1
            if not path.startswith(("/api/ask", "/api/translate", "/api/reasons")):   # these wait for the AI
                slow.append(int(m[4]))
        if status >= 500:
            c["5xx"] += 1
        if status == 404 and path.startswith("/audio/"):
            c["audio_404"] += 1
        elif status in (404, 405):
            c["probe"] += 1
    slow.sort()
    return {"from": first, "days": days, "errors": errors[-20:],
            "p95_ms": slow[int(len(slow) * 0.95)] if slow else None}


def server() -> dict[str, Any]:
    show = dict(line.split("=", 1) for line in run(
        "systemctl", "show", "levelup", "-p", "ActiveState", "-p", "ActiveEnterTimestamp", "-p", "NRestarts").splitlines())
    memory: dict[str, int] = {}
    with open("/proc/meminfo") as f:
        for line in f:
            key, value = line.split(":", 1)
            memory[key] = int(value.split()[0])
    disk = shutil.disk_usage("/")
    backups = [os.path.getmtime(p) for p in glob.glob(os.path.join(D, "backups", "*.json"))]
    return {"app": show.get("ActiveState"), "since": show.get("ActiveEnterTimestamp"), "restarts": show.get("NRestarts"),
            "caddy": run("systemctl", "is-active", "caddy"), "commit": run("git", "-C", APP, "rev-parse", "HEAD"),
            "disk_pct": round(100 * disk.used / disk.total),
            "mem_pct": round(100 * (1 - memory["MemAvailable"] / memory["MemTotal"])),
            "last_backup": max(backups, default=None)}


print(json.dumps({"now": int(time.time()), "users": users(), "reports": reports(), "helper": helper(),
                  "log": server_log(), "server": server()}))
