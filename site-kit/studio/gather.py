#!/usr/bin/env python3
# Gathers each EverProsperous site's live icon and main-page colours for the hub Icon Studio.
import json, re, os, sys, colorsys, urllib.request, concurrent.futures as cf
EXTRA = {37:"bill-of-lading-1100587e",38:"bill-of-materials-61cb7833",39:"non-conformance-ca-f8f5e08a",40:"commercial-invoice-5337fbb0",41:"fleet-mileage-new-16377e56",42:"lien-waivers-791814d6",43:"shipping-packing-s-4e75394f",44:"preventive-maintenan-8276970e",45:"purchase-orders-new-be8c52ac",46:"quality-control-aql-bb2594e9",47:"receiving-rma-retu-e957792c",48:"fleet-job-site-too-74ecc121",49:"warehouse-bin-cycl-195e62b5",50:"work-orders-17480387",51:"reorder-point-par-e8e373c5",52:"aisle-inventory-cy-56e638d2",53:"case-to-unit-margin-8f5fc08a",54:"dead-stock-markdow-8ba05954",55:"delivery-app-pricing-35fe3aef",56:"storefront-door-si-2570031b",57:"floor-section-host-308024c2",58:"food-waste-shrink-61cb7989",59:"kitchen-prep-par-s-c406ddf8",60:"bulk-to-repack-unit-8c6df2ad",61:"sale-signs-promo-p-f9dc3684",62:"shelf-tag-barcode-b3c09960",63:"receiving-shipment-c0e50540",64:"retail-exchange-st-be8c5411",65:"cash-register-till-daf95907",66:"shift-tip-pool-calcu-91b08b76",67:"associate-onboarding-86de5716",68:"takeout-delivery-b-1ecfcd8b",69:"impulse-zone-endca-e30b2b70",70:"staff-schedule-lab-033e76c7",71:"menu-costing-recip-251bcf1e",72:"retail-schedule-pa-4e753c77",73:"seasonal-store-calen-e2a8b903",74:"store-opening-lock-beb26591"}
sites = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT + "/live", exist_ok=True)
for s in sites:
    if not s["url"] and s["id"] in EXTRA: s["url"] = "https://ever-prosperous-%s.base44.app/" % EXTRA[s["id"]]
def get(u, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=40)
    b = r.read(); return (b, r.headers.get("Content-Type", "")) if raw else b.decode("utf-8", "ignore")
def hsl(h):
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    hh, l, sat = colorsys.rgb_to_hls(r, g, b); return hh, sat, l
def palette(html):
    css = " ".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S)) + " " + " ".join(re.findall(r'style="([^"]*)"', html))
    cnt = {}
    for h in re.findall(r"#([0-9a-fA-F]{6})\b", css):
        h = "#" + h.upper(); cnt[h] = cnt.get(h, 0) + 1
    tc = re.search(r'name="theme-color" content="(#[0-9a-fA-F]{6})"', html)
    col = [(h, n) for h, n in cnt.items()]
    sat = [(h, n) for h, n in col if hsl(h)[1] > .35 and .2 < hsl(h)[2] < .75]
    sat.sort(key=lambda x: -x[1])
    main = (tc.group(1).upper() if tc and hsl(tc.group(1))[1] > .3 else None) or (sat[0][0] if sat else "#2563EB")
    acc = next((h for h, n in sat if abs(hsl(h)[0] - hsl(main)[0]) > .08), sat[1][0] if len(sat) > 1 else "#F59E0B")
    dark = sorted([(h, n) for h, n in col if hsl(h)[2] < .22], key=lambda x: -x[1])
    light = sorted([(h, n) for h, n in col if hsl(h)[2] > .9 and hsl(h)[1] > .2], key=lambda x: -x[1])
    return [main, acc, dark[0][0] if dark else "#0F172A", light[0][0] if light else "#EFF6FF"]
def one(s):
    u = s["url"]; s["live"] = None; s["sp"] = None
    try:
        html = get(u)
        s["sp"] = palette(html)
        cands = [u + "api/ep-icon?s=512"] if "ever-prosperous-" in u else []
        for l in re.findall(r'<link[^>]*>', html):
            m = re.search(r'href="([^"]+)"', l)
            if m and re.search(r'rel="(?:icon|apple-touch-icon)"', l) and not m.group(1).startswith("data:"): cands.append(m.group(1) if m.group(1).startswith("http") else u.rstrip("/") + "/" + m.group(1).lstrip("/"))
        cands += [u + "icon-512.png", u + "apple-touch-icon.png", u + "icon-192.png"]
        for c in cands:
            try:
                b, ct = get(c, True)
                if b[:8] == b"\x89PNG\r\n\x1a\n" and len(b) > 400:
                    open(f"{OUT}/live/{s['id']}.png", "wb").write(b); s["live"] = f"live/{s['id']}.png"; s["liveSrc"] = c; break
            except Exception: pass
    except Exception as e:
        s["err"] = str(e)[:80]
    return s
with cf.ThreadPoolExecutor(8) as ex: res = list(ex.map(one, sites))
json.dump(res, open(OUT + "/sites.json", "w"), indent=0)
print("sites", len(res), "live icons", sum(1 for s in res if s["live"]), "errors", [s["id"] for s in res if s.get("err")])
