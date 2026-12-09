#!/bin/sh
# EverProsperous Partner Program installer. Usage (from an EP app root): curl $R/setup.sh | sh -s <sha>
set -e
SHA="$1"; R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/everprosperous/affiliate"
get() { mkdir -p "$(dirname "$2")"; curl -fsSL "$R/$1" -o "$2"; }
APPID=$(grep -o '"appId": "[a-f0-9]*"' src/lib/ep-stripe.server.js | head -1 | grep -o '[a-f0-9]\{24\}')
[ -n "$APPID" ] || { echo "not an EverProsperous app"; exit 1; }
get public/ep-aff.js public/ep-aff.js
get public/ep-aff-content.js public/ep-aff-content.js
get public/ep-partner.html public/ep-partner.html
get src/lib/ep-aff.server.js src/lib/ep-aff.server.js
get src/routes/api/ep-partner.js src/routes/api/ep-partner.js
get src/routes/api/ep-telemetry.js src/routes/api/ep-telemetry.js
if [ "$APPID" = "6b163d9dafd7a72c06dfd0d2" ]; then
  echo "hub"
  get hub/src/lib/ep-aff-hub.server.js src/lib/ep-aff-hub.server.js
  get hub/src/routes/api/ep-aff.js src/routes/api/ep-aff.js
  get hub/src/routes/api/ep-aff-webhook.js src/routes/api/ep-aff-webhook.js
  get hub/public/ep-command.html public/ep-command.html
  for e in EpAffiliate EpAffCommission EpAffPayout EpAffContent EpAffBinding; do get hub/base44/entities/$e.jsonc base44/entities/$e.jsonc; done
else
  get src/lib/ep-aff-hub.stub.js src/lib/ep-aff-hub.server.js
fi
curl -fsSL "$R/ep-aff-patch.py" | python3 -
echo "EP-AFF installed on $APPID"
