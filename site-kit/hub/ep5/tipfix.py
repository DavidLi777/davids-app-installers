import re
p='public/index.html'; s=open(p).read()
D={"5":"25","15":"50","50":"100"}
spans=[]
for m in re.finditer(r"Supporter|Backer|Sponsor",s):
    spans.append([max(0,m.start()-260),m.end()+60])
spans.sort(); mg=[]
for a in spans:
    if mg and a[0]<=mg[-1][1]: mg[-1][1]=max(mg[-1][1],a[1])
    else: mg.append(a)
n=0
for a,b in reversed(mg):
    seg=s[a:b]
    new=re.sub(r"(money\w*\(\s?)(5|15|50)(?=\s?[,)])",lambda m:m.group(1)+D[m.group(2)],seg)
    if new!=seg: n+=len(re.findall(r"money\w*\(\s?(?:5|15|50)\s?[,)]",seg)); s=s[:a]+new+s[b:]
open(p,'w').write(s)
print('TIPFIX',n, re.findall(r".{0,40}money\w*\(\s?(?:25|50|100)\s?[,)].{0,30}(?:Supporter|Backer|Sponsor)",s)[:3])
