#!/bin/bash
# usage: r82.sh <commit> <site_number> <content_file>
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/pitch
mkdir -p /tmp/k82 && curl -sfL -A curl/8 "$B/p82.py" -o /tmp/k82/p82.py && curl -sfL -A curl/8 "$B/$3" -o /tmp/k82/c.json
python3 /tmp/k82/p82.py /tmp/k82/c.json $2
python3 - <<'PY'
import re,subprocess
s=open('public/index.html').read();bad=0
for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
    open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode: bad+=1;print('SYNTAX',r.stderr[:200])
import json
for m in re.finditer(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',s,re.S):
    try: json.loads(m.group(1))
    except Exception as e: bad+=1;print('LDBAD',e)
print('CHECK OK' if not bad else 'CHECK BAD')
PY
