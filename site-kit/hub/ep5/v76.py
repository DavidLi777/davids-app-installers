import re,json,urllib.request,concurrent.futures as cf
src=open('/tmp/price.py').read()
NEW=eval(re.search(r"NEW = (\{.*?\n\})", src, re.S).group(1))
hub=open('public/index.html').read()
urls=sorted(set(re.findall(r'https://ever-prosperous-[a-z0-9-]+\.base44\.app/?',hub)))
def get(u):
    r=urllib.request.Request(u,headers={'User-Agent':'curl/8'});return urllib.request.urlopen(r,timeout=30).read().decode('utf-8','ignore')
def chk(u):
    u=u.rstrip('/'); suf=u.split('-')[-1].split('.')[0]
    app=[a for a in NEW if a.endswith(suf)]
    if not app: return u,['no app']
    want=[x for x in NEW[app[0]] if x is not None]; p=[]
    try:
        s=get(u+'/?v76')
        m=re.search(r'EPPAY_CFG=(\{.*?\});',s); c=json.loads(m.group(1))
        got=[c['low'][2]]+([c['high'][2]] if c.get('high') else [])
        if got!=want: p.append(f'cfg {got} want {want}')
        if 'EP-PRICE76' not in s: p.append('no marker')
        if re.search(r'\$5 Coffee|\$15 Lunch',s.split('T(\'Tip jar')[0]): p.append('old tip labels')
        if not re.search(r'\$25|\[25,\s?50,\s?100\]|25,50,100',s): p.append('no $25 donation')
        pp=get(u+'/ep-partner.html?v76')
        if 'ep-aff-content.js?v=76' not in pp: p.append('partner v')
        cat=get(u+'/ep-aff-content.js?v=76')
        if not re.findall(r'"id": 16, "name": "EverProsperous Inventory".{0,400}?"price": 24',cat): p.append('catalog old')
        if 'claude' in s.lower(): p.append('claude')
    except Exception as e: p.append('ERR '+str(e)[:80])
    return u,p
with cf.ThreadPoolExecutor(8) as ex: res=list(ex.map(chk,urls))
bad=[r for r in res if r[1]]
print('checked',len(res),'problems',len(bad))
for u,p in bad: print(u,p)
