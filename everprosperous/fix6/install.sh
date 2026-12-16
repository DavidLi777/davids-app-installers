#!/bin/sh
# EP-LAYOUT install: usage sh install.sh <commit>
set -e
C=$1
B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/everprosperous/fix6
curl -sfL -A curl/8 $B/ep-layout.js -o /tmp/ep-layout.js
node --check /tmp/ep-layout.js
cp /tmp/ep-layout.js public/ep-layout.js
python3 - <<'PY'
import re
p="public/index.html"; s=open(p,encoding="utf-8").read()
tag='<script src="/ep-layout.js?v=4" defer></script>'
if "/ep-layout.js" in s:
    s=re.sub(r'<script src="/ep-layout\.js[^"]*"[^>]*></script>', tag, s)
else:
    i=s.rfind("</body>")
    if i<0: raise SystemExit("no body")
    s=s[:i]+tag+"\n"+s[i:]
open(p,"w",encoding="utf-8").write(s)
print("layout ok", s.count("/ep-layout.js"))
PY
