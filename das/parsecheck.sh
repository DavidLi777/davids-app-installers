cd public 2>/dev/null || exit 0
python3 - <<'P'
import re,subprocess,glob,os
bad=[]
for f in glob.glob('*.html')+glob.glob('*/*.html'):
  s=open(f,errors='replace').read()
  for k,m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>',s,re.S)):
    attrs,code=m.group(1),m.group(2)
    if 'module' in attrs or 'json' in attrs or 'importmap' in attrs or 'text/template' in attrs or len(code.strip())<20: continue
    open('/tmp/pc.js','w').write(code)
    r=subprocess.run(['node','--check','/tmp/pc.js'],capture_output=True,text=True)
    if r.returncode: bad.append('%s#%d %s'%(f,k,(r.stderr.strip().splitlines() or [''])[-1][:140]))
for f in glob.glob('*.js')+glob.glob('*/*.js'):
  if 'vendor' in f or f.endswith('.min.js'): continue
  r=subprocess.run(['node','--check',f],capture_output=True,text=True)
  if r.returncode:
    msg=r.stderr.strip().splitlines()[-1][:140]
    if 'import' in msg or 'export' in msg: continue
    bad.append(f+' '+msg)
print('\n'.join(bad) if bad else 'PARSE_OK')
P
