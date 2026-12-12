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
if not re.search(r"export const EP = \{[\s\S]*?\n\};", s): sys.exit("EP config not found")
s2 = re.sub(r"export const EP = \{[\s\S]*?\n\};", lambda m: "export const EP = " + json.dumps(EP, indent=2) + ";", s, count=1)
# Stripe products and prices are created automatically the first time they are needed (no setup call).
A = 'export async function handleSetup(request) {\n  const token = secrets.get("EP_SETUP_TOKEN");\n  if (!token || request.headers.get("X-Setup-Token") !== token) return json({ error: "Not allowed" }, 403);\n  if (!sk()) return json({ error: "No Stripe key on file" }, 503);\n  const log = [];'
if A in s2:
    s2 = s2.replace(A, 'export async function handleSetup(request) {\n  const token = secrets.get("EP_SETUP_TOKEN");\n  if (!token || request.headers.get("X-Setup-Token") !== token) return json({ error: "Not allowed" }, 403);\n  if (!sk()) return json({ error: "No Stripe key on file" }, 503);\n  return json(await runSetup());\n}\nlet setupRun = null;\nasync function runSetup() {\n  const log = [];')
    s2 = s2.replace('  priceCache.clear();\n  return json({ ok: !log.some((l) => /FAILED/.test(l)), log });', '  priceCache.clear();\n  return { ok: !log.some((l) => /FAILED/.test(l)), log };')
    B = '  const id = r.j?.data?.[0]?.id;\n  if (!id) throw new Error("This item is not available right now.");'
    if B not in s2: sys.exit("priceIdFor not found")
    s2 = s2.replace(B, '  let id = r.j?.data?.[0]?.id;\n  if (!id) { // EP-AUTO-SETUP: first sale on this site creates its Stripe products and prices\n    if (!setupRun) setupRun = runSetup().finally(() => { setupRun = null; });\n    await setupRun;\n    const again = await stripe("/prices", { params: { "lookup_keys[]": lookup, active: "true", limit: "1" } });\n    id = again.j?.data?.[0]?.id;\n  }\n  if (!id) throw new Error("This item is not available right now.");')
elif "EP-AUTO-SETUP" not in s2: sys.exit("setup block not found")
open(p, "w").write(s2)
# developer shortcuts open this site's own Developer Console section
for f in os.listdir("src/routes"):
    if f.startswith("developer") and f.endswith(".jsx"):
        q = os.path.join("src/routes", f); t = open(q).read()
        t = re.sub(r'"/\?dev=[a-z]+"', '"/#developer"', t); open(q, "w").write(t)
for f in os.listdir("src/routes"):
    if f.endswith(".jsx"):
        q = os.path.join("src/routes", f); u = open(q).read()
        if "EverProsperous Invoices" in u: open(q, "w").write(u.replace("EverProsperous Invoices", EP["name"]))
print("set up", slug, EP["tiers"])
