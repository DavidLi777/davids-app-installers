#!/usr/bin/env python3
"""EP-HUB-CATS-V2: business-type categories on the EverProsperous hub. Safe to run twice."""
import re, sys
p = "public/index.html"
s = open(p).read()
if "EP-HUB-CATS-V2" in s:
    print("ALREADY"); sys.exit(0)
CATS = [
 ("sales", "Sales, Quotes & Invoicing", [7, 8, 24, 25, 35]),
 ("marketing", "Branding, Marketing & Reviews", [1, 2, 3, 4, 56]),
 ("widgets", "Website Tools & Widgets", [9, 10, 26]),
 ("legal", "Contracts, Legal & Compliance", [21, 28, 30, 31]),
 ("finance", "Cash, Bookkeeping & Finance", [18, 27, 29, 34]),
 ("hr", "Staff, HR & Scheduling", [15, 23, 32, 33, 36, 70]),
 ("office", "Office & Meetings", [6, 12]),
 ("ops", "Maintenance, Equipment & Fleet", [13, 14, 17, 19, 20, 41, 44]),
 ("inventory", "Inventory, Purchasing & Warehouse", [16, 22, 45, 47, 49, 51]),
 ("logistics", "Manufacturing, Shipping & Quality", [37, 38, 39, 40, 43, 46]),
 ("construction", "Construction, Trades & Field Service", [42, 48, 50]),
 ("food", "Restaurants & Food Service", [5, 55, 57, 58, 59, 66, 68, 71]),
 ("retail", "Retail Stores", [52, 53, 54, 60, 61, 62, 63, 64, 65, 67, 69, 72, 73, 74]),
 ("services", "Salons, Clinics & Local Services", [11]),
]
ids = [i for _, _, l in CATS for i in l]
assert sorted(ids) == list(range(1, 75)), (len(ids), sorted(set(range(1, 75)) - set(ids)), [i for i in ids if ids.count(i) > 1])
cmap = {i: k for k, _, l in CATS for i in l}
import json
names = {k: n for k, n, _ in CATS}
order = [k for k, _, _ in CATS]
block = ("/* EP-HUB-CATS-V2: categories by business type */\n"
 "Object.keys(CATS).forEach(k=>delete CATS[k]);Object.assign(CATS," + json.dumps(names) + ");"
 "ORDER.splice(0,ORDER.length,..." + json.dumps(order) + ");"
 "const EP_CATMAP=" + json.dumps({str(k): v for k, v in cmap.items()}) + ";"
 "const EP_OLDCAT={client:'sales',local:'retail',brand:'marketing',widgets:'widgets',office:'office'};"
 "DEF.apps.forEach(a=>{if(EP_CATMAP[a.id])a.cat=EP_CATMAP[a.id]});\n")
i = s.find("const IND=[")
assert i > 0
s = s[:i] + block + s[i:]
j = s.find("let saveT;const save=")
assert j > 0
mig = ("/* EP-HUB-CATS-V2: move saved catalogs to the new categories */\n"
 "if(S&&Array.isArray(S.apps)&&S.catV!==2){S.apps.forEach(a=>{if(EP_CATMAP[a.id]&&!a.custom)a.cat=EP_CATMAP[a.id];else if(!CATS[a.cat])a.cat=EP_OLDCAT[a.cat]||'office'});S.catV=2;put(LS,S)}\n")
s = s[:j] + mig + s[j:]
open(p, "w").write(s)
print("cats ok", len(CATS))
