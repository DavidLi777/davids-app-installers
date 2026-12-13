# Builds the 74-tool partner library (ep-aff-content.js) for the newer EverProsperous sites.
# usage: python3 gen74.py <base ep-aff-content.js> <new59.json> <plans.json> <meta59.json> <out.js>
import json, re, sys
base, n59, pl, mt, out = sys.argv[1:6]
s = open(base, encoding="utf-8").read()
K = "window.EP_AFF_DEFAULTS="
i = s.index(K) + len(K)
d, end = json.JSONDecoder().raw_decode(s[i:])
head, tail = s[:i], s[i + end:]
apps59 = json.load(open(n59)); plans = json.load(open(pl)); meta = json.load(open(mt))
assert len(apps59) == 59 and len(meta) == 59, (len(apps59), len(meta))
orig = [a for a in d["apps"]]
assert len(orig) == 15
seen = {a["slug"] for a in orig}
FEAT1 = ["No watermarks", "Print-ready PDF exports", "Yearly billing — 2 months free"]
new = []
for a in apps59:
    i_ = str(a["id"]); m = meta[i_]; lo, hi = plans[i_]
    slug = re.sub(r"^ep\d_", "", a["demo"]).replace("_", "-")
    assert slug not in seen, slug
    seen.add(slug)
    short = a["s"].replace("EverProsperous ", "", 1)
    tag = a["t"].split(" — ")[0].strip()
    val = a.get("tag") or tag
    p = [{"name": lo[1], "price": lo[2], "features": FEAT1}]
    if hi:
        p.append({"name": hi[1], "price": hi[2], "features": ["Multiple locations, sites or team members", "Everything in " + lo[1]]})
        tail_txt = " Free to start, with %s at $%d/month and %s at $%d/month." % (lo[1], lo[2], hi[1], hi[2])
    else:
        tail_txt = " Free to start, with %s at $%d/month." % (lo[1], lo[2])
    v = val.rstrip(".") + "."
    new.append({
        "slug": slug, "id": a["id"], "name": a["s"], "short": short, "url": a["url"].rstrip("/"),
        "tag": tag, "value": v + tail_txt, "plans": p,
        "points": [v, "No watermarks and print-ready PDF exports on " + lo[1] + ".", "Free plan to start — upgrade only when it pays for itself."],
        "buyer": m[0], "personas": [m[4]], "task": m[1], "observation": m[2], "demo": m[3],
    })
d["apps"] = orig + new
d["version"] = 74
N = str(len(d["apps"]))
txt = json.dumps(d, ensure_ascii=False)
txt = txt.replace("its fifteen standalone websites", "its seventy-four (74) standalone websites")
for a_, b_ in (("fifteen", N), ("Fifteen", N), ("all 15 apps", "all " + N + " apps"), ("15-app", N + "-app"), ("15 apps", N + " apps")):
    txt = txt.replace(a_, b_)
d = json.loads(txt)
# persona map: add every newer tool
names = {x["slug"]: x for x in new}
for mod in d["modules"]:
    for sec in mod.get("lessons", []) if isinstance(mod, dict) else []:
        if isinstance(sec, dict) and str(sec.get("h", "")).startswith("Persona map"):
            sec["h"] = "Persona map — all " + N + " apps at a glance"
            sec["body"] = sec["body"].rstrip() + " " + " ".join("%s → %s." % (x["short"], x["buyer"][0].lower() + x["buyer"][1:]) for x in new)
# industry handouts: the newer tools by industry
IND = [
 ("Retail Stores", "Run the shop floor, the stock room and the register without spreadsheets.", "retail"),
 ("Warehouses, Logistics & Manufacturing", "Paperwork for freight, receiving, quality and production in one place.", "logistics"),
 ("Construction, Trades & Field Service", "Crews, vehicles, tools and subcontractor paperwork under control.", "trades"),
 ("Office, Finance & HR", "Cash, payroll, contracts, policies and compliance for a growing team.", "offices"),
]
inds = d["handouts"]["C"]["industries"]
for ind in inds:
    if ind["name"].startswith("Restaurants"):
        ind["apps"] += [x["slug"] for x in new if "hospitality" in x["personas"]]
        ind["intro"] = ind["intro"].rstrip(".") + " — plus food cost, prep, tips, seating and delivery margins."
for nm, intro, per in IND:
    sl = [x["slug"] for x in new if per in x["personas"] or (per == "offices" and x["personas"][0] in ("offices", "legal", "agencies", "ecommerce", "salons"))]
    inds.append({"name": nm, "intro": intro, "apps": sl})
open(out, "w", encoding="utf-8").write(head + json.dumps(d, ensure_ascii=False) + tail)
print("apps", len(d["apps"]), "industries", len(inds), "bytes", len(head) + len(tail))
