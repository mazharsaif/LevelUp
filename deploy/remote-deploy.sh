#!/bin/bash
# Runs on the droplet. Called by /usr/local/bin/levelup-deploy.
# Moves the repo to a commit, restarts the app, and checks health.
# If the app is not healthy after the restart, it goes back to the old commit.
#
# Usage: remote-deploy.sh <commit>
set -euo pipefail

target="$1"
cd ~/LevelUp

HEALTH_URL="http://127.0.0.1:8000/api/health"
HEALTH_WAIT=30   # seconds

old="$(git rev-parse HEAD)"
git merge --ff-only "$target"
new="$(git rev-parse HEAD)"
echo "Deploying ${old:0:7} -> ${new:0:7}"

install_caddy() {
  # The Caddy config is in the repo. Install it when it changed.
  if [ -f deploy/Caddyfile ] && ! cmp -s deploy/Caddyfile /etc/caddy/Caddyfile; then
    caddy validate --config deploy/Caddyfile --adapter caddyfile >/dev/null || return 1
    sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
    sudo systemctl reload caddy
    echo "Caddy config updated"
  fi
}

healthy() {
  local i
  for i in $(seq 1 "$HEALTH_WAIT"); do
    if curl -sf --max-time 3 "$HEALTH_URL" >/dev/null; then
      return 0
    fi
    sleep 1
  done
  return 1
}

apply() {
  ~/.local/bin/uv sync \
    && install_caddy \
    && sudo systemctl enable levelup.service \
    && sudo systemctl restart levelup.service \
    && healthy
}

if apply; then
  echo "Healthy. Version: $(curl -s --max-time 3 "$HEALTH_URL")"
  exit 0
fi

echo "Health check FAILED. Rolling back to ${old:0:7}." >&2
journalctl -u levelup -n 20 --no-pager >&2 || true
git reset --hard "$old"
if apply; then
  echo "Rolled back. The old version runs again." >&2
else
  echo "Rollback is not healthy either. Check the server by hand." >&2
fi
exit 1
