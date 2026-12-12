#!/bin/sh
# EverProsperous platform suite. Usage (app root): suite.sh <commit>
set -e
K=/tmp/epsuite-$1
if [ ! -f $K/setup_suite.py ]; then rm -rf $K; mkdir -p $K; curl -fsSL https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/site-kit/hub/ep4/kit-v1.b64 | base64 -d | tar xzf - -C $K; fi
cd /app && python3 $K/setup_suite.py $K
grep -c "ep-suite.js" public/index.html
grep -c "EP-SUITE lifetime" src/lib/ep-stripe.server.js
