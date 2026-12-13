#!/bin/bash
# Round-4 touch-up: jump-to-section scroll on the partner page, and phones get their screen back from very tall sticky headers.
set -e
C=$1; R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5
cd "${2:-.}"
curl -sfL $R/ep-ux3.js -o public/ep-ux3.js
curl -sfL $R/u5fix.py -o /tmp/u5fix.py && python3 /tmp/u5fix.py
node --check public/ep-ux3.js
python3 -c "
import re;h=open('public/ep-partner.html').read()
for i,s in enumerate(re.findall(r'<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>',h)): open('/tmp/psc%d.js'%i,'w').write(s)"
for f in /tmp/psc*.js; do node --check $f; done; rm -f /tmp/psc*.js
echo "U5 OK $(grep -c 'ep-ux3.js?v=3' public/index.html) $(grep -c 'setTimeout(jump,800)' public/ep-partner.html)"
