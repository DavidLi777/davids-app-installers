#!/bin/bash
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/k76
mkdir -p /tmp/k76 && cd /tmp/k76
for f in i76.py ep-icons.js ep-devicons.js ep-icon.server.js ep-icon.route.js EpSiteIcon.jsonc; do curl -sfL -A curl/8 "$B/$f" -o $f; done
curl -sfL -A curl/8 "https://everprosperous-business-studios.base44.app/ep/ep-gift.js?v=$C" -o ep-gift.js
grep -q "window.EPGIFT" ep-gift.js
cd - >/dev/null
python3 /tmp/k76/i76.py /tmp/k76
node --check public/ep-pay.js && node --check public/ep-gift.js && node --check public/ep-icons.js && node --check public/ep-devicons.js
node --input-type=module --check < src/lib/ep-stripe.server.js && node --input-type=module --check < src/lib/ep-icon.server.js
python3 - <<'PY'
import re,subprocess
s=open('public/index.html').read();bad=0
for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
    open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode: bad+=1;print('SYNTAX',r.stderr[:200])
print('INLINE OK' if not bad else 'INLINE BAD')
PY
grep -c "EP-GUEST-DONATE" src/lib/ep-stripe.server.js
