#!/usr/bin/env python3
# EP-TERM12 wording: every place the partner program is described now says commission is paid for the
# first 12 months of each referred subscription, and uses the 2026 $2,000 Form 1099-NEC threshold.
#   python3 t85.py <file> [<file> ...]      (edits in place; prints a count per file)
import json, re, sys

TERM_P = ("Twelve-Month Commission Term. Each referred subscription has its own twelve (12) month commission term, which starts "
          "on the date of that subscription’s first paid payment. A payment earns commission only if the billing period it pays for "
          "starts within that term; payments for billing periods that start after the term ends earn no commission. A monthly plan "
          "therefore earns commission on up to twelve (12) monthly payments, and a yearly plan on its first yearly payment. Upgrades, "
          "downgrades and switches between monthly and yearly billing on the same app continue the same term and do not restart it. "
          "If a customer cancels and subscribes to the same app again within ninety (90) days, the new subscription continues the "
          "original term. Clicking a Partner link again does not restart or extend any term. A purchase of a different EverProsperous "
          "app that is credited to the Partner under Section 3 starts its own twelve (12) month term for that app only and does not "
          "extend the term of any other subscription. Gift cards and other one-time payments earn commission once, on that payment.")

EXACT = [
    # contract: Standard tier
    ("on the EverProsperous Sites, from customers credited to the Partner, for as long as that customer’s paid membership stays active and the Partner remains in good standing.",
     "on the EverProsperous Sites, from customers credited to the Partner, on payments made during the first twelve (12) months of each referred subscription (see “Twelve-Month Commission Term” below), while the Partner remains in good standing."),
    ("The Partner earns a recurring commission of twenty-five percent (25%)", "The Partner earns a commission of twenty-five percent (25%)"),
    ("The Partner earns a recurring commission of thirty percent (30%) of Web (Stripe) Net Subscription Revenue",
     "The Partner earns a commission of thirty percent (30%) of Web (Stripe) Net Subscription Revenue, on the same twelve (12) month term per referred subscription,"),
    # VIP addendum template
    ("earns thirty percent (30%) of Web (Stripe) Net Subscription Revenue on qualifying referrals (instead of the Standard 25%)",
     "earns thirty percent (30%) of Web (Stripe) Net Subscription Revenue on qualifying referrals (instead of the Standard 25%), for the first twelve (12) months of each referred subscription"),
    # training lesson
    ("Your code is attached to their Stripe checkout, so the first payment and every renewal are tagged to you.",
     "Your code is attached to their Stripe checkout, so you earn on the first payment and on every renewal in the first 12 months of that subscription. Each different app they buy through your link gets its own 12 months."),
    # go-live notes
    ("reads every tagged subscription invoice (first payment + renewals)",
     "reads every tagged subscription invoice (first payment + renewals) and books commission only on invoices whose billing period starts within 12 months of that subscription’s first paid invoice (a same-app resubscription within 90 days continues the earlier term)"),
    # standard summaries
    ("Standard partners earn 25% recurring; VIP Top Influencers earn 30% recurring plus an audience discount code.",
     "Standard partners earn 25% and VIP Top Influencers earn 30% (plus an audience discount code) of each referred subscription’s payments for its first 12 months."),
    ("You earn 25% (VIP 30%) of Web (Stripe) Net Subscription Revenue, every renewal, for the life of the subscription",
     "You earn 25% (VIP 30%) of Web (Stripe) Net Subscription Revenue on each payment in the first 12 months of every referred subscription"),
    ("recurring for the life of each referred customer\\'s active web subscription", "for the first twelve (12) months of each referred customer\\'s web subscription"),
    ("recurring for the life of each referred customer's active web subscription", "for the first twelve (12) months of each referred customer's web subscription"),
    ("Recurring on Web (Stripe) Net Subscription Revenue for the life of each subscription.", "On Web (Stripe) Net Subscription Revenue for the first 12 months of each subscription."),
    ("paid monthly for the life of the account.", "paid monthly for the first 12 months of each subscription."),
    ("for the life of the subscription.", "for the first 12 months of each subscription."),
    ("per year while your clients stay subscribed", "in the first year of each client’s subscription"),
    ("25% of every payment while they stay subscribed.", "25% of every payment for their first 12 months."),
    ("/yr recurring while customers stay subscribed", "/yr in each customer’s first 12 months"),
    ("25% recurring (Standard) or 30% recurring (VIP)", "25% (Standard) or 30% (VIP), for the first 12 months of each subscription,"),
    ("Earn 25% recurring (30% VIP)", "Earn 25% (30% VIP) for 12 months"),
    ("As long as they subscribe", "First 12 months"),
    ("Two-tier recurring commissions", "Two-tier commissions for 12 months"),
    ("Monthly recurring commission", "Monthly commission (first 12 months)"),
    ("Your recurring commission per year", "Your commission in each customer’s first year"),
    ("Your recurring commission", "Your monthly commission (first 12 months)"),
    ("per month, recurring while customers stay subscribed", "per month, for each customer’s first 12 months"),
    ("/month in recurring commission", "/month in commission (first 12 months)"),
    ("— for as long as they keep paying", "— for the first 12 months they pay"),
    ("for as long as they keep paying", "for the first 12 months they pay"),
]

DUR = re.compile(
    r"(?P<lead>[,—–-]?\s*)(?:recurring\s+)?for as long as (?:that |the |each |a |it |they |your |this )?(?:referred |paid )?"
    r"(?:customers?(?:’s|'s|\\'s)?|clients?|subscriptions?|business(?:es)?|office|studio|facility|account|company|stores?|restaurants?|shops?|team|it|they)"
    r"[^.;\"<>)`]{0,90}?(?:subscribed|active(?: and paid)?|paid(?: web)? subscription|paying(?: web subscriber)?|in good standing|in force|stays active)"
    r"(?: and (?:the )?Partner remains in good standing| and this Agreement remains in force)?",
    re.I)
EVERY_MONTH = re.compile(r"every month (?:they|the customer|it|that customer) stays? (?:subscribed|active)", re.I)

def fix_text(t):
    o = t
    for a, b in EXACT: t = t.replace(a, b)
    t = DUR.sub(lambda m: m.group("lead") + "for the first 12 months of each referred subscription", t)
    t = EVERY_MONTH.sub("every month for the first 12 months of each referred subscription", t)
    t = re.sub(r"\b(25|30)% recurring commission\b", r"\1% commission for 12 months", t)
    t = re.sub(r"\b(25|30)% recurring\b(?! \(| for 12)", r"\1% for 12 months", t)
    t = re.sub(r"\b([Ee])arn recurring commission\b", lambda m: m.group(1) + "arn commission for 12 months", t)
    t = re.sub(r"\brecurring commission\b(?! for 12| \(first)", "commission for 12 months", t)
    t = re.sub(r"\bRecurring commission\b(?! for 12)", "Commission for 12 months", t)
    t = re.sub(r"30% for 12 months for 12 months", "30% for 12 months", t)
    t = re.sub(r"25% for 12 months for 12 months", "25% for 12 months", t)
    t = re.sub(r"commission for 12 months for 12 months", "commission for 12 months", t)
    t = re.sub(r"commission for 12 months( on [^.;<]{0,60}?) for the first 12 months", r"commission\1 for the first 12 months", t)
    t = re.sub(r"(\d+)% for 12 months monthly commission", r"\1% monthly commission", t)
    t = re.sub(r"\brecurring commissions\b", "12-month commissions", t)
    return t

# Form 1099-NEC: $600 -> $2,000 (2026), only where it is about payments to partners or contractors.
NEC = [
    (r"USD \$600 or more", "USD $2,000 or more"), (r"\$600 or more", "$2,000 or more"), (r"\$600\+", "$2,000+"),
    (r"of the \$600 1099-NEC threshold", "of the $2,000 1099-NEC threshold"), (r"Approaching \$600", "Approaching $2,000"),
    (r"Under \$600", "Under $2,000"), (r"under \$600", "under $2,000"), (r"partner paid \$600", "partner paid $2,000"),
    (r"Automatic \$600 1099-NEC", "Automatic $2,000 1099-NEC"),
]
def fix_nec(t, partner_only):
    if not partner_only:
        for a, b in NEC: t = re.sub(a, b, t)
        return t
    # in page HTML: only within 160 characters of partner/affiliate wording
    def rep(m):
        ctx = t[max(0, m.start() - 160): m.end() + 160]
        if not re.search(r"[Pp]artner|[Aa]ffiliate|EverProsperous", ctx): return m.group(0)
        s = m.group(0)
        for a, b in NEC: s = re.sub(a, b, s)
        return s
    return re.sub(r"(?:USD )?\$600(?: or more|\+)?|Approaching \$600|[Uu]nder \$600", rep, t)

def add_term(lib):
    try:
        for sec in lib.get("contract", {}).get("sections", []):
            ps = sec.get("p") or []
            if any(isinstance(x, str) and x.startswith("Standard Affiliate Tier.") for x in ps) and not any(isinstance(x, str) and x.startswith("Twelve-Month Commission Term.") for x in ps):
                i = max(k for k, x in enumerate(ps) if isinstance(x, str) and (x.startswith("Standard Affiliate Tier.") or x.startswith("VIP Top Influencer Tier.")))
                ps.insert(i + 1, TERM_P); return True
    except Exception: pass
    return False

def walk(o):
    if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
    if isinstance(o, list): return [walk(v) for v in o]
    if isinstance(o, str): return fix_nec(fix_text(o), False)
    return o

for path in sys.argv[1:]:
    try: s = open(path, encoding="utf-8").read()
    except Exception: continue
    o = s
    m = re.match(r"(\s*(?://[^\n]*\n\s*)*window\.EP_AFF_DEFAULTS\s*=\s*)(\{.*\})(\s*;?\s*)$", s, re.S)
    note = ""
    if m:
        lib = walk(json.loads(m.group(2)))
        if add_term(lib): note = " +term-clause"
        s = m.group(1) + json.dumps(lib, ensure_ascii=False) + m.group(3)
    else:
        s = fix_text(s)
        s = fix_nec(s, partner_only=path.endswith("index.html") and "ep-command" not in path and "ep-partner" not in path)
    if s != o:
        open(path, "w", encoding="utf-8").write(s)
        print("EP-TERM12-TEXT", path, "changed" + note)
    else:
        print("EP-TERM12-TEXT", path, "same")
