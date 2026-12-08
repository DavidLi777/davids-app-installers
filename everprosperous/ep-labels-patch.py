#!/usr/bin/env python3
"""EverProsperous: label every Stripe payment so the shared webhook in David's Application Store
records it with the site, product and buyer. Run from an app's root after ep-auth-patch.py. Safe to run twice."""
import sys
MARK = "EP-STORE-LABELS"
p = "src/lib/ep-stripe.server.js"
s = open(p).read()
if "EP-ACCOUNT-GATE" not in s: sys.exit("run ep-auth-patch.py first")
if MARK not in s:
    old = '    if (it.gift) {\n      const g = body.gift'
    if s.count(old) != 1: sys.exit("pattern not found")
    s = s.replace(old, f'''    // {MARK}: the owner's single Stripe webhook (David's Application Store → Transactions) reads these.
    const label = `${{EP.name}} — ${{it.nickname}}`.slice(0, 200);
    const who = {{ product_sku: `${{EP.app}}:${{key}}`, product_name: label, payer_email: String(user.email || ""), payer_name: String(user.full_name || ""), app: EP.app, base44_app_id: EP.appId }};
    if (it.mode === "payment") {{
      params["payment_intent_data[description]"] = label;
      for (const [k, v] of Object.entries(who)) params[`payment_intent_data[metadata][${{k}}]`] = v;
    }} else {{
      params["subscription_data[description]"] = label;
      for (const [k, v] of Object.entries(who)) params[`subscription_data[metadata][${{k}}]`] = v;
    }}
''' + old)
    open(p, "w").write(s)
print("labels ok")
