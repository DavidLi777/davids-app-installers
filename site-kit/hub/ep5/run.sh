#!/bin/bash
# usage: run.sh <commit>   (run from the app root)
set -e
C=$1; K=/tmp/ep5kit; rm -rf $K; mkdir -p $K
for f in patch.py social.jsx declaude.py portal.py ep-suite.js; do curl -sfL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/$f" -o $K/$f; done
python3 $K/patch.py $K
cp $K/ep-suite.js public/ep-suite.js
python3 $K/portal.py
python3 $K/declaude.py public src | tail -1
grep -ril claude public src --include=*.html --include=*.js --include=*.jsx --include=*.json 2>/dev/null | head -3 || true
