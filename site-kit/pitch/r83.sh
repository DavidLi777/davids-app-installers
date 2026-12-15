#!/bin/bash
# usage: r83.sh <commit> <site_number> <newer|orig>
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/pitch
mkdir -p /tmp/k83 && cd /tmp/k83 && for f in p82.py content.json s83.py; do curl -sfL -A curl/8 "$B/$f" -o $f; done; cd - >/dev/null
if python3 -c "import json,sys;sys.exit(0 if sys.argv[1] in json.load(open('/tmp/k83/content.json')) else 1)" $2; then python3 /tmp/k83/p82.py /tmp/k83/content.json $2; fi
[ "$3" = newer ] && python3 /tmp/k83/s83.py
[ -f src/lib/ep-aff.server.js ] && node --input-type=module --check < src/lib/ep-aff.server.js && echo SRVOK
for f in src/routes/api/health.js src/routes/api/config.js; do [ -f $f ] && node --input-type=module --check < $f; done
python3 - <<'PY'
import re,subprocess
s=open('public/index.html').read();bad=0
for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
    open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode: bad+=1;print('SYNTAX',r.stderr[:200])
print('CHECK OK' if not bad else 'CHECK BAD')
PY
