#!/usr/bin/env python3
"""Spell-check the visible text of public/index.html (+ partner page). Prints words not in an English dictionary."""
import html, json, re, subprocess, sys
try:
    from spellchecker import SpellChecker
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "pyspellchecker"], check=False, capture_output=True)
    from spellchecker import SpellChecker
sp = SpellChecker()
ALLOW = set("""everprosperous stripe paypal wise venmo zelle gmail outlook yahoo shopify wordpress wix squarespace webflow calendly fresha vagaro whatsapp tiktok instagram linkedin youtube zoom slack teams google yelp etsy amazon
pdf pdfs csv json vcf vcard nfc ntag qr dpi png svg jpg jpeg heic html css js url urls https http www ics api seo faq faqs sku skus pwa ios android macos iphone ipad wifi wi-fi ui cta ctas kpi kpis b2b crm smb msp msps hvac pto hr irs llc ein ssn tin vat gst usd eur gbp ppm psi utc gmt diy saas
bates xmp pdf-lib jszip pdfjs balayage gel acrylic lash brow facial botox filler microblading keratin dermaplaning hydrafacial barber stylist stylists esthetician manicure pedicure
checkout checkouts signup signups login logout dropdown toggle toggles timebox timeboxed timeboxing preset presets autosave autosaves offline online inbox inboxes walkthrough onboarding offboarding upsell upsells rebook rebookings bookings
whitelabel white-label watermark watermarks watermarked unwatermarked laminator laminate laminated placard placards lanyard lanyards keychain keychains headshot headshots letterhead
admin admins dashboard dashboards workflow workflows workspace screenshot screenshots favicon wallpaper lockscreen subtotal subtotals prorated payout payouts emailing app apps webapp desktop smartphone smartphones teammate teammates
ok tos ux""".split())
src = open("public/index.html", encoding="utf-8").read()
txt = re.sub(r"<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>|<svg\b[\s\S]*?</svg>|<template\b[\s\S]*?</template>", " ", src, flags=re.I)
txt = html.unescape(re.sub(r"<[^>]+>", " ", txt))
k = src.find('<script id="ux-cfg">window.UX_CFG=')
if k >= 0:
    c = json.JSONDecoder().raw_decode(src, k + len('<script id="ux-cfg">window.UX_CFG='))[0]
    def walk(v):
        global txt
        if isinstance(v, str) and not v.startswith("<") and len(v) < 2000: txt += " " + v
        elif isinstance(v, list): [walk(x) for x in v]
        elif isinstance(v, dict): [walk(x) for kk, x in v.items() if kk not in ("appIconSvg", "glyphs", "extraIcons", "marks", "view", "viewUrl")]
    walk(c)
for extra in ("public/ep-partner.html",):
    try:
        e = open(extra, encoding="utf-8").read()
        e = re.sub(r"<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>", " ", e, flags=re.I)
        txt += " " + html.unescape(re.sub(r"<[^>]+>", " ", e))
    except FileNotFoundError: pass
words = re.findall(r"(?<![\w@./#-])([A-Za-z][a-z]{3,}(?:[’'][a-z]+)?)(?![\w@/.-]*\.(?:com|app|js|html))", txt)
cand = {w.lower().replace("’", "'") for w in words if not any(ch.isdigit() for ch in w)}
cand = {w for w in cand if w not in ALLOW and not w.endswith("'s")}
bad = sorted(sp.unknown(cand))
# show each unknown word with a short context
for w in bad:
    m = re.search(r".{0,30}\b" + re.escape(w) + r"\b.{0,30}", txt, re.I)
    print(f"{w} | {m.group(0).strip() if m else ''} | suggest: {sp.correction(w)}")
print(f"[{len(bad)} unknown words]")
