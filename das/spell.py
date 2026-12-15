# Read-only spelling scan: fetch each site's page and its own scripts, find non-American spellings.
import re,sys,json,urllib.request,urllib.parse,concurrent.futures as cf
UA={'User-Agent':'curl/8'}
def get(u,cap=12_000_000):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40) as r:
            return r.read(cap).decode('utf-8','replace')
    except Exception as e: return ''
OUR=r"(?:colour|favourite|honour|neighbour|behaviour|flavour|humour|labour|harbour|odour|vapour|rumour|saviour|splendour|armour|endeavour|savour|parlour|valour|vigour|clamour|candour|ardour|fervour|tumour|rigour)"
WORDS=[
 r"\b"+OUR+r"(?:s|ed|ing|ful|fully|less|able|ite|ites|ise|ised|ful)?\b",
 r"\b(?:centre|theatre|metre|litre|kilometre|centimetre|millimetre|fibre|calibre|lustre|sombre|spectre|meagre|sabre|manoeuvre)s?d?\b",
 r"\b(?:licence|defence|offence|pretence)s?\b",
 r"\b(?:catalogue|dialogue|analogue|monologue|prologue|epilogue)s?\b(?!\s*box)",
 r"\b(?:travell|cancell|modell|labell|levell|fuell|signall|tunnell|counsell|marvell|channell|totall|diall|equall|jewell|quarrell|rivall|shovell|snorkell|tranquill|enroll)(?:ed|ing|er|ers)\b",
 r"\b(?:jewellery|programme|programmes|tyre|tyres|aluminium|cheque|cheques|enquiry|enquiries|enquire|whilst|amongst|learnt|spelt|dreamt|burnt|pyjamas|plough|storey|storeys|kerb|kerbs|sceptic\w*|aeroplane|artefact|artefacts|cosy|cosier|moustache|grey|greys|greyed|greyish|ageing|judgement|judgements|instalment|instalments|skilful|wilful|fulfil|fulfils|enrol|enrols|enrolment|distil|instil|mould|moulds|smoulder\w*|sulphur|paediatric\w*|haemo\w*|anaesthe\w*|oestrogen|foetus|orthopaedic\w*|encyclopaedia|mum|mums|maths|towards|draught|draughts|cheque|kerb|tonne|tonnes|lorry|lorries|petrol|nappy|nappies|queue|fortnight|holidaymakers|postcode|postcodes|mobile phone|motorway|whilst|learnt|practise|practised|practising|licenced|defenceless|neighbourhood|cookery|biscuit|biscuits|trainers|flat|car park|carpark|timetable)\b",
 r"\b(?:organis|realis|recognis|analys|apologis|customis|personalis|optimis|minimis|maximis|prioritis|summaris|categoris|synchronis|visualis|utilis|emphasis(?=e[sd]?\b|ing)|memoris|authoris|finalis|standardis|normalis|initialis|serialis|specialis|criticis|organis|characteris|familiaris|harmonis|idealis|immunis|itemis|legalis|localis|mobilis|modernis|monetis|neutralis|penalis|popularis|randomis|rationalis|stabilis|sterilis|symbolis|sympathis|theoris|tokenis|vandalis|vaporis|energis|digitis|capitalis|centralis|colonis|democratis|dramatis|economis|equalis|fertilis|fossilis|glamoris|globalis|hospitalis|hypnotis|industrialis|jeopardis|mesmeris|metabolis|moisturis|motoris|nationalis|paralys|catalys|privatis|publicis|revolutionis|sanitis|scrutinis|socialis|subsidis|terroris|trivialis|urbanis|westernis|womanis|agonis|baptis|brutalis|cauteris|fantasis|galvanis|homogenis|magnetis|pasteuris|patronis|pulveris|tantalis|terroris|traumatis|tyrannis|vitalis|vocalis|winteris|accessoris|anonymis|annualis|antagonis|atomis|cannibalis|carbonis|demonis|dehumanis|desensitis|deodoris|evangelis|externalis|formalis|generalis|humanis|internalis|ionis|lionis|materialis|maximis|miniaturis|neutralis|optimis|oxidis|polaris|prioritis|recognis|regularis|reorganis|romanticis|sensitis|stigmatis|summaris|systematis|unrecognis|uncategoris|unorganis|unauthoris|reorganis|recolouris|colouris|personalis|visualis|customis|optimis)(?:e|es|ed|ing|ation|ations|er|ers|able)\b",
]
RX=re.compile("|".join(WORDS),re.I)
# words that are fine / proper nouns in context
SKIP=re.compile(r"\b(?:flat|trainers|timetable|queue|mobile phone|biscuit|biscuits|towards|petrol|car park|carpark|tonne|tonnes|maths|mum|mums|fortnight|cookery|draught|draughts)\b",re.I)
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
json.dump(res,open('spell.json','w'))
for o in res: print(o['group'],o['name'],sum(v['n'] for v in o['hits'].values()),sum(v['prose'] for v in o['hits'].values()),o.get('error',''))
