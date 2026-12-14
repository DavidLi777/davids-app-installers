#!/usr/bin/env python3
# Picks 20 one-of-a-kind icons for each of the 59 newer EverProsperous websites.
# Every (glyph, layout) pair is used once across all sites; each site gets its own colour palette.
import json, re, sys, colorsys, random
EPI = sys.argv[1]  # ep-icons.js v3
src = open(EPI).read()
GL = set(re.findall(r'\n    "?(\w+)"?: function', src[src.find("var M = {"):src.find("var STYLES")])) - {"mono", "mark"}
NL = len(re.findall(r'^    \["', src[src.find("var LAYOUTS = ["):src.find("function monoOf")], re.M))
ORDER = ["inventory", "maintenance", "petty-cash", "fleet", "checklists-new", "compliance", "purchase-orders", "incidents", "payment-receipts", "collections",
         "policies", "cash-flow", "ndas", "receipts", "contractors", "waivers", "timesheets", "sops", "subscriptions", "margins", "handbooks", "bill-of-lading",
         "bill-of-materials", "capa", "commercial-invoice", "fleet-mileage-new", "lien-waivers", "packing-slips", "preventive-maintenance-new", "purchase-orders-new",
         "quality-control", "rma-returns", "tool-crib", "warehouse-bins", "work-orders", "reorder-point", "aisle-inventory", "case-to-unit", "dead-stock",
         "delivery-pricing", "door-signs", "floor-map", "food-waste", "kitchen-prep", "repack-converter", "sale-signs", "shelf-tags", "shipment-audit",
         "store-credit", "till-z-out", "tip-pool", "associate-onboarding", "bag-slips", "impulse-zone", "labor-schedule", "menu-costing", "retail-schedule",
         "store-calendar", "store-lockup"]
REL = {
 "inventory": "box box2 shelves shelf2 barcode scanner crate clipboard stack pallet2 search2 archive",
 "maintenance": "wrench wrench2 gear gear2 calendar calendar2 tools screwdriver nut hammer clipboardcheck alert",
 "petty-cash": "cash cash2 coins coin receipt receipt2 wallet safe dollar piggy jar calculator",
 "fleet": "truck truck2 map route pin bus compass receipt container plane wrench2 battery",
 "checklists-new": "checklist clipboardcheck clock clock2 people people2 checkcircle calendar2 stopwatch sun2 moon user",
 "compliance": "shield shield2 calendar doc doc2 checkcircle seal stamp alert lock search2 clipboardcheck",
 "purchase-orders": "cart cart doc doc2 check clipboard stamp box2 truck2 dollar receipt2 handshake",
 "incidents": "alert clipboard shield firstaid extinguisher eye bell2 flag doc2 hardhat search2 phone",
 "payment-receipts": "receipt receipt2 cash card check checkcircle dollar wallet printer mail coin stamp",
 "collections": "bell bell2 chart cash hourglass phone mail envelopeopen trendup dollar calendar2 handshake",
 "policies": "shield doc lock book folder seal stamp keyhole shield2 doc2 archive clipboardcheck",
 "cash-flow": "chart coins bars bars2 trendup trenddown pie dollar wallet droplet cash2 calculator",
 "ndas": "lock doc pen lockopen keyhole seal handshake fingerprint shield2 stamp folder eye",
 "receipts": "receipt search stack receipt2 folder archive inbox camera printer clip scanner tag2",
 "contractors": "badge hardhat doc idcard handshake hammer ladder tools user people2 clipboard ruler",
 "waivers": "pen doc shield seal stamp checkcircle idcard signature user clip doc2 handshake",
 "timesheets": "clock calendar people stopwatch hourglass clock2 calendar2 user bars2 checklist sun2 moon",
 "sops": "book checklist gear doc2 layers folder bulb clipboardcheck sliders puzzle pushpin grid",
 "subscriptions": "repeat calendar bell card recycle calendar2 bell2 ticket wallet toggle hourglass mail",
 "margins": "percent bars tag percent2 pie trendup scale calculator dollar tag2 bars2 diamond",
 "handbooks": "book people shield bookmark folder user people2 bulb archive ribbon clip idcard",
 "bill-of-lading": "truck doc pallet container anchor truck2 forklift crate map stamp route pallet2",
 "bill-of-materials": "tree gear stack layers puzzle nut box2 grid ruler sliders tools archive",
 "capa": "target search check target2 alert funnel recycle sliders checkcircle flag search2 trendup",
 "commercial-invoice": "globe doc package plane anchor stamp container receipt2 dollar map seal truck2",
 "fleet-mileage-new": "truck map chart route pin compass truck2 bus battery stopwatch plane fuel",
 "lien-waivers": "hardhat pen doc stamp seal hammer handshake ladder home shield2 doc2 clip",
 "packing-slips": "packslip package barcode tape box2 receipt2 crate scanner printer truck2 clipboardcheck stack",
 "preventive-maintenance-new": "wrenchgear calendar wrench gear2 calendar2 wrench2 stopwatch bell2 clipboardcheck nut screwdriver tools",
 "purchase-orders-new": "cart package clipboard basket doc2 handshake truck2 stamp dollar box2 receipt2 inbox",
 "quality-control": "search check target search2 eye checkcircle medal ruler funnel target2 trophy star2",
 "rma-returns": "return package swap box2 recycle inbox tape truck2 receipt2 repeat crate scanner",
 "tool-crib": "tools key clipboard hammer screwdriver wrench2 nut ladder magnet keyhole lockopen ruler",
 "warehouse-bins": "shelves barcode box shelf2 crate forklift grid scanner pallet2 container archive stack",
 "work-orders": "clipboard wrench people clipboardcheck hardhat hammer ticket calendar2 user gear2 bell2 flag",
 "reorder-point": "chart box bell trenddown bell2 box2 basket cart hourglass bars2 sliders alert",
 "aisle-inventory": "shelves clipboard barcode shelf2 scanner basket store grid clipboardcheck box2 search2 tag2",
 "case-to-unit": "package tag percent box2 calculator scale crate tag2 dollar percent2 grid stack",
 "dead-stock": "markdown box percent trenddown tag2 hourglass trash percent2 broom snowflake archive funnel",
 "delivery-pricing": "bag truck percent bike pin route pizza dollar phone stopwatch tag2 bowl",
 "door-signs": "door sign clock store awning flag key bell2 home pushpin bulb ribbon",
 "floor-map": "table map people grid pin compass store chefhat bowl user people2 layers",
 "food-waste": "leaf scale bars trash recycle apple carrot droplet trenddown bowl fish broom",
 "kitchen-prep": "pot clock checklist chefhat knife bowl fork carrot stopwatch thermometer cup bottle",
 "repack-converter": "scale package swap box2 calculator bottle droplet percent2 tag2 grid ruler crate",
 "sale-signs": "megaphone tag star tag2 percent2 ribbon gift bell2 flag diamond ticket star2",
 "shelf-tags": "tag barcode shelves tag2 scanner shelf2 qr printer pushpin dollar ribbon label",
 "shipment-audit": "truck search package truck2 search2 clipboardcheck container scanner eye crate forklift stamp",
 "store-credit": "swap cash tag card wallet gift ticket coin receipt2 repeat return piggy",
 "till-z-out": "register cash coins calculator receipt2 safe coin cash2 printer card dollar moon",
 "tip-pool": "jar coins people coin piggy people2 heart cup handshake dollar pie wallet",
 "associate-onboarding": "badge book people idcard user handshake rocket bulb people2 checklist ribbon medal",
 "bag-slips": "bag receipt truck pizza bowl bike packslip receipt2 cup pin phone tape",
 "impulse-zone": "star shelves cart star2 basket diamond gift bulb eye target2 tag2 store",
 "labor-schedule": "calendar people clock calendar2 people2 user stopwatch hourglass bars2 sliders clock2 shield2",
 "menu-costing": "fork percent bars chefhat knife bowl calculator pie pizza cup carrot dollar",
 "retail-schedule": "calendar clock cash calendar2 clock2 people2 wallet user store hourglass dollar stopwatch",
 "store-calendar": "calendar sun leaf calendar2 snowflake umbrella gift tree2 sun2 moon flag star2",
 "store-lockup": "key lock checklist keyhole lockopen safe door moon store shield2 bell2 fingerprint",
}
def hx(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l, s); return "#%02X%02X%02X" % (round(r * 255), round(g * 255), round(b * 255))
out, used = {}, set()
for i, slug in enumerate(ORDER):
    h = (215 + i * 137.508) % 360
    pal = ["#2563EB", "#BFDBFE", "#0F172A", "#EFF6FF"]  # the EverProsperous theme: blue, light blue, charcoal, pale blue
    rel = [g for g in REL[slug].split() if g in GL]
    rel = list(dict.fromkeys(rel))
    rnd = random.Random(slug)
    lays = list(range(NL)); rnd.shuffle(lays)
    picks, cnt = [], {}
    pool = sorted(GL); rnd.shuffle(pool)
    for L in lays:
        if len(picks) == 20: break
        cand = [g for g in rel if cnt.get(g, 0) < 2 and (g, L) not in used and (not picks or picks[-1][0] != g)]
        cand.sort(key=lambda g: cnt.get(g, 0))
        if not cand: cand = [g for g in pool if (g, L) not in used and cnt.get(g, 0) < 2]
        if not cand: continue
        g = cand[0]; used.add((g, L)); cnt[g] = cnt.get(g, 0) + 1; picks.append([g, L])
    assert len(picks) == 20, slug
    if slug == "preventive-maintenance-new": picks.sort(key=lambda p: p[0] != "wrenchgear")
    if slug == "packing-slips": picks.sort(key=lambda p: p[0] != "packslip")
    out[slug] = {"pal": pal, "picks": picks}
allp = [tuple(p) for v in out.values() for p in v["picks"]]
assert len(allp) == len(set(allp)) == 59 * 20
missing = sorted({g for v in REL.values() for g in v.split()} - GL)
json.dump(out, open(sys.argv[2], "w"))
print("layouts", NL, "glyphs", len(GL), "icons", len(allp), "unique", len(set(allp)), "glyphs used", len({p[0] for p in allp}), "unknown names skipped", missing)
