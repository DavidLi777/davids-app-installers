import re,sys,os
def clean(t):
    t=re.sub(r'<meta\s+name="claude:[^"]*"[^>]*>\s*','',t,flags=re.I)
    t=t.replace('window.claude','window.__epHost')
    t=re.sub(r'claudeusercontent\\\.com','previewhost\\.invalid',t)
    t=t.replace('claudeusercontent.com','previewhost.invalid').replace('claudeusercontent','previewhost')
    t=t.replace(r'claude\.ai','previewhost\\.invalid').replace('claude.ai','previewhost.invalid')
    t=t.replace('inside the Claude viewer','inside this viewer').replace(' (Claude desktop)','')
    t=re.sub(r'\bClaude desktop\b','desktop app',t)
    t=re.sub(r'(?<=[/|(])claude(?=[|)/])','previewhost',t)   # inside regex alternations like /claude|.../
    t=re.sub(r'(?<![\w.])claude\.use\b','window.__epHost.use',t)
    t=t.replace('Inside the Claude panel','Inside an embedded panel').replace('in the Claude preview','in an embedded preview').replace('Claude preview','embedded preview').replace('Claude panel','embedded panel')
    t=t.replace('private Claude cloud storage','private cloud storage')
    return t
if __name__=="__main__":
    left=0
    for root in sys.argv[1:]:
        for dp,dn,fn in os.walk(root):
            dn[:]=[d for d in dn if d not in("node_modules",".git","dist",".output",".tanstack")]
            for f in fn:
                if not re.search(r'\.(html|js|jsx|json|webmanifest|css|txt|md)$',f): continue
                p=os.path.join(dp,f)
                try: t=open(p,encoding='utf-8').read()
                except Exception: continue
                if 'claude' not in t.lower(): continue
                n=clean(t)
                if n!=t: open(p,'w',encoding='utf-8').write(n)
                for m in re.finditer(r'.{0,50}claude.{0,50}',n,re.I): left+=1; print("LEFT",p,"|",m.group(0))
    print("remaining:",left)
