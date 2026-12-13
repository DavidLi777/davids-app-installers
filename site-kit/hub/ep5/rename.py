# usage: python3 rename.py "<new website name>" ["<old brand to replace everywhere>"] [recv]
import re,sys,os,json
NEW=sys.argv[1]; OLD=sys.argv[2] if len(sys.argv)>2 and sys.argv[2] not in ("","-") else ""; RECV="recv" in sys.argv[3:]
NEWH=NEW.replace("&","&amp;"); n={}
def cnt(k,v=1): n[k]=n.get(k,0)+v
p='public/index.html'; s=open(p,encoding='utf-8').read(); s0=s
if OLD:
    oldh=OLD.replace("&","&amp;")
    k=s.count(OLD)+ (s.count(oldh) if oldh!=OLD else 0); s=s.replace(OLD,NEW)
    if oldh!=OLD: s=s.replace(oldh,NEWH)
    cnt('old-brand',k)
    short=OLD.split(' ',1)[1]; long_=NEW.split(' ',1)[1]
    s,c=re.subn(r'(EverProsperous\s*<span[^>]*>)\s*'+re.escape(short)+r'\s*(</span>)',r'\g<1>'+long_.replace('\\','')+r'\2',s); cnt('split-brand',c)
s,c=re.subn(r'<title>[^<]*</title>','<title>'+NEWH+'</title>',s,count=1); cnt('title',c)
s,c=re.subn(r'(<meta\s+(?:property|name)="(?:og:title|twitter:title|application-name|apple-mobile-web-app-title)"\s+content=")[^"]*(")',r'\g<1>'+NEWH.replace('\\','\\\\')+r'\2',s); cnt('meta',c)
for cfg in ('EPPAY_CFG','EPINST_CFG','UX_CFG'):
    s,c=re.subn(r'('+cfg+r'\s*=\s*(?:window\.'+cfg+r'\s*\|\|\s*)?\{\s*"?name"?\s*:\s*)(["\'])[^"\']*\2',lambda m:m.group(1)+m.group(2)+NEW.replace(m.group(2),'')+m.group(2),s); cnt(cfg,c)
if RECV:
    s,c=re.subn(r'<b>EverProsperous</b>\s*<span class="pill badge-sub">Receiving &amp; Shipment Audit</span>','<b>EverProsperous Receiving &amp; Shipment Audit</b>',s); cnt('recv-heading',c)
s=re.sub(r'/ep-suite\.js\?v=\d+','/ep-suite.js?v=8',s)
open(p,'w',encoding='utf-8').write(s)
for mp in ('public/manifest.json','public/manifest.webmanifest'):
    if os.path.isfile(mp):
        try:
            j=json.load(open(mp,encoding='utf-8')); j['name']=NEW; json.dump(j,open(mp,'w',encoding='utf-8'),ensure_ascii=False,indent=2); cnt('manifest')
        except Exception as e: print('manifest skip',mp,e)
print('renamed ->',NEW,n)
