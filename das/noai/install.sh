#!/bin/bash
# usage: CFG='{"hide":"#x"}' bash install.sh <commit>
set -e
C=$1; cd /app 2>/dev/null || cd ~
curl -sfL -A curl/8 "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai/noai.js" -o public/noai.js
CFG=${CFG:-'{}'} python3 - <<'PY'
import os,glob,re
cfg=os.environ['CFG']
tag='<script id="noai-cfg">window.NOAI_CFG='+cfg+'</script><script src="/noai.js?v=%s"></script>'%os.environ.get('V','1')
n=0
for f in glob.glob('public/**/*.html',recursive=True):
    if 'node_modules' in f or f.endswith('offline.html'): continue
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<script id="noai-cfg">.*?</script><script src="/noai\.js[^"]*"></script>','',s,flags=re.S)
    if '<head>' in s: s=s.replace('<head>','<head>'+tag,1)
    elif re.search(r'<head[^>]*>',s): s=re.sub(r'(<head[^>]*>)',lambda m:m.group(1)+tag,s,count=1)
    else: continue
    open(f,'w',encoding='utf-8').write(s); n+=1; print('patched',f)
print('files',n)
PY
