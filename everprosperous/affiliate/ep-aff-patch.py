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

# EP-AFF-VIP: account lock-in + automatic VIP audience promo code (two-tier program).
VIP = "EP-AFF-VIP"
s = open(p).read()
if VIP not in s:
    s = must(s, 'import { refForCheckout } from "@/lib/ep-aff.server";', 'import { refForCheckout, refInfoForCheckout } from "@/lib/ep-aff.server";', "vip import")
    s = must(s, '    const affCode = it.donation ? "" : await refForCheckout(body.ref, user.email, context);\n',
      '    const affInfo = it.donation ? { code: "" } : await refInfoForCheckout(body.ref, user.email, context);\n'
      '    const affCode = affInfo.code || "";\n', "vip ref")
    s = must(s, '    if (await taxOn()) params["automatic_tax[enabled]"] = "true";\n',
      f'    // {VIP}: VIP Top Influencer audience discount — applied automatically, so the buyer types nothing.\n'
      '    if (affCode) {\n'
      '      const extra = { ep_attribution: affInfo.via || "link", ep_tier: affInfo.tier || "", ep_promo_code: affInfo.promo_id ? affInfo.promo_code || "" : "" };\n'
      '      for (const [k, v] of Object.entries(extra)) { params[`metadata[${k}]`] = v; if (it.mode === "subscription") params[`subscription_data[metadata][${k}]`] = v; else params[`payment_intent_data[metadata][${k}]`] = v; }\n'
      '      if (affInfo.promo_id) { delete params.allow_promotion_codes; params["discounts[0][promotion_code]"] = affInfo.promo_id; }\n'
      '    }\n'
      '    if (await taxOn()) params["automatic_tax[enabled]"] = "true";\n', "vip discount")
    s = must(s, '    const r = await stripe("/checkout/sessions", { method: "POST", params, idem: crypto.randomUUID() });\n',
      '    let r = await stripe("/checkout/sessions", { method: "POST", params, idem: crypto.randomUUID() });\n'
      '    if ((!r.ok || !r.j.url) && params["discounts[0][promotion_code]"]) { console.error("[ep-aff] VIP promo rejected, retrying without it", r.j?.error?.message); delete params["discounts[0][promotion_code]"]; params.allow_promotion_codes = "true"; affInfo.promo_id = ""; r = await stripe("/checkout/sessions", { method: "POST", params, idem: crypto.randomUUID() }); }\n', "vip retry")
    _i = s.index("let r = await stripe(\"/checkout/sessions\"")
    _old = '    return json({ url: r.j.url });\n'
    _j = s.index(_old, _i)
    s = s[:_j] + '    return json({ url: r.j.url, ...(affCode && affInfo.promo_id ? { vip_discount: { code: affInfo.promo_code, percent: affInfo.promo_pct || 0 } } : {}) });\n' + s[_j + len(_old):]
    open(p, "w").write(s)
    print("VIP checkout patched")
else:
    print("VIP checkout already patched")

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
