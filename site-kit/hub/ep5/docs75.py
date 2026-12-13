# Adds two partner documents to the 74-tool library file. usage: python3 docs75.py <ep-aff-content.js>
import json, sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
K = "window.EP_AFF_DEFAULTS="; i = s.index(K) + len(K); d, e = json.JSONDecoder().raw_decode(s[i:])
have = {x["id"] for x in d["docs"]}
NEW = [
 {"id": "quickstart", "title": "Partner Quick-Start Checklist", "who": "all",
  "summary": "Ten steps from sign-up to your first commission — tick them off as you go.",
  "sections": [
   {"h": "Set up (about 15 minutes)", "p": [
     "1. Create your free account and sign the Partner Agreement on the Join tab. You get a certified copy with your Contract ID in Contracts & guides.",
     "2. Send your W-9 (U.S.) or W-8BEN (outside the U.S.) from the Tax form tab. Payouts start only after it is checked.",
     "3. Decide how you want to be paid (PayPal, Wise or bank transfer) — the Payout Schedule & FAQ explains each option.",
     "4. Read the FTC Disclosure guide once and copy the disclosure line you will use."]},
   {"h": "Get your materials (about 10 minutes)", "p": [
     "5. Pick the two or three tools that fit your audience best — the Persona map in the Training guide shows who buys each one.",
     "6. Copy your tracked link and download the QR code for each of those tools (Promo kit → Links & QR codes).",
     "7. Download a social image in the size you post most, and print a flyer, poster or table tent if you meet business owners in person."]},
   {"h": "Go live", "p": [
     "8. Post or send one ready-made message per tool, with your disclosure line.",
     "9. Follow the 30-day plan: one useful post or conversation a day beats a burst of ads.",
     "10. Check the Dashboard weekly. Commissions wait 30 days, then pay out monthly once your ready balance reaches $50.00."]},
   {"h": "Remember", "p": [
     "Standard partners earn 25% recurring; VIP Top Influencers earn 30% recurring plus an audience discount code. Your own purchases never earn commission. The Code of Conduct lists what is not allowed."]}]},
 {"id": "vipkit", "title": "VIP Influencer Media Kit & Content Checklist", "who": "vip",
  "summary": "Everything a VIP needs to plan, film and post — talking points, formats, code rules and a pre-posting checklist.",
  "sections": [
   {"h": "Your VIP benefits", "p": [
     "30% recurring commission on Net Subscription Revenue, as set out in the Partner Agreement.",
     "One audience promo code chosen by EverProsperous (for example SARAH10). Customers who use your link get it applied automatically; anyone who types it at checkout credits you unless another partner's link was clicked more recently."]},
   {"h": "Talking points that convert", "p": [
     "Lead with the problem the tool removes (lost receipts, late invoices, food waste, short shipments) before naming the tool.",
     "Show it working: a 20-40 second screen recording of filling one form and printing or exporting the result.",
     "Say it plainly: free to start, no card needed, and the work stays in the customer's own browser.",
     "Give one price: the first paid plan per month, and that yearly billing gives two months free."]},
   {"h": "Formats that work", "p": [
     "Short video (Reels, TikTok, Shorts): hook in the first 2 seconds, demo, then the code on screen and in the caption.",
     "Carousel or thread: problem → 3 steps → result → link. Use the Social images in Portrait 1080×1350 or Square 1080×1080.",
     "Long-form (YouTube, blog, newsletter): a real walkthrough plus the comparison handout for business owners.",
     "Live or in person: the 11×17 poster or table tent with your QR code, and the tear-off sign for community boards."]},
   {"h": "Before you post — checklist", "p": [
     "☐ Disclosure is visible without clicking 'more' (for example '#ad — I earn a commission').",
     "☐ Your tracked link or QR code is used, not the plain website address.",
     "☐ Your promo code is spelled exactly as issued and only shared where the VIP Promo Code Rules allow.",
     "☐ No claims of legal, tax, safety or compliance guarantees — the tools organize records; they do not replace professional advice.",
     "☐ Prices match the Prices table in the portal on the day you post.",
     "☐ Only EverProsperous badges, logos and images from the Promo kit are used, without changes to the logo."]},
   {"h": "Keeping VIP status", "p": [
     "Keep your proof token in your public bio or pinned post until your application is approved. The Program Policy Summary explains how VIP status is granted. Breaking the Code of Conduct or the FTC rules can end VIP status and the Agreement."]}]},
]
added = 0
for x in NEW:
    if x["id"] not in have: d["docs"].append(x); added += 1
open(p, "w", encoding="utf-8").write(s[:i] + json.dumps(d, ensure_ascii=False) + s[i + e:])
print("docs added", added, "total", len(d["docs"]))
