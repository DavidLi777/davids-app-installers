#!/bin/bash
# usage: rn.sh <commit> "<new name>" [old brand|-] [recv]   (from the app root)
set -e
C=$1; shift
curl -sfL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/rename.py" -o /tmp/rename.py
if [ -f public/ep-suite.js ]; then curl -sfL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/ep-suite.js" -o public/ep-suite.js; fi
python3 /tmp/rename.py "$@"
