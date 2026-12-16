import re,subprocess,glob,os
os.chdir('/app')
for f in glob.glob('public/**/*.html',recursive=True)+glob.glob('public/**/*.js',recursive=True):
    s=open(f,encoding='utf-8',errors='ignore').read()
    if 'All sales are final, except where the law requires otherwise.' not in s: continue
    if f.endswith('.js'):
        r=subprocess.run(['node','--check',f],capture_output=True,text=True); print(f,'OK' if not r.returncode else 'BROKEN '+r.stderr[:200])
    else:
        for i,c in enumerate(re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>',s,flags=re.S)):
            if 'All sales are final' not in c: continue
            open('/tmp/c.js','w').write(c); r=subprocess.run(['node','--check','/tmp/c.js'],capture_output=True,text=True); print(f,i,'OK' if not r.returncode else 'BROKEN '+r.stderr[:300])
    for m in re.finditer('All sales are final, except where the law requires otherwise.',s): print('   ctx:',s[max(0,m.start()-140):m.end()+20].replace('\n',' '))
