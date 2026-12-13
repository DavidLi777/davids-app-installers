#!/usr/bin/env python3
# EP-PRICE76: feature-adjusted prices for the 59 newer EverProsperous sites.
# usage (in an app sandbox, from the app root):
#   python3 price.py survey   -> show every price token that would change / stay
#   python3 price.py apply    -> rewrite prices (monthly, yearly = 10x, 12x comparisons),
#                                server tiers, and donation presets ($25/$50/$100 + custom)
import json, os, re, sys

NEW = {  # appId: (first plan, second plan or None)
 "6b1ca4f9fc04e1e8f5ed433d": (24, 49), "6b1ca6ed178d01d1a01d94cf": (19, 49), "6b1ca6f5422955e65f2bb721": (15, 39),
 "6b1ca6f66573f207ad780af3": (12, 39), "6b1ca6f74e4c4ffbdc1b4deb": (19, 49), "6b1ca6f94d1f4c5c7203e3ec": (15, 39),
 "6b1ca703abaf9a9db220406d": (19, 49), "6b1ca7045b7d34ed5a10d61d": (19, 49), "6b1ca706ae1ce68d228eda20": (12, 29),
 "6b1ca70729a0cd97b2a1ed92": (24, 49), "6b1ca73d613a5f40aafd05a0": (14, 49), "6b1ca73e3cf165a36d9dd706": (29, 59),
 "6b1ca73ff7ccd9eb53db3068": (15, 49), "6b1ca741d1fec36fd7ee8818": (24, 49), "6b1ca742afa6ee193f024d94": (19, 49),
 "6b1ca78cc0fdf243513fee42": (19, 49), "6b1ca78da9d5b24afa72e0dc": (19, 49), "6b1ca78efe6116b5a0eb056a": (29, 59),
 "6b1ca78f9af27b5091806f54": (15, 39), "6b1ca790d918a120ad37aab7": (12, 29), "6b1ca7928278c1398cf632fa": (29, 59),
 "6b1d3acabebfd1831100587e": (29, 59), "6b1d3bee2b6ea18361cb7833": (19, 49), "6b1d3beffbad6700f8f5e08a": (29, 59),
 "6b1d3bef9924fe0b5337fbb0": (39, 59), "6b1d3bf0d9a62b7816377e56": (15, 49), "6b1d3c6218ed398e791814d6": (39, 59),
 "6b1d3c6285dedea14e75394f": (15, 39), "6b1d3c63df9b990a8276970e": (19, 49), "6b1d3c64851eb1e7be8c52ac": (24, 49),
 "6b1d3c646aa50938bb2594e9": (29, 59), "6b1d3c6594097884e957792c": (19, 49), "6b1d3cb0160d580874ecc121": (24, 49),
 "6b1d3cb1255f32a1195e62b5": (24, 49), "6b1d3cb29be1530017480387": (24, 49),
 "6b1d3cb3dab3712de8e373c5": (15, None), "6b1d3cb316cc20a856e638d2": (15, None), "6b1d3cb4407476278f5fc08a": (12, None),
 "6b1d3d0368d58a5a8ba05954": (12, None), "6b1d3d04ffb3cdda35fe3aef": (12, None), "6b1d3d04c1afae4a2570031b": (12, None),
 "6b1d3d05804a8c0b308024c2": (15, None), "6b1d3d062b6ea18361cb7989": (19, None), "6b1d3d06c46fce1bc406ddf8": (19, None),
 "6b1d3d5778d1ec828c6df2ad": (9, None), "6b1d3d57782c1d7df9dc3684": (12, None), "6b1d3d58341eff30b3c09960": (15, None),
 "6b1d3d599b7eae96c0e50540": (15, None), "6b1d3d59851eb1e7be8c5411": (15, None), "6b1d3d5a5c97eb6bdaf95907": (15, None),
 "6b1d3da7681e8fe491b08b76": (15, None), "6b1d3da8785ac53586de5716": (19, None), "6b1d3da8be0a131f1ecfcd8b": (9, None),
 "6b1d3dad9360b2d0e30b2b70": (12, None), "6b1d3db73df248fc033e76c7": (19, None), "6b1d3db7885a1382251bcf1e": (19, None),
 "6b1d3db885dedea14e753c77": (19, None), "6b1d3db8db774b5ae2a8b903": (9, None), "6b1d3db9c0cbd4bfbeb26591": (15, None),
}

MODE = sys.argv[1] if len(sys.argv) > 1 else "survey"
SRV = "src/lib/ep-stripe.server.js"
IDX = "public/index.html"

srv = open(SRV).read()
app = re.search(r'"appId":\s*"([0-9a-f]{24})"', srv).group(1)
if app not in NEW: sys.exit("not a target app: " + app)
tiers = re.findall(r'"(\w+)":\s*\{\s*"name":\s*"[^"]*",\s*"price":\s*(\d+(?:\.\d+)?)\s*\}', srv)
old = [float(p) for _, p in tiers]
old = [int(p) if p == int(p) else p for p in old]
new = [n for n in NEW[app] if n is not None]
if len(old) != len(new): sys.exit(f"tier count mismatch {old} vs {new}")
pairs = [(o, n) for o, n in zip(old, new) if o != n]
print("APP", app, "old", old, "new", new)

# ---------- value maps ----------
M = {}  # old number -> new number, by kind
for o, n in pairs:
    M[("m", o)] = n
    M[("y", o * 10)] = n * 10
    M[("t", o * 12)] = n * 12
    M[("q", o * 3)] = n * 3
num2new = {}
clash = set()
for (k, v), n in M.items():
    if v in num2new and num2new[v] != n: clash.add(v)
    num2new[v] = n
# a number that is both an old and a new value elsewhere is fine because we substitute in one pass
allold = sorted(num2new, key=lambda x: -len(str(x)))

def fmt(x):
    return str(int(x)) if x == int(x) else ("%.2f" % x)

# Contexts where a bare number is a price of THIS app
NUM = "|".join(re.escape(fmt(v)) for v in allold) or "(?!)"
NUMY = "|".join(re.escape(fmt(v)) for (k, v) in sorted(M, key=lambda x: -len(str(x[1]))) if k in ("y", "t")) or "(?!)"
NUMM = "|".join(re.escape(fmt(v)) for (k, v) in sorted(M, key=lambda x: -len(str(x[1]))) if k in ("m", "y", "q")) or "(?!)"
PATS = [
    # $19, $19.00, $190, $190/yr  (not $1900, not $19.5)
    re.compile(r"(?P<pre>\$)(?P<n>" + NUM + r")(?P<post>(?:\.00)?)(?![\d.,]\d|\d)"),
    # JS / JSON keys: monthly:19  annual:190  price: 19  "price": 19  month:19 year:190 mo:19 yr:190
    re.compile(r"(?P<pre>\b(?:monthly|month|mo|annual|annually|yearly|year|yr|price|priceMonthly|priceYearly|priceAnnual|monthlyPrice|annualPrice|yearlyPrice|mPrice|yPrice|perMonth|perYear)\"?\s*:\s*)(?P<n>" + NUM + r")(?P<post>)(?![\d.])"),
    # select options value="190" (calculators)
    re.compile(r"(?P<pre>value=\")(?P<n>" + NUM + r")(?P<post>\")"),
    # 19 × 12, 19 x 12, 19*12
    re.compile(r"(?P<pre>[\$\b(])(?P<n>" + NUM + r")(?P<post>\s*(?:×|x|\*)\s*12\b)"),
    # ROI divisors: (t/150) /190)
    re.compile(r"(?P<pre>/)(?P<n>" + NUMY + r")(?P<post>)(?=[).;,\s])"),
    # gift-card denominations and plan tables in code: a===19  ===190  ||19)  amount:19  den:'19'  data-v="19"  ['Pro monthly',19,'month']
    re.compile(r"(?P<pre>===\s?)(?P<n>" + NUMM + r")(?P<post>)(?![\d.])"),
    re.compile(r"(?P<pre>\|\|\s?)(?P<n>" + NUMM + r")(?P<post>)(?=[);,])"),
    re.compile(r"(?P<pre>\b(?:amount|den|denom|plan|giftAmt)\s?:\s?'?)(?P<n>" + NUMM + r")(?P<post>'?)(?![\d.])"),
    re.compile(r"(?P<pre>data-(?:v|den|amt|price)=\")(?P<n>" + NUMM + r")(?P<post>\")"),
    re.compile(r"(?P<pre>'[^'\n]{2,40}',\s?)(?P<n>" + NUMM + r")(?P<post>\s?,\s?'(?:month|year|mo|yr)')"),
    re.compile(r"(?P<pre>\[)(?P<n>" + NUMM + r")(?P<post>,\s?'\d+-(?:Month|Year) Pro')"),
    re.compile(r"(?P<pre>\b(?:saved|net|gain|rec|total|v|x)\s?-\s?)(?P<n>" + NUMY + r")(?P<post>)(?=[;),])"),
    # plan rows like {id:'pro',name:'Pro',m:15,a:150}
    re.compile(r"(?P<pre>name:'[^']{2,40}',\s?(?:m|a|mo|yr|p|price):\s?)(?P<n>" + NUM + r")(?P<post>)(?![\d.])"),
    re.compile(r"(?P<pre>,\s?(?:a|yr|y|annual):\s?)(?P<n>" + NUMY + r")(?P<post>)(?![\d.])"),
    # partner earnings math: an*150+(1-an)*180
    re.compile(r"(?P<pre>\*\s?)(?P<n>" + NUMY + r")(?P<post>)(?![\d.])"),
    re.compile(r"(?P<pre>\bval\s?-\s?)(?P<n>" + NUMY + r")(?P<post>)(?=[;),])"),
    # {m:19,  ,m:19  n:'Solo Pro',m:19
    re.compile(r"(?P<pre>[{,]\s?m:\s?)(?P<n>" + NUMM + r")(?P<post>)(?![\d.])"),
    # p*19+m*49  *19*12
    re.compile(r"(?P<pre>\*\s?)(?P<n>" + NUMM + r")(?P<post>)(?=\s?[*+)])"),
    # Math.max(tot,190)  (1,190/mx
    re.compile(r"(?P<pre>[(,]\s?)(?P<n>" + NUMY + r")(?P<post>)(?=\s?/[\w(]|\))"),
    # fees-190;  cash+fees-190;
    re.compile(r"(?P<pre>\w\s?-\s?)(?P<n>" + NUMY + r")(?P<post>)(?=[;,])"),
    re.compile(r"(?P<pre>'\d-(?:Year|Month)[^'\n]{0,40}',\s?)(?P<n>" + NUMM + r")(?P<post>)(?![\d.])"),
    re.compile(r"(?P<pre>[{,]\s?v:\s?)(?P<n>" + NUMM + r")(?P<post>)(?![\d.])"),
    re.compile(r"(?P<pre>\$\{)(?P<n>" + NUMY + r")(?P<post>)(?=/)"),
    re.compile(r"(?P<pre>\bprice\s?=\s?)(?P<n>" + NUMM + r")(?P<post>)(?=;)"),
    # yearly cost inside arithmetic: (t-190)  t - 190)
    re.compile(r"(?P<pre>[\w)\]]\s?-\s?)(?P<n>" + NUMY + r")(?P<post>)(?=\))"),
    # words: 19/mo, 190/yr when written without $ after a price word ("Pro 19/mo") -- rare, guarded
    re.compile(r"(?P<pre>[\s>(])(?P<n>" + NUM + r")(?P<post>\s?(?:/mo\b|/month\b|/yr\b|/year\b| per month| a month| per year| a year| USD))"),
]

def sub_all(s, report=None):
    def rep(m):
        n = float(m.group("n")) if "." in m.group("n") else int(m.group("n"))
        nv = num2new.get(n)
        if nv is None: return m.group(0)
        if report is not None: report.append(m.string[max(0, m.start() - 40):m.end() + 30].replace("\n", " "))
        return m.group("pre") + fmt(nv) + m.group("post")
    for p in PATS:
        s = p.sub(rep, s)
    return s

def leftovers(s):
    out = []
    for v in allold:
        for m in re.finditer(r"(?<![\d.])" + re.escape(fmt(v)) + r"(?![\d])", s):
            ctx = s[max(0, m.start() - 45):m.end() + 35].replace("\n", " ")
            if re.search(r"\$|/mo|/yr|price|plan|month|year|annual|pro\b", ctx, re.I):
                out.append(ctx)
    return out

# ---------- donations: same as the original 15 ($25 / $50 / $100 + custom) ----------
DMAP = {"5": "25", "15": "50", "50": "100"}
_P = r"(?:(?<=\$)|(?<=[=\"'])|(?<=amt:)|(?<=amt: )|(?<=amount:)|(?<===)|(?<==== )|(?<=== )|(?<=\ba:)|(?<=\bv:)|(?<=amount: )|(?<=\[)|(?<=\[\[)|(?<=tipLbl\()|(?<=tip\()|(?<=Tip\()|(?<=[{,])|(?<=[{,] ))"
DTOK = re.compile(_P + r"(5|15|50)(?=(?:\.00)?[\"',\s<)\]}:?;]|\.00)(?!:\d)")
ANCH = re.compile(r"Coffee|\$5 coffee|data-act=\"tip\"|data-tip=|tipLbl\(|TIPN\s*=|data-act=\\\"tip")
def donations(s, report):
    spans = []
    for m in ANCH.finditer(s):
        st = max(0, m.start() - 160); en = m.end() + (700 if m.group(0) in ("Coffee", "$5 coffee") else 260)
        seg = s[st:en]
        if m.group(0) in ("Coffee", "$5 coffee"):
            last = [x.end() for x in re.finditer(r"(?i)Sponsor", seg)]
            if not last: continue
            en = st + last[-1] + 60; seg = s[st:en]
        toks = set(DTOK.findall(seg))
        if len(toks & {"5", "15", "50"}) < 2 and not ("Support / Tip" in seg and toks): continue
        spans.append([st, en])
    spans.sort(); merged = []
    for sp in spans:
        if merged and sp[0] <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], sp[1])
        else: merged.append(sp)
    n = 0
    for st, en in reversed(merged):
        seg = s[st:en]
        new = DTOK.sub(lambda m: DMAP[m.group(1)], seg)
        new = new.replace("Coffee", "Supporter").replace("coffee,", "supporter,").replace("Lunch", "Backer").replace("lunch,", "backer,")
        if new != seg:
            s = s[:st] + new + s[en:]; n += 1
    if n: report.append(f"tip jar: {n} blocks -> $25/$50/$100")
    return s

def don_left(s):
    out = []
    for m in re.finditer(r"(?i)tip|donat", s):
        ctx = s[m.start():m.start() + 260]
        if re.search(r"(?:\$|=\"|\[|amt:\s?)(?:5|15)(?![\d])", ctx): out.append(ctx[:200].replace("\n", " "))
    return out[:8]

if MODE == "survey":
    s = open(IDX).read()
    rep = []
    sub_all(s, rep)
    print("WILL CHANGE", len(rep))
    for r in rep[:60]: print("  +", r)
    s2 = sub_all(s)
    lo = leftovers(s2)
    # leftovers that equal a NEW value are expected; show those equal to an old value not also new
    newvals = set()
    for o, n in pairs: newvals |= {n, n * 10, n * 12}
    lo = [c for c in lo]
    print("LEFT (old numbers still in price-like context)", len(lo))
    for c in lo[:40]: print("  ?", c)
    for f in sorted(os.listdir("public")):
        if f.endswith(".js") and f not in ("ep-aff-content.js",):
            t = open("public/" + f, errors="ignore").read()
            r2 = []; sub_all(t, r2)
            if r2: print("JS", f, len(r2), r2[:3])
    sys.exit(0)

# ---------- apply ----------
DRY = MODE == "dry"
log = []
s = open(IDX).read(); n0 = s
rep = []
s = sub_all(s, rep)
# EPPAY_CFG
def cfg(m):
    c = json.loads(m.group(1))
    if c.get("low"): c["low"][2] = new[0]
    if c.get("high") and len(new) > 1: c["high"][2] = new[1]
    return "EPPAY_CFG=" + json.dumps(c) + ";"
s = re.sub(r"EPPAY_CFG=(\{.*?\});", cfg, s, count=1)
s = donations(s, log)
if "EP-PRICE76" not in s:
    s = s.replace("</head>", "<!-- EP-PRICE76 -->\n</head>", 1)
(open("/tmp/idx.html","w") if DRY else open(IDX, "w")).write(s)
for c in don_left(s): log.append("DONLEFT " + c)
for c in leftovers(s): log.append("LEFT " + c)
log.append(f"index.html: {len(rep)} price tokens")

for f in sorted(os.listdir("public")):
    if f.endswith(".js") and f not in ("ep-aff-content.js",):
        p = "public/" + f; t = open(p, errors="ignore").read(); r2 = []
        t2 = sub_all(t, r2)
        if r2 and f not in ("ep-pay.js", "ep-suite.js", "ep-ux3.js", "ep-ux2.js", "ep-install.js", "ep-fit.js", "ep-aff.js", "ep-ux-glossary.js", "ep-screen.css"):
            (None if DRY else open(p, "w").write(t2)); log.append(f"{f}: {len(r2)} price tokens")

# server tiers
i = 0
def tierrep(m):
    global i
    v = new[i] if i < len(new) else None; i += 1
    return m.group(1) + str(v) + m.group(2)
srv2 = re.sub(r'("price":\s*)\d+(?:\.\d+)?(\s*\})', tierrep, srv)
# make sure a changed price is used for new checkouts: re-run setup when Stripe's price differs
if "EP-PRICE76" not in srv2:
    srv2 = srv2.replace(
        'async function priceIdFor(lookup) {\n  const hit = priceCache.get(lookup);',
        'async function priceIdFor(lookup, want = null) { // EP-PRICE76: new prices apply to new checkouts; existing members keep theirs\n  const hit = priceCache.get(lookup);')
    srv2 = srv2.replace(
        '  let id = r.j?.data?.[0]?.id;\n  if (!id) {',
        '  const cur = r.j?.data?.[0];\n  let id = cur && (want == null || cur.unit_amount === want) ? cur.id : null;\n  if (!id) {')
    srv2 = srv2.replace(
        '"line_items[0][price]": await priceIdFor(it.lookup)',
        '"line_items[0][price]": await priceIdFor(it.lookup, it.custom ? null : it.amount)')
    # keep tier/cycle on every new price so a member on an older price still maps to their plan
    srv2 = srv2.replace(
        'const params = { product, currency: "usd", nickname: it.nickname, lookup_key: it.lookup, tax_behavior: "exclusive" };',
        'const params = { product, currency: "usd", nickname: it.nickname, lookup_key: it.lookup, tax_behavior: "exclusive" };\n    if (it.tier) { params["metadata[ep_tier]"] = it.tier; params["metadata[ep_cycle]"] = it.cycle || ""; }')
    srv2 = srv2.replace(
        '    if (found) { patch.sub_tier = found[1].tier; patch.sub_cycle = found[1].cycle; }',
        '    if (found) { patch.sub_tier = found[1].tier; patch.sub_cycle = found[1].cycle; }\n    else { const md = items[0]?.price?.metadata || {}, nk = items[0]?.price?.nickname || ""; const t = md.ep_tier || Object.entries(EP.tiers || {}).find(([, x]) => nk.startsWith(x.name + " "))?.[0]; if (t) { patch.sub_tier = t; patch.sub_cycle = md.ep_cycle || (items[0]?.price?.recurring?.interval === "year" ? "yearly" : "monthly"); } }')
    srv2 = "// EP-PRICE76\n" + srv2
for k in ("EP-PRICE76: new prices", "cur.unit_amount === want", "it.custom ? null : it.amount", "metadata[ep_tier]", "md.ep_tier"):
    if k not in srv2: sys.exit("server patch failed at: " + k)
if "[25, 50, 100]" not in srv2: sys.exit("server donation presets differ")
None if DRY else open(SRV, "w").write(srv2)
log.append("server tiers " + str(re.findall(r'"price":\s*(\d+)', srv2)))
print("PRICE76 " + ("DRY" if DRY else "OK"), app, old, "->", new); print("\n".join("  " + l for l in log))
