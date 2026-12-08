#!/bin/sh
# EverProsperous ease-of-use update. Usage (EP app root): curl $R/ux-setup.sh | sh -s <sha>
set -e
SHA="$1"; R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/everprosperous/ux"
SLUG=$(grep -o '"slug": "[a-z-]*"' src/lib/ep-stripe.server.js | head -1 | sed 's/.*"slug": "\(.*\)"/\1/')
[ -n "$SLUG" ] || { echo "not an EP app"; exit 1; }
curl -fsSL "$R/public/ep-ux.js" -o public/ep-ux.js
curl -fsSL "$R/public/ep-ux-glossary.js" -o public/ep-ux-glossary.js
curl -fsSL "$R/ux-install.py" | python3 -
if curl -fsSL "$R/copy/$SLUG.json" -o /tmp/copy.json 2>/dev/null; then curl -fsSL "$R/apply_copy.py" -o /tmp/apply_copy.py && python3 /tmp/apply_copy.py /tmp/copy.json; else echo "no copy map for $SLUG"; fi
echo "EP-UX done: $SLUG"
