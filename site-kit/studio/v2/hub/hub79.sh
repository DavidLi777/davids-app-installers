#!/bin/bash
# Hub: rebuild the Icon Studio (blue theme, unique icons), add EP-HUBPLUS features, American spelling.
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/studio
rm -rf /tmp/sk3 && mkdir -p /tmp/sk3 && cd /tmp/sk3
for f in build2.py app2.tpl.js page2.tpl.html i76.py gather.py; do curl -sfL -A curl/8 $B/$f -o $f; done
for f in ep-icons.js uniq.json; do curl -sfL -A curl/8 $B/v2/$f -o $f; done
for f in hubplus.py; do curl -sfL -A curl/8 $B/v2/hub/$f -o $f; done
curl -sfL -A curl/8 $B/v2/site/amspell.py -o amspell.py
cd /app
python3 - <<'PY' > /tmp/epsites.json
import re,json
s=open('public/index.html').read()
EP={}
i=s.find('const EPURL='); j=s.find('};',i); EP.update(json.loads(s[i+len('const EPURL='):j+1]))
k=s.find('Object.assign(EPURL,',j); l=s.find('});',k); EP.update(json.loads(s[k+len('Object.assign(EPURL,'):l+1]))
names={}
for m in re.finditer(r"mk\((\d+),'((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)','(\w+)'",s): names[int(m.group(1))]=(m.group(2).replace("\\'","'"),m.group(3).replace("\\'","'"),m.group(4))
for m in re.finditer(r'\[(\d+), "(EverProsperous[^"]*)", "([^"]*)", "(\w+)"',s): names.setdefault(int(m.group(1)),(m.group(2),m.group(3),m.group(4)))
print(json.dumps([{'id':k,'name':names.get(k,('?','?','?'))[0],'tag':'','cat':'','url':EP.get(str(k),'').replace('.everprosperouscompany.com','.base44.app')} for k in sorted(set(list(names)+[int(x) for x in EP]))]))
PY
rm -rf /tmp/studio /tmp/stout3; mkdir -p /tmp/studio
timeout 280 python3 /tmp/sk3/gather.py /tmp/epsites.json /tmp/studio
python3 /tmp/sk3/build2.py /tmp/sk3 /tmp/studio/sites.json /tmp/studio /tmp/stout3 | tail -2
curl -sfL -A curl/8 https://everprosperous-business-studios.base44.app/share/icon.png -o /tmp/stout3/live/0.png
python3 - <<'PY'
p='/tmp/stout3/index.html';s=open(p).read()
o='{"id":"ep0","b":3,';i=s.find(o);j=s.find('"sp":null',i)
if 0<j-i<400: s=s[:j]+'"sp":["#2563EB","#B91C1C","#0F172A","#EFF6FF"]'+s[j+9:]
open(p,'w').write(s)
PY
rm -rf public/ep/studio && mkdir -p public/ep/studio && cp -r /tmp/stout3/* public/ep/studio/
python3 /tmp/sk3/hubplus.py
python3 /tmp/sk3/amspell.py public/index.html public/*.js public/ep/*.js public/ep/studio/index.html | grep -v " 0$" || true
python3 - <<'PY'
import re,subprocess
for p in ['public/index.html','public/ep/studio/index.html']:
    s=open(p).read();bad=0
    for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>',s,re.S):
        open('/tmp/s.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
        if r.returncode: bad+=1;print('SYNTAX',p,r.stderr[:300])
    print(p,'INLINE OK' if not bad else 'INLINE BAD')
PY
for f in public/*.js public/ep/*.js; do node --check $f >/dev/null 2>&1 || echo "JSBAD $f"; done
grep -c "EP-HUBPLUS" public/index.html
