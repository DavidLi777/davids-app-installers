#!/bin/bash
# EP-PRICE76 runner: apply prices + donations, then syntax-check
set -e
C=$1
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/price.py -o /tmp/price.py
if grep -q "EP-PRICE76" src/lib/ep-stripe.server.js; then echo "ALREADY"; exit 0; fi
python3 /tmp/price.py apply
node --check src/lib/ep-stripe.server.js
python3 - <<'PY'
import re,subprocess,os
s=open('public/index.html').read()
bad=0
for i,m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="(?:application/ld\+json|application/json|text/template)")[^>]*>(.*?)</script>',s,re.S)):
    open('/tmp/s.js','w').write(m.group(1))
    r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode: bad+=1; print('SYNTAX', i, r.stderr[:300])
print('INLINE OK' if not bad else 'INLINE BAD')
PY
