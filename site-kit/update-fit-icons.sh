#!/bin/sh
# Brings a Site Kit app up to date: any-screen layout (shell.js v4) + 20-icon picker. Usage: sh update-fit-icons.sh <sha>
set -e
R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/site-kit"
mkdir -p public/kit
curl -fsSL "$R/shell.js" -o public/kit/shell.js
for f in public/index.html; do
  [ -f "$f" ] || continue
  sed -i 's#/kit/shell.js?v=[0-9]*#/kit/shell.js?v=4#g' "$f"
  # one permissive viewport: no zoom lock, safe areas, keyboard-aware
  sed -i -E 's#<meta name="viewport"[^>]*>#<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">#g' "$f"
  grep -q 'name="viewport"' "$f" || sed -i -E '0,/<head[^>]*>/s##&\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">#' "$f"
  awk 'BEGIN{n=0} /<meta name="viewport"/{n++; if(n>1) next} {print}' "$f" > /tmp/ix && cat /tmp/ix > "$f"
  echo "viewport tags: $(grep -c 'name=\"viewport\"' $f), shell: $(grep -o 'shell.js?v=[0-9]*' $f)"
done
[ -f src/routes/developer.jsx ] && { curl -fsSL "$R/patch-icons.sh" -o /tmp/pi.sh && sh /tmp/pi.sh "$1"; }
npx vite build >/tmp/b.log 2>&1 && echo BUILD OK || { tail -15 /tmp/b.log; exit 1; }
