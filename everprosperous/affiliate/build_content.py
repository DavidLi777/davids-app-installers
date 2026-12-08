#!/usr/bin/env python3
"""Builds public/ep-aff-content.js: the default Partner Program library shared by all 16 sites.
The developer can override any part of it from the hub's Command Center (stored on the hub)."""
import json, os

apps_raw = json.load(open(os.path.join(os.path.dirname(__file__), "data/apps.json")))
ORDER = ["invoices", "quotes", "documents", "price-menu-studios", "qr-menus", "business-card-studios", "brand-maker",
         "signature-studios", "reviews", "comments", "faq", "checklists", "agendas", "holidays", "equipment-trackers"]
NAMES = {"invoices": "Invoices", "quotes": "Quotes", "documents": "Documents", "price-menu-studios": "Price Menu Studios", "qr-menus": "QR Menus",
         "business-card-studios": "Business Card Studios", "brand-maker": "Brand Maker", "signature-studios": "Signature Studios", "reviews": "Reviews",
         "comments": "Comments", "faq": "FAQ", "checklists": "Checklists", "agendas": "Agendas", "holidays": "Holidays", "equipment-trackers": "Equipment Trackers"}
BUYER = {
    "invoices": ("Freelancers, consultants and small service businesses who bill clients every week", ["agencies", "offices"]),
    "quotes": ("Agencies, contractors, caterers and banquet or event venues that send priced proposals", ["agencies", "hospitality"]),
    "documents": ("Law offices, realtors, HR teams and anyone who merges, splits or stamps PDFs daily", ["legal", "offices"]),
    "price-menu-studios": ("Salons, barbers, med-spas, nail and lash studios with a service price list", ["salons"]),
    "qr-menus": ("Restaurants, cafés, bars and food trucks that change prices or specials often", ["hospitality"]),
    "business-card-studios": ("Realtors, brokerages, sales reps and anyone who hands out contact details", ["legal", "agencies"]),
    "brand-maker": ("Creators, e-commerce brands and local shops that need one link for every profile", ["ecommerce", "agencies"]),
    "signature-studios": ("Companies rolling out consistent email signatures to a team", ["offices", "agencies"]),
    "reviews": ("Any local business that lives on Google reviews — restaurants, clinics, salons, trades", ["hospitality", "salons"]),
    "comments": ("Service businesses and agencies that want testimonials on their website", ["agencies", "ecommerce"]),
    "faq": ("Online shops and service businesses tired of answering the same questions", ["ecommerce", "agencies"]),
    "checklists": ("Restaurants, warehouses, fleets and facilities that run recurring inspections", ["offices", "hospitality"]),
    "agendas": ("Team leads, departments and agencies that run regular meetings", ["offices", "agencies"]),
    "holidays": ("Small and mid-size teams tracking vacations, holidays and PTO balances", ["offices"]),
    "equipment-trackers": ("Office, warehouse and operations managers who lend out tools and devices", ["offices"]),
}
apps = []
for s in ORDER:
    a = apps_raw[s]
    p1, p2 = a["plans"]
    apps.append({
        "slug": s, "name": "EverProsperous " + NAMES[s], "short": NAMES[s], "url": f"https://everprosperous-{s}.everprosperouscompany.com",
        "tag": a["tag"], "value": a["value"],
        "plans": [{"name": p1[0], "price": p1[1], "features": p1[2].split(" | ")}, {"name": p2[0], "price": p2[1], "features": p2[2].split(" | ")}],
        "points": [a["value"].split(". ")[0].rstrip(".") + ".", p1[2].split(" | ")[0] + " on " + p1[0] + ".", "Free plan to start — upgrade only when it pays for itself."],
        "buyer": BUYER[s][0], "personas": BUYER[s][1],
    })

CONTRACT = {
    "title": "EverProsperous Independent Affiliate Partner Agreement",
    "intro": "This Agreement is between EverProsperous (operated by David Li, the “Company”) and the person or business signing below (the “Partner”). It covers referrals to the EverProsperous Business Studios hub and its fifteen standalone websites (together, the “EverProsperous Sites”). By typing your full legal name as your electronic signature and ticking the agreement box, you agree to these terms, and you agree that your electronic signature has the same effect as a handwritten one.",
    "sections": [
        {"h": "Section 1 — Independent Contractor Status", "p": [
            "The Partner acts only as an independent contractor. Nothing in this Agreement makes the Partner an employee, joint venturer, partner in law, franchisee or legal agent of the Company, and the Partner may not make promises or sign anything on the Company’s behalf.",
            "The Partner is solely responsible for all self-employment, federal, state, local and foreign taxes on commissions received, and for the costs of their own promotion."]},
        {"h": "Section 2 — 30% Commission on Net Subscription Revenue", "p": [
            "The Partner earns a recurring commission of thirty percent (30%) of Net Subscription Revenue actually collected through Web (Stripe) checkout for paid memberships and gift cards on the EverProsperous Sites, from customers who arrive through the Partner’s referral link, for as long as that customer’s paid membership stays active and the Partner remains in good standing.",
            "“Net Subscription Revenue” means the amount the customer actually paid, after coupon and promo-code discounts, and excluding sales tax, VAT and similar taxes, refunds, chargebacks and disputed amounts.",
            "Commission is never calculated on list prices before discounts, on taxes, on donations, or on purchases made through the Apple App Store, Google Play or any other in-app purchase system. Commission is a referral fee; it is not a share of the Company’s profits or ownership.",
            "Attribution: a referral is credited to the last partner link the customer used within the previous sixty (60) days (last-click). Self-referrals — purchases by the Partner or by an account using the Partner’s own email — earn no commission. The Company’s records are final for attribution, except in the case of manifest error."]},
        {"h": "Section 3 — 30-Day Refund Hold and $50.00 Minimum Payout", "p": [
            "Each commission stays on a thirty (30) day pending hold from the customer’s payment date so that refunds and chargebacks can clear. Commissions on refunded or charged-back payments are reversed; if a commission was already paid, the amount is deducted from the Partner’s next payout.",
            "Once cleared, approved balances of fifty U.S. dollars (USD $50.00) or more are paid monthly, normally in the first week of the month, by PayPal Payouts, Wise or bank transfer to the payout details the Partner provides. Balances under $50.00 roll over to the next month. The Partner bears any fees charged by their own payment provider."]},
        {"h": "Section 4 — Required Tax Forms (IRS Form W-9 / Form W-8BEN)", "p": [
            "Before any payout, the Partner must provide a valid, signed IRS Form W-9 (U.S. persons and entities) or Form W-8BEN / W-8BEN-E (non-U.S. persons and entities). Payouts stay locked until the form is received and verified.",
            "U.S. Partners paid USD $600 or more in a calendar year will receive IRS Form 1099-NEC for that year. The Partner agrees to keep their tax details current and to tell the Company promptly of any change."]},
        {"h": "Section 5 — Marketing, Brand-Bidding and Anti-Fraud Rules", "p": [
            "The Partner shall not: (a) refer themselves, their own accounts or people buying on their behalf; (b) use cookie-stuffing, forced clicks, hidden frames, pop-unders, iframe or redirect spoofing, or any method that sets a referral without a real, intentional click; (c) send unsolicited bulk email, text messages or social messages, or break anti-spam laws such as CAN-SPAM, CASL or GDPR; (d) make false, misleading or exaggerated claims about the EverProsperous Sites, or promise any level of income or earnings; (e) bid on “EverProsperous”, any EverProsperous product name, trademark or domain, or close misspellings of them, as keywords in paid search or paid social advertising (including Google, Bing, Meta, TikTok and LinkedIn), or use them in ad copy, display URLs or domain names; or (f) pose as the Company or as Company support.",
            "The Partner must clearly disclose the affiliate relationship wherever they promote the EverProsperous Sites, in line with the U.S. Federal Trade Commission’s Endorsement Guides and local equivalents (for example “#ad” or “I earn a commission if you buy through my link”).",
            "Any violation allows the Company to terminate this Agreement immediately and to withhold and cancel all unpaid commissions connected with the violation."]},
        {"h": "Section 6 — Intellectual Property, Confidentiality and Termination", "p": [
            "The Company grants the Partner a revocable, non-exclusive, non-transferable license to use the promotional materials the Company provides in the Partner Portal, unaltered except for adding the Partner’s referral link, solely to promote the EverProsperous Sites. All names, logos and content remain the Company’s property. The Partner keeps confidential any non-public information about the Company, its customers and its commission records.",
            "Either party may end this Agreement at any time by written notice (email is enough). After a termination that is not for fraud or a breach of Section 5, valid commissions that have cleared the 30-day hold are paid on the next scheduled payout, subject to the $50.00 minimum and the tax-form requirement; no new commissions accrue after the termination date.",
            "The Company may update these terms or commission rates with at least thirty (30) days’ notice; continuing to promote after the effective date means acceptance. To the fullest extent the law allows, neither party is liable for indirect or consequential damages, and the Company’s total liability is limited to commissions owed and unpaid.",
            "This Agreement is governed by the laws of the State of California, USA, without regard to conflict-of-law rules, and is the entire agreement on this subject. If any part is unenforceable, the rest still applies."]},
    ],
    "closing": "Questions about this Agreement: davidsapplicationstore@gmail.com.",
}

TEMPLATES = {
    "A": {"title": "(A) Standard Affiliate Partner Agreement — master template", "body": "[Uses the full Agreement text above, Sections 1–6.]\n\nPartner legal name: ______________________________\nBusiness / entity name (optional): ______________________________\nCountry of tax residence: ______________________________\nPayout email: ______________________________\nReferral code: ______________________________\n\nPartner electronic signature (typed full legal name): ______________________________\nDate (UTC): ____________________     Contract Certificate ID: ____________________\n\nFor EverProsperous: David Li     Signature: ______________________________     Date: ____________________"},
    "B": {"title": "(B) VIP / Agency Custom Commission Addendum", "body": "VIP / AGENCY CUSTOM COMMISSION ADDENDUM\n\nThis Addendum amends the EverProsperous Independent Affiliate Partner Agreement between EverProsperous (David Li) and:\n\nPartner: ______________________________     Contract Certificate ID: ____________________\n\n1. Custom rate. From ____________ (effective date), Section 2 is amended so that the Partner earns ______% (instead of 30%) of Net Subscription Revenue on qualifying referrals.\n2. Scope. The custom rate applies to: [ ] all EverProsperous Sites   [ ] only these sites: ______________________________\n3. Term. The custom rate lasts until ____________ / until ______ paying customers are referred / until either party ends it with 30 days’ written notice (circle one). Afterwards the standard 30% rate applies.\n4. Extras (optional): co-branded landing page [ ] · quarterly performance review [ ] · other: ______________________________\n5. Everything else. All other terms of the Agreement — including the 30-day hold, the $50.00 minimum, tax forms and the Section 5 rules — stay unchanged and apply to this Addendum.\n\nPartner signature: ______________________________     Date: ____________\nEverProsperous (David Li): ______________________________     Date: ____________"},
    "C": {"title": "(C) Affiliate Termination & Notice Letter", "body": "NOTICE OF TERMINATION — EVERPROSPEROUS AFFILIATE PARTNER AGREEMENT\n\nDate: ____________\nTo: ______________________________ (Partner)     Referral code: ____________     Contract Certificate ID: ____________\n\nThis letter gives notice that the EverProsperous Independent Affiliate Partner Agreement between you and EverProsperous ends on ____________ (the “Termination Date”).\n\nReason (tick one):\n[ ] Ended by either party on notice (Section 6) — no fault.\n[ ] Breach of Section 5 (marketing, brand-bidding or anti-fraud rules): ______________________________\n[ ] Other: ______________________________\n\nWhat happens next:\n• Your referral link stops earning on the Termination Date.\n• For a no-fault ending: valid commissions that clear the 30-day hold will be paid on the next scheduled payout, subject to the $50.00 minimum and a verified tax form.\n• For a Section 5 breach: unpaid commissions connected with the breach are cancelled.\n• Please stop using EverProsperous names, logos and promotional materials and remove your referral links within 10 days.\n\nQuestions: davidsapplicationstore@gmail.com\n\nEverProsperous — David Li\nSignature: ______________________________"},
}

MODULES = [
    {"id": "m1", "title": "Module 1 — How EverProsperous works and why it converts", "summary": "What you are selling, who it is for, and how your link is tracked.", "lessons": [
        {"h": "Fifteen focused tools instead of one bloated suite", "body": "EverProsperous is a family of fifteen standalone business tools — invoices, quotes, PDFs, menus, QR menus, business cards, link-in-bio pages, email signatures, reviews, testimonials, FAQs, checklists, agendas, time-off and equipment tracking — plus the EverProsperous Business Studios hub that lists them all. Each tool does one job well and is priced on its own, so a business pays only for what it uses instead of a large all-in-one suite with features it never opens."},
        {"h": "Free forever to start", "body": "Every tool has a free plan. Customers can try the real product without a card, then upgrade when the paid features (watermark removal, unlimited items, team or multi-location tools) are worth it. Your pitch is never “buy this” — it is “try this free, it takes two minutes”."},
        {"h": "Work stays on the customer’s device", "body": "The documents, menus, records and designs customers create are built and saved in their own browser on their own device rather than in a shared cloud database. Their EverProsperous account holds only sign-in and billing details, and payments are handled by Stripe. Be accurate: anything a customer chooses to publish — a shared link, an embedded widget, a QR menu — is visible to the people they share it with. Never promise legal or regulatory compliance (for example HIPAA); say instead that customer files stay on their device."},
        {"h": "Pricing you can quote with confidence", "body": "Each tool has two paid plans billed monthly or yearly. Yearly = 10 × monthly (two months free). Gift cards cost the same as one month or one year of the chosen plan. Sales tax may be added at checkout where it applies. See the Swipe Vault for the exact plan names and prices of all fifteen tools."},
        {"h": "How your referral link is tracked (60 days, every site)", "body": "Add ?ref=YOURCODE (or ?via=YOURCODE) to any EverProsperous link. When someone clicks it, your code is saved in their browser for 60 days. If they click another partner’s link later, the latest link wins (last-click). Links from the hub to any of the fifteen apps carry your code along automatically, so you can send people to the hub and still get credit for whichever app they buy. Your code is attached to their Stripe checkout, so the first payment and every renewal are tagged to you. Buying through your own link does not count."},
    ]},
    {"id": "m2", "title": "Module 2 — Finding high-intent business buyers", "summary": "Which tool to pitch to whom.", "lessons": [
        {"h": "Restaurants, cafés and bars", "body": "Lead with QR Menus (change prices without reprinting), Reviews (QR counter cards that bring in Google reviews) and Checklists (opening, closing and food-safety checks). Best moment: menu reprints, new owners, health-inspection season."},
        {"h": "Salons, barbers, med-spas and local clinics", "body": "Lead with Price Menu Studios (clean service menu with mirror and counter cards), Reviews and Business Card Studios. Best moment: price changes, a new location, new staff."},
        {"h": "Law offices, realtors and brokerages", "body": "Lead with Documents (merge, split, Bates-number and watermark PDFs on the device — files are not uploaded), Business Card Studios (team cards with shared branding) and Signature Studios. Best moment: onboarding new agents or associates."},
        {"h": "Agencies, consultants and freelancers", "body": "Lead with Quotes (interactive proposals with digital sign-off), Invoices, Comments (testimonial walls) and FAQ widgets they can install on client sites. Agencies are your multipliers: one agency can roll tools out to many clients."},
        {"h": "E-commerce and creator brands", "body": "Lead with Brand Maker (link-in-bio page), FAQ (fewer support emails) and Comments (social proof on product pages)."},
        {"h": "Office, HR and warehouse managers", "body": "Lead with Holidays (PTO balances), Agendas (meetings with action items), Equipment Trackers (QR asset labels and check-out history) and Checklists. Best moment: new fiscal year, audits, team growth."},
        {"h": "Qualify in one question", "body": "Ask “What do you use for this today, and what does it cost you each month?” If the answer is a spreadsheet, paper, or a suite they barely use, you have a fit."},
    ]},
    {"id": "m3", "title": "Module 3 — High-converting promotion channels", "summary": "Playbooks that work without spam.", "lessons": [
        {"h": "Web designers and POS / IT installers", "body": "At client handoff, set up two or three free EverProsperous tools for them (for example QR Menus + Reviews for a restaurant) using your link. Leave a one-page handout (see Customer Handouts). Clients upgrade when they hit the free limits — and you are already credited."},
        {"h": "Short video: the 30-second tool demo", "body": "Hook (3 s): name the pain. Demo (20 s): screen-record the tool doing the job. Close (7 s): “Free to start — link in bio.” Disclose with #ad or “affiliate link”. Use the video hooks in the Swipe Vault."},
        {"h": "LinkedIn comparison posts", "body": "Post a simple before/after: what a task takes in a spreadsheet versus the tool, and what each costs per month. Put your link in the post or first comment, with a disclosure. Never name or criticise a competitor by name."},
        {"h": "Local business email outreach", "body": "Email businesses you have a real reason to contact (existing clients, people who asked, local networking contacts). Keep it short, personal and specific to one problem. Include your name, business address and an easy opt-out. No purchased lists, no bulk blasts."},
        {"h": "Blogs and resource pages", "body": "Write genuinely useful guides (“How to get more Google reviews without being pushy”) and recommend the matching tool with your link and a disclosure. Use the official partner badges from the Promo Kit."},
    ]},
    {"id": "m4", "title": "Module 4 — Compliance, disclosure and commission rules", "summary": "Stay paid and stay in good standing.", "lessons": [
        {"h": "Always disclose", "body": "Wherever you share your link, say clearly that you earn a commission. Examples: “#ad — I earn a commission if you buy through my link.” · “Affiliate link: I may earn a commission at no extra cost to you.” Put it next to the link, not hidden at the bottom."},
        {"h": "No brand bidding", "body": "Never bid on “EverProsperous”, any EverProsperous product name or domain, or misspellings of them, in Google, Bing, Meta, TikTok, LinkedIn or any other paid ads, and never use them in ad copy or domain names. This ends partnerships immediately (Agreement Section 5)."},
        {"h": "No spam, no fake clicks, no self-referrals", "body": "No bulk unsolicited messages, no cookie-stuffing or hidden frames, no buying through your own link, no income promises."},
        {"h": "The exact commission math", "body": "Commission = 30% × (amount the customer actually paid − sales tax − refunds). Coupons are already taken off the amount paid. Example: a $29/month plan with a 20% coupon → customer pays $23.20 + tax; your commission = 30% × $23.20 = $6.96. Donations, app-store purchases and taxes never earn commission."},
        {"h": "Holds, minimums and tax forms", "body": "Each commission waits 30 days for refunds to clear. Cleared balances of $50.00 or more are paid monthly by PayPal, Wise or bank transfer once your contract is signed and your W-9 or W-8BEN is verified. U.S. partners paid $600+ in a year receive Form 1099-NEC."},
    ]},
]

SCRIPTS = {
    "email": {"subject": "A simpler way to handle {TASK} at {BUSINESS}", "body": "Hi {FIRST_NAME},\n\nI noticed {BUSINESS} {OBSERVATION}. Many {BUYER_SHORT} I work with were spending real time on this every week.\n\nI’ve been recommending {APP}: {TAG_LOWER}.\n• {POINT1}\n• {POINT2}\n• {POINT3}\n\nIt’s free to start. Paid plans are {PLAN1} at ${P1}/month and {PLAN2} at ${P2}/month (or ${Y1}/year — two months free).\n\nTry it here: [YOUR_LINK]\n\nHappy to set it up with you in ten minutes.\n\n{PARTNER}\n\n(Disclosure: I earn a commission if you upgrade through my link. Reply “no thanks” and I won’t follow up.)"},
    "post": {"body": "Small-business tip: if {TASK} still lives in a spreadsheet or on paper, look at {APP}.\n\n✅ {POINT1}\n✅ {POINT2}\n✅ Free plan to start; Pro is ${P1}/mo\n\nNo bloated suite, no seat-based pricing — just the one tool you need.\n\n[YOUR_LINK]\n\n#ad — I earn a commission if you upgrade through my link."},
    "hook": {"body": "HOOK (0–3s): “Still doing {TASK} the hard way?”\nDEMO (3–23s): Screen-record {APP}: {DEMO}.\nCLOSE (23–30s): “It’s free to start — link in bio.”\nCAPTION: {APP} — {TAG_LOWER}. Free to start. [YOUR_LINK] #ad #smallbusiness"},
    "objections": [
        {"q": "“We already use an expensive all-in-one suite.”", "a": "Totally fair. Keep it if your team uses most of it. If you mainly use it for {TASK}, {APP} does that one job for ${P1}/month with a free plan to test first — no long contract. Worth a 10-minute side-by-side: [YOUR_LINK]"},
        {"q": "“Is my data safe in the browser?”", "a": "What you create in {APP} is saved in your own browser on your device rather than in a shared cloud database; your account only stores sign-in and billing, and payments go through Stripe. Anything you choose to share — like a public link — is visible to the people you share it with. You can export backups any time. [YOUR_LINK]"},
        {"q": "“Can I try it free first?”", "a": "Yes — {APP} has a free plan with no card required. Upgrade only if the paid features are worth it: {PLAN1} is ${P1}/month, or ${Y1}/year (two months free). Start here: [YOUR_LINK]"},
    ],
}
TASKS = {"invoices": ("invoicing", "sends invoices", "create an invoice with tax and a deposit in under a minute"), "quotes": ("quotes and proposals", "sends proposals", "build a proposal with selectable packages and live totals"),
         "documents": ("PDF merging and splitting", "handles a lot of PDFs", "merge three PDFs and add a watermark without uploading them"), "price-menu-studios": ("your service price list", "has a service menu", "build a price menu and print a mirror card"),
         "qr-menus": ("menu updates", "updates its menu", "change a price and show the QR table card updating"), "business-card-studios": ("business cards", "hands out business cards", "design a digital card and save it to a phone by QR"),
         "brand-maker": ("your link-in-bio page", "links out from social profiles", "build a link-in-bio page with products and socials"), "signature-studios": ("email signatures", "has a team sending email", "design a signature and paste it into Gmail"),
         "reviews": ("asking for Google reviews", "relies on Google reviews", "make a review QR card and scan it with a phone"), "comments": ("testimonials", "has happy customers", "turn three testimonials into an embeddable wall of proof"),
         "faq": ("answering the same questions", "answers lots of customer questions", "build a searchable FAQ widget and embed it"), "checklists": ("inspection checklists", "runs recurring checks", "run a checklist from a QR station placard on a phone"),
         "agendas": ("meeting agendas", "runs regular meetings", "run a timed agenda and capture action items"), "holidays": ("time-off tracking", "tracks staff time off", "add a vacation and watch the PTO balance update"),
         "equipment-trackers": ("equipment tracking", "lends out equipment", "check a tool out by scanning its QR label")}
for a in apps:
    t = TASKS[a["slug"]]
    a["task"], a["observation"], a["demo"] = t

HANDOUTS = {
    "A": {"title": "All-in-One Suite vs. EverProsperous Standalone Tools", "subtitle": "A one-page buyer comparison", "intro": "Many businesses pay for a large bundled suite — often hundreds of dollars a month — and use only one or two features. EverProsperous prices each tool on its own, with a free plan to start.",
          "rows": [["Pricing model", "Bundle price for everything, often per seat", "Pay only for the tool you use; one flat price per plan"],
                   ["Monthly cost (example)", "$250 / month (enter yours: $______)", "$12 – $69 / month per tool, free plan to start"],
                   ["Contract", "Annual contracts are common", "Monthly or yearly — yearly gives two months free"],
                   ["Setup time", "Days or weeks of onboarding", "Minutes; works in any modern browser"],
                   ["Where your work lives", "On the vendor’s shared servers", "In your own browser on your device; the account holds only sign-in and billing"],
                   ["Try before you buy", "Demo call or limited trial", "Free plan, no card required"]],
          "footer": "Prices are per tool, in USD, before any sales tax. Example suite cost is illustrative — compare with your own bill."},
    "B": {"title": "Why Browser-Local Work Protects Your Business Data", "subtitle": "Security & privacy one-pager", "intro": "EverProsperous tools are built to keep your work on your own device.",
          "points": [{"h": "Your files stay with you", "p": "Documents, menus, records and designs you create are built and saved in your browser on your device, not uploaded to a shared cloud database. EverProsperous Documents, for example, merges and splits PDFs without uploading them."},
                     {"h": "Accounts hold only what they need", "p": "Your EverProsperous account stores your sign-in and billing details. Card payments are handled by Stripe; card numbers never touch EverProsperous."},
                     {"h": "Smaller attack surface", "p": "Data that never leaves your device cannot be exposed in a vendor’s server breach."},
                     {"h": "You decide what to share", "p": "Anything you choose to publish — a shared link, an embedded widget, a QR menu — is visible to the people you share it with. Keep backups with the built-in export."},
                     {"h": "Good practice", "p": "Use a device lock and an up-to-date browser, and export backups regularly. This sheet is general information, not legal or compliance advice; check your own obligations (for example HIPAA or bar rules) with your advisor."}],
          "footer": "Ideal for law offices, clinics, HR teams and anyone handling client paperwork."},
    "C": {"title": "Industry quick-start guides", "subtitle": "Which EverProsperous tools solve your daily bottlenecks", "industries": [
        {"name": "Restaurants & Hospitality", "intro": "Menus, reviews and daily checks without reprinting or paper.", "apps": ["qr-menus", "reviews", "checklists", "holidays"]},
        {"name": "Salons & Local Clinics", "intro": "Clear prices, more reviews and professional contact details.", "apps": ["price-menu-studios", "reviews", "business-card-studios", "brand-maker"]},
        {"name": "Agencies & Small Offices", "intro": "Win work, bill it and run the team.", "apps": ["quotes", "invoices", "documents", "agendas", "signature-studios", "equipment-trackers"]},
    ]},
}

GOLIVE = [
    {"title": "Step 1 — Stripe products, prices and tax", "items": [
        "Every standalone site already has its Stripe catalogue: one product per site with lookup keys ep_<site>_<plan>_monthly and ep_<site>_<plan>_yearly (yearly = 10 × monthly), gift-card prices for 1 month and 1 year, and a separate tax-exempt donations product. Prices are created or updated by each site’s protected setup endpoint (/api/ep-stripe-setup), so plan prices never live in the browser.",
        "The hub (EverProsperous Business Studios) has no plans — only $25 / $50 / $100 and custom $1–$10,000 donations.",
        "Turn on Stripe Tax in the Stripe Dashboard (Settings → Tax): add your origin address and register where you collect tax. The sites detect Stripe Tax automatically and add tax on top of memberships and gift cards. Donations use the non-taxable tax code and are never taxed.",
        "Switch from test to live: paste the live secret key (sk_live_…) into each app’s STRIPE_SECRET_KEY secret yourself, then run each site’s setup once to create the live prices."]},
    {"title": "Step 2 — Metadata pass-through (already wired)", "items": [
        "When a visitor arrives with ?ref= or ?via=, the code is stored for 60 days and sent with Web checkout requests. The server checks the code with the hub (real, active, not the buyer’s own) and writes { affiliate_id, app_name, app_slug, plan_tier, billing_cycle, ep_aff: \"1\" } into the Checkout Session metadata AND subscription_data.metadata (memberships) or payment_intent_data.metadata (gift cards), so the first charge and every renewal carry the tag.",
        "Donations, Apple App Store and Google Play purchases are never tagged."]},
    {"title": "Step 3 — Booking commissions (no extra server needed)", "items": [
        "Command Center → “Sync from Stripe” reads every tagged subscription invoice (first payment + renewals) and every tagged gift-card payment, and books 30% of: amount paid − sales tax − refunds. Coupons are already deducted. Refunds reverse pending commissions inside the 30-day hold, or become a claw-back on the next payout if already paid. Self-referrals are blocked.",
        "Optional real-time webhook: in Stripe → Developers → Webhooks, add endpoint https://everprosperouscompany.com/api/ep-aff-webhook with events invoice.paid, checkout.session.completed and charge.refunded. Copy its signing secret (whsec_…) and paste it yourself into the hub app’s secret STRIPE_AFF_WEBHOOK_SECRET. No Cloudflare Worker is needed — the hub is the endpoint.",
        "Telemetry: every site reports users, paid subscribers, revenue and donations to the hub automatically through a private server-to-server link (shared secret EP_HUB_SECRET); “Refresh Live Sync” pulls fresh numbers from all 15 apps."]},
    {"title": "Step 4 — Monthly closing routine (1st of each month)", "items": [
        "Click “Sync from Stripe”.",
        "Contracts & Tax Vault: verify any newly submitted W-9 / W-8BEN forms (check the signed PDF the partner emailed to davidsapplicationstore@gmail.com).",
        "Payouts: export the PayPal Payouts or Wise batch CSV — it includes only partners who pass the lock (signed contract + verified tax form + $50.00+ cleared).",
        "Send the batch in PayPal (Pay & Get Paid → Payouts) or Wise (Batch payments), then press “Mark Paid & Log Receipt” for each partner with the batch or transaction reference.",
        "January: issue Form 1099-NEC to every U.S. partner flagged as paid $600+ in the prior calendar year (filing deadline January 31), using the legal name and tax ID from their signed W-9."]},
]

BADGES = [{"id": "partner", "text": "Official EverProsperous Partner", "sub": "Recommended business tools"}, {"id": "zero", "text": "Zero-Bloat Business Tools", "sub": "by EverProsperous"}]

LIB = {"version": 1, "brand": "EverProsperous", "owner": "David Li", "contact": "davidsapplicationstore@gmail.com", "hub": "https://everprosperouscompany.com",
       "apps": apps, "contract": CONTRACT, "templates": TEMPLATES, "modules": MODULES, "scripts": SCRIPTS, "handouts": HANDOUTS, "golive": GOLIVE, "badges": BADGES}
out = "/* EverProsperous Partner Program — default library (training, swipe vault, handouts, agreement).\n   The developer can override any part from the hub Command Center. */\nwindow.EP_AFF_DEFAULTS=" + json.dumps(LIB, ensure_ascii=False) + ";\n"
os.makedirs(os.path.join(os.path.dirname(__file__), "public"), exist_ok=True)
open(os.path.join(os.path.dirname(__file__), "public/ep-aff-content.js"), "w").write(out)
print(len(out), "bytes")
