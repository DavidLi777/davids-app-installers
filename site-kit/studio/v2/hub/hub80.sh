#!/bin/bash
set -e
C=$1; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/studio
rm -rf /tmp/sk4 && mkdir -p /tmp/sk4 && cd /tmp/sk4
for f in build3.py app3.tpl.js page3.tpl.html i76.py gather.py; do curl -sfL -A curl/8 $B/$f -o $f; done
for f in ep-icons.js uniq.json; do curl -sfL -A curl/8 $B/v2/$f -o $f; done
cd /app
if [ ! -f /tmp/studio/sites.json ]; then
python3 - <<'PY' > /tmp/epsites.json
import re,json
s=open('public/index.html').read()
EP={}
i=s.find('const EPURL='); j=s.find('};',i); EP.update(json.loads(s[i+len('const EPURL='):j+1]))
k=s.find('Object.assign(EPURL,',j); l=s.find('});',k); EP.update(json.loads(s[k+len('Object.assign(EPURL,'):l+1]))
names={}
for m in re.finditer(r"mk\((\d+),'((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)','(\w+)'",s): names[int(m.group(1))]=(m.group(2).replace("\\'","'"),)
for m in re.finditer(r'\[(\d+), "(EverProsperous[^"]*)", "([^"]*)", "(\w+)"',s): names.setdefault(int(m.group(1)),(m.group(2),))
print(json.dumps([{'id':k,'name':names.get(k,('?',))[0],'tag':'','cat':'','url':EP.get(str(k),'').replace('.everprosperouscompany.com','.base44.app')} for k in sorted(set(list(names)+[int(x) for x in EP]))]))
PY
mkdir -p /tmp/studio; timeout 280 python3 /tmp/sk4/gather.py /tmp/epsites.json /tmp/studio
fi
rm -rf /tmp/stout4
python3 /tmp/sk4/build3.py /tmp/sk4 /tmp/studio/sites.json /tmp/studio /tmp/stout4 | tail -1
curl -sfL -A curl/8 https://everprosperous-business-studios.base44.app/share/icon.png -o /tmp/stout4/live/0.png
python3 - <<'PY'
p='/tmp/stout4/index.html';s=open(p).read()
o='{"id":"ep0","b":3,';i=s.find(o);j=s.find('"sp":null',i)
if 0<j-i<400: s=s[:j]+'"sp":["#2563EB","#B91C1C","#0F172A","#EFF6FF"]'+s[j+9:]
open(p,'w').write(s)
import re,subprocess
m=re.search(r'<script>(.*)</script>',s,re.S);open('/tmp/a.js','w').write(m.group(1));r=subprocess.run(['node','--check','/tmp/a.js'],capture_output=True,text=True);print('STUDIO syntax',r.returncode,r.stderr[:300])
print('REQ' , s.count('const REQ='), 'claude' in s.lower())
PY
rm -rf public/ep/studio && mkdir -p public/ep/studio && cp -r /tmp/stout4/* public/ep/studio/
