import re,html,sys,urllib.request
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=25) as r: return r.read().decode('utf-8','replace')
    except Exception as e: return ""
def txt(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def brand(h):
    h=re.sub(r'<(script|style|noscript|template)[\s\S]*?</\1>','',h,flags=re.I)
    m=re.search(r'<header[\s\S]*?</header>',h,re.I)
    hd=m.group(0) if m else h[:20000]
    # first block (a/div) that holds a logo (img/svg) and text
    for bm in re.finditer(r'<(a|div|span)\b[^>]*>((?:(?!</?\1\b)[\s\S]){0,1500}?(?:<img|<svg)[\s\S]{0,2500}?)</\1>',hd,re.I):
        t=txt(bm.group(2))
        if 3<len(t)<140: return t
    t=txt(hd); return t[:110]
for line in sys.stdin:
    n,u=line.split()
    p=get(u+"/?v=names")
    title=re.search(r'<title>([^<]*)',p); title=html.unescape(title.group(1)).strip() if title else ""
    print(f"{n}\t{brand(p) if p else 'NO RESPONSE'}\t{title}")
