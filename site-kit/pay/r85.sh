#!/bin/bash
# usage: r85.sh <commit> <site_number>
set -e
C=$1; N=$2; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/pay
mkdir -p /tmp/k85 && for f in t85.py route85.py; do curl -sfL -A curl/8 "$B/$f" -o /tmp/k85/$f; done
F=""; for f in public/index.html public/ep-aff.js public/ep-aff-content.js public/ep-suite.js public/ep-partner.html; do [ -f $f ] && F="$F $f"; done
python3 /tmp/k85/t85.py $F | grep -c changed | sed 's/^/files changed: /'
[ "$N" -ge 51 ] && python3 /tmp/k85/route85.py
for f in public/ep-aff.js public/ep-aff-content.js public/ep-suite.js; do [ -f $f ] && { node --check $f >/dev/null 2>&1 || echo "JSBAD $f"; }; done
python3 - <<'PY'
import re,subprocess,os
bad=0
for f in ['public/index.html','public/ep-partner.html']:
    if not os.path.exists(f): continue
    s=open(f).read()
    for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
        open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
        if r.returncode: bad+=1;print('SYNTAX',f,r.stderr[:200])
print('CHECK OK' if not bad else 'CHECK BAD')
PY
grep -c "Twelve-Month Commission Term" public/ep-aff-content.js 2>/dev/null | sed 's/^/term clause: /' || true
