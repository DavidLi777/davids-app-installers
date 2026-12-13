# usage: python3 srcname.py "<old>" "<new>"  — renames the site inside src/ (sign-in pages, checkout product name). Idempotent.
import os,re,sys
old,new=sys.argv[1],sys.argv[2]
pat=re.escape(old)+("(?!"+re.escape(new[len(old):])+")" if new.startswith(old) else "")
n=0
for root,_,fs in os.walk("src"):
    for f in fs:
        if not f.endswith((".js",".jsx",".ts",".tsx")): continue
        p=os.path.join(root,f); s=open(p,encoding="utf-8").read(); t,k=re.subn(pat,new.replace("\\","\\\\"),s)
        if k: open(p,"w",encoding="utf-8").write(t); n+=k
print("src renamed",n)
