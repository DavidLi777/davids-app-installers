#!/bin/bash
# usage: bash install.sh <commit> <key>
set -e
C=$1; K=$2; cd /app 2>/dev/null || cd ~
R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai
curl -sfL -A curl/8 $R/noai.js -o public/noai.js
curl -sfL -A curl/8 $R/cfg.json -o /tmp/noai-cfg.json
K=$K python3 - <<'PY'
import os,glob,re,json
cfg=json.dumps(json.load(open('/tmp/noai-cfg.json')).get(os.environ['K'],{}),separators=(',',':'))
tag='<script id="noai-cfg">window.NOAI_CFG='+cfg+'</script><script src="/noai.js?v=5"></script>'
n=0
for f in glob.glob('public/**/*.html',recursive=True):
    if f.endswith('offline.html'): continue
    s=open(f,encoding='utf-8').read(); o=s
    s=re.sub(r'<script id="noai-cfg">.*?</script><script src="/noai\.js[^"]*"></script>','',s,flags=re.S)
    m=re.search(r'<head[^>]*>',s)
    if not m: continue
    s=s[:m.end()]+tag+s[m.end():]
    if os.environ['K']=='map': s=s.replace('cap.sample=async(msgs,o={})=>{','cap.sample=null;const __noaiAsk=async(msgs,o={})=>{')
    open(f,'w',encoding='utf-8').write(s); n+=1; print('patched',f)
print('html files',n)
if os.environ['K']=='journal':
    f='public/journal/base44-shim.js'; s=open(f).read()
    s=s.replace("if (name === 'sample') return SIGNED_IN ? sample : null;","if (name === 'sample') return null;").replace("'Sign in to sync & use AI'","'Sign in to sync'")
    open(f,'w').write(s); print('shim', "return null;" in s)
for f,path in (('src/routes/api/ai.js','/api/ai'),('src/routes/api/atlas-ask.js','/api/atlas-ask')):
    if os.environ['K'] in ('journal','map') and os.path.exists(f):
        open(f,'w').write('import { createFileRoute } from "@tanstack/react-router";\n\n// AI features are turned off on this site.\nconst off = () => Response.json({ error: "This feature is not available." }, { status: 410 });\n\nexport const Route = createFileRoute("%s")({\n  server: { handlers: { GET: off, POST: off } },\n});\n' % path); print('route off',f)
PY
grep -c 'noai.js' public/*.html public/**/*.html 2>/dev/null | head -5
