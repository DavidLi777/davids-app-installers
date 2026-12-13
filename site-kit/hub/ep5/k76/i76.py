#!/usr/bin/env python3
# EP-KIT76: gift cards like the original sites, App Icon Studio, website icon API, guest donations.
# Run from the app root:  python3 i76.py <kit_dir>
import json, os, re, sys
K = sys.argv[1]
MOTIFS = {
 "inventory": ["box", "shelves", "barcode"], "maintenance": ["wrench", "calendar", "gear"], "petty-cash": ["cash", "coins", "receipt"],
 "fleet": ["truck", "map", "receipt"], "checklists-new": ["checklist", "clock", "people"], "compliance": ["shield", "calendar", "doc"],
 "purchase-orders": ["cart", "doc", "check"], "incidents": ["alert", "clipboard", "shield"], "payment-receipts": ["receipt", "cash", "check"],
 "collections": ["bell", "chart", "cash"], "policies": ["shield", "doc", "lock"], "cash-flow": ["chart", "coins", "bars"],
 "ndas": ["lock", "doc", "pen"], "receipts": ["receipt", "search", "stack"], "contractors": ["badge", "hardhat", "doc"],
 "waivers": ["pen", "doc", "shield"], "timesheets": ["clock", "calendar", "people"], "sops": ["book", "checklist", "gear"],
 "subscriptions": ["repeat", "calendar", "bell"], "margins": ["percent", "bars", "tag"], "handbooks": ["book", "people", "shield"],
 "bill-of-lading": ["truck", "doc", "pallet"], "bill-of-materials": ["tree", "gear", "stack"], "capa": ["target", "search", "check"],
 "commercial-invoice": ["globe", "doc", "package"], "fleet-mileage-new": ["truck", "map", "chart"], "lien-waivers": ["hardhat", "pen", "doc"],
 "packing-slips": ["package", "receipt", "barcode"], "preventive-maintenance-new": ["calendar", "wrench", "gear"], "purchase-orders-new": ["cart", "package", "clipboard"],
 "quality-control": ["search", "check", "target"], "rma-returns": ["return", "package", "swap"], "tool-crib": ["tools", "key", "clipboard"],
 "warehouse-bins": ["shelves", "barcode", "box"], "work-orders": ["clipboard", "wrench", "people"], "reorder-point": ["chart", "box", "bell"],
 "aisle-inventory": ["shelves", "clipboard", "barcode"], "case-to-unit": ["package", "tag", "percent"], "dead-stock": ["markdown", "box", "percent"],
 "delivery-pricing": ["bag", "truck", "percent"], "door-signs": ["door", "sign", "clock"], "floor-map": ["table", "map", "people"],
 "food-waste": ["leaf", "scale", "bars"], "kitchen-prep": ["pot", "clock", "checklist"], "repack-converter": ["scale", "package", "swap"],
 "sale-signs": ["megaphone", "tag", "star"], "shelf-tags": ["tag", "barcode", "shelves"], "shipment-audit": ["truck", "search", "package"],
 "store-credit": ["swap", "cash", "tag"], "till-z-out": ["register", "cash", "coins"], "tip-pool": ["jar", "coins", "people"],
 "associate-onboarding": ["badge", "book", "people"], "bag-slips": ["bag", "receipt", "truck"], "impulse-zone": ["star", "shelves", "cart"],
 "labor-schedule": ["calendar", "people", "clock"], "menu-costing": ["fork", "percent", "bars"], "retail-schedule": ["calendar", "clock", "cash"],
 "store-calendar": ["calendar", "sun", "leaf"], "store-lockup": ["key", "lock", "checklist"],
}
log = []
srv = open("src/lib/ep-stripe.server.js").read()
slug = re.search(r'"slug":\s*"([^"]+)"', srv).group(1)
idx = open("public/index.html").read()
cfg = json.loads(re.search(r"EPPAY_CFG=(\{.*?\});", idx).group(1))
name = cfg["name"]; short = re.sub(r"^EverProsperous\s+", "", name)
if slug not in MOTIFS: sys.exit("no motifs for " + slug)

# 1) kit files
import shutil
for f in ("ep-gift.js", "ep-icons.js", "ep-devicons.js"):
    shutil.copy(os.path.join(K, f), "public/" + f)
page = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<meta name="robots" content="noindex"><title>App Icon Studio · ' + name.replace("&", "&amp;") + '</title><link rel="icon" href="/api/ep-icon?s=32">'
        '<script>window.EPICON_SITE=' + json.dumps({"slug": slug, "name": name, "short": short, "motifs": MOTIFS[slug]}) + '</script></head>'
        '<body><noscript>The App Icon Studio needs JavaScript.</noscript><script src="/ep-icons.js?v=1"></script></body></html>')
open("public/ep-icons.html", "w").write(page)
log.append("kit files")

# 2) ep-pay.js: gifts open the original gift-card composer; donations need no account
p = open("public/ep-pay.js").read()
if "EP-KIT76" not in p:
    R = [
     ("payments, gifts and donations open Stripe Checkout only after the\n   visitor signs in to their account;", "memberships and gifts open Stripe Checkout only after the visitor\n   signs in to their account (donations need no account); EP-KIT76;"),
     ('    if (window.EPSUITE && EPSUITE.ctx() !== "web") { EPSUITE.storePay(st, LOW, HIGH); return false; }\n',
      '    if (window.EPSUITE && EPSUITE.ctx() !== "web") { EPSUITE.storePay(st, LOW, HIGH); return false; }\n    if (st.kind === "gift" && window.EPGIFT) { EPGIFT.buy(); return false; }\n'),
     ('b.onclick = function () { st.kind = b.dataset.tab; draw(); };', 'b.onclick = function () { if (b.dataset.tab === "gift" && window.EPGIFT) { close(); EPGIFT.buy(); return; } st.kind = b.dataset.tab; draw(); };'),
     ("      h += '<div class=\"eppay-acct\">' + (who ? \"Signed in as <b>\" + esc(who.email || who.name || \"your account\") + \"</b>\" : \"<b>Sign in to continue.</b> Payments are only available on a signed-in account, so your membership stays with you on every device.\") + \"</div>\";",
      "      var guest = st.kind === \"donation\" && !who;\n      h += '<div class=\"eppay-acct\">' + (who ? \"Signed in as <b>\" + esc(who.email || who.name || \"your account\") + \"</b>\" : guest ? \"No account needed for donations. Stripe asks for an email for your receipt.\" : \"<b>Sign in to continue.</b> Memberships and gifts are only available on a signed-in account, so your membership stays with you on every device.\") + \"</div>\";"),
     ('(who ? "Continue to secure checkout · "', '(who || guest ? "Continue to secure checkout · "'),
     ("      if (!who) h += '<button type=\"button\" class=\"eppay-alt\" data-up>Create an account</button>';", "      if (!who && !guest) h += '<button type=\"button\" class=\"eppay-alt\" data-up>Create an account</button>';"),
     ("          if (!who) { save(); login(); return; }", "          if (!who && st.kind !== \"donation\") { save(); login(); return; }"),
     ("  function giftReady(g) {\n", "  function giftReady(g) {\n    if (window.EPGIFT) return EPGIFT.ready(g);\n"),
    ]
    for a, b in R:
        if a not in p: sys.exit("ep-pay patch failed: " + a[:70])
        p = p.replace(a, b, 1)
    open("public/ep-pay.js", "w").write(p); log.append("ep-pay")

# 3) page: load the new kit, icons come from the icon API
if "EP-KIT76" not in idx:
    m = re.search(r'<script src="/ep-pay\.js\?v=\d+"></script>', idx)
    if not m: sys.exit("ep-pay tag not found")
    idx = idx.replace(m.group(0), '<script src="/ep-pay.js?v=4"></script><script src="/ep-gift.js?v=2" defer></script><script src="/ep-devicons.js?v=1" defer></script><!-- EP-KIT76 -->', 1)
    idx = idx.replace('<link rel="icon" href="/favicon.ico" sizes="any">', '<link rel="icon" href="/api/ep-icon?s=32" sizes="32x32" type="image/png">', 1)
    idx = idx.replace('<link rel="icon" type="image/svg+xml" href="/icon.svg">', '<link rel="icon" type="image/png" sizes="192x192" href="/api/ep-icon?s=192">', 1)
    idx = idx.replace('<link rel="apple-touch-icon" href="/apple-touch-icon.png">', '<link rel="apple-touch-icon" href="/api/ep-icon?s=180">', 1)
    open("public/index.html", "w").write(idx); log.append("index")
for mf in ("public/manifest.webmanifest", "public/manifest.json"):
    if os.path.exists(mf):
        try:
            j = json.load(open(mf))
            for ic in j.get("icons", []):
                sz = str(ic.get("sizes", ""))
                if sz.startswith("192"): ic["src"] = "/api/ep-icon?s=192"
                elif sz.startswith("512"): ic["src"] = "/api/ep-icon?s=512"
                elif "svg" in str(ic.get("type", "")) or str(ic.get("src", "")).endswith(".svg"): ic["src"] = "/api/ep-icon?f=svg"
            json.dump(j, open(mf, "w"), indent=2); log.append(os.path.basename(mf))
        except Exception as e: log.append("manifest skip " + str(e)[:40])

# 4) server: icon API + entity; developer route opens the studio
shutil.copy(os.path.join(K, "ep-icon.server.js"), "src/lib/ep-icon.server.js")
shutil.copy(os.path.join(K, "ep-icon.route.js"), "src/routes/api/ep-icon.js")
shutil.copy(os.path.join(K, "EpSiteIcon.jsonc"), "base44/entities/EpSiteIcon.jsonc")
d = "src/routes/developer-icons.jsx"
if os.path.exists(d):
    t = open(d).read().replace('window.location.replace("/#developer");', 'window.location.replace("/ep-icons.html");').replace('href="/#developer"', 'href="/ep-icons.html"')
    open(d, "w").write(t)
log.append("icon api")

# 5) server: donations need no account (memberships and gifts still do)
if "EP-GUEST-DONATE" not in srv:
    a = srv.index("export async function handleCheckout"); b = srv.index("export async function handleConfirm")
    body = srv[a:b]
    old = "    const user = await whoIs(context);\n    if (!user) return signInFirst();\n    const playerKey = accountKey(user);\n"
    if old not in body: sys.exit("checkout gate not found")
    body = body.replace(old, "    const user = await whoIs(context);\n    // EP-GUEST-DONATE: memberships and gifts need a signed-in account; donations do not.\n    if (!user && !it.donation) return signInFirst();\n    const playerKey = user ? accountKey(user) : (\"guest\" + crypto.randomUUID().replace(/-/g, \"\").slice(0, 24));\n", 1)
    head, rest = body.split("const playerKey = user ?", 1)
    rest = rest.replace("user.email", "(user && user.email)").replace("user.full_name", "(user && user.full_name)").replace("String(user.id)", 'String(user ? user.id : "guest")')
    body = head + "const playerKey = user ?" + rest
    srv = srv[:a] + body + srv[b:]
    open("src/lib/ep-stripe.server.js", "w").write(srv); log.append("guest donations")
print("KIT76 OK", slug, "|", ", ".join(log))
