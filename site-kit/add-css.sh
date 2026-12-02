#!/bin/sh
# Appends the any-screen rules to the Site Kit stylesheet once. Usage: sh add-css.sh <sha>
set -e
F=src/site2/site.css
sed -i "/---- Any screen, any orientation (Site Kit) ----/,\$d" $F
curl -fsSL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/site-kit/any-screen.css" >> $F
grep -c "Any screen, any orientation" $F
npx vite build >/tmp/b.log 2>&1 && echo BUILD OK || { tail -15 /tmp/b.log; exit 1; }
