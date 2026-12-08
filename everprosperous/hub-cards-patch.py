#!/usr/bin/env python3
"""EverProsperous Business Studios (everprosperouscompany.com): point every app card at its real site and
bring each card's plan names, prices, highlights and preview table in line with that site. Safe to run twice."""
import json, re, sys
MARK = "EP-HUB-CARDS-V4"
p = "public/index.html"
s = open(p).read()
if MARK in s:
    print("already patched"); sys.exit(0)

# id -> (site subdomain, short name, pro, business) taken from each site's own plan config
SITES = {
 1: ("signature-studios", "Signature Studios", ("Team Pro", 19, ["No watermarks", "Saved signature profiles", "CSV bulk upload"]), ("Enterprise", 49, ["Brand-locked self-serve rollout"])),
 2: ("reviews", "Reviews", ("Single Location Pro", 29, ["Unlimited review routing", "No branding watermark", "Printable 4″×6″ QR counter tents", "SMS follow-up scripts"]), ("Multi-Location & Franchise", 69, ["Up to 10 branch locations", "Staff QR referral sheets", "Multi-site CSV exports"])),
 3: ("business-card-studios", "Business Card Studios", ("Solo Pro", 12, ["Unlimited card designs", "Print-ready QR kits", "No watermark badge"]), ("Team & Brokerage", 39, ["Team cards with shared branding", "Printable team QR sheets"])),
 4: ("brand-maker", "Brand Maker", ("Brand Pro", 15, ["Pro content blocks", "Remove the watermark badge", "Custom themes"]), ("Agency & Multi-Brand", 39, ["Multiple brand pages"])),
 5: ("qr-menus", "QR Menus", ("Business Pro", 19, ["2048px clean QR files", "No watermark badge", "Promo banners"]), ("Multi-Table & Multi-Branch", 49, ["Menus for multiple locations"])),
 6: ("documents", "Documents", ("Solo Pro", 12, ["Unlimited local PDF merging & splitting", "Custom watermarks", "Watermark-free exports"]), ("Office & Legal Team", 29, ["Bates numbering", "Batch processing presets", "Up to 20 staff"])),
 7: ("quotes", "Quotes", ("Pro", 29, ["Unlimited proposals", "No branding watermark", "Interactive add-on checkboxes", "Digital sign-off"]), ("Agency / Banquet Venue", 39, ["Multi-rep & multi-venue templates", "Client vault backups", "Priority support"])),
 8: ("invoices", "Invoices", ("Freelancer Pro", 15, ["Unlimited invoices & estimates", "No branding watermark", "Custom logo", "CSV exports"]), ("Small Business", 29, ["Unlimited saved client & item vaults", "1-click Estimate-to-Invoice", "JSON portfolio backups"])),
 9: ("comments", "Comments", ("Business Pro", 19, ["Remove the watermark", "Aggregate star rating header", "Unlimited testimonials"]), ("Agency & Multi-Site", 39, ["Unlimited client widgets"])),
 10: ("faq", "FAQ", ("Business Pro", 12, ["Remove EverProsperous FAQ branding", "More FAQ widgets", "Advanced styling"]), ("Agency & Multi-Site", 36, ["Client widgets for agencies"])),
 11: ("price-menu-studios", "Price Menu Studios", ("Studio & Pro", 19, ["No watermark", "Client service estimator", "Printable mirror & counter cards"]), ("Multi-Chair & Multi-Branch", 49, ["Menus for each specialist or branch"])),
 12: ("agendas", "Agendas", ("Team Lead Pro", 19, ["Saved meeting series & vault", "Meeting templates", "No watermark badge"]), ("Department & Agency", 49, ["Department-wide agendas"])),
 13: ("equipment-trackers", "Equipment Trackers", ("Pro Inventory", 19, ["Unlimited printable QR asset labels", "Full chain-of-custody history", "No watermarks"]), ("Operations & Multi-Site", 49, ["Multi-site tracking"])),
 14: ("checklists", "Checklists", ("Pro Operations", 19, ["Watermark-free QR station placards", "Unlimited checklists and records", "Printable reports"]), ("Multi-Site & Fleet", 49, ["Multiple sites and teams"])),
 15: ("holidays", "Holidays", ("Team Pro", 19, ["PTO allowance & balance ledger", "CSV bulk import", "No watermarks"]), ("Company & Multi-Department", 49, ["Company-wide calendars"])),
}

def js_str(x):  # JS single-quoted string literal
    return "'" + x.replace("\\", "\\\\").replace("'", "\\'") + "'"
def js_arr(a):
    return "[" + ",".join(js_str(x) for x in a) + "]"

i0 = s.find("const mk=(id,s,t,cat,tag,free,price,hl,rows,demo,slug)")
i1 = s.find("]};", i0)
if i0 < 0 or i1 < 0: sys.exit("DEF not found")
block = s[i0:i1]
lines = block.split("\nmk(")
head, entries = lines[0], lines[1:]
out = []
for e in entries:
    m = re.match(r"(\d+),", e)
    aid = int(m.group(1))
    sub, short, pro, biz = SITES[aid]
    # Arguments: id,s,t,cat,tag,free,price,hl,rows,demo,slug — parse with a tiny JS-literal reader
    args, k, depth, cur, q = [], 0, 0, "", None
    body = e.rstrip().rstrip(",")
    if body.endswith(")"): body = body[:-1]
    while k < len(body):
        ch = body[k]
        if q:
            cur += ch
            if ch == "\\": cur += body[k + 1]; k += 1
            elif ch == q: q = None
        elif ch in "'\"": q = ch; cur += ch
        elif ch in "[(": depth += 1; cur += ch
        elif ch in "])": depth -= 1; cur += ch
        elif ch == "," and depth == 0: args.append(cur); cur = ""
        else: cur += ch
        k += 1
    args.append(cur)
    if len(args) != 11: sys.exit(f"app {aid}: {len(args)} args")
    rows = [re.sub(r"\\(.)", r"\1", x) for x in re.findall(r"'((?:\\.|[^'\\])*)'", args[8])]
    # Rename old plan labels in the preview table to the site's real plan names
    rename = {"Agency & Banquet Venue": biz[0], "Office & Legal Team": biz[0], "Small Business": biz[0],
              "Multi-Location": "Multi-Location & Franchise", "Team plan": biz[0]}
    new_rows = []
    for r in rows:
        parts = r.split("|")
        parts = [parts[0]] + [rename.get(x, x) if x in rename else x for x in parts[1:]]
        new_rows.append("|".join(parts))
    have = " ".join(new_rows).lower()
    for f in biz[2]:
        if f.lower() not in have: new_rows.append(f"{f}|—|{biz[0]}")
    args[1] = js_str(short)
    args[6] = js_str(f"${pro[1]}/mo {pro[0]} · ${biz[1]}/mo {biz[0]}")
    args[7] = js_arr(pro[2][:3])
    args[8] = js_arr(new_rows)
    out.append(",".join(args) + ")")
new_block = head.replace("url:'https://apps.yourdomain.com/'+slug", "url:EPURL[id]||('https://everprosperouscompany.com/#'+slug)") + "\nmk(" + ",\nmk(".join(out)
urls = {aid: f"https://everprosperous-{v[0]}.everprosperouscompany.com/" for aid, v in SITES.items()}
new_block = f"/* {MARK}: every card opens its real site */ const EPURL={json.dumps(urls)};\n" + new_block
s = s[:i0] + new_block + s[i1:]

# Real studio contact details instead of the template placeholders
s = s.replace("studio:'[Your Studio or Founder Name]',email:'support@yourdomain.com',hub:'https://www.yourdomain.com'",
              "studio:'David Li',email:'davidsapplicationstore@gmail.com',hub:'https://everprosperouscompany.com'")
s = s.replace('<dd data-studio>[Your Studio or Founder Name]</dd>', '<dd data-studio>David Li</dd>')
s = s.replace('href="mailto:support@yourdomain.com" data-email>support@yourdomain.com</a>', 'href="mailto:davidsapplicationstore@gmail.com" data-email>davidsapplicationstore@gmail.com</a>')
s = s.replace("$15–$39/mo transparent per-app pricing", "$12–$69/mo transparent per-app pricing")

# Visitors who saved the old card data in their browser get the new links and prices too
old = "if(s.priceV!==3){"
if s.count(old) != 1: sys.exit("migration hook not found")
s = s.replace(old, "if(s.priceV!==4){s.apps.forEach(a=>{const d=DEF.apps.find(x=>x.id===a.id);if(d){a.url=d.url;a.s=d.s;a.price=d.price;a.hl=clone(d.hl);a.rows=clone(d.rows)}});"
  "if(/yourdomain|\\[Your Studio/.test(s.studio+s.email+s.hub)){s.studio=DEF.studio;s.email=DEF.email;s.hub=DEF.hub}s.priceV=4;put(LS,s)}if(false){", 1)
s = s.replace("return Object.assign(clone(DEF),{priceV:3})", "return Object.assign(clone(DEF),{priceV:4})")
open(p, "w").write(s)
print("hub cards patched")
