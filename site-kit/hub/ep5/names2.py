import re,sys,urllib.request
from bs4 import BeautifulSoup
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=25) as r: return r.read().decode('utf-8','replace')
    except Exception: return ""
def lines(el):
    t=el.get_text("\n"); return [re.sub(r'\s+',' ',x).strip() for x in t.split("\n") if x.strip()]
def brand(h):
    s=BeautifulSoup(h,"html.parser")
    for x in s(["script","style","noscript","template"]): x.decompose()
    hd=s.find("header") or s.find(class_=re.compile(r'(top|app|site)-?bar|navbar|topnav|hdr',re.I))
    if not hd: return ""
    for ic in hd.find_all(["img","svg"]):
        if ic.find_parent("button"): continue
        el=ic.parent
        for _ in range(4):
            if el is None: break
            L=lines(el); txt=" ".join(L)
            if L and len(txt)<170: return " | ".join(L[:3])
            el=el.parent
    return ""
for line in sys.stdin:
    n,u=line.split()
    p=get(u+"/?v=names2")
    print(f"{n}\t{brand(p) if p else 'NO RESPONSE'}")
