# No-refund policy: rewrite refund sections and money-back claims. Prints what changed and what it could not handle.
import re,glob,os
os.chdir('/app') if os.path.exists('/app') else None
NEW=[
 "All sales are final. Memberships, subscriptions, upgrades, gift purchases and donations are non-refundable, including any unused part of a billing period.",
 "You can cancel a membership at any time from your account to stop future renewals. You keep access until the end of the period you have already paid for.",
 "Purchases made in Google Play or the Apple App Store are handled by that store under its own refund rules.",
 "Nothing in this policy limits any right to a refund or cancellation that you have under the consumer law where you live.",
 "Referral rewards (account credit or extra days) have no cash value.",
]
changed=[]
f='src/routes/legal.jsx'
if os.path.exists(f):
    s=open(f).read(); o=s
    s=re.sub(r'(\["refunds", "Refund policy", \[)(.*?)(\n\s*\]\],)', lambda m: m.group(1)+''.join('\n    '+__import__('json').dumps(x)+',' for x in NEW)+m.group(3), s, count=1, flags=re.S)
    if s!=o: open(f,'w').write(s); changed.append(f)
# money-back / refund promises elsewhere
PAT=[(r'\b30-day money-back guarantee\b','all sales are final'),(r'\bmoney-back guarantee\b','no-refund policy'),(r'[Ff]ull refund within (\d+) days','no refunds (all sales are final)'),(r'[Rr]efundable within \d+ days','non-refundable')]
for g in glob.glob('src/**/*.js*',recursive=True)+glob.glob('public/**/*.html',recursive=True)+glob.glob('public/**/*.js',recursive=True):
    if 'node_modules' in g or g.endswith('legal.jsx') or 'noai' in g: continue
    try: s=open(g,encoding='utf-8').read()
    except Exception: continue
    o=s
    for a,b in PAT: s=re.sub(a,b,s)
    if s!=o: open(g,'w',encoding='utf-8').write(s); changed.append(g)
CH=r"(?:[^.<>!?`'\"]|(?<=[A-Za-z])'(?=[A-Za-z]))"
SENT=re.compile(CH+r"{0,240}?(?:can be refunded|refunded within|full refund|money-back|request a refund|get a refund|eligible for a refund|refunded if|refunded on request|ask for a refund|refund it in full|refund you|we will refund|we.ll refund)"+CH+r"{0,240}\.",re.I)
REP='All sales are final, except where the law requires otherwise.'
for g in glob.glob('src/**/*.js*',recursive=True)+glob.glob('public/**/*.html',recursive=True)+glob.glob('public/**/*.js',recursive=True):
    if 'node_modules' in g or 'noai' in g or g.endswith('legal.jsx'): continue
    try: s=open(g,encoding='utf-8').read()
    except Exception: continue
    o=s; s=SENT.sub(lambda m:(' ' if m.group(0)[:1].isspace() else '')+REP,s)
    while REP+' '+REP in s: s=s.replace(REP+' '+REP,REP)
    if s!=o: open(g,'w',encoding='utf-8').write(s); changed.append(g)
print('changed',changed)
left=[]
for g in glob.glob('src/**/*.js*',recursive=True)+glob.glob('public/**/*.html',recursive=True)+glob.glob('public/**/*.js',recursive=True):
    if 'node_modules' in g or 'noai' in g: continue
    s=open(g,encoding='utf-8',errors='ignore').read()
    for m in re.finditer(r'(?i)refund',s):
        ctx=s[max(0,m.start()-80):m.end()+60].replace('\n',' ')
        if re.search(r'(?i)full refund|refund within|get a refund|request a refund|money.back|refunded if|can be refunded|eligible for a refund|ask for a refund|refund it in full|we will refund',ctx): left.append(g+': '+ctx)
for l in left[:8]: print('LEFT',l[:220])
