#!/bin/sh
# Refresh the Partner Program browser files only. Usage: curl $R/update.sh | sh -s <sha>
set -e
SHA="$1"; R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/everprosperous/affiliate"
for f in public/ep-aff.js public/ep-aff-content.js public/ep-partner.html; do curl -fsSL "$R/$f" -o "$f"; done
if grep -q 6b163d9dafd7a72c06dfd0d2 src/lib/ep-stripe.server.js; then curl -fsSL "$R/hub/public/ep-command.html" -o public/ep-command.html; curl -fsSL "$R/hub/src/lib/ep-aff-hub.server.js" -o src/lib/ep-aff-hub.server.js; fi
echo "updated"
