import { addMonths, termClocks, inTerm, periodStartOf } from "./ep-aff-term.js";
const D = (s) => Math.floor(Date.parse(s + "T12:00:00Z") / 1000);
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log("FAIL", name); } };
const monthly = (start, n) => Array.from({ length: n }, (_, i) => addMonths(start, i));
const earned = (periods, clock) => periods.filter((p) => inTerm(p, clock)).length;

// 1. Monthly subscription from Jan 15: payments 1-12 earn, 13th does not.
let c = termClocks([{ id: "a", key: "k1", firstStart: D("2027-01-15") }]).get("a");
ok("monthly 12 of 24", earned(monthly(D("2027-01-15"), 24), c) === 12);
ok("13th payment excluded", !inTerm(addMonths(D("2027-01-15"), 12), c));
// 2. Yearly plan: only the first yearly payment.
ok("yearly first only", earned([D("2027-03-01"), addMonths(D("2027-03-01"), 12), addMonths(D("2027-03-01"), 24)], termClocks([{ id: "y", key: "k", firstStart: D("2027-03-01") }]).get("y")) === 1);
// 3. Two apps: app A month 1, app B month 6 -> each its own 12 months.
const A = D("2027-01-01"), B = addMonths(A, 5);
const m = termClocks([{ id: "A", key: "cust|appA|p", firstStart: A }, { id: "B", key: "cust|appB|p", firstStart: B }]);
ok("app A ends month 12", earned(monthly(A, 30), m.get("A")) === 12 && !inTerm(addMonths(A, 12), m.get("A")));
ok("app B month 6 to 17", earned(monthly(B, 30), m.get("B")) === 12 && inTerm(addMonths(A, 16), m.get("B")) && !inTerm(addMonths(A, 17), m.get("B")));
ok("buying B does not extend A", m.get("A").termEnd === addMonths(A, 12));
// 4. 20 apps in month 1 + 21st in month 11: the 20 still end at month 12.
const subs = Array.from({ length: 20 }, (_, i) => ({ id: "s" + i, key: "c|app" + i + "|p", firstStart: A }));
subs.push({ id: "s20", key: "c|app20|p", firstStart: addMonths(A, 10) });
const mm = termClocks(subs);
ok("20 old apps unchanged", subs.slice(0, 20).every((s) => mm.get(s.id).termEnd === addMonths(A, 12)));
ok("21st app own term", mm.get("s20").termEnd === addMonths(A, 22));
// 5. Cancel in month 11, resubscribe same app 20 days later -> continues old term.
const r = termClocks([{ id: "old", key: "c|x|p", firstStart: A, endedAt: addMonths(A, 10) }, { id: "new", key: "c|x|p", firstStart: addMonths(A, 10) + 20 * 86400 }]);
ok("resubscribe within 90d keeps clock", r.get("new").termStart === A && r.get("new").termEnd === addMonths(A, 12));
// 6. Resubscribe after 120 days -> genuinely new sale, new term.
const r2 = termClocks([{ id: "old", key: "c|x|p", firstStart: A, endedAt: addMonths(A, 3) }, { id: "new", key: "c|x|p", firstStart: addMonths(A, 3) + 120 * 86400 }]);
ok("resubscribe after 120d new term", r2.get("new").termStart === addMonths(A, 3) + 120 * 86400);
// 7. Month-end dates: Jan 31 + 1 month -> Feb 28.
ok("month end clamp", new Date(addMonths(D("2027-01-31"), 1) * 1000).getUTCDate() === 28);
// 8. Late (past_due) payment for month 12's period paid in month 13 still earns (period started inside term).
ok("late payment by period", inTerm(addMonths(A, 11), termClocks([{ id: "z", key: "q", firstStart: A }]).get("z")));
// 9. periodStartOf uses the line period
ok("period from lines", periodStartOf({ lines: { data: [{ period: { start: 100 } }, { period: { start: 90 } }] }, created: 500 }) === 90);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
