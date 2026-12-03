# CI and CD in LevelUp: how it works and why

Use this guide to explain the project in an interview.
Part 1 gives the big picture and the decisions. Part 2 gives the CI steps. Part 3 gives the CD design. Part 4 gives the one-time setup commands (12-03) with the failure of each one. Part 5 lists likely interview questions.

---

## 1. Big picture

```
 you push to main
        |
        v
  CI  (.github/workflows/ci.yml)        4 parallel jobs. All must pass.
        |  green
        v
  CD  (.github/workflows/deploy.yml)    1 job. Runs one ssh command.
        |
        v   ssh with a restricted key
  droplet: /usr/local/bin/levelup-deploy         (small, installed by hand)
        |  runs the script from the target commit
        v
  deploy/remote-deploy.sh
     git merge --ff-only -> uv sync -> Caddy config -> restart -> health check
        |                                                      |
        ok: done                                  fail: git reset --hard old, restart
```

Definitions:
- **CI (continuous integration):** a robot checks each change. It finds bugs before users do.
- **CD (continuous deployment):** a robot puts a checked change on the live server. No human step.

### Decisions and reasons

| Decision | Reason | Trade-off |
|---|---|---|
| One environment (live only) | A solo project. A staging copy costs money and time. Developer accounts `_test_user*` test on live. | A bad deploy hits real users. So we need a health check and rollback. |
| CD starts only after CI is green (`workflow_run`) | A broken commit must never reach live. | The deploy waits for the whole CI run. |
| Deploy uses SSH to the droplet, not a container registry | The app is one small process (systemd) on a 1 GB droplet. SSH is simple. | No image to roll back to. We roll back with git. |
| The Actions key can run only one command (`restrict,command=`) | If GitHub is hacked or the secret leaks, the attacker can deploy a commit. The attacker cannot get a shell. | We must install `levelup-deploy` by hand. |
| The droplet pulls with a **read-only** deploy key | The server never holds a key that can write to the repo. | Another key to manage. |
| Fast-forward only (`--ff-only`) | The server cannot move to a commit that rewrites history. It also stops old commits from replacing new ones. | A force-pushed history needs a manual fix. |
| Health check plus automatic rollback | Live is the only environment. A broken restart must heal itself. | Rollback cannot undo a data change. We do not test rollback on live. |
| The small installed script runs the real script from the target commit | The Actions key can only reach the small script. The real logic lives in git, so a normal push can change it. | The small script is not updated by `git pull`. We must install it again when it changes. |
| Audio stays out of git | 6,000 clips are large. | Audio needs a manual `rsync`. CD does not do it. |

---

## 2. CI (`ci.yml`)

**Triggers:** push to `main`, any pull request, tags `v20*`, and a manual run.
**`permissions: contents: read`:** the job token can only read the repo. This limits damage if a step is hacked (least privilege).
**`concurrency` with `cancel-in-progress`:** a new push cancels the old CI run of the same branch. It saves time.

| Job | What it runs | Why | If it fails |
|---|---|---|---|
| `server` | `uv sync --frozen`, then `compileall`, then start the real server on an empty data folder, then `curl` three URLs | A smoke test. It proves the app starts and answers. | The commit has a crash on start, a syntax error, or a wrong route. CD does not run. |
| `types` | `pyrefly check` (strict for `server_fastapi/`) | Finds type bugs without running the code. | Type errors exist. Fix them. |
| `web` | `node --check` on each `app/js/*.js` | A fast syntax check for the JavaScript. It has no type checker. | A syntax error in the browser code. The app would be blank. |
| `native-core` | Gradle tests for the Kotlin core | The Android app must give the same results as the JS. Golden tests compare them. | The native and web logic differ. |
| `release-check` (tags only) | If `app/` changed since the last tag, `sw.js` `SHELL` must change | The service worker caches the app. If `SHELL` stays the same, phones keep the old code. | Phones would not get the update. |

Details of the `server` job:
- `uv sync --frozen`: install the exact versions in `uv.lock`. `--frozen` fails if the lock file is out of date. This makes builds repeatable.
- The three checks: `/api/health` must return 200, `/` must return 200, and `/api/auth/me` must return **401** (a logged-out user must be refused). The 401 proves that login protection works.
- The server runs in the background (`&`). The script waits up to 30 s for `/api/health`. On failure it prints the server log.
- `A1_DATA` points to a temp folder, so the test never touches real data.

Pinned versions: `setup-uv@v10.4.0` has no `v10` tag, so a commit pinned it (commit `e3fa47e`).

---

## 3. CD design

### 3.1 `deploy.yml`
- **Trigger `workflow_run` on CI `completed`, branch `main`.** It starts after CI ends.
- **`if` condition:** run only if CI `conclusion == 'success'` and the event was a `push`. Without this, a failed CI run would also start a deploy. Manual runs (`workflow_dispatch`) always pass.
- **`concurrency: deploy`, `cancel-in-progress: false`:** one deploy at a time. We never cancel a running deploy. A half-finished deploy is dangerous.
- **`SHA`:** the exact commit CI tested (`workflow_run.head_sha`). We deploy that commit, not "latest main". If two pushes happen fast, we do not deploy an untested commit.
- **Step "Set up SSH":** writes the private key from a secret to `~/.ssh/deploy_key` (mode 600) and the host key to `known_hosts`.
- **Step "Deploy":** `ssh -i key -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes mazhar@HOST "$SHA"`.
  - `StrictHostKeyChecking=yes` plus the pinned `known_hosts` stops a man-in-the-middle. If the server key changes, the job fails instead of trusting a new key.
  - The command text is only the commit hash. The server ignores it as a shell command. It passes it to `levelup-deploy` (see below).

### 3.2 `levelup-deploy` (on the droplet)
- Because of `restrict,command="..."` in `authorized_keys`, SSH ignores what the client asks to run. It always runs this script. The client text arrives in `SSH_ORIGINAL_COMMAND`.
- It checks the argument is a **40-character hex hash**. Anything else exits with code 2. This blocks shell injection.
- `git fetch`, then two safety checks:
  - Server already has a newer commit: do nothing (exit 0). A slow old run cannot downgrade the server.
  - Target is not a fast-forward of HEAD: refuse (exit 1).
- It copies `remote-deploy.sh` out of the **target commit** to a temp file and runs it. So a new deploy script is used on its own first deploy.
- `set -euo pipefail`: stop on any error, unset variable or failed pipe.

### 3.3 `remote-deploy.sh`
1. Save the old commit. `git merge --ff-only` to the target.
2. `apply()` runs these in a chain with `&&` (the chain stops at the first failure):
   - `uv sync`: install Python packages from the lock file.
   - `install_caddy`: copy `deploy/Caddyfile` only if it changed. `caddy validate` runs first, so a bad config never replaces a good one.
   - `systemctl enable` then `restart levelup.service`.
   - `healthy`: poll `http://127.0.0.1:8000/api/health` for up to 30 s.
3. If `apply` works: print the version, exit 0.
4. If it fails: print the last 20 log lines, `git reset --hard $old`, run `apply` again, and **exit 1 anyway**. Exit 1 makes the GitHub run red. You see that a rollback happened.

**Limit to remember:** rollback restores code only. It cannot undo a database or data-file change. LevelUp stores JSON files, and deploys do not change them, so this risk is low. A future migration would need its own plan.

---

## 4. One-time setup (done 12-03) command by command

Four secrets/keys are involved. Keep them apart:

| Key | Private half lives | Public half lives | Power |
|---|---|---|---|
| `levelup_actions` | GitHub secret `DEPLOY_SSH_KEY` and the laptop | droplet `authorized_keys`, with `restrict,command=` | Run `levelup-deploy` only |
| `github_deploy` | droplet `~/.ssh/` | GitHub repo deploy keys (read-only) | Read the repo |
| `LenovoLaptop` / `AsusVivobook` | laptops | droplet `authorized_keys` and GitHub account | Full admin by you |
| Droplet host key | droplet | GitHub secret `DEPLOY_KNOWN_HOSTS` | Proves the server is the real one |

### Step 0. Backup before any change
```bash
ssh levelup-droplet 'cd ~/levelup-data && tar czf - --exclude=backups --exclude=ask .' > ~/levelup-backups/full-<time>.tar.gz
chmod 600 <file>
```
- **Why:** deploys change code, not data, but live is the only copy. We include `auth.json` (salted PBKDF2 hashes, 200,000 rounds) and `sessions.json`. Without them, a restore would lock everyone out.
- **Output:** a 360 KB file. We listed it with `tar tzf` to check that it holds `auth.json`.
- **Failure:** `tar` over `ssh` writes an empty or short file if the connection breaks. Always check the size and the list. A backup you never read is not a backup.
- **Security:** mode 600. The file holds hashes.

### Step 1. Actions key (laptop)
```bash
ssh-keygen -t ed25519 -N '' -C levelup-actions-deploy -f ~/.ssh/levelup_actions
```
- `ed25519`: a modern, short, fast key type. `-N ''`: no passphrase, because a robot must use it with no human. `-C`: a label. `-f`: file name.
- **Result:** a private file (mode 600) and a `.pub` file.
- **Failure/risk:** if the private key leaks, an attacker can run `levelup-deploy`. They can only deploy commits that exist in our repo. This is why the key is restricted.

### Step 2. Read-only pull key (droplet)
```bash
ssh levelup-droplet
ssh-keygen -t ed25519 -N '' -C levelup-droplet-pull -f ~/.ssh/github_deploy
gh repo deploy-key add <pubkey file> --title levelup-droplet-pull     # no --allow-write
```
- **Why:** the droplet needs to `git fetch` with no human and no forwarded agent. Before, the deploy used SSH agent forwarding from the laptop. That needs your laptop online. A robot cannot use it.
- **Why a deploy key and not a personal key:** a deploy key works for **one repo** and can be **read-only**. A personal key can read and write all your repos.
- `gh repo deploy-key list` showed `read-only`. We checked it.
- **Edit `~/.ssh/config` on the droplet:** added `IdentityFile ~/.ssh/github_deploy` in the `Host github.com` block. `IdentitiesOnly yes` is already set, so ssh offers only the listed keys. We saved a backup of the file first.
- **Test:**
  ```bash
  ssh -o IdentitiesOnly=yes -i ~/.ssh/github_deploy -T git@github.com
  GIT_SSH_COMMAND="ssh -o IdentitiesOnly=yes -i ~/.ssh/github_deploy" git ls-remote origin main
  ```
  - The first prints "Hi mazharsaif! You've successfully authenticated, but GitHub does not provide shell access." It exits with code 1. **This is normal.** GitHub has no shell.
  - The second returned the commit hash. This proved that **this key alone** can read the repo, not the agent key.
- **Failure:** without this step, the robot's deploy would fail at `git fetch` with "Permission denied (publickey)". The app would stay on the old version.

### Step 3. Install `levelup-deploy` (droplet)
```bash
sudo install -m 755 deploy/levelup-deploy /usr/local/bin/levelup-deploy
```
- The droplet already had an old copy, and `diff` showed it differed.
- **Why it is manual:** the Actions key can reach only this file. If it were part of the auto-deploy, a malicious commit could change the one gate that protects the server. A human must install it.
- `install -m 755`: copy and set the mode in one step. It needs `sudo` because `/usr/local/bin` belongs to root.
- **Failure:** a stale copy might lack a safety check, or might not understand the argument from `deploy.yml`.

### Step 4. Allow the Actions key, limited (droplet)
```bash
cp ~/.ssh/authorized_keys ~/.ssh/authorized_keys.bak-2026-12-03
echo 'restrict,command="/usr/local/bin/levelup-deploy" ssh-ed25519 AAAA… levelup-actions-deploy' >> ~/.ssh/authorized_keys
```
- `restrict` turns off everything: no shell, no port forwarding, no agent forwarding, no TTY, no X11.
- `command="…"` forces this one program, whatever the client asks for.
- **Why a backup:** a typo in `authorized_keys` can lock you out of the server. Use `>>` (append), never `>`.
- **Failure:** if the line has a typo, GitHub gets "Permission denied (publickey)". If you broke an older line, you lose your own login. Keep a second terminal open when you edit it.

### Step 5. GitHub secrets
```bash
ssh-keyscan -t ed25519 206.189.213.12 > kh
ssh-keygen -lf kh     # compare with the fingerprint in PROJECT_LOG.md
gh secret set DEPLOY_SSH_KEY < ~/.ssh/levelup_actions
gh secret set DEPLOY_HOST --body 206.189.213.12
gh secret set DEPLOY_KNOWN_HOSTS < kh
rm kh
```
- **Why compare the fingerprint:** `ssh-keyscan` trusts whatever answers. If someone intercepts it, you would pin a fake key. The fingerprint in the log came from a trusted moment (the server build). It matched.
- Secrets are write-only: GitHub never shows them again. Logs mask their values.
- **Failure:** an empty or wrong `DEPLOY_SSH_KEY` gives "error in libcrypto". A wrong `DEPLOY_KNOWN_HOSTS` gives "Host key verification failed". Both stop the deploy before it touches the server (safe failure).

### Step 6. Test run
```bash
rsync -az app/audio/ levelup-droplet:LevelUp/app/audio/     # 0 files: already synced
gh workflow run deploy.yml
gh run watch <id> --exit-status
curl https://levelrise.org/api/health
```
- We ran it by hand, because `workflow_dispatch` is enabled. It deployed the head of `main`, which the server already ran. So it was a safe no-op restart.
- The log showed: `Deploying 2dee121 -> 2dee121`, `uv sync` finished at once, then `Healthy. Version: {…}`. The job took about 5 seconds.
- A harmless warning appeared: `github_asus.pub` has mode 644. ssh treats a `.pub` listed as `IdentityFile` like a private key and complains.
- **We did not test rollback on live.** To test rollback, use the local scratch server.

---

## 5. Interview questions and short answers

**Why is deploy a separate workflow and not the last CI job?**
CI also runs on pull requests and tags. A deploy there would be wrong. `workflow_run` with a success check ties deploy to a green push to `main` only. It also keeps the deploy secrets out of pull-request runs.

**What stops a bad commit from going live?**
Four CI jobs (smoke test, types, JS syntax, native tests). Then a health check after restart. Then rollback.

**What if the deploy key leaks?**
The attacker can only run `levelup-deploy`. That script accepts a 40-hex hash and only fast-forwards. The attacker gets no shell and cannot choose arbitrary code. The attacker could deploy an old commit only if it is a descendant of HEAD, which means a newer commit. To recover, delete the line in `authorized_keys` and rotate the secret.

**Why not give GitHub a normal SSH key?**
Least privilege. A full key means a leak equals full server control.

**Why `--ff-only`?**
It makes deploys linear and predictable. It prevents a deploy from a rewritten or older history.

**Why does `levelup-deploy` run a script from the target commit?**
The gate is small and rarely changes. The logic can change with a normal push. The new logic runs on its own deploy.

**What does rollback not cover?**
Data changes, external services (DNS, Cloudflare), and the audio files. Code only.

**What would you improve?**
- A staging environment, or a canary check, if the user base grows.
- Deploy audio in the pipeline (object storage or a CI step).
- Alerts when a deploy fails (now you only see a red run).
- Pin GitHub Actions by commit hash, not tag, against supply-chain attacks.
- Integration tests with a real login. CI only checks that the server answers.
- Type checking for the JavaScript.

**Why SSH and not Docker/Kubernetes?**
One process, one 1 GB server, one developer. Containers add cost and moving parts with no gain at this size. Revisit at several services or several servers.

**What does the single environment cost you?**
Risk. We cut it with developer accounts, small commits, a health check, rollback, and a full backup before risky work.
