#!/usr/bin/env python3
# EP-TERM12 on the hub: book commission only for each referred subscription's first 12 months.
import re, os, sys
p = "src/lib/ep-aff-hub.server.js"; s = open(p).read()
if "EP-TERM12" in s: print("already"); sys.exit(0)
s = s.replace('import ', 'import { TERM_MONTHS, RESUB_GRACE_DAYS, termClocks, periodStartOf, inTerm } from "@/lib/ep-aff-term"; // EP-TERM12\nimport ', 1)
s, n1 = re.subn(r'const NEC_CENTS = 60000;', 'const NEC_CENTS = 200000; // IRS 1099-NEC reporting threshold for payments made in 2026 (One Big Beautiful Bill Act)', s)
s, n2 = re.subn(r'const CONTRACT_VERSION = "[^"]+";', 'const CONTRACT_VERSION = "2026-12-C";', s)
s, n3 = re.subn(r'const rules = \(\) => \(\{ ', 'const rules = () => ({ term_months: TERM_MONTHS, attribution_days: 60, resubscribe_days: RESUB_GRACE_DAYS, ', s)
a = s.index("  for (const sub of subs) {\n    const m = sub.metadata || {}; const app = appBy(m);")
b = s.index("  // 1b) Track B")
new = '''  // EP-TERM12: read every tagged subscription's paid invoices first, then work out each one's 12-month term.
  const subInfo = [];
  for (const sub of subs) {
    const m = sub.metadata || {}; const app = appBy(m);
    const code = cleanRef(m.affiliate_id);
    if (code && ACTIVE_SUB.includes(sub.status)) activeByCode[code] = (activeByCode[code] || 0) + 1;
    try {
      const invs = (await listAll("/invoices", { subscription: sub.id, status: "paid", "expand[]": "data.charge" }, 600)).filter((inv) => inv.amount_paid > 0);
      const starts = invs.map(periodStartOf).filter((x) => x > 0);
      const cust = typeof sub.customer === "string" ? sub.customer : sub.customer?.id || "";
      const who = cust || lc(invs[0]?.customer_email || "");
      subInfo.push({ sub, m, app, code, invs, id: sub.id, key: `${who}|${app?.slug || m.app_slug || ""}|${code}`, firstStart: starts.length ? Math.min(...starts) : (sub.start_date || sub.created), endedAt: sub.ended_at || sub.canceled_at || null });
    } catch (e) { log.errors.push(`${sub.id}: ${e.message}`); }
  }
  const clocks = termClocks(subInfo);
  log.outside_term = 0;
  for (const it of subInfo) {
    const { sub, m, app, invs } = it; const clock = clocks.get(it.id);
    for (const inv of invs) {
      if (!inTerm(periodStartOf(inv), clock)) { log.outside_term++; continue; } // after the 12-month term: no commission
      log.invoices++;
      const discount = (inv.total_discount_amounts || []).reduce((a, d) => a + (d.amount || 0), 0);
      const tax = typeof inv.tax === "number" ? inv.tax : Math.max(0, (inv.total || 0) - (inv.total_excluding_tax ?? inv.total ?? 0));
      const ch = inv.charge && typeof inv.charge === "object" ? inv.charge : null;
      try {
        tally(await bookCommission({
          source_id: inv.id, source_type: "subscription", affiliate_id: m.affiliate_id, app_slug: app?.slug || m.app_slug || "", app_name: app?.name || m.app_name || "",
          plan_tier: m.plan_tier || "", billing_cycle: m.billing_cycle || "", customer_email: inv.customer_email || "", subscription_id: sub.id, currency: inv.currency,
          gross: inv.subtotal || 0, discount, tax, amount_paid: inv.amount_paid, refunded: ch ? ch.amount_refunded || 0 : 0,
          paid_at: inv.status_transitions?.paid_at || inv.created, sub_status: sub.status, promo_code: m.ep_promo_code || "", attribution: m.ep_attribution || "link",
        }, affMap));
      } catch (e) { log.errors.push(`${inv.id}: ${e.message}`); }
    }
  }

'''
s = s[:a] + new + s[b:]
open(p, "w").write(s)
os.makedirs("src/lib", exist_ok=True)
print("EP-TERM12 hub", n1, n2, n3)
