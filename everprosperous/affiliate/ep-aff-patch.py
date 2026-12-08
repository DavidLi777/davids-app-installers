#!/usr/bin/env python3
"""EverProsperous Partner Program: patch an EP app in place (run from the app root). Safe to run twice."""
import sys
MARK = "EP-AFF-META"
def must(s, old, new, label):
    n = s.count(old)
    if n != 1: sys.exit(f"pattern '{label}' found {n} times (expected 1)")
    return s.replace(old, new)

p = "src/lib/ep-stripe.server.js"
s = open(p).read()
if MARK not in s:
    s = must(s, 'import { secrets } from "base44:runtime";\n', 'import { secrets } from "base44:runtime";\nimport { refForCheckout } from "@/lib/ep-aff.server";\n', "import")
    s = must(s, "    const playerKey = accountKey(user);\n    let cents = 0;\n",
      "    const playerKey = accountKey(user);\n"
      f"    // {MARK}: partner referral (Web/Stripe only — never donations, never app-store purchases).\n"
      "    const affCode = it.donation ? \"\" : await refForCheckout(body.ref, user.email, context);\n"
      "    let cents = 0;\n", "checkout ref")
    s = must(s, '    if (await taxOn()) params["automatic_tax[enabled]"] = "true";\n',
      "    if (affCode) {\n"
      "      const am = { affiliate_id: affCode, app_name: EP.name, app_slug: EP.slug, plan_tier: (EP.tiers?.[it.tier]?.name) || it.tier || \"\", billing_cycle: it.cycle || (it.gift === \"yearly\" ? \"gift_1_year\" : \"gift_1_month\"), ep_aff: \"1\" };\n"
      "      for (const [k, v] of Object.entries(am)) {\n"
      "        params[`metadata[${k}]`] = v;\n"
      "        if (it.mode === \"subscription\") params[`subscription_data[metadata][${k}]`] = v;\n"
      "        else params[`payment_intent_data[metadata][${k}]`] = v;\n"
      "      }\n"
      "    }\n"
      '    if (await taxOn()) params["automatic_tax[enabled]"] = "true";\n', "metadata")
    open(p, "w").write(s)
    print("checkout patched")
else:
    print("checkout already patched")

p = "public/index.html"
s = open(p).read()
TAG = '<script src="/ep-aff.js" defer></script><!-- EP-AFF -->'
if "EP-AFF -->" not in s:
    i = s.lower().find("</head>")
    if i < 0: sys.exit("no </head> in index.html")
    s = s[:i] + TAG + "\n" + s[i:]
    open(p, "w").write(s)
    print("index.html: script added")
else:
    print("index.html already has the script")
