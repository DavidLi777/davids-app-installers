#!/bin/bash
# Round-4 upgrade for a newer EverProsperous site: posters & signs, find-anything index, 2 new partner docs,
# renamed tools in the catalog, and the any-size / any-orientation layer.
set -e
C=$1; R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5
cd "${2:-.}"
[ -f public/ep-partner.html ] || { echo "NO portal"; exit 1; }
grep -q EP-PORTAL74 public/ep-partner.html || { echo "NO portal74"; exit 1; }
curl -sfL $R/ep-ux3.js -o public/ep-ux3.js
curl -sfL $R/portal75.py -o /tmp/portal75.py
curl -sf -A curl/8 "https://everprosperous-business-studios.base44.app/ep/ep-aff-content-74.js?cb=$RANDOM" -o /tmp/c74.js
grep -q '"quickstart"' /tmp/c74.js && grep -q 'EverProsperous Shift Checklists' /tmp/c74.js || { echo "BAD catalog"; exit 1; }
cp /tmp/c74.js public/ep-aff-content.js
python3 /tmp/portal75.py public/ep-partner.html
python3 - <<'P'
import re
for p in ('public/index.html','public/ep-partner.html'):
    h=open(p,encoding='utf-8').read()
    h=h.replace('/ep-ux3.js?v=1"','/ep-ux3.js?v=2"')
    if p.endswith('partner.html'): h=re.sub(r'/ep-aff-content\.js\?v=\d+"','/ep-aff-content.js?v=75"',h)
    open(p,'w',encoding='utf-8').write(h)
P
node --check public/ep-ux3.js
python3 -c "
import re;h=open('public/ep-partner.html').read()
for i,s in enumerate(re.findall(r'<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>',h)): open('/tmp/psc%d.js'%i,'w').write(s)"
for f in /tmp/psc*.js; do node --check $f; done; rm -f /tmp/psc*.js
echo "U4 OK $(grep -c 'ep-ux3.js?v=2' public/index.html) $(grep -c 'EP-PORTAL75' public/ep-partner.html) $(grep -c 'ep-aff-content.js?v=75' public/ep-partner.html)"
