#!/usr/bin/env bash
# Saves an offline copy of every website (runs on Linux with a virtual screen).
set -u
cd "$(dirname "$0")/.."
for id in $(node -e 'for (const a of require("./apps.json")) console.log(a.id)'); do
  node scripts/prepare.mjs "$id" >/dev/null
  rm -rf "snapshots/$id"; mkdir -p "snapshots/$id"
  SNAPSHOT_OUT="$PWD/snapshots/$id" timeout 180 xvfb-run -a desktop/node_modules/.bin/electron desktop --snapshot --no-sandbox 2>&1 | grep -E "^snapshot:" || echo "snapshot: $id FAILED (installer will still work online, offline after first open)"
  du -sh "snapshots/$id" | cat
done
