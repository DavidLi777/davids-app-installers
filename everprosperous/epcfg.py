import json
s=open('public/index.html').read()
i=s.find('"plans": {"pro"')
depth=0;j=i
while j>0:
  j-=1
  if s[j]=='}': depth+=1
  elif s[j]=='{':
    if depth==0: break
    depth-=1
o,_=json.JSONDecoder().raw_decode(s[j:])
print(json.dumps({k:o.get(k) for k in ('name','tagline','headline','value','plans','key')},ensure_ascii=False))
