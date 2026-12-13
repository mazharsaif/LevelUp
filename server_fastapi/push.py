"""Push messages to the Android app through Firebase Cloud Messaging (HTTP v1 API).

push_tokens.json (in the data folder, chmod 600): {device token: {"uid": str, "session": sha256 hex, "at": unix}}
A device gets messages only while the login session that registered it is valid. Logout, a password change, account
removal and session expiry stop push without more code.

The service-account key is outside the data folder and the repository: $LEVELUP_FCM_KEY, else ~/fcm-key.json.
With no key file, push is off and the app still gets nudges by polling (NudgeWorker.kt).
"""
import json
import os
import sys
import threading
import time
from typing import Any

import auth
import requests
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import service_account

SCOPE = "https://www.googleapis.com/auth/firebase.messaging"
MAX_DEVICES = 10         # per learner; the oldest registration goes first
TTL = "86400s"           # a nudge is about today
_lock = threading.Lock()


def _file(data: str) -> str:
    return os.path.join(data, "push_tokens.json")


def _load(data: str) -> dict[str, dict[str, Any]]:
    try:
        with open(_file(data)) as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def _save(data: str, tokens: dict[str, dict[str, Any]]) -> None:
    tmp = _file(data) + ".tmp"
    with open(tmp, "w") as f:
        json.dump(tokens, f, indent=1)
    os.chmod(tmp, 0o600)
    os.replace(tmp, _file(data))


def register(data: str, uid: str, token: str, session: str) -> None:
    """Bind a device to uid and its login session. A device that changes learner moves to the new one."""
    with _lock:
        tokens = _load(data)
        tokens[token] = {"uid": uid, "session": auth.token_hash(session), "at": int(time.time())}
        mine = sorted((t for t, r in tokens.items() if r["uid"] == uid), key=lambda t: tokens[t]["at"])
        for old in mine[:-MAX_DEVICES]:
            del tokens[old]
        _save(data, tokens)


def devices(data: str, uid: str) -> list[str]:
    return [t for t, r in _load(data).items() if r["uid"] == uid and auth.session_alive(data, r["session"], uid)]


def forget(data: str, token: str) -> None:
    with _lock:
        tokens = _load(data)
        if tokens.pop(token, None) is not None:
            _save(data, tokens)


def key_path() -> str:
    return os.environ.get("LEVELUP_FCM_KEY") or os.path.expanduser("~/fcm-key.json")


def access() -> tuple[str, str] | None:
    """(project id, OAuth access token), or None when there is no key."""
    path = key_path()
    if not os.path.exists(path):
        return None
    with open(path) as f:
        info: dict[str, str] = json.load(f)
    creds = service_account.Credentials.from_service_account_info(info, scopes=[SCOPE])
    creds.refresh(GoogleRequest())
    return info["project_id"], str(creds.token)


def post(project: str, bearer: str, body: dict[str, Any]) -> requests.Response:
    return requests.post(f"https://fcm.googleapis.com/v1/projects/{project}/messages:send",
                         headers={"Authorization": f"Bearer {bearer}"}, json=body, timeout=10)


def send(data: str, uid: str, payload: dict[str, str]) -> int:
    """Send a data message to every device of uid. Returns how many were accepted. It never raises: a push that
    fails must not break the request, and the phone still finds the nudge by polling."""
    try:
        targets = devices(data, uid)
        got = access() if targets else None
        if not got:
            return 0
        sent = 0
        for token in targets:
            # data only, high priority: the app builds the notification itself, also when it is closed
            r = post(*got, {"message": {"token": token, "data": payload, "android": {"priority": "HIGH", "ttl": TTL}}})
            if r.status_code == 200:
                sent += 1
            elif r.status_code == 404:   # UNREGISTERED: the app was removed or the token replaced
                forget(data, token)
            else:
                print(f"push to {uid} failed: {r.status_code} {r.text[:200]}", file=sys.stderr, flush=True)
        return sent
    except Exception as e:  # network, key file, Google auth
        print(f"push to {uid} failed: {e!r}", file=sys.stderr, flush=True)
        return 0


def nudge_payload(nudge: dict[str, Any], from_name: str) -> dict[str, str]:
    return {"type": "nudge", "id": str(nudge["id"]), "fromName": from_name,
            "title": str(nudge["title"]), "icon": str(nudge["icon"])}
