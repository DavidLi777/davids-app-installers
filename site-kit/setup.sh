#!/bin/sh
# Turns a fresh copy of the Site Kit into one site. Usage: sh setup.sh <site-key> <commit-sha> "<Site Name>"
set -e
KEY="$1"; SHA="$2"; NAME="$3"; SLUG="${4:-$1}"
R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/site-kit"
# 1. rename the kit's placeholder name everywhere in the code
grep -rlI --exclude-dir=node_modules -e "UltimaVPN" -e "ultimavpn" src public base44 2>/dev/null | while read f; do
  sed -i "s/UltimaVPN/$NAME/g; s/ultimavpn/$KEY/g" "$f"
done
# 2. this site's files
mkdir -p public/kit public/icons
curl -fsSL "$R/shell.js" -o public/kit/shell.js
curl -fsSL "$R/sites/$KEY/site.config.js" -o src/site.config.js
curl -fsSL "$R/sites/$KEY/index.html" -o public/index.html
curl -fsSL "$R/sites/$KEY/manifest.webmanifest" -o public/manifest.webmanifest
curl -fsSL "$R/sites/$KEY/favicon.ico" -o public/favicon.ico
for i in favicon-32.png apple-touch-icon.png icon-192.png icon-512.png icon-maskable-512.png; do curl -fsSL "$R/sites/$KEY/icons/$i" -o "public/icons/$i"; done
# the app's own extra files (scripts, data, images), if it has any
if curl -fsSL "$R/sites/$KEY/files.txt" -o /tmp/files.txt 2>/dev/null; then
  while read f; do [ -n "$f" ] || continue; mkdir -p "public/$(dirname "$f")"; curl -fsSL "$R/sites/$KEY/files/$f" -o "public/$f"; done < /tmp/files.txt
fi
sed -i "s/const CACHE = \"[^\"]*\"/const CACHE = \"$KEY-v1\"/" public/sw.js
sed -i "s#https://$KEY.base44.app#https://$SLUG.base44.app#g" src/site.config.js public/index.html
echo "setup done for $NAME ($KEY)"
