# Automatic deploy (CD)

A push to `main` deploys by itself after CI passes.

```
push main -> CI (ci.yml) -> green -> deploy.yml -> ssh (restricted key) -> levelup-deploy
   -> git merge --ff-only -> uv sync -> restart -> /api/health (30 s) -> ok, or roll back
```

If the health check fails, the server goes back to the old commit and the Actions run turns red.
Audio is not in git. Sync it by hand with `rsync` (see the deploy skill).

## Files

| File | Where it runs | What it does |
|---|---|---|
| `.github/workflows/deploy.yml` | GitHub | Starts after CI is green on `main`. Runs one `ssh` command. |
| `deploy/levelup-deploy` | Droplet, `/usr/local/bin/` | Fetches, checks the commit, runs `remote-deploy.sh` from that commit. Installed by hand. |
| `deploy/remote-deploy.sh` | Droplet, from the repo | Merges, `uv sync`, Caddy, restart, health check, rollback. |

`levelup-deploy` is the only command the Actions key can run. Keep it small.
After you change `deploy/levelup-deploy`, install it again (step 3 below).

## One-time setup

**1. Key for GitHub Actions (on your laptop)**

```bash
ssh-keygen -t ed25519 -N '' -C levelup-actions-deploy -f ~/.ssh/levelup_actions
```

**2. Read-only key for the droplet to pull from GitHub (on the droplet)**

```bash
ssh levelup-droplet
ssh-keygen -t ed25519 -N '' -C levelup-droplet-pull -f ~/.ssh/github_deploy
cat ~/.ssh/github_deploy.pub     # add to GitHub: repo Settings > Deploy keys (leave "Allow write access" OFF)
```

Add one line to the `Host github.com` block in `~/.ssh/config` on the droplet:

```
  IdentityFile ~/.ssh/github_deploy
```

Test: `ssh -T git@github.com` must greet you (the agent key may answer first. Test with `ssh -o IdentitiesOnly=yes -i ~/.ssh/github_deploy -T git@github.com`).

**3. Install the deploy command (on the droplet)**

The new files must be on the droplet first. Do the first pull by hand, with your forwarded agent:

```bash
ssh -A levelup-droplet 'cd LevelUp && git pull --ff-only && sudo install -m 755 deploy/levelup-deploy /usr/local/bin/levelup-deploy'
```

**4. Allow the Actions key, limited to that one command (on the droplet)**

Append this one line to `~/.ssh/authorized_keys`. Put the contents of `~/.ssh/levelup_actions.pub` (from the laptop) after `restrict,command="..." `:

```
restrict,command="/usr/local/bin/levelup-deploy" ssh-ed25519 AAAA... levelup-actions-deploy
```

**5. Secrets in GitHub (repo Settings > Secrets and variables > Actions)**

| Name | Value |
|---|---|
| `DEPLOY_SSH_KEY` | Contents of `~/.ssh/levelup_actions` (the private key) |
| `DEPLOY_HOST` | `206.189.213.12` |
| `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan -t ed25519 206.189.213.12` |

Check the host key line against the fingerprint in `PROJECT_LOG.md` before you save it.

**6. Test**

Run the *Deploy* workflow by hand (Actions tab > Deploy > Run workflow). It deploys the head of `main`.
Then check `curl https://levelrise.org/api/health`.

Do not test the rollback on live. Test the scripts on a local scratch server instead.

## Manual deploy still works

`ssh levelup-droplet levelup-deploy` deploys `origin/main`. The deploy skill uses this.
`levelup-deploy <40-char-commit>` deploys that commit (fast-forward only).
