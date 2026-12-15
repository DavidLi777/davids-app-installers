// EP-TERM12: the 12-month commission term for each referred subscription.
// Pure functions (no imports) so the rules can be tested on their own.
//
// Rules (Partner Agreement, Section 2 "Twelve-Month Commission Term"):
// 1. Each referred subscription has its own term: 12 calendar months from its first paid payment.
// 2. A payment earns commission when the billing period it pays for STARTS inside the term.
//    (Monthly plan: 12 payments. Yearly plan: the first yearly payment only.)
// 3. Plan changes, upgrades and monthly<->yearly switches stay on the same subscription, so the same term.
// 4. If the same customer cancels and subscribes to the same app again (same partner) within 90 days,
//    the new subscription continues the earlier term instead of starting a new one.
// 5. A different app is a different subscription with its own term; it never extends other terms.
// 6. Clicking a partner link again changes nothing here (terms are tied to payments, not clicks).
export const TERM_MONTHS = 12;
export const RESUB_GRACE_DAYS = 90;

export function addMonths(sec, m) {
  const d = new Date(sec * 1000);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + m);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return Math.floor(d.getTime() / 1000);
}

// The start of the billing period an invoice pays for (seconds).
export function periodStartOf(inv) {
  const lines = (inv && inv.lines && inv.lines.data) || [];
  const starts = lines.map((l) => l && l.period && l.period.start).filter((x) => typeof x === "number" && x > 0);
  if (starts.length) return Math.min(...starts);
  return (inv && inv.status_transitions && inv.status_transitions.paid_at) || (inv && inv.created) || 0;
}

// subs: [{ id, key, firstStart, endedAt }]  key = customer + app + partner code
// returns Map(id -> { termStart, termEnd })
export function termClocks(subs) {
  const out = new Map();
  const groups = new Map();
  for (const s of subs) { if (!groups.has(s.key)) groups.set(s.key, []); groups.get(s.key).push(s); }
  for (const list of groups.values()) {
    list.sort((a, b) => a.firstStart - b.firstStart);
    let prev = null;
    for (const s of list) {
      let start = s.firstStart;
      if (prev && prev.endedAt && s.firstStart >= prev.endedAt && s.firstStart - prev.endedAt <= RESUB_GRACE_DAYS * 86400) start = out.get(prev.id).termStart;
      out.set(s.id, { termStart: start, termEnd: addMonths(start, TERM_MONTHS) });
      prev = s;
    }
  }
  return out;
}

export const inTerm = (periodStart, clock) => !!clock && periodStart >= clock.termStart - 86400 && periodStart < clock.termEnd;
