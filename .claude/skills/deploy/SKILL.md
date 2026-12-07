---
name: deploy
description: Commit and push LevelUp to GitHub, which deploys it to the droplet (https://levelrise.org) automatically, then check the status. Use whenever the user asks to deploy, ship, release, push and deploy, "run deploy", or update the droplet / live app.
---

# Deploy LevelUp

**A push to `main` is the deploy.** CI runs, then the *Deploy* workflow updates the droplet and restarts the app.
The server checks `/api/health` and rolls back if the check fails (`deploy/README.md`).
Do not SSH in to run `levelup-deploy` or to restart the app. Your job: commit, push, check the status, report a problem.

## 1. Before the push

- Branch must be `main`. Commit only the files of the task. Leave unrelated files alone and name them to the user.
- `for f in app/js/*.js; do node --check "$f"; done` and `uv run --group typecheck pyrefly check` (0 errors).
- A change under `app/` needs a new `SHELL` number in `app/sw.js`. Without it, phones keep the old code.
- **Audio is not in git**, so the automatic deploy does not carry it. If there are new clips, copy them
  **before** the push: `rsync -az app/audio/ levelup-droplet:LevelUp/app/audio/`

## 2. Push

```bash
git push origin main
```

If the push is rejected: `git pull --rebase origin main`, check again, push again. Never force-push.

A release tag is optional. Make one only when the user asks for a release:
`V="$(tools/next_version.sh)"; git tag -a "v$V" -m "Release $V"` and push it in the same command as `main`.

## 3. Check the status

```bash
gh run list --branch main --limit 4        # CI first, then Deploy, for the pushed commit
gh run watch <run id> --exit-status        # run in the background; do this for CI, then for Deploy
curl -s https://levelrise.org/api/health   # healthy, with the new commit
curl -s https://levelrise.org/sw.js | head -2   # the new SHELL number
```

Check the runs again a few minutes later.

## 4. If something fails

Tell the user which step failed and show the error (`gh run view <run id> --log-failed`).
A failed CI means nothing was deployed. A failed Deploy means the server kept or restored the old version.
Do not retry blindly.

## Rules

- Never touch `~/levelup-data` on the droplet (real progress, passwords, sessions). One exception: after a deploy
  that fixes feedback reports, set `"status": "fixed"` in `~/levelup-data/bugs/<id>.json` for those reports only.
- Never set `LU_MASTER_PASSWORD` on the droplet unless the user asks.
