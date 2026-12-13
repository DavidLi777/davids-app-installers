#!/bin/bash
# Round-3 upgrade for a newer EverProsperous site: 74-tool partner catalog + ease-of-use layer 3.
set -e
C=$1; R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5
cd "${2:-.}"
curl -sfL $R/ep-ux3.js -o public/ep-ux3.js
curl -sfL $R/portal74.py -o /tmp/portal74.py
curl -sf -A curl/8 https://everprosperous-business-studios.base44.app/ep/ep-aff-content-74.js -o /tmp/c74.js
grep -q '"version": 74' /tmp/c74.js && [ $(wc -c </tmp/c74.js) -gt 120000 ] || { echo "BAD catalog"; exit 1; }
[ -f public/ep-partner.html ] || { echo "NO portal"; exit 1; }
cp /tmp/c74.js public/ep-aff-content.js
python3 /tmp/portal74.py public/ep-partner.html
python3 - <<'P'
import re
def tag(p, extra):
    h=open(p,encoding='utf-8').read()
    for src,t in extra:
        if src not in h:
            k=h.rfind('</body>'); h=h[:k]+t+h[k:]
    open(p,'w',encoding='utf-8').write(h)
tag('public/index.html',[('/ep-ux3.js','<script src="/ep-ux3.js?v=1" defer></script>')])
tag('public/ep-partner.html',[('/ep-ux3.js','<script src="/ep-ux3.js?v=1" defer></script>')])
h=open('public/ep-partner.html',encoding='utf-8').read()
h=re.sub(r'<script src="/ep-aff-content\.js(\?v=\d+)?"','<script src="/ep-aff-content.js?v=74"',h)
open('public/ep-partner.html','w',encoding='utf-8').write(h)
print('tags ok')
P
node --check public/ep-ux3.js
python3 -c "
import re;h=open('public/ep-partner.html').read()
for i,s in enumerate(re.findall(r'<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>',h)): open('/tmp/psc%d.js'%i,'w').write(s)"
for f in /tmp/psc*.js; do node --check $f; done; rm -f /tmp/psc*.js
echo "U3 OK $(grep -c 'ep-ux3.js' public/index.html) $(grep -c 'EP-PORTAL74' public/ep-partner.html)"
