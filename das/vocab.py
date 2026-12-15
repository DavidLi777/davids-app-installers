# Read-only spelling scan: fetch each site's page and its own scripts, find non-American spellings.
import re,sys,json,urllib.request,urllib.parse,concurrent.futures as cf
UA={'User-Agent':'curl/8'}
def get(u,cap=12_000_000):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40) as r:
            return r.read(cap).decode('utf-8','replace')
    except Exception as e: return ''
RX=re.compile(r"\b(?:nappy|nappies|postcode|postcodes|motorway|motorways|lorry|lorries|petrol|car park|car parks|mum|mums|maths|fortnight|fortnightly|queue|queues|queuing|trainers|biscuit|biscuits|torch|torches|timetable|timetables|rubbish|dustbin|pavement|chemist|chemists|trousers|jumper|full stop|in hospital|at the weekend|at weekends|different to|holidaymakers|mobile phone|mobile phones|flat|flats|lift|lifts|autumn|£|GP|A&E|post code|post office|sellotape|hoover|cot|pram|crisps|sweets|aubergine|courgette|coriander|rocket leaves|minced beef|mince|tin|tins|tinned|cooker|hob|grill|kitchen roll|cling film|washing-up|fringe|plaster|zebra crossing|roundabout|bonnet|boot|windscreen|number plate|gearbox|car hire|return ticket|single ticket|underground|tube|high street|shop assistant|cinema|film|films|programme|term|uni|revision|sat nav|ring me|holiday|holidays|bank holiday|petrol station|garage|cheers|brilliant|lovely|whilst|learnt|spelt|dreamt|burnt|got|towards|amongst)\b",re.I)
SKIP=re.compile(r"^$")
def text_of_html(h):
    h=re.sub(r"(?is)<style.*?</style>"," ",h)
    return h
def scan(url):
    h=get(url)
    out={'url':url,'bytes':len(h),'scripts':0,'hits':{}}
    if not h: out['error']='no response'; return out
    base=url
    srcs=re.findall(r'<script[^>]+src="([^"]+)"',h)
    srcs+=re.findall(r'<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"',h)
    host=urllib.parse.urlparse(url).netloc
    seen=set(); chunks=[('page',h)]
    queue=[urllib.parse.urljoin(base,s) for s in srcs]
    while queue and len(seen)<40:
        u=queue.pop(0)
        if u in seen or urllib.parse.urlparse(u).netloc!=host: continue
        seen.add(u); js=get(u)
        if not js: continue
        chunks.append((u.rsplit('/',1)[-1],js))
        for m in re.findall(r'["\'(/]((?:\./|/)?assets/[\w.\-]+\.js)',js)[:60]:
            queue.append(urllib.parse.urljoin(u,m if '/' in m.lstrip('./') else m))
    out['scripts']=len(chunks)-1
    for name,t in chunks:
        if name!='page' and ('node_modules' in name or 'vendor' in name): continue
        t=text_of_html(t)
        for m in RX.finditer(t):
            w=m.group(0)
            if SKIP.fullmatch(w): continue
            ctx=t[max(0,m.start()-60):m.end()+60].replace('\n',' ')
            # the run of text around the word, up to the nearest code delimiter
            a=m.start()
            while a>0 and a>m.start()-300 and t[a-1] not in '"\'`<>{};=()[]': a-=1
            b=m.end()
            while b<len(t) and b<m.end()+300 and t[b] not in '"\'`<>{};=()[]': b+=1
            seg=t[a:b]
            prose=len(seg.split())>=3 and not re.search(r'(?:^|[\s,])(?:var|let|const|function|return)\s',seg)
            k=w.lower()
            d=out['hits'].setdefault(k,{'n':0,'prose':0,'ex':[]})
            d['n']+=1
            if prose:
                d['prose']+=1
                if len(d['ex'])<2: d['ex'].append((name,seg.strip()[:160]))
    return out
rows=[l.rstrip('\n').split('\t') for l in open(sys.argv[1]) if l.strip()]
with cf.ThreadPoolExecutor(8) as ex:
    res=list(ex.map(lambda r: scan(r[2]),rows))
for r,o in zip(rows,res):
    o['group'],o['name']=r[0],r[1]
json.dump(res,open('vocab.json','w'))
for o in res: print(o['group'],o['name'],sum(v['n'] for v in o['hits'].values()),sum(v['prose'] for v in o['hits'].values()),o.get('error',''))
