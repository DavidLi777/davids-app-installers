#!/bin/bash
# usage: ux.sh <commit>  (run from the app root) — easier-to-use layer + suite v6
set -e
C=$1; K=/tmp/epuxkit; rm -rf $K; mkdir -p $K
for f in ep-suite.js ep-ux2.js ep-gloss2.js declaude.py; do curl -sfL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/hub/ep5/$f" -o $K/$f; done
curl -sfL "https://everprosperous-invoices.base44.app/ep-ux-glossary.js?v=ux6" -o $K/g1.js
grep -q EPUX_GLOSSARY $K/g1.js
cat $K/g1.js $K/ep-gloss2.js > public/ep-ux-glossary.js
cp $K/ep-ux2.js public/ep-ux2.js; cp $K/ep-suite.js public/ep-suite.js
python3 - <<'P'
import re
p='public/index.html'; s=open(p,encoding='utf-8').read()
s=re.sub(r'/ep-suite\.js\?v=\d+','/ep-suite.js?v=7',s)
s=re.sub(r'<script src="/ep-ux-glossary\.js\?v=\d+" defer></script><script src="/ep-ux2\.js\?v=\d+" defer></script>\n?','',s)
if True:
    i=s.rfind('</body>'); assert i>0
    s=s[:i]+'<script src="/ep-ux-glossary.js?v=2" defer></script><script src="/ep-ux2.js?v=2" defer></script>\n'+s[i:]
open(p,'w',encoding='utf-8').write(s); print('ux ok')
P
python3 $K/declaude.py public | tail -1
