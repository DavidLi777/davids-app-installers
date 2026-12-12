#!/usr/bin/env python3
"""Turn a remix of EverProsperous Invoices into one of the new sites. Run from /app: setup_site.py <bundle dir> <slug> <appId>"""
import json, os, re, shutil, sys
B, slug, app_id = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, B)
from sites import SITES
d = next(x for x in SITES if x["slug"] == slug)
src = os.path.join(B, "sites", slug, "public")
for root, _, files in os.walk(src):
    for f in files:
        rel = os.path.relpath(os.path.join(root, f), src)
        os.makedirs(os.path.dirname(os.path.join("public", rel)) or "public", exist_ok=True)
        shutil.copy(os.path.join(root, f), os.path.join("public", rel))
for f in ("public/ep-ux.js", "public/ep-ux-glossary.js"):
    if os.path.exists(f): os.remove(f)
host = f"everprosperous-{slug}.everprosperouscompany.com"
EP = {"app": "ep2-" + slug, "slug": slug, "name": "EverProsperous " + d["short"], "appId": app_id,
      "canonical": "https://" + host, "hosts": [host] + sys.argv[4:],
      "product": "prod_ep_" + slug.replace("-", "_"), "donationProduct": "prod_ep_" + slug.replace("-", "_") + "_donations",
      "tiers": {"pro": {"name": d["low"][1], "price": d["low"][2]}, "biz": {"name": d["high"][1], "price": d["high"][2]}}}
p = "src/lib/ep-stripe.server.js"
s = open(p).read()
s2 = re.sub(r"export const EP = \{[\s\S]*?\n\};", "export const EP = " + json.dumps(EP, indent=2) + ";", s, count=1)
if s2 == s: sys.exit("EP config not found")
open(p, "w").write(s2)
# developer shortcuts open this site's own Developer Console section
for f in os.listdir("src/routes"):
    if f.startswith("developer") and f.endswith(".jsx"):
        q = os.path.join("src/routes", f); t = open(q).read()
        t = re.sub(r'"/\?dev=[a-z]+"', '"/#developer"', t); open(q, "w").write(t)
print("set up", slug, EP["tiers"])
