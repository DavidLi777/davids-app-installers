#!/bin/bash
B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/das
curl -sfL -A curl/8 $B/auth/fix2.py -o /tmp/fix2.py && curl -sfL -A curl/8 $B/auth/fix3.py -o /tmp/fix3.py || { echo DLFAIL; exit 1; }
python3 /tmp/fix2.py; python3 /tmp/fix3.py
for f in public/kit/shell.js public/prem/prem.js; do [ -f $f ] && { node --check $f 2>&1 | head -2; }; done
npx eslint src/components/auth/parts.jsx 2>&1 | grep -E "error" | head -3
