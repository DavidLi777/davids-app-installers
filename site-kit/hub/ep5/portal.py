# Builds public/ep-partner.html, ep-aff.js and ep-aff-content.js from the live original (EverProsperous Invoices).
import re,sys,urllib.request
SRC="https://everprosperous-invoices.base44.app/"
def get(f):
    with urllib.request.urlopen(urllib.request.Request(SRC+f+"?v=ep5",headers={"User-Agent":"ep5"}),timeout=30) as r: return r.read().decode("utf-8")
aff=get("ep-aff.js"); con=get("ep-aff-content.js"); h=get("ep-partner.html")
assert "EPAFF" in aff and len(aff)>20000 and len(con)>60000, "bad download"
INJ=("Storage.prototype.removeItem","b44_demo_banner","__b44Consent","CONSENT_CATEGORY")
def drop(m):
    body=m.group(1)
    return "" if any(k in body for k in INJ) else m.group(0)
h=re.sub(r'<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>',drop,h)
h=re.sub(r'<script[^>]*src="/ep-ux(?:-glossary)?\.js"[^>]*>\s*</script>','',h)
h=re.sub(r'<link[^>]*favicon-branded[^>]*>','',h)
a="site=hereApp?hereApp.name:'EverProsperous Business Studios'"
assert a in h, "site-name line not found"
h=h.replace(a,"site=hereApp?hereApp.name:((function(){try{return localStorage.getItem('ep_site_name')}catch(e){return ''}})()||'EverProsperous Business Studios')")
n=len(re.findall(r'<script(?![^>]*\bsrc=)[^>]*>',h))
assert n==2, "unexpected inline scripts: %d"%n
for f,t in (("ep-aff.js",aff),("ep-aff-content.js",con),("ep-partner.html",h)): open("public/"+f,"w",encoding="utf-8").write(t)
print("portal ok", len(h), len(aff), len(con))
