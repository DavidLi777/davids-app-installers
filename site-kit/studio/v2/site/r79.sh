#!/bin/bash
# usage: r78.sh <commit> <site_id> <newer|orig>
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/studio/v2/site
mkdir -p /tmp/k78 && cd /tmp/k78
for f in i78.py ep-icon.server.js ep-icon.route.js EpSiteIcon.jsonc ep-icons.js uniq.json amspell.py; do curl -sfL -A curl/8 "$B/$f" -o $f; done
cd - >/dev/null
python3 /tmp/k78/i78.py /tmp/k78 $2 $3
python3 /tmp/k78/amspell.py public/*.html public/*.js public/ep/*.js 2>/dev/null | grep -v " 0$" || true
for f in public/*.js; do node --check $f >/dev/null 2>&1 || echo "JSBAD $f"; done
node --input-type=module --check < src/lib/ep-icon.server.js
[ "$3" = newer ] && node --check public/ep-icons.js
python3 - <<'PY'
import re,subprocess
s=open('public/index.html').read();bad=0
for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
    open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode: bad+=1;print('SYNTAX',r.stderr[:200])
print('INLINE OK' if not bad else 'INLINE BAD')
PY
git log --oneline | head -1
