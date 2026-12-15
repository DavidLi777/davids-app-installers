import re,sys,html,json,urllib.request
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"curl/8"}),timeout=40).read().decode('utf-8','ignore')
    except Exception as e: return ""
lo,hi=int(sys.argv[1]),int(sys.argv[2])
for l in open('all74.txt'):
    n,u=l.split();n=int(n)
    if not lo<=n<=hi: continue
    s=get(u+'/')
    title=(re.search(r'<title>(.*?)</title>',s,re.S) or [0,''])[1]
    desc=(re.search(r'<meta name="description" content="([^"]*)"',s) or re.search(r'content="([^"]*)" name="description"',s) or [0,''])[1]
    hs=[]
    for m in re.finditer(r'<h[123][^>]*>(.*?)</h[123]>',s,re.S):
        t=html.unescape(re.sub(r'<[^>]+>|\$\{[^}]*\}','',m.group(1))).strip()
        t=re.sub(r'\s+',' ',t)
        if t and t not in hs and len(t)<110: hs.append(t)
    low=s.lower()
    free=[]
    for k in ['free plan','free forever','$0','start free','free tier','no credit card','try it free','free to use','100% free','free version','basic (free)','free</']:
        if k in low: free.append(k)
    flags={'hdr':bool(re.search(r'<header\b',s)),'ftr':bool(re.search(r'<footer\b',s)),'how':'how it works' in low or 'three steps' in low or '3 steps' in low,'faq':'frequently asked' in low or 'questions' in low and 'faq' in low,'calc':bool(re.search(r'how much|see how much|save you',low)),'pricingId':bool(re.search(r'id="(pricing|plans)"',s)),'len':len(s)}
    print(json.dumps({'n':n,'t':html.unescape(title)[:80],'d':html.unescape(desc)[:200],'h':' | '.join(hs[:22])[:700],'free':free,'f':flags},ensure_ascii=False))
