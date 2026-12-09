#!/bin/sh
# EverProsperous ease-of-use update (round 1 + 2). Usage (EP app root): curl $R/ux-setup.sh | sh -s <sha>
set -e
SHA="$1"; R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/everprosperous/ux"
SLUG=$(grep -o '"slug": "[a-z-]*"' src/lib/ep-stripe.server.js | head -1 | sed 's/.*"slug": "\(.*\)"/\1/')
[ -n "$SLUG" ] || { echo "not an EP app"; exit 1; }
curl -fsSL "$R/public/ep-ux.js" -o public/ep-ux.js
curl -fsSL "$R/public/ep-ux-glossary.js" -o public/ep-ux-glossary.js
curl -fsSL "$R/ux-install.py" | python3 -
curl -fsSL "$R/apply_copy.py" -o /tmp/apply_copy.py
for d in copy copy2; do
  if curl -fsSL "$R/$d/$SLUG.json" -o /tmp/copy.json 2>/dev/null; then echo "[$d]"; python3 /tmp/apply_copy.py /tmp/copy.json; fi
done
curl -fsSL "$R/fix_facts.py" | python3 -
echo "EP-UX done: $SLUG"
