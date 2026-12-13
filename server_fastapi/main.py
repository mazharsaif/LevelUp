"""LevelUp FastAPI server: a drop-in replacement for ../server.py.

Same app, same API, same progress files; the phone sees no difference.
FastAPI extras: interactive API docs (/docs), validated inputs, per-learner write locks,
gzip, smarter caching, health/backup endpoints, and request timing in the log.

Python 3.13 (see ../.python-version), uv project in the repo root (../pyproject.toml, env ../.venv).
Run (from this folder):   uv run main.py            -> port 8766
                           uv run main.py 8899       -> any port
Test data:                 A1_DATA=<tmpdir> uv run main.py 8899
Dev auto-reload:           uv run uvicorn main:app --host 0.0.0.0 --port 8766 --reload
"""
import json
import os
import re
import shutil
import sys
import threading
import time
from datetime import date
from typing import Annotated, Any, Literal

import ask
import auth
import cardtime
import push
from fastapi import BackgroundTasks, FastAPI, HTTPException, Path, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, BeforeValidator, Field
from starlette.middleware.base import RequestResponseEndpoint

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)  # LevelUp/
APP = os.path.join(ROOT, "app")
DATA = os.environ.get("A1_DATA") or os.path.join(ROOT, "progress")  # same files as server.py
BACKUPS = os.path.join(DATA, "backups")
USERS_FILE = os.path.join(DATA, "users.json")
DEFAULT_USERS = [{"id": "taha", "name": "Taha", "color": "#1c7cd6"}, {"id": "alex", "name": "Alex", "color": "#ce4fa0"}]
# Every course saves <user>@<course>.json; there is no default course. Until 11-30 the first German course ("de-a1", now
# "de-a1-classic") saved <user>.json, and "de-a1-core" was called "de-los". The old ids are never used again.
RETIRED_IDS = {"de-a1", "de-los"}
OLD_STEMS = {"de-a1-classic": "{uid}", "de-a1-core": "{uid}@de-los"}   # file names before 11-30
MAX_BODY = 5_000_000
STARTED = time.time()

ID_RE = r"^[a-z0-9_-]{1,32}$"
COURSE_RE = r"^[a-z0-9_-]{1,40}$"


# ---------- storage (identical file layout to server.py) ----------
def ensure_dirs() -> None:
    os.makedirs(BACKUPS, exist_ok=True)
    if not os.path.exists(USERS_FILE):
        with open(USERS_FILE, "w") as f:
            json.dump(DEFAULT_USERS, f, indent=1)


def users() -> list[dict[str, Any]]:
    ensure_dirs()
    with open(USERS_FILE) as f:
        return json.load(f)


_users_snap: tuple[tuple[int, int, int], list[dict[str, Any]], set[str]] | None = None


def users_snapshot() -> tuple[list[dict[str, Any]], set[str]]:
    """users.json parsed once, plus the set of ids. It is read again only when the file changes.
    The file is always replaced with os.replace, so a new inode, mtime or size shows every write.
    Read only: the caller must not change the list. Code that edits users calls users() instead."""
    global _users_snap
    ensure_dirs()
    st = os.stat(USERS_FILE)
    key = (st.st_ino, st.st_mtime_ns, st.st_size)
    snap = _users_snap
    if snap is None or snap[0] != key:
        us = users()
        snap = _users_snap = (key, us, {u["id"] for u in us})
    return snap[1], snap[2]


def user_ok(uid: str) -> bool:
    return bool(re.fullmatch(ID_RE, uid or "")) and uid in users_snapshot()[1]


def tag_of(uid: str, course: str) -> str:
    return f"{uid}@{course}"


def state_path(uid: str, course: str) -> str:
    return os.path.join(DATA, tag_of(uid, course) + ".json")


def is_progress(path: str) -> bool:
    try:
        with open(path) as f:
            s = json.load(f)
    except (OSError, ValueError):
        return False
    return isinstance(s, dict) and "settings" in s and "words" in s


def rename_old_files(uid: str) -> None:
    """The first time the server needs a learner's German progress, move the files saved under the old names (progress
    and daily backups) to the new names. Nothing is overwritten. Only a real progress file moves, because <user>.json
    could be a server file (parties.json …)."""
    with lock_for(f"rename:{uid}"):
        for course, stem in OLD_STEMS.items():
            old = stem.format(uid=uid)
            src, dst = os.path.join(DATA, old + ".json"), state_path(uid, course)
            if os.path.exists(dst) or not is_progress(src):
                continue
            pat = re.compile(re.escape(old) + r"-(\d{4}-\d{2}-\d{2})\.json")
            for name in os.listdir(BACKUPS) if os.path.isdir(BACKUPS) else []:
                m = pat.fullmatch(name)
                new = os.path.join(BACKUPS, f"{tag_of(uid, course)}-{m.group(1)}.json") if m else ""
                if new and not os.path.exists(new):
                    os.rename(os.path.join(BACKUPS, name), new)
            os.rename(src, dst)   # last, so an interrupted run starts again
            print(f"renamed progress {old}.json -> {os.path.basename(dst)}", file=sys.stderr, flush=True)


def read_state(uid: str, course: str) -> dict[str, Any] | None:
    if course in OLD_STEMS:
        rename_old_files(uid)
    try:
        with open(state_path(uid, course)) as f:
            return json.load(f)
    except (FileNotFoundError, ValueError):
        return None


# One lock per learner+course: the "is it stale?" check and the write happen together,
# so two phones saving at the same moment can't overwrite each other.
_locks: dict[str, threading.Lock] = {}
_locks_guard = threading.Lock()


def lock_for(key: str) -> threading.Lock:
    with _locks_guard:
        return _locks.setdefault(key, threading.Lock())


def err(msg: str, code: int) -> JSONResponse:
    return JSONResponse({"error": msg}, status_code=code)


# ---------- models (shown in /docs) ----------
class User(BaseModel):
    id: str
    name: str
    color: str
    demo: bool | None = None
    avatar: dict[str, Any] | None = None   # {"sym": "fighter", "color": "#rrggbb", "rank": "E".."S"} (party avatars, feedback 11-22)


class StateEnvelope(BaseModel):
    state: dict[str, Any] | None


class SaveOk(BaseModel):
    ok: bool = True
    saved: int


class SaveConflict(BaseModel):
    ok: bool = False
    conflict: bool = True
    state: dict[str, Any]


class ErrorOut(BaseModel):
    error: str


class Health(BaseModel):
    ok: bool
    uptime_s: int
    data_dir: str
    users: int
    version: str


class Backup(BaseModel):
    name: str
    day: str
    bytes: int


# ---------- app ----------
def release() -> str:
    """Release version (calendar versioning YYYY.MM.DD.NN) from the git tag on the deployed commit.
    Untagged commit -> 'dev-<short hash>'; no git -> 'unknown'."""
    import subprocess
    try:
        def git(*a: str) -> str:
            return subprocess.run(["git", "-C", ROOT, *a], capture_output=True, text=True, timeout=5).stdout.strip()
        tag = git("tag", "--points-at", "HEAD", "--list", "v[0-9]*.[0-9]*.[0-9]*.[0-9]*", "--sort=-v:refname").split("\n")[0]
        return tag[1:] if tag else f"dev-{git('rev-parse', '--short', 'HEAD') or 'unknown'}"
    except (OSError, subprocess.SubprocessError):
        return "unknown"


RELEASE = release()

app = FastAPI(
    title="LevelUp API",
    version=RELEASE,
    description="Progress sync for the LevelUp learning app. Same API as the original stdlib server.",
)
app.add_middleware(GZipMiddleware, minimum_size=1000)  # content.json and JS shrink a lot over Wi-Fi
# Let the same app opened from another local server (e.g. the old one on :8765) send bug reports here.
app.add_middleware(CORSMiddleware, allow_origin_regex=r"^http://(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|localhost|127\.0\.0\.1)(:\d+)?$",
                   allow_methods=["POST"], allow_headers=["Content-Type"])


@app.middleware("http")
async def cache_and_log(request: Request, call_next: RequestResponseEndpoint) -> Response:
    t0 = time.perf_counter()
    response = await call_next(request)
    path = request.url.path
    if "/audio/" in path:
        # clip names are content hashes, so a clip never changes: let phones keep it
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    else:
        response.headers["Cache-Control"] = "no-cache"  # always pick up app updates (ETag makes it cheap)
    if "/audio/" not in path or response.status_code >= 400:
        ms = (time.perf_counter() - t0) * 1000
        ip = request.client.host if request.client else "?"
        q = f"?{request.url.query}" if request.url.query else ""
        print(f"{time.strftime('%d/%b/%Y %H:%M:%S')} {ip} {request.method} {path}{q} -> {response.status_code} ({ms:.0f} ms)",
              file=sys.stderr, flush=True)
    return response


CourseQ = Query("", pattern=r"^[a-z0-9_-]{0,40}$", description="Course id, e.g. de-a1-core (required)")


def old_app(c: str) -> JSONResponse | None:
    """403 when a request names no course, or a retired id: it comes from an app copy older than 11-30. The code is 403
    because that app then keeps the change on the phone as not saved; after its reload the new app uploads it."""
    if not c or c in RETIRED_IDS:
        return err("this copy of LevelUp is old: close it and open it again", 403)
    return None


# ---------- accounts (see auth.py) ----------
COLORS = ["#1c7cd6", "#ce4fa0", "#2f9e6b", "#e8590c", "#7048e8", "#0c8599", "#d6336c", "#5c940d", "#f08c00", "#495057"]


def me(request: Request) -> str | None:
    uid = auth.session_uid(DATA, request.cookies.get(auth.COOKIE))
    if uid and user_ok(uid):
        try:
            auth.touch_seen(DATA, uid)
        except OSError:
            pass   # activity logging must never break a request
        return uid
    return None


def is_https(request: Request) -> bool:
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto", "").startswith("https")


def client_ip(request: Request) -> str:
    return request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (request.client.host if request.client else "?")


def logged_in(request: Request, uid: str) -> JSONResponse:
    """Response that starts a session for uid (cookie) and returns the profile."""
    token = auth.new_session(DATA, uid)
    try:
        auth.record_login(DATA, uid)
    except OSError:
        pass
    u = next(x for x in users() if x["id"] == uid)
    r = JSONResponse({k: u[k] for k in ("id", "name", "color", "avatar") if k in u})
    r.set_cookie(auth.COOKIE, token, max_age=auth.SESSION_DAYS * 86400, httponly=True, samesite="lax",
                 secure=is_https(request), path="/")
    return r


def need(request: Request, uid: str | None = None) -> JSONResponse | None:
    """None when allowed; otherwise the 401/403 response to return."""
    who = me(request)
    if not who:
        return err("login required", 401)
    if uid is not None and uid != who:
        return err("not your account", 403)
    return None


def signed_in(request: Request) -> str:
    """The learner's id, for a request that already passed need(). 401 if the session ended in between."""
    uid = me(request)
    if uid is None:
        raise HTTPException(401, "login required")
    return uid


class LoginIn(BaseModel):
    username: str = Field(..., min_length=1, max_length=64)
    password: str = Field(..., min_length=1, max_length=200)


class SignupIn(BaseModel):
    username: str = Field(..., pattern=r"^[A-Za-z0-9_-]{3,32}$", description="3-32 letters, digits, _ or -")
    name: str = Field(..., min_length=1, max_length=40)
    password: str = Field(..., min_length=auth.MIN_PASSWORD, max_length=200)


class AvatarIn(BaseModel):
    sym: str | None = Field(None, max_length=16)
    color: str | None = Field(None, pattern=r"^#[0-9a-fA-F]{6}$")
    rank: str | None = Field(None, pattern=r"^[EDCBAS]$")


class PasswordIn(BaseModel):
    old: str = Field(..., min_length=1, max_length=200)
    new: str = Field(..., min_length=auth.MIN_PASSWORD, max_length=200)


_signups: dict[str, list[float]] = {}
RESERVED = {"guest", "admin", "anon"}  # "guest" = the app's offline guest mode
DEV_PREFIX = "_"  # developer/test accounts (e.g. _test_user1) are created from code (devaccounts.py), never by sign-up


@app.get("/api/auth/me", response_model=User, responses={401: {"model": ErrorOut}}, tags=["accounts"])
def auth_me(request: Request):
    """The logged-in learner, or 401."""
    uid = me(request)
    if not uid:
        return err("not logged in", 401)
    return next(u for u in users() if u["id"] == uid)


@app.post("/api/auth/login", response_model=User, tags=["accounts"],
          responses={401: {"model": ErrorOut}, 429: {"model": ErrorOut}})
def auth_login(request: Request, body: LoginIn):
    """Check username + password; on success set the session cookie."""
    uid, ip = body.username.strip().lower(), client_ip(request)
    if auth.throttled(ip, uid):
        return err("too many attempts, wait 15 minutes", 429)
    if not (user_ok(uid) and auth.check_password(DATA, uid, body.password)):
        auth.note_failure(ip, uid)
        return err("wrong username or password", 401)
    auth.clear_failures(uid)
    return logged_in(request, uid)


@app.post("/api/auth/signup", response_model=User, tags=["accounts"],
          responses={409: {"model": ErrorOut}, 429: {"model": ErrorOut}})
def auth_signup(request: Request, body: SignupIn):
    """Create a learner with a password and log them in."""
    ip, now = client_ip(request), time.time()
    hits = [t for t in _signups.get(ip, []) if now - t < 3600]
    if len(hits) >= 5:
        return err("too many sign-ups from here, try later", 429)
    uid, name = body.username.lower(), body.name.strip()
    if not name:
        return err("name required", 400)
    if uid.startswith(DEV_PREFIX):
        return err(f"username cannot start with {DEV_PREFIX} (reserved for developer accounts)", 400)
    with lock_for("__users__"):
        us = users()
        if uid in RESERVED or any(u["id"] == uid for u in us) or auth.has_password(DATA, uid):
            return err("that username is taken", 409)
        used = {u.get("color") for u in us}
        color = next((c for c in COLORS if c not in used), COLORS[len(us) % len(COLORS)])
        us.append({"id": uid, "name": name, "color": color})
        tmp = USERS_FILE + ".tmp"
        with open(tmp, "w") as f:
            json.dump(us, f, indent=1, ensure_ascii=False)
        os.replace(tmp, USERS_FILE)
        auth.set_password(DATA, uid, body.password)
    _signups[ip] = hits + [now]
    print(f"SIGNUP {uid} ({name}) from {ip}", file=sys.stderr, flush=True)
    return logged_in(request, uid)


@app.post("/api/auth/logout", tags=["accounts"])
def auth_logout(request: Request):
    """End this device's session."""
    auth.end_session(DATA, request.cookies.get(auth.COOKIE))
    r = JSONResponse({"ok": True})
    r.delete_cookie(auth.COOKIE, path="/")
    return r


@app.post("/api/auth/password", responses={401: {"model": ErrorOut}, 403: {"model": ErrorOut}}, tags=["accounts"])
def auth_password(request: Request, body: PasswordIn):
    """Change your password (logs out your other devices)."""
    uid = me(request)
    if not uid:
        return err("login required", 401)
    if not auth.check_password(DATA, uid, body.old):
        auth.note_failure(client_ip(request), uid)
        return err("current password is wrong", 403)
    auth.set_password(DATA, uid, body.new)
    auth.end_other_sessions(DATA, uid, request.cookies.get(auth.COOKIE))
    return {"ok": True}


@app.post("/api/auth/avatar", response_model=User, responses={401: {"model": ErrorOut}}, tags=["accounts"])
def auth_avatar(request: Request, body: AvatarIn):
    """Set your party avatar: a symbol, a colour, and the Hunter rank that picks its frame (fields left out are kept)."""
    uid = me(request)
    if not uid:
        return err("login required", 401)
    if body.sym and any(c in body.sym for c in "<>&\"'"):
        return err("bad symbol", 400)
    with lock_for("__users__"):
        us = users()
        u = next((x for x in us if x["id"] == uid), None)
        if not u:
            return err("no such learner", 404)
        av = dict(u.get("avatar") or {})
        av.update({k: v for k, v in body.model_dump().items() if v is not None})
        if not (av.get("sym") or "").strip():
            av.pop("sym", None)   # "" = back to the initial
        u["avatar"] = av
        tmp = USERS_FILE + ".tmp"
        with open(tmp, "w") as f:
            json.dump(us, f, indent=1, ensure_ascii=False)
        os.replace(tmp, USERS_FILE)
    return u


@app.get("/api/users", response_model=list[User], response_model_exclude_none=True, tags=["learners"])
def get_users(request: Request):
    """All learner profiles (login required). Developer accounts (`_...`) are only listed to other developer accounts."""
    denied = need(request)
    if denied:
        return denied
    everyone = users_snapshot()[0]
    if (me(request) or "").startswith(DEV_PREFIX):
        return everyone
    return [u for u in everyone if not u["id"].startswith(DEV_PREFIX)]


@app.get("/api/states", response_model=dict[str, dict[str, Any] | None], tags=["progress"])
def get_states(request: Request, c: str = CourseQ):
    """Progress for one course of you and your party members (the Party comparison; login required)."""
    denied = need(request)
    if denied:
        return denied
    if stale := old_app(c):
        return stale
    who = signed_in(request)
    p = party_of(load_parties(), who)
    ids = p["members"] if p else [who]
    return {uid: read_state(uid, c) for uid in ids if user_ok(uid)}


# ---------- parties: up to 10 learners who compare progress ----------
# parties.json = {"<id>": {"name", "members": [uid], "requests": [{"uid", "at"}], "created"}}
# A learner is in at most one party. Joining = request, then any member accepts.
PARTIES_FILE = os.path.join(DATA, "parties.json")
PARTY_MAX = 10
_party_lock = threading.Lock()


def load_parties() -> dict[str, Any]:
    try:
        with open(PARTIES_FILE) as f:
            return json.load(f)
    except (FileNotFoundError, ValueError):
        return {}


def save_parties(d: dict[str, Any]) -> None:
    tmp = PARTIES_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1)
    os.replace(tmp, PARTIES_FILE)


def party_of(d: dict[str, Any], uid: str) -> dict[str, Any] | None:
    return next((dict(p, id=k) for k, p in d.items() if uid in p["members"]), None)


class PartyIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=40)


class PartyUid(BaseModel):
    uid: str = Field(..., pattern=ID_RE)


def party_view(d: dict[str, Any], who: str) -> dict[str, Any]:
    names = {u["id"]: u["name"] for u in users_snapshot()[0]}
    mine = party_of(d, who)
    out: dict[str, Any] = {"max": PARTY_MAX, "mine": None, "parties": []}
    for k, p in sorted(d.items(), key=lambda kv: kv[1]["name"].lower()):
        out["parties"].append({"id": k, "name": p["name"], "count": len(p["members"]), "full": len(p["members"]) >= PARTY_MAX,
                               "requested": any(r["uid"] == who for r in p.get("requests", []))})
    if mine:
        out["mine"] = {"id": mine["id"], "name": mine["name"],
                       "members": [{"id": m, "name": names.get(m, m)} for m in mine["members"]],
                       "requests": [{"id": r["uid"], "name": names.get(r["uid"], r["uid"]), "at": r["at"]} for r in mine.get("requests", [])]}
    return out


@app.get("/api/parties", tags=["parties"])
def get_parties(request: Request):
    """All parties (name, member count), your party with its members and join requests. Login required."""
    denied = need(request)
    if denied:
        return denied
    return party_view(load_parties(), signed_in(request))


@app.post("/api/parties", tags=["parties"], responses={409: {"model": ErrorOut}})
def create_party(request: Request, body: PartyIn):
    """Start a party (you become its first member)."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _party_lock:
        d = load_parties()
        if party_of(d, who):
            return err("you are already in a party", 409)
        if any(p["name"].strip().lower() == body.name.strip().lower() for p in d.values()):
            return err("that name is taken", 409)
        pid = re.sub(r"[^a-z0-9]+", "-", body.name.lower()).strip("-")[:24] or "party"
        base, n = pid, 2
        while pid in d:
            pid, n = f"{base}-{n}", n + 1
        for p in d.values():                                    # starting your own party withdraws your requests
            p["requests"] = [r for r in p.get("requests", []) if r["uid"] != who]
        d[pid] = {"name": body.name.strip(), "members": [who], "requests": [], "created": date.today().isoformat()}
        save_parties(d)
        return party_view(d, who)


@app.post("/api/parties/{pid}/request", tags=["parties"], responses={404: {"model": ErrorOut}, 409: {"model": ErrorOut}})
def request_join(request: Request, pid: str = Path(..., pattern=ID_RE)):
    """Ask to join a party; any member can accept."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _party_lock:
        d = load_parties()
        if pid not in d:
            return err("no such party", 404)
        if party_of(d, who):
            return err("you are already in a party", 409)
        p = d[pid]
        if len(p["members"]) >= PARTY_MAX:
            return err("that party is full", 409)
        if not any(r["uid"] == who for r in p.setdefault("requests", [])):
            p["requests"].append({"uid": who, "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
            save_parties(d)
        return party_view(d, who)


@app.post("/api/parties/{pid}/cancel", tags=["parties"])
def cancel_request(request: Request, pid: str = Path(..., pattern=ID_RE)):
    """Withdraw your join request."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _party_lock:
        d = load_parties()
        if pid in d:
            d[pid]["requests"] = [r for r in d[pid].get("requests", []) if r["uid"] != who]
            save_parties(d)
        return party_view(d, who)


def _answer(request: Request, pid: str, uid: str, accept: bool):
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _party_lock:
        d = load_parties()
        p = d.get(pid)
        if not p or who not in p["members"]:
            return err("you are not in that party", 403)
        if not any(r["uid"] == uid for r in p.get("requests", [])):
            return err("no such request", 404)
        if accept:
            if len(p["members"]) >= PARTY_MAX:
                return err("the party is full", 409)
            if party_of(d, uid):
                p["requests"] = [r for r in p["requests"] if r["uid"] != uid]
                save_parties(d)
                return err("they already joined another party", 409)
            p["members"].append(uid)
            for q in d.values():                                # one party per learner: drop their other requests
                q["requests"] = [r for r in q.get("requests", []) if r["uid"] != uid]
        else:
            p["requests"] = [r for r in p["requests"] if r["uid"] != uid]
        save_parties(d)
        return party_view(d, who)


@app.post("/api/parties/{pid}/accept", tags=["parties"], responses={403: {"model": ErrorOut}, 404: {"model": ErrorOut}, 409: {"model": ErrorOut}})
def accept_request(request: Request, body: PartyUid, pid: str = Path(..., pattern=ID_RE)):
    """Any member accepts a join request (up to 10 members)."""
    return _answer(request, pid, body.uid, True)


@app.post("/api/parties/{pid}/decline", tags=["parties"], responses={403: {"model": ErrorOut}, 404: {"model": ErrorOut}})
def decline_request(request: Request, body: PartyUid, pid: str = Path(..., pattern=ID_RE)):
    """Any member declines a join request."""
    return _answer(request, pid, body.uid, False)


@app.post("/api/parties/{pid}/leave", tags=["parties"])
def leave_party(request: Request, pid: str = Path(..., pattern=ID_RE)):
    """Leave your party (an empty party is removed)."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _party_lock:
        d = load_parties()
        p = d.get(pid)
        if p and who in p["members"]:
            p["members"].remove(who)
            if not p["members"]:
                del d[pid]
            save_parties(d)
        return party_view(d, who)


# ---------- party gates: a Hunter's Path gate the whole party runs together; the full team must survive ----------
# party_gates.json = {"gates": {gid: {id, party, owner, title, icon, kind, days, start, spec, status, members: {uid: member}}},
#                     "nudges": [{id, from, to, gate, title, day, at, seen}]}
# Each member keeps their own track in their Hunter's Path progress and reports its state here after check-ins.
# One member's run failing fails the gate for everyone; it clears when every member has cleared.
PGATES_FILE = os.path.join(DATA, "party_gates.json")
_pg_lock = threading.Lock()
NUDGE_KEEP = 500
DAY_RE = r"^\d{4}-\d{2}-\d{2}$"
TRACK_RE = r"^[a-z0-9]{1,40}$"


def load_pg() -> dict[str, Any]:
    d: dict[str, Any]
    try:
        with open(PGATES_FILE) as f:
            d = json.load(f)
    except (FileNotFoundError, ValueError):
        d = {}
    d.setdefault("gates", {})
    d.setdefault("nudges", [])
    return d


def save_pg(d: dict[str, Any]) -> None:
    tmp = PGATES_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1, ensure_ascii=False)
    os.replace(tmp, PGATES_FILE)


class PGateIn(BaseModel):
    track: str = Field(..., pattern=TRACK_RE, description="your own track id (Hunter's Path)")
    title: str = Field(..., min_length=1, max_length=60)
    icon: str = Field("⭐", max_length=8)
    kind: str = Field(..., pattern="^(daily|abstain|target|milestone)$")
    days: int = Field(..., ge=7, le=365)
    start: str = Field(..., pattern=DAY_RE)
    spec: dict[str, Any] = Field(default_factory=dict, description="schedule, amount, unit, period, stat, steps: copied to members who join")


class PGateJoin(BaseModel):
    track: str = Field(..., pattern=TRACK_RE)


class PGateReport(BaseModel):
    track: str = Field(..., pattern=TRACK_RE)
    status: str = Field(..., pattern="^(active|failed|cleared)$")
    run: int = Field(0, ge=0, le=100000)
    day: int = Field(0, ge=0, le=100000)
    today: bool = False
    cracked: bool = False
    date: str = Field(..., pattern=DAY_RE, description="the reporter's local date")
    why: str = Field("", max_length=120)


class NudgeIn(BaseModel):
    to: str = Field(..., pattern=ID_RE)
    gate: str = Field(..., pattern=ID_RE)


class NudgeSeen(BaseModel):
    ids: list[str] = Field(default_factory=list, max_length=100)


def pg_view(d: dict[str, Any], who: str) -> dict[str, Any]:
    names = {u["id"]: u["name"] for u in users_snapshot()[0]}
    mine = party_of(load_parties(), who)
    gates = []
    for g in d["gates"].values():
        if not mine or g["party"] != mine["id"]:
            continue
        gates.append({**{k: g[k] for k in ("id", "owner", "title", "icon", "kind", "days", "start", "spec", "status", "created")},
                      "failedBy": g.get("failedBy"), "failedByName": names.get(g.get("failedBy", ""), g.get("failedBy")), "failedAt": g.get("failedAt"),
                      "why": g.get("why", ""), "members": [{"id": u, "name": names.get(u, u), **m} for u, m in g["members"].items()]})
    gates.sort(key=lambda x: (x["status"] != "active", x["start"]), reverse=False)
    nudges = [{**n, "fromName": names.get(n["from"], n["from"])} for n in d["nudges"] if n["to"] == who and not n["seen"]]
    return {"party": mine["id"] if mine else None, "gates": gates, "nudges": nudges}


@app.get("/api/party-gates", tags=["party gates"])
def get_pgates(request: Request):
    """Your party's gates with every member's status, and the nudges sent to you that you haven't seen."""
    denied = need(request)
    if denied:
        return denied
    with _pg_lock:
        return pg_view(load_pg(), signed_in(request))


@app.post("/api/party-gates", tags=["party gates"], responses={409: {"model": ErrorOut}})
def create_pgate(request: Request, body: PGateIn):
    """Open a party gate from one of your tracks. Party members can join until the day after it starts."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    party = party_of(load_parties(), who)
    if not party:
        return err("join a party first", 409)
    with _pg_lock:
        d = load_pg()
        gid = "g" + format(int(time.time() * 1000), "x")
        d["gates"][gid] = {"id": gid, "party": party["id"], "owner": who, "title": body.title.strip(), "icon": body.icon, "kind": body.kind,
                           "days": body.days, "start": body.start, "spec": body.spec, "status": "active", "created": date.today().isoformat(),
                           "members": {who: {"track": body.track, "status": "active", "run": 0, "day": 0, "checked": None, "cracked": False}}}
        save_pg(d)
        return {"id": gid, **pg_view(d, who)}


@app.post("/api/party-gates/{gid}/join", tags=["party gates"], responses={404: {"model": ErrorOut}, 409: {"model": ErrorOut}})
def join_pgate(request: Request, body: PGateJoin, gid: str = Path(..., pattern=ID_RE)):
    """Join a party gate with your copy of the track (same start date)."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    party = party_of(load_parties(), who)
    with _pg_lock:
        d = load_pg()
        g = d["gates"].get(gid)
        if not g or not party or g["party"] != party["id"]:
            return err("no such gate in your party", 404)
        if g["status"] != "active":
            return err("this gate has ended", 409)
        if (date.today() - date.fromisoformat(g["start"])).days > 1:
            return err("too late to join: the gate started more than a day ago", 409)
        if who not in g["members"]:
            g["members"][who] = {"track": body.track, "status": "active", "run": 0, "day": 0, "checked": None, "cracked": False}
            save_pg(d)
        return pg_view(d, who)


@app.post("/api/party-gates/{gid}/report", tags=["party gates"], responses={404: {"model": ErrorOut}})
def report_pgate(request: Request, body: PGateReport, gid: str = Path(..., pattern=ID_RE)):
    """Report your track's state. A failed run fails the gate for the whole party; all cleared clears it."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _pg_lock:
        d = load_pg()
        g = d["gates"].get(gid)
        if not g or who not in g["members"]:
            return err("you are not in this gate", 404)
        m = g["members"][who]
        m.update(run=body.run, day=body.day, cracked=body.cracked, track=body.track)
        if body.today:
            m["checked"] = body.date
        if m["status"] == "active":
            m["status"] = body.status
        if g["status"] == "active":
            if body.status == "failed":
                g.update(status="failed", failedBy=who, failedAt=body.date, why=body.why)
            elif all(x["status"] == "cleared" for x in g["members"].values()):
                g["status"] = "cleared"
        save_pg(d)
        return pg_view(d, who)


@app.post("/api/party-gates/{gid}/leave", tags=["party gates"])
def leave_pgate(request: Request, gid: str = Path(..., pattern=ID_RE)):
    """Leave a party gate before it starts (once it has started, leaving counts as failing it)."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    with _pg_lock:
        d = load_pg()
        g = d["gates"].get(gid)
        if g and who in g["members"]:
            if g["status"] == "active" and date.today().isoformat() >= g["start"]:
                g.update(status="failed", failedBy=who, failedAt=date.today().isoformat(), why="left the gate")
                g["members"][who]["status"] = "failed"
            else:
                del g["members"][who]
                if not g["members"]:
                    del d["gates"][gid]
            save_pg(d)
        return pg_view(d, who)


@app.post("/api/nudges", tags=["party gates"], responses={404: {"model": ErrorOut}, 429: {"model": ErrorOut}})
def send_nudge(request: Request, body: NudgeIn, tasks: BackgroundTasks):
    """Nudge a party member to check in on a gate you share. One nudge per person per gate per day."""
    denied = need(request)
    if denied:
        return denied
    who = me(request)
    with _pg_lock:
        d = load_pg()
        g = d["gates"].get(body.gate)
        if not g or who not in g["members"] or body.to not in g["members"] or body.to == who or g["status"] != "active":
            return err("you can only nudge someone in an open gate you share", 404)
        today = date.today().isoformat()
        if any(n["from"] == who and n["to"] == body.to and n["gate"] == body.gate and n["day"] == today for n in d["nudges"]):
            return err("you already nudged them about this gate today", 429)
        nudge = {"id": "n" + format(int(time.time() * 1000), "x"), "from": who, "to": body.to, "gate": body.gate,
                 "title": g["title"], "icon": g["icon"], "day": today, "at": int(time.time() * 1000), "seen": False}
        d["nudges"].append(nudge)
        d["nudges"] = d["nudges"][-NUDGE_KEEP:]
        save_pg(d)
    name = next((u["name"] for u in users_snapshot()[0] if u["id"] == who), "Your party")
    tasks.add_task(push.send, DATA, body.to, push.nudge_payload(nudge, name))   # after the response
    return {"ok": True}


class PushTokenIn(BaseModel):
    token: str = Field(..., min_length=20, max_length=4096)


@app.post("/api/push/token", tags=["party gates"], responses={401: {"model": ErrorOut}})
def push_token(request: Request, body: PushTokenIn):
    """The Android app registers its Firebase device token for the signed-in learner."""
    denied = need(request)
    if denied:
        return denied
    push.register(DATA, signed_in(request), body.token, request.cookies.get(auth.COOKIE) or "")
    return {"ok": True}


# ---------- study helper (see ask.py and docs/design/chatbot/) ----------
def clip(n: int) -> BeforeValidator:
    """Text field cut to n characters instead of rejected: a 422 (e.g. a long previous answer or branch title) reached the learner as "Something went wrong"."""
    def cut(v: object) -> object:
        return v[:n] if isinstance(v, str) else v
    return BeforeValidator(cut)


class AskItem(BaseModel):
    text: Annotated[str, clip(140)] = ""
    meaning: Annotated[str, clip(140)] = ""
    kind: Annotated[str, clip(20)] = ""


class AskIn(BaseModel):
    course: str = Field(..., pattern=COURSE_RE)
    target_lang: Annotated[str, clip(20)] = ""
    ui_lang: Annotated[str, clip(5)] = "en"
    lesson: Annotated[str, clip(80)] = ""
    step_type: Annotated[str, clip(20)] = ""
    phase: Literal["before", "after"] = "after"
    item: AskItem = AskItem()
    screen_text: Annotated[str, clip(500)] = ""
    card_text: Annotated[str, clip(1500)] = ""
    correct: Annotated[str, clip(140)] = ""
    given: Annotated[str, clip(200)] = ""        # what the learner answered (feedback taha-35c0: the helper could not see it)
    was_right: bool | None = None
    question: Annotated[str, clip(140)]
    chip_id: Annotated[str, clip(20)] = "custom"
    prev_q: Annotated[str, clip(140)] = ""
    prev_a: Annotated[str, clip(1000)] = ""
    card: str = ""                # where it was asked (older chats on the same card, feedback 3946); ask.py clips it
    sess: str = ""                # one id per opened sheet, so a chat's questions stay together


class TranslateIn(BaseModel):
    lang: Annotated[str, clip(5)] = "de"          # course language: de | fr (anything else falls back to de)
    dir: Annotated[str, clip(8)] = "to_en"        # to_en | from_en
    text: Annotated[str, clip(200)] = ""          # clipped, never a 422 (the server also cleans it)


class TalkTurn(BaseModel):
    role: Literal["me", "bot"] = "me"
    text: Annotated[str, clip(200)] = ""


class TalkIn(BaseModel):
    scenario: Annotated[str, clip(80)] = ""
    role: Annotated[str, clip(60)] = ""
    goals: list[str] = Field(default_factory=list, max_length=6)
    history: list[TalkTurn] = Field(default_factory=list, max_length=12)
    user_text: Annotated[str, clip(240)] = ""
    words_known: int = 0


class ReasonsIn(BaseModel):
    title: Annotated[str, clip(60)] = ""
    kind: Annotated[str, clip(20)] = ""


class AskFeedback(BaseModel):
    id: str = Field(..., pattern=r"^q_[0-9a-f]{8}$")
    kind: Literal["up", "down", "wrong"]


def ask_err(e: ask.AskError) -> JSONResponse:
    return JSONResponse({"ok": False, "code": e.code, "message": e.message, **e.extra}, status_code=e.status)


@app.get("/api/ask/quota", tags=["study helper"])
def ask_quota(request: Request):
    """Is the study helper on, and how many questions are left today?"""
    denied = need(request)
    if denied:
        return denied
    return {"enabled": ask.enabled(DATA), "cap": ask.CAP, "limit": ask.LIMIT_ON, "left_today": ask.left_today(DATA, signed_in(request))}


@app.post("/api/ask", tags=["study helper"])
def ask_question(request: Request, body: AskIn):
    """One short question about the card the learner is looking at (GroqCloud, brief answers, daily cap)."""
    denied = need(request)
    if denied:
        return denied
    p = body.model_dump()
    try:
        return ask.answer(DATA, signed_in(request), p)
    except ask.AskError as e:
        return ask_err(e)


class GradeIn(BaseModel):
    course: str = ""
    skill: str = ""
    task: str = ""
    rubric: list[str] = Field(default_factory=list, max_length=8)
    model: str = ""
    answer: str = ""              # long text is clipped by ask.grade, never a 422


@app.post("/api/ask/grade", tags=["study helper"])
def ask_grade(request: Request, body: GradeIn):
    """'Write it' exercises: check a learner's short written answer against the exercise's rubric (one verdict per check + a tip)."""
    denied = need(request)
    if denied:
        return denied
    try:
        return ask.grade(DATA, me(request) or "", body.model_dump())
    except ask.AskError as e:
        return ask_err(e)


@app.post("/api/reasons", tags=["study helper"])
def gate_reasons(request: Request, body: ReasonsIn):
    """Three "why am I doing this" ideas for a Hunter's Path gate (only its name and kind are sent to the model)."""
    denied = need(request)
    if denied:
        return denied
    try:
        return ask.reasons(DATA, me(request) or "", body.model_dump())
    except ask.AskError as e:
        return ask_err(e)


@app.post("/api/translate", tags=["study helper"])
def translate_text(request: Request, body: TranslateIn):
    """Words-tab translator: one word or sentence, German/French <-> English, JSON result (same key, rate limit, cache and log as the helper)."""
    denied = need(request)
    if denied:
        return denied
    try:
        return ask.translate(DATA, signed_in(request), body.model_dump())
    except ask.AskError as e:
        return ask_err(e)


@app.post("/api/talk", tags=["study helper"])
def ask_talk(request: Request, body: TalkIn):
    """Conversational German A1 voice/chat role-play turn."""
    denied = need(request)
    if denied:
        return denied
    try:
        return ask.talk(DATA, signed_in(request), body.model_dump())
    except ask.AskError as e:
        return ask_err(e)


@app.get("/api/ask/history", tags=["study helper"])
def ask_history(request: Request, card: str = Query("", max_length=200)):
    """This learner's earlier chats on one card (newest last), for "Earlier on this card" in the helper sheet."""
    denied = need(request)
    if denied:
        return denied
    return ask.history(DATA, me(request) or "", card)


@app.post("/api/ask/feedback", tags=["study helper"])
def ask_feedback(request: Request, body: AskFeedback):
    """👍 / 👎 / 🚩 on an answer (🚩 removes it from the cache)."""
    denied = need(request)
    if denied:
        return denied
    ask.feedback(DATA, signed_in(request), body.id, body.kind)
    return {"ok": True}


# ---------- time per card (feedback 5028, see cardtime.py) ----------
CT_CLIP = {"course": 40, "card": 120, "title": 120, "kind": 20}   # long text is cut, never a 422


class CardTimeRec(BaseModel):
    course: str = ""
    card: str = ""              # reader: "<skill id>/<card index>", lesson: "<step type>:<item id>"
    title: str = ""
    kind: str = ""              # "reader" or the lesson step type
    s: int = Field(0, ge=0, le=86400)
    asked: bool = False         # the study helper was opened on this card


class CardTimeIn(BaseModel):
    recs: list[CardTimeRec] = Field(default_factory=list, max_length=cardtime.MAX_BATCH)


@app.post("/api/cardtime", tags=["study helper"])
def card_time(request: Request, body: CardTimeIn):
    """Seconds spent on each card, sent in batches by the app; appended to <data>/cardtime/YYYY-MM.jsonl."""
    denied = need(request)
    if denied:
        return denied
    uid = me(request) or ""
    if not cardtime.allowed(uid, len(body.recs)):
        return JSONResponse({"ok": False, "code": "slow_down"}, status_code=429)
    recs = [{**r.model_dump(), **{k: getattr(r, k)[:n] for k, n in CT_CLIP.items()}} for r in body.recs]
    return {"ok": True, "saved": cardtime.record(DATA, uid, recs)}


@app.get("/api/nudges", tags=["party gates"])
def get_nudges(request: Request):
    """Nudges sent to you that you haven't seen (the native app checks this in the background)."""
    denied = need(request)
    if denied:
        return denied
    with _pg_lock:
        return {"nudges": pg_view(load_pg(), signed_in(request))["nudges"]}


@app.post("/api/nudges/seen", tags=["party gates"])
def seen_nudges(request: Request, body: NudgeSeen):
    """Mark your nudges as seen."""
    denied = need(request)
    if denied:
        return denied
    who = me(request)
    with _pg_lock:
        d = load_pg()
        for n in d["nudges"]:
            if n["to"] == who and (not body.ids or n["id"] in body.ids):
                n["seen"] = True
        save_pg(d)
        return {"ok": True}


@app.get("/api/state/{uid}", response_model=StateEnvelope, responses={404: {"model": ErrorOut}}, tags=["progress"])
def get_state(request: Request, uid: str = Path(...), c: str = CourseQ):
    """Your progress (null if you haven't started this course)."""
    denied = need(request, uid) or old_app(c)
    if denied:
        return denied
    if not user_ok(uid):
        return err("unknown user", 404)
    return {"state": read_state(uid, c)}


@app.put(
    "/api/state/{uid}",
    response_model=SaveOk,
    responses={409: {"model": SaveConflict, "description": "A newer copy exists (another device). It is returned."},
               404: {"model": ErrorOut}, 400: {"model": ErrorOut}, 413: {"model": ErrorOut}},
    tags=["progress"],
)
async def put_state(request: Request, uid: str = Path(...), c: str = CourseQ):
    """Save your progress. Rejects stale writes (409) and keeps one backup per learner per day."""
    denied = need(request, uid) or old_app(c)
    if denied:
        return denied
    if not user_ok(uid):
        return err("unknown user", 404)
    if int(request.headers.get("content-length") or 0) > MAX_BODY:
        return err("too large", 413)
    body = await request.body()
    if len(body) > MAX_BODY:
        return err("too large", 413)
    try:
        new = json.loads(body)
        assert isinstance(new, dict) and "settings" in new and "words" in new
    except Exception:
        return err("bad state", 400)
    with lock_for(tag_of(uid, c)):
        old = read_state(uid, c)
        if old and old.get("updated", 0) > new.get("updated", 0):
            return JSONResponse({"ok": False, "conflict": True, "state": old}, status_code=409)
        path = state_path(uid, c)
        backup = os.path.join(BACKUPS, f"{tag_of(uid, c)}-{date.today().isoformat()}.json")
        if old and not os.path.exists(backup):
            shutil.copy(path, backup)
        tmp = path + ".tmp"
        with open(tmp, "w") as f:
            json.dump(new, f, ensure_ascii=False)
        os.replace(tmp, path)
    return {"ok": True, "saved": int(time.time() * 1000)}


# ---------- extras ----------
@app.get("/api/health", response_model=Health, tags=["server"])
def health():
    """Quick check that the server is up (handy from a phone: /api/health)."""
    return {"ok": True, "uptime_s": int(time.time() - STARTED), "data_dir": DATA, "users": len(users_snapshot()[1]), "version": app.version}


@app.get("/api/backups/{uid}", response_model=list[Backup], responses={404: {"model": ErrorOut}}, tags=["backups"])
def list_backups(request: Request, uid: str = Path(...), c: str = CourseQ):
    """Your daily backups for a course, newest first."""
    denied = need(request, uid) or old_app(c)
    if denied:
        return denied
    if not user_ok(uid):
        return err("unknown user", 404)
    ensure_dirs()
    if c in OLD_STEMS:
        rename_old_files(uid)
    pat = re.compile(re.escape(tag_of(uid, c)) + r"-(\d{4}-\d{2}-\d{2})\.json$")
    out = []
    for name in os.listdir(BACKUPS):
        m = pat.fullmatch(name)
        if m:
            out.append({"name": name, "day": m.group(1), "bytes": os.path.getsize(os.path.join(BACKUPS, name))})
    return sorted(out, key=lambda b: b["day"], reverse=True)


@app.get("/api/backups/{uid}/{day}", responses={404: {"model": ErrorOut}}, tags=["backups"])
def get_backup(request: Request, uid: str = Path(...), day: str = Path(..., pattern=r"^\d{4}-\d{2}-\d{2}$"), c: str = CourseQ):
    """Download one day's backup (JSON). Import it in the app's Settings to restore."""
    denied = need(request, uid) or old_app(c)
    if denied:
        return denied
    if not user_ok(uid):
        return err("unknown user", 404)
    if c in OLD_STEMS:
        rename_old_files(uid)
    name = f"{tag_of(uid, c)}-{day}.json"
    path = os.path.join(BACKUPS, name)
    if not os.path.isfile(path):
        return err("no backup for that day", 404)
    return FileResponse(path, media_type="application/json", filename=name)


# ---------- bug reports (alpha testing) ----------
BUGS = os.path.join(DATA, "bugs")
_bug_hits: dict[str, list[float]] = {}


class BugIn(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    category: str = Field("bug", pattern=r"^(bug|content|idea)$")
    ctx: dict[str, Any] = Field(default_factory=dict,
                      description="Screen snapshot: page, url, user, course, lesson step, screen text/HTML, errors")


class BugSaved(BaseModel):
    ok: bool = True
    id: str


class BugSummary(BaseModel):
    id: str
    received: str
    category: str
    user: str | None
    page: str | None
    text: str


@app.post("/api/bugs", response_model=BugSaved, responses={413: {"model": ErrorOut}, 429: {"model": ErrorOut}}, tags=["bugs"])
async def report_bug(request: Request, bug: BugIn):
    """Save a tester's bug report with a snapshot of the screen they were on."""
    if int(request.headers.get("content-length") or 0) > 1_000_000:
        return err("too large", 413)
    ip = request.client.host if request.client else "?"
    now = time.time()
    hits = [t for t in _bug_hits.get(ip, []) if now - t < 3600]
    if len(hits) >= 30:
        return err("too many reports, try later", 429)
    _bug_hits[ip] = hits + [now]
    os.makedirs(BUGS, exist_ok=True)
    user = str(bug.ctx.get("user") or "anon")
    user = re.sub(r"[^a-z0-9_-]", "", user.lower())[:32] or "anon"
    bid = f"{time.strftime('%Y%m%d-%H%M%S')}-{user}-{os.urandom(2).hex()}"
    rec = {"id": bid, "received": time.strftime("%Y-%m-%d %H:%M:%S"), "ip": ip, "status": "new",
           "category": bug.category, "text": bug.text, "ctx": bug.ctx}
    with open(os.path.join(BUGS, bid + ".json"), "w") as f:
        json.dump(rec, f, ensure_ascii=False, indent=1)
    app_kind = (rec["ctx"].get("env") or {}).get("app", "?") if isinstance(rec["ctx"].get("env"), dict) else "?"
    print(f"BUG {bid} [{bug.category}] ({app_kind}) {rec['ctx'].get('page', '?')}: {bug.text[:80]!r}", file=sys.stderr, flush=True)
    return {"ok": True, "id": bid}


BUG_ADMINS = {x.strip() for x in os.environ.get("LU_BUG_ADMINS", "mazhar").split(",") if x.strip()}


@app.get("/api/bugs", response_model=list[BugSummary], tags=["bugs"])
def list_bugs(request: Request, limit: int = Query(100, ge=1, le=1000)):
    """Newest bug reports first (summary only; full snapshot is in progress/bugs/<id>.json). Admin login required."""
    denied = need(request)
    if denied:
        return denied
    who = signed_in(request)
    if who not in BUG_ADMINS and not who.startswith(DEV_PREFIX):
        return err("not allowed", 403)
    if not os.path.isdir(BUGS):
        return list[dict[str, Any]]()
    out = []
    for name in sorted(os.listdir(BUGS), reverse=True)[:limit]:
        try:
            with open(os.path.join(BUGS, name)) as f:
                r = json.load(f)
            out.append({"id": r["id"], "received": r["received"], "category": r["category"],
                        "user": r["ctx"].get("user"), "page": r["ctx"].get("page"), "text": r["text"][:200]})
        except (ValueError, KeyError, OSError):
            continue
    return out


@app.api_route("/api/{rest:path}", methods=["GET", "PUT", "POST", "DELETE"], include_in_schema=False)
def api_404(rest: str):
    return err("not found", 404)


# Android app (TWA): Digital Asset Links proves levelrise.org belongs to the APK, so it opens without a URL bar.
@app.get("/.well-known/assetlinks.json", include_in_schema=False)
def assetlinks():
    return FileResponse(os.path.join(APP, ".well-known", "assetlinks.json"), media_type="application/json")


# The TWA APK (web-wrapper app) is parked from 11-22: the native app is the only Android app. Old invite links to
# /download/levelup.apk now get the native app. The parked APK lives in android/parked/ (not served).
@app.get("/download/levelup.apk", include_in_schema=False)
def apk():
    return RedirectResponse("/download/levelup-native.apk", status_code=302)


# The Android app ("LevelUp", native), built by tools/android/build_native.sh.
@app.get("/download/levelup-native.apk", include_in_schema=False)
def apk_native():
    path = os.path.join(APP, "download", "levelup-native.apk")
    if not os.path.isfile(path):
        return err("no native APK built yet", 404)
    return FileResponse(path, media_type="application/vnd.android.package-archive", filename="LevelUp.apk",
                        headers={"Cache-Control": "no-cache"})


# Privacy policy (Google Play Store & in-app link)
@app.get("/privacy", include_in_schema=False)
def privacy_page():
    return FileResponse(os.path.join(APP, "privacy.html"))


# The app itself (index.html, JS, CSS, audio). Mounted last so /api and /docs win.
app.mount("/", StaticFiles(directory=APP, html=True), name="app")

ensure_dirs()

if __name__ == "__main__":
    import uvicorn

    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    # behind Caddy on the droplet: LEVELUP_HOST=127.0.0.1, so only the HTTPS proxy can reach the app
    host = os.environ.get("LEVELUP_HOST", "0.0.0.0")
    print(f"LevelUp (FastAPI) on http://{host}:{port}  ·  API docs /docs  ·  progress in {DATA}", flush=True)
    uvicorn.run(app, host=host, port=port, log_level="warning", proxy_headers=True, forwarded_allow_ips="127.0.0.1")
