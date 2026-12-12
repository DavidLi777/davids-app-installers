#!/bin/sh
# usage: setup3.sh <slug> <appId> <base44 host>
set -e
B=/tmp/ep3v2; R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/47f4f5d/site-kit/hub/ep3-v2.b64
if [ ! -f $B/sites3.py ]; then rm -rf $B; mkdir -p $B; cd $B; curl -fsSL $R | base64 -d | xz -d | tar xf -; fi
cd /app
tar xf $B/tpl.tar
mkdir -p public/share
python3 $B/setup_site.py $B "$1" "$2" "$3"
grep -c EP-AUTO-SETUP src/lib/ep-stripe.server.js
ls src/routes/api | wc -l
