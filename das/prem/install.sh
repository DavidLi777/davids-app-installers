#!/bin/bash
# usage: bash install.sh <commit> <slug>
# Installs the Plus & Pro layer: public/prem/prem.js + pack, tiers/terms/freeNote in site.config.js and KIT_SITE.
set -e
C=$1; P=$2; cd /app 2>/dev/null || cd ~
R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/prem
mkdir -p public/prem
curl -sfL -A curl/8 $R/prem.js -o public/prem/prem.js
echo "$P" > public/prem/slug.txt
curl -sfL -A curl/8 $R/packs/$P.js -o public/prem/pack.js
curl -sfL -A curl/8 $R/packs/$P.json -o /tmp/prem-cfg.json
for L in $(python3 -c "import json;print(' '.join(json.load(open('/tmp/prem-cfg.json')).get('lib',[])))"); do curl -sfL -A curl/8 $R/packs/$L.js -o /tmp/lib.js; cat /tmp/lib.js public/prem/pack.js > /tmp/pk.js; mv /tmp/pk.js public/prem/pack.js; done
V=$(date +%s)
V=$V python3 - <<'PY'
import os,glob,re,json
cfg=json.load(open('/tmp/prem-cfg.json')); V=os.environ['V']
tag='<script src="/prem/prem.js?v=%s"></script><script src="/prem/pack.js?v=%s"></script>'%(V,V)
n=0
for f in glob.glob('public/**/*.html',recursive=True):
    s=open(f,encoding='utf-8').read(); o=s
    if 'kit/shell.js' not in s or (cfg.get('html') and not any(f.endswith(x) for x in cfg['html'])): continue
    s=re.sub(r'<script src="/prem/prem\.js[^"]*"></script><script src="/prem/pack\.js[^"]*"></script>','',s)
    m=re.search(r'<script src="/kit/shell\.js[^"]*"></script>',s)
    s=s[:m.end()]+tag+s[m.end():]
    if cfg.get('freeNote'):
        s=re.sub(r'("freeNote":\s*)"(?:[^"\\]|\\.)*"',lambda mm:mm.group(1)+json.dumps(cfg['freeNote']),s)
    if s!=o: open(f,'w',encoding='utf-8').write(s); n+=1; print('patched',f)
print('html',n)
f='src/site.config.js'; s=open(f).read()
a=s.index('export const SITE = ')+len('export const SITE = ')
SITE,b=json.JSONDecoder().raw_decode(s,a)
ids=['Core','Plus','Ultimate']
SITE['tiers']=[dict(id=ids[i],name=t['name'],blurb=t['blurb'],features=t['features']) for i,t in enumerate(cfg['tiers'])]
SITE['terms']=cfg.get('terms',['monthly','1y'])
if cfg.get('freeNote'): SITE['freeNote']=cfg['freeNote']
s=s[:a]+json.dumps(SITE,indent=2,ensure_ascii=False)+s[b:]
open(f,'w').write(s); print('site.config tiers',[t['name'] for t in SITE['tiers']],SITE['terms'])
PY
node --check public/prem/prem.js && node --check public/prem/pack.js && echo PREM_OK
