import re, json, sys, urllib.request
def get(u, data=None):
    try:
        req = urllib.request.Request(u, data=data, headers={"User-Agent": "curl/8", "Content-Type": "application/json"})
        return urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "ignore")
    except Exception as e: return ""
BAD = re.compile(r"for as long as[^.\"<]{0,90}(subscribed|active|paying|subscription remains|in force)|for the life of (the|each) (subscription|account|referred)|while (they|customers|your clients) stay subscribed|keep paying|\b(25|30)% recurring\b|recurring commission|\$600 or more|\$600\+", re.I)
ok = 0; rows = []
for line in open(sys.argv[1]):
    n, u = line.split(); n = int(n)
    content = get(u + "/ep-aff-content.js"); page = get(u + "/?v85=1"); aff = get(u + "/ep-aff.js"); suite = get(u + "/ep-suite.js") if n > 15 else ""
    left = []
    for name, t in (("content", content), ("page", page), ("aff", aff), ("suite", suite)):
        for m in BAD.finditer(t):
            c = t[max(0, m.start() - 50): m.end() + 30]
            if re.search(r"Contractor|contractor|1099 Vault|NDA|lawyer|\$250 of monthly", c): continue
            left.append(name + ":" + re.sub(r"\s+", " ", c)[:110])
    term = "Twelve-Month Commission Term" in content
    route = ('id="ep-partner-route"' in page) if n >= 51 else True
    good = term and route and not left
    ok += good
    if not good: rows.append(f"{n} term={term} route={route} leftovers={len(left)} {left[:2]}")
print(f"OK {ok}/74")
for r in rows: print(r)
hub = "https://everprosperous-business-studios.base44.app"
c = get(hub + "/api/ep-partner", json.dumps({"action": "content"}).encode())
try: print("hub rules:", json.loads(c).get("rules"))
except Exception: print("hub content:", c[:200])
hc = get(hub + "/ep/ep-aff-content-74.js"); print("hub contract clause:", "Twelve-Month Commission Term" in hc, "| hub leftovers:", len(BAD.findall(hc)))
