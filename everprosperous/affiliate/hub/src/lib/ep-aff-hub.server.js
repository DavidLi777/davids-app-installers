// EverProsperous Partner Program · HUB (EverProsperous Business Studios).
// The single source of truth for partners, signed contracts, tax declarations, commissions and
// payouts across all 16 EverProsperous sites.
//
// Who may call what:
//   • Partner actions (me, sign, tax, payout settings): a signed-in account, verified by the site the
//     visitor is on. Other sites pass the verified identity with the shared secret EP_HUB_SECRET.
//   • Admin actions (everything starting "admin_"): only the hub's own admin account, signed in on
//     the hub. Partner names, payout emails and tax details are never shown to anyone else.
//
// Commissions are booked from Stripe itself (not from the browser): every Web checkout that came
// through a partner link is tagged with metadata { affiliate_id, app_name, plan_tier, billing_cycle,
// ep_aff: "1" }. "Sync from Stripe" (and the optional webhook) reads those payments back and books
// 30% of Net Subscription Revenue: amount paid − sales tax − refunds (coupons are already
// deducted by Stripe). Donations and app-store purchases are never tagged, so never commissioned.
import { secrets } from "base44:runtime";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const API = "https://api.stripe.com/v1";
const VER = "2024-06-20";
const RATE = 0.30;
const HOLD_DAYS = 30;
const MIN_PAYOUT_CENTS = 5000;
const NEC_CENTS = 60000;
const CONTRACT_VERSION = "2026-12";

export const APPS = [
  ["invoices", "EverProsperous Invoices", "6b163da599b04b11302f610e"],
  ["quotes", "EverProsperous Quotes", "6b163da00dee0b14598e4c60"],
  ["documents", "EverProsperous Documents", "6b163d9ec014225501342fdd"],
  ["price-menu-studios", "EverProsperous Price Menu Studios", "6b161518b5846b6764aca813"],
  ["qr-menus", "EverProsperous QR Menus", "6b163da11ad86d618aaef95f"],
  ["business-card-studios", "EverProsperous Business Card Studios", "6b163d9dbf9fc31a14d7ab12"],
  ["brand-maker", "EverProsperous Brand Maker", "6b163da66c91b638650be1df"],
  ["signature-studios", "EverProsperous Signature Studios", "6b163daa87c9f41b6e12af7c"],
  ["reviews", "EverProsperous Reviews", "6b163da61a6fc70eb28902a9"],
  ["comments", "EverProsperous Comments", "6b163d9fb634d752d62a6636"],
  ["faq", "EverProsperous FAQ", "6b163d9f185bcc2653174ae2"],
  ["checklists", "EverProsperous Checklists", "6b163da98b1d8ddcd07ae6c0"],
  ["agendas", "EverProsperous Agendas", "6b163da84628a0ecce38d09a"],
  ["holidays", "EverProsperous Holidays", "6b163da7b8197f837c530140"],
  ["equipment-trackers", "EverProsperous Equipment Trackers", "6b163daa2de8b8fbe324d895"],
].map(([slug, name, appId]) => ({ slug, name, appId, url: `https://everprosperous-${slug}.everprosperouscompany.com`, api: `https://everprosperous-${slug}.base44.app` }));
const APP_IDS = new Set(APPS.map((a) => a.appId));
const HUB = { slug: "business-studios", name: "EverProsperous Business Studios", appId: "6b163d9dafd7a72c06dfd0d2" };

let SVC = null; // service-role client, set per request
const E = () => SVC.entities;
const sk = () => secrets.get("STRIPE_SECRET_KEY") || "";
const hubSecret = () => secrets.get("EP_HUB_SECRET") || "";
const lc = (s) => String(s || "").trim().toLowerCase();
const clip = (s, n = 200) => String(s ?? "").trim().slice(0, n);
const nowIso = () => new Date().toISOString();
const cleanRef = (r) => { const s = lc(r); return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(s) ? s : ""; };
const rnd = (n, abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789") => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => abc[b % abc.length]).join("");
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(String(e || ""));

async function stripe(path, { method = "GET", params = null } = {}) {
  const headers = { Authorization: `Bearer ${sk()}`, "Stripe-Version": VER };
  let url = API + path, body;
  if (params && method === "GET") url += "?" + new URLSearchParams(params);
  else if (params) { headers["Content-Type"] = "application/x-www-form-urlencoded"; body = new URLSearchParams(params); }
  const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(20000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message || `Stripe answered ${res.status}`);
  return j;
}

// ---------- data helpers ----------
async function all(entity, query = null, sort = "-created_date", max = 10000) {
  return query ? await E()[entity].filter(query, sort, max) : await E()[entity].list(sort, max);
}
const affByEmail = async (email) => (await E().EpAffiliate.filter({ email: lc(email) }, "-created_date", 1))[0] || null;
const affByCode = async (code) => (await E().EpAffiliate.filter({ code: cleanRef(code) }, "-created_date", 1))[0] || null;
async function getContent(key) { const r = (await E().EpAffContent.filter({ key }, "-updated_date", 1))[0]; try { return r ? JSON.parse(r.json || "null") : null; } catch (e) { return null; } }
async function setContent(key, value) {
  const r = (await E().EpAffContent.filter({ key }, "-updated_date", 1))[0];
  const data = { key, json: JSON.stringify(value) };
  return r ? await E().EpAffContent.update(r.id, data) : await E().EpAffContent.create(data);
}

function partnerView(a) {
  if (!a) return null;
  return {
    code: a.code, email: a.email, legal_name: a.legal_name, entity_name: a.entity_name || "", country_type: a.country_type, country: a.country || "",
    payout_email: a.payout_email, payout_method: a.payout_method || "paypal", contract_id: a.contract_id, contract_version: a.contract_version,
    signed_at: a.signed_at, signed_site: a.signed_site, signature: a.signature, status: a.status, commission_rate: a.commission_rate || RATE,
    tax_status: a.tax_status || "missing", tax_form_type: a.tax_form_type || "", tax_legal_name: a.tax_legal_name || "", tax_classification: a.tax_classification || "",
    tax_country: a.tax_country || "", tin_last4: a.tin_last4 ? "•••• " + a.tin_last4 : "", tax_submitted_at: a.tax_submitted_at || null, tax_verified_at: a.tax_verified_at || null,
  };
}

function balances(comms, payouts, year = new Date().getUTCFullYear()) {
  const b = { pending: 0, cleared: 0, paid: 0, reversed: 0, clawback: 0, lifetime: 0, sales: 0, net_revenue: 0, ytd_paid: 0, prior_year_paid: 0 };
  for (const c of comms) {
    if (["void", "blocked_self"].includes(c.status)) continue;
    b.sales++; b.net_revenue += +c.net_cents || 0;
    if (c.status === "pending") b.pending += +c.commission_cents || 0;
    if (c.status === "cleared") b.cleared += +c.commission_cents || 0;
    if (c.status === "paid") b.paid += +c.commission_cents || 0;
    if (c.status === "reversed") b.reversed += +c.original_commission_cents || 0;
    if (c.status === "paid" && +c.clawback_cents > 0 && !c.clawback_applied) b.clawback += +c.clawback_cents;
    if (c.status !== "reversed") b.lifetime += +c.commission_cents || 0;
  }
  for (const p of payouts) { const y = new Date(p.paid_at || p.created_date).getUTCFullYear(); if (y === year) b.ytd_paid += +p.amount_cents || 0; if (y === year - 1) b.prior_year_paid += +p.amount_cents || 0; }
  b.payable = Math.max(0, b.cleared - b.clawback);
  return b;
}

function payoutGate(a, b) {
  const reasons = [];
  if (!a.contract_id || !a.signed_at) reasons.push("Agreement not signed");
  if (!["w9_verified", "w8_verified"].includes(a.tax_status)) reasons.push("Tax form not received or not checked yet");
  if (b.payable < MIN_PAYOUT_CENTS) reasons.push("Less than $50 ready to be paid");
  if (a.status !== "active") reasons.push("Partner is " + (a.status || "inactive"));
  if (!emailOk(a.payout_email)) reasons.push("No payout email");
  return { ok: reasons.length === 0, reasons };
}

// ---------- Stripe → commissions ----------
async function searchAll(path, query, expand = []) {
  const out = []; let page = null;
  for (let i = 0; i < 40; i++) {
    const params = { query, limit: "100" }; if (page) params.page = page;
    expand.forEach((x, k) => (params[`expand[${k}]`] = x));
    const r = await stripe(path, { params });
    out.push(...(r.data || []));
    if (!r.has_more || !r.next_page) break; page = r.next_page;
  }
  return out;
}
async function listAll(path, params, max = 3000) {
  const out = []; let after = null;
  while (out.length < max) {
    const p = { ...params, limit: "100" }; if (after) p.starting_after = after;
    const r = await stripe(path, { params: p });
    out.push(...(r.data || []));
    if (!r.has_more || !r.data?.length) break; after = r.data[r.data.length - 1].id;
  }
  return out;
}

function statusFor(existing, netAfter, commission, holdUntil) {
  if (existing && existing.status === "paid") return "paid";
  if (netAfter <= 0) return "reversed";
  return Date.now() >= Date.parse(holdUntil) ? "cleared" : "pending";
}

async function bookCommission(src, affMap) {
  const code = cleanRef(src.affiliate_id);
  const aff = code ? affMap.get(code) : null;
  const existing = (await E().EpAffCommission.filter({ source_id: src.source_id }, "-created_date", 1))[0] || null;
  const rate = aff?.commission_rate || existing?.rate || RATE;
  const paid = Math.max(0, src.amount_paid);
  const tax = Math.max(0, Math.min(paid, src.tax));
  const net = paid - tax;
  const refundedNet = paid > 0 ? Math.round(Math.min(src.refunded, paid) * (net / paid)) : 0;
  const netAfter = Math.max(0, net - refundedNet);
  const commission = Math.round(netAfter * rate);
  const holdUntil = new Date(src.paid_at * 1000 + HOLD_DAYS * 864e5).toISOString();
  let status = statusFor(existing, netAfter, commission, holdUntil);
  if (!aff || aff.status === "terminated_fraud") status = "void";
  else if (src.customer_email && lc(src.customer_email) === lc(aff.email)) status = "blocked_self";
  const row = {
    source_id: src.source_id, source_type: src.source_type, affiliate_code: code || String(src.affiliate_id || "").slice(0, 40),
    app_slug: src.app_slug, app_name: src.app_name, plan_tier: src.plan_tier, billing_cycle: src.billing_cycle,
    customer_email: lc(src.customer_email), subscription_id: src.subscription_id || "", currency: src.currency || "usd",
    gross_cents: src.gross, discount_cents: src.discount, tax_cents: tax, amount_paid_cents: paid, refunded_cents: src.refunded,
    net_cents: netAfter, rate, commission_cents: status === "void" || status === "blocked_self" ? 0 : commission,
    paid_at: new Date(src.paid_at * 1000).toISOString(), hold_until: holdUntil, status, synced_at: nowIso(),
  };
  if (existing?.status === "paid") {
    // Already paid out: a later refund becomes a claw-back deducted from the next payout.
    const was = +existing.commission_cents || 0;
    row.commission_cents = was;
    row.clawback_cents = Math.max(0, was - commission);
    row.clawback_applied = !!existing.clawback_applied && row.clawback_cents === (+existing.clawback_cents || 0);
    row.payout_id = existing.payout_id;
  }
  if (status === "reversed") row.original_commission_cents = Math.round(net * rate);
  if (existing) { await E().EpAffCommission.update(existing.id, row); return "updated"; }
  await E().EpAffCommission.create(row); return "created";
}

const appBy = (meta) => APPS.find((a) => a.appId === meta.base44_app_id) || APPS.find((a) => a.slug === meta.app_slug) || null;

export async function syncFromStripe() {
  if (!sk()) throw new Error("No Stripe key on the hub.");
  const affs = await all("EpAffiliate");
  const affMap = new Map(affs.map((a) => [a.code, a]));
  const log = { subscriptions: 0, invoices: 0, gifts: 0, created: 0, updated: 0, errors: [] };
  const tally = (r) => { if (r === "created") log.created++; else log.updated++; };

  // 1) Subscriptions that came through a partner link, and every paid invoice on them (first charge + renewals).
  const subs = await searchAll("/subscriptions/search", "metadata['ep_aff']:'1'");
  log.subscriptions = subs.length;
  for (const sub of subs) {
    const m = sub.metadata || {}; const app = appBy(m);
    try {
      const invs = await listAll("/invoices", { subscription: sub.id, status: "paid", "expand[]": "data.charge" }, 600);
      for (const inv of invs) {
        if (!(inv.amount_paid > 0)) continue;
        log.invoices++;
        const discount = (inv.total_discount_amounts || []).reduce((a, d) => a + (d.amount || 0), 0);
        const tax = typeof inv.tax === "number" ? inv.tax : Math.max(0, (inv.total || 0) - (inv.total_excluding_tax ?? inv.total ?? 0));
        const ch = inv.charge && typeof inv.charge === "object" ? inv.charge : null;
        tally(await bookCommission({
          source_id: inv.id, source_type: "subscription", affiliate_id: m.affiliate_id, app_slug: app?.slug || m.app_slug || "", app_name: app?.name || m.app_name || "",
          plan_tier: m.plan_tier || "", billing_cycle: m.billing_cycle || "", customer_email: inv.customer_email || "", subscription_id: sub.id, currency: inv.currency,
          gross: inv.subtotal || 0, discount, tax, amount_paid: inv.amount_paid, refunded: ch ? ch.amount_refunded || 0 : 0,
          paid_at: inv.status_transitions?.paid_at || inv.created,
        }, affMap));
      }
    } catch (e) { log.errors.push(`${sub.id}: ${e.message}`); }
  }

  // 2) Gift cards bought through a partner link (one-time payments).
  const pis = await searchAll("/payment_intents/search", "metadata['ep_aff']:'1' AND status:'succeeded'", ["data.latest_charge"]);
  for (const pi of pis) {
    const m = pi.metadata || {}; const app = appBy(m);
    try {
      let sess = null;
      try { sess = (await stripe("/checkout/sessions", { params: { payment_intent: pi.id, limit: "1" } })).data?.[0] || null; } catch (e) { /* tax unknown → 0 */ }
      const ch = pi.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
      log.gifts++;
      tally(await bookCommission({
        source_id: pi.id, source_type: "gift", affiliate_id: m.affiliate_id, app_slug: app?.slug || "", app_name: app?.name || m.app_name || "",
        plan_tier: m.plan_tier || "", billing_cycle: m.billing_cycle || "", customer_email: sess?.customer_details?.email || pi.receipt_email || m.payer_email || "",
        currency: pi.currency, gross: sess?.amount_subtotal ?? pi.amount_received, discount: sess?.total_details?.amount_discount || 0, tax: sess?.total_details?.amount_tax || 0,
        amount_paid: pi.amount_received || 0, refunded: ch ? ch.amount_refunded || 0 : 0, paid_at: pi.created,
      }, affMap));
    } catch (e) { log.errors.push(`${pi.id}: ${e.message}`); }
  }

  // 3) Age the 30-day holds of rows that were not touched above.
  for (const c of await all("EpAffCommission", { status: "pending" })) {
    if (Date.now() >= Date.parse(c.hold_until)) await E().EpAffCommission.update(c.id, { status: "cleared" });
  }
  await setContent("last_sync", { at: nowIso(), log: { ...log, errors: log.errors.slice(0, 20) } });
  return log;
}

// Stripe revenue across the whole portfolio (last 12 months of subscription invoices).
async function portfolioStripe() {
  const since = Math.floor(Date.now() / 1000) - 365 * 864e2;
  const invs = await listAll("/invoices", { status: "paid", "created[gte]": String(since), "expand[]": "data.charge" }, 5000);
  const per = {};
  for (const inv of invs) {
    const meta = inv.subscription_details?.metadata || {};
    if (!APP_IDS.has(meta.base44_app_id)) continue;
    const app = APPS.find((a) => a.appId === meta.base44_app_id);
    const r = (per[app.slug] ||= { gross: 0, discount: 0, tax: 0, paid: 0, refunded: 0, invoices: 0 });
    const tax = typeof inv.tax === "number" ? inv.tax : 0;
    r.gross += inv.subtotal || 0; r.discount += (inv.total_discount_amounts || []).reduce((a, d) => a + (d.amount || 0), 0);
    r.tax += tax; r.paid += inv.amount_paid || 0; r.invoices++;
    const ch = inv.charge && typeof inv.charge === "object" ? inv.charge : null; if (ch) r.refunded += ch.amount_refunded || 0;
  }
  for (const r of Object.values(per)) r.net = Math.max(0, r.paid - r.tax - Math.round(r.refunded * (r.paid ? (r.paid - r.tax) / r.paid : 0)));
  return per;
}

async function pullTelemetry(app) {
  try {
    const r = await fetch(app.api + "/api/ep-telemetry", { headers: { "X-EP-Hub-Secret": hubSecret() }, signal: AbortSignal.timeout(15000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { slug: app.slug, error: j.error || `HTTP ${r.status}` };
    delete j.users; // the hub table only needs the totals; packets are downloaded per app
    return j;
  } catch (e) { return { slug: app.slug, error: e.message }; }
}

// ---------- partner actions ----------
async function partnerMe(as) {
  const a = await affByEmail(as.email);
  if (!a) return { ok: true, partner: null, rules: rules() };
  const comms = await all("EpAffCommission", { affiliate_code: a.code }, "-paid_at", 2000);
  const pays = await all("EpAffPayout", { affiliate_code: a.code }, "-paid_at", 500);
  const b = balances(comms, pays);
  return {
    ok: true, partner: partnerView(a), balances: b, gate: payoutGate(a, b), rules: rules(),
    commissions: comms.filter((c) => !["void"].includes(c.status)).map((c) => ({ id: c.source_id.slice(-8), app_name: c.app_name, plan_tier: c.plan_tier, billing_cycle: c.billing_cycle, kind: c.source_type, paid_at: c.paid_at, net_cents: c.net_cents, commission_cents: c.commission_cents, status: c.status, hold_until: c.hold_until, clawback_cents: c.clawback_cents || 0 })),
    payouts: pays.map((p) => ({ payout_id: p.payout_id, amount_cents: p.amount_cents, method: p.method, reference: p.reference, paid_at: p.paid_at })),
  };
}
const rules = () => ({ rate: RATE, hold_days: HOLD_DAYS, min_payout_cents: MIN_PAYOUT_CENTS, nec_threshold_cents: NEC_CENTS, contract_version: CONTRACT_VERSION, cookie_days: 60 });

async function partnerSign(as, b, site, ip, ua) {
  if (await affByEmail(as.email)) return { error: "This account has already signed the Partner Agreement.", status: 409 };
  const legal = clip(b.legal_name, 120), sig = clip(b.signature, 120);
  if (legal.length < 3) return { error: "Enter your full legal name.", status: 400 };
  if (!sig || sig.toLowerCase().replace(/\s+/g, " ") !== legal.toLowerCase().replace(/\s+/g, " ")) return { error: "Type your full legal name exactly as your electronic signature.", status: 400 };
  if (b.agree !== true) return { error: "Tick the box to confirm you have read and agree to the Agreement.", status: 400 };
  const ct = b.country_type === "US" ? "US" : "INTL";
  const country = ct === "US" ? "United States" : clip(b.country, 80);
  if (ct === "INTL" && country.length < 2) return { error: "Enter your country of tax residence.", status: 400 };
  const payout = lc(b.payout_email);
  if (!emailOk(payout)) return { error: "Enter a valid payout email (PayPal or Wise).", status: 400 };
  let code = cleanRef(b.preferred_code);
  if (code && (await affByCode(code))) return { error: `The referral code “${code}” is taken. Try another, or leave it blank.`, status: 409 };
  if (!code) {
    const base = (legal.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 12) || "partner");
    for (let i = 0; i < 6 && !code; i++) { const c = `${base}${rnd(4, "23456789abcdefghjkmnpqrstuvwxyz")}`; if (!(await affByCode(c))) code = c; }
  }
  const at = nowIso();
  const contract_id = `EPA-${at.slice(0, 10).replace(/-/g, "")}-${rnd(8)}`;
  const a = await E().EpAffiliate.create({
    code, email: as.email, account_name: clip(as.name, 120), legal_name: legal, entity_name: clip(b.entity_name, 160), country_type: ct, country,
    payout_email: payout, payout_method: ["paypal", "wise", "bank"].includes(b.payout_method) ? b.payout_method : "paypal",
    contract_id, contract_version: CONTRACT_VERSION, signed_at: at, signature: sig, signed_site: clip(site?.name || "", 80), signed_ip: clip(ip, 64), signed_ua: clip(ua, 300),
    status: "active", tax_status: "missing", commission_rate: RATE,
  });
  return { ok: true, partner: partnerView(a) };
}

async function partnerTax(as, b) {
  const a = await affByEmail(as.email);
  if (!a) return { error: "Sign the Partner Agreement first.", status: 400 };
  const form = ["W-9", "W-8BEN", "W-8BEN-E"].includes(b.form) ? b.form : "";
  if (!form) return { error: "Choose the tax form that applies to you.", status: 400 };
  const name = clip(b.tax_legal_name, 160), cls = clip(b.classification, 80), country = clip(b.country, 80);
  const last4 = String(b.tin_last4 || "").replace(/[^A-Za-z0-9]/g, "");
  if (name.length < 3) return { error: "Enter the legal name exactly as it appears on your tax return.", status: 400 };
  if (!/^[A-Za-z0-9]{4}$/.test(last4)) return { error: "Enter only the LAST 4 characters of your tax ID — never the full number.", status: 400 };
  if (b.certify !== true) return { error: "Tick the box to confirm the information is correct.", status: 400 };
  const patch = { tax_form_type: form, tax_legal_name: name, tax_classification: cls, tax_country: form === "W-9" ? "United States" : country, tin_last4: last4, tax_submitted_at: nowIso() };
  if (!["w9_verified", "w8_verified"].includes(a.tax_status)) patch.tax_status = "submitted";
  const u = await E().EpAffiliate.update(a.id, patch);
  return { ok: true, partner: partnerView(u) };
}

async function partnerPayoutSettings(as, b) {
  const a = await affByEmail(as.email);
  if (!a) return { error: "Sign the Partner Agreement first.", status: 400 };
  const payout = lc(b.payout_email);
  if (!emailOk(payout)) return { error: "Enter a valid payout email.", status: 400 };
  const u = await E().EpAffiliate.update(a.id, { payout_email: payout, payout_method: ["paypal", "wise", "bank"].includes(b.payout_method) ? b.payout_method : a.payout_method });
  return { ok: true, partner: partnerView(u) };
}

async function checkRef(code, email) {
  const a = await affByCode(code);
  if (!a || a.status !== "active") return { ok: true, valid: false };
  return { ok: true, valid: true, self: !!email && lc(email) === lc(a.email) };
}

// ---------- admin actions ----------
async function adminOverview() {
  const [affs, comms, pays] = await Promise.all([all("EpAffiliate"), all("EpAffCommission", null, "-paid_at", 20000), all("EpAffPayout", null, "-paid_at", 5000)]);
  const byCode = {};
  for (const c of comms) (byCode[c.affiliate_code] ||= []).push(c);
  const pByCode = {};
  for (const p of pays) (pByCode[p.affiliate_code] ||= []).push(p);
  const partners = affs.map((a) => {
    const b = balances(byCode[a.code] || [], pByCode[a.code] || []);
    return { ...partnerView(a), tin_last4: a.tin_last4 ? "•••• " + a.tin_last4 : "", signed_ip: a.signed_ip || "", account_name: a.account_name || "", notes: a.notes || "", balances: b, gate: payoutGate(a, b), needs_1099: a.country_type === "US" && b.ytd_paid >= NEC_CENTS, needs_1099_prior: a.country_type === "US" && b.prior_year_paid >= NEC_CENTS, near_1099: a.country_type === "US" && b.ytd_paid >= NEC_CENTS * 0.75 && b.ytd_paid < NEC_CENTS };
  });
  const k = { partners: affs.length, active: affs.filter((a) => a.status === "active").length, pending: 0, payable_ready: 0, paid_ytd: 0 };
  for (const p of partners) { k.pending += p.balances.pending; if (p.gate.ok) k.payable_ready += p.balances.payable; k.paid_ytd += p.balances.ytd_paid; }
  return { ok: true, kpis: k, partners, commissions: comms.slice(0, 5000), payouts: pays, last_sync: await getContent("last_sync"), rules: rules() };
}

async function adminMarkPaid(b) {
  const a = await affByCode(b.code);
  if (!a) return { error: "Unknown partner.", status: 404 };
  const comms = await all("EpAffCommission", { affiliate_code: a.code }, "-paid_at", 5000);
  const pays = await all("EpAffPayout", { affiliate_code: a.code }, "-paid_at", 500);
  const bal = balances(comms, pays);
  const gate = payoutGate(a, bal);
  if (!gate.ok) return { error: "Payout locked: " + gate.reasons.join(" · "), status: 409 };
  const method = ["paypal", "wise", "bank", "other"].includes(b.method) ? b.method : a.payout_method || "paypal";
  const payout_id = `EPP-${new Date().toISOString().slice(0, 7).replace("-", "")}-${rnd(6)}`;
  const cleared = comms.filter((c) => c.status === "cleared");
  const claws = comms.filter((c) => c.status === "paid" && +c.clawback_cents > 0 && !c.clawback_applied);
  const p = await E().EpAffPayout.create({ payout_id, affiliate_code: a.code, email: a.email, payout_email: a.payout_email, legal_name: a.legal_name, country_type: a.country_type, amount_cents: bal.payable, method, reference: clip(b.reference, 160), note: clip(b.note, 300), paid_at: nowIso(), year: new Date().getUTCFullYear(), commission_ids: JSON.stringify(cleared.map((c) => c.source_id)) });
  for (const c of cleared) await E().EpAffCommission.update(c.id, { status: "paid", payout_id });
  for (const c of claws) await E().EpAffCommission.update(c.id, { clawback_applied: true });
  return { ok: true, payout: p };
}

async function adminUpdatePartner(b) {
  const a = await affByCode(b.code);
  if (!a) return { error: "Unknown partner.", status: 404 };
  const patch = {};
  if (b.tax_status !== undefined) {
    if (!["missing", "submitted", "w9_verified", "w8_verified"].includes(b.tax_status)) return { error: "Unknown tax status.", status: 400 };
    patch.tax_status = b.tax_status; patch.tax_verified_at = /verified/.test(b.tax_status) ? nowIso() : null;
  }
  if (b.status !== undefined) { if (!["active", "suspended", "terminated", "terminated_fraud"].includes(b.status)) return { error: "Unknown status.", status: 400 }; patch.status = b.status; }
  if (b.commission_rate !== undefined) { const r = Number(b.commission_rate); if (!(r >= 0 && r <= 0.6)) return { error: "Commission rate must be between 0 and 60%.", status: 400 }; patch.commission_rate = r; }
  if (b.notes !== undefined) patch.notes = clip(b.notes, 2000);
  const u = await E().EpAffiliate.update(a.id, patch);
  return { ok: true, partner: partnerView(u) };
}

async function adminPortfolio() {
  const [tele, stripeRev, statuses, hubDon] = await Promise.all([
    Promise.all(APPS.map(pullTelemetry)),
    portfolioStripe().catch((e) => ({ __error: e.message })),
    getContent("app_status"),
    all("EpDonation").catch(() => []),
  ]);
  const comms = await all("EpAffCommission", null, "-paid_at", 20000);
  const hubDonCents = hubDon.filter((d) => d.status === "succeeded").reduce((a, d) => a + (+d.amount_cents || 0), 0);
  let hubUsers = 0; try { hubUsers = (await E().User.list("-created_date", 10000)).length; } catch (e) { /* ignore */ }
  const rows = APPS.map((app, i) => {
    const t = tele[i] || {}; const s = stripeRev?.[app.slug] || null;
    return { slug: app.slug, name: app.name, url: app.url, status: statuses?.[app.slug] || "live", error: t.error || null, totals: t.totals || null, stripe: s };
  });
  const sum = (f) => rows.reduce((a, r) => a + (f(r) || 0), 0);
  const kpis = {
    registered_users: sum((r) => r.totals?.registered_users) + hubUsers,
    active_paid_subscribers: sum((r) => r.totals?.active_paid_subscribers),
    gross_subscription_cents: sum((r) => (r.stripe ? r.stripe.gross : r.totals?.gross_subscription_cents)) + sum((r) => r.totals?.gift_card_cents),
    donations_cents: sum((r) => r.totals?.donations_cents) + hubDonCents,
    net_subscription_cents: sum((r) => r.stripe?.net),
    pending_commission_cents: comms.filter((c) => c.status === "pending").reduce((a, c) => a + (+c.commission_cents || 0), 0),
  };
  const ov = await adminOverview();
  kpis.approved_payouts_ready_cents = ov.kpis.payable_ready;
  return { ok: true, kpis, rows, hub: { users: hubUsers, donations_cents: hubDonCents }, stripe_error: stripeRev?.__error || null, generated_at: nowIso() };
}

// ---------- dispatcher ----------
async function dispatch(p, { adminOk }) {
  const as = p.as && emailOk(p.as.email) ? p.as : null;
  const need = () => { if (!as) { const e = new Error("Please sign in to your account first."); e.status = 401; throw e; } };
  switch (p.action) {
    case "content": return { ok: true, library: await getContent("library"), app_status: await getContent("app_status"), rules: rules() };
    case "site_status": { const s = await getContent("app_status"); return { ok: true, status: (s && s[p.site?.slug]) || "live" }; }
    case "check_ref": { const code = cleanRef(p.code); if (!code) return { ok: true, valid: false }; return await checkRef(code, p.email || as?.email || ""); }
    case "me": need(); return await partnerMe(as);
    case "sign": need(); return await partnerSign(as, p, p.site, p.ip, p.ua);
    case "tax": need(); return await partnerTax(as, p);
    case "payout_settings": need(); return await partnerPayoutSettings(as, p);
    case "app_commissions": {
      if (!adminOk && !p.__secret) return { error: "Not allowed", status: 403 };
      const rows = await all("EpAffCommission", { app_slug: clip(p.slug, 60) }, "-paid_at", 5000);
      return { ok: true, commissions: rows.map((c) => ({ source_id: c.source_id, affiliate_code: c.affiliate_code, plan_tier: c.plan_tier, billing_cycle: c.billing_cycle, kind: c.source_type, paid_at: c.paid_at, net_cents: c.net_cents, commission_cents: c.commission_cents, status: c.status, hold_until: c.hold_until })) };
    }
  }
  if (String(p.action || "").startsWith("admin_")) {
    if (!adminOk) return { error: "Developer sign-in required (the hub's admin account).", status: 403 };
    switch (p.action) {
      case "admin_overview": return await adminOverview();
      case "admin_sync": return { ok: true, log: await syncFromStripe() };
      case "admin_portfolio": return await adminPortfolio();
      case "admin_update_partner": return await adminUpdatePartner(p);
      case "admin_mark_paid": return await adminMarkPaid(p);
      case "admin_content_get": return { ok: true, library: await getContent("library") };
      case "admin_content_save": { if (p.library !== null && typeof p.library !== "object") return { error: "Library must be an object.", status: 400 }; const s = JSON.stringify(p.library || null); if (s.length > 1500000) return { error: "Library is too large.", status: 413 }; await setContent("library", p.library || null); return { ok: true }; }
      case "admin_app_status": { const s = (await getContent("app_status")) || {}; if (!APPS.some((a) => a.slug === p.slug)) return { error: "Unknown app.", status: 400 }; s[p.slug] = p.status === "maintenance" ? "maintenance" : "live"; await setContent("app_status", s); return { ok: true, app_status: s }; }
    }
  }
  return { error: "Unknown action", status: 400 };
}

const reply = (r) => (r && r.error ? json({ error: r.error }, r.status || 400) : json(r));

// In-process call from the hub's own /api/ep-partner (identity already verified there).
export async function hubInternal(payload, svc) {
  if (svc) SVC = svc;
  const r = await dispatch(payload, { adminOk: false });
  if (r && r.error) { const e = new Error(r.error); e.status = r.status || 400; throw e; }
  return r;
}

// /api/ep-aff on the hub: other sites (shared secret) and the hub's own Command Center (admin).
export async function handleHub(request, context) {
  try {
    SVC = context.getBase44().asServiceRole;
    const p = await request.json().catch(() => ({}));
    const s = hubSecret();
    const viaSecret = !!s && request.headers.get("X-EP-Hub-Secret") === s;
    let adminOk = false;
    delete p.__secret;
    if (!viaSecret) {
      let u = null; try { u = await context.getBase44().auth.me(); } catch (e) { /* not signed in */ }
      adminOk = !!(u && u.role === "admin");
      p.as = u && u.id ? { id: String(u.id), email: lc(u.email), name: String(u.full_name || ""), admin: adminOk } : null;
      p.site = { slug: HUB.slug, name: HUB.name, appId: HUB.appId };
    } else p.__secret = true;
    return reply(await dispatch(p, { adminOk }));
  } catch (e) {
    console.error("[ep-aff]", e.message);
    return json({ error: e.message || "Partner hub error" }, e.status || 500);
  }
}

// Optional Stripe webhook (/api/ep-aff-webhook): books commissions the moment Stripe reports
// invoice.paid, checkout.session.completed or charge.refunded. Needs STRIPE_AFF_WEBHOOK_SECRET.
async function verifySig(raw, header, secret) {
  const parts = Object.fromEntries(String(header || "").split(",").map((x) => x.split("=")).filter((x) => x.length === 2));
  const sigs = String(header || "").split(",").filter((x) => x.startsWith("v1=")).map((x) => x.slice(3));
  if (!parts.t || !sigs.length || Math.abs(Date.now() / 1000 - Number(parts.t)) > 600) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${parts.t}.${raw}`)));
  return sigs.includes(Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join(""));
}
export async function handleHubWebhook(request, context) {
  const secret = secrets.get("STRIPE_AFF_WEBHOOK_SECRET");
  if (!secret) return json({ error: "Webhook not configured" }, 503);
  const raw = await request.text();
  if (!(await verifySig(raw, request.headers.get("stripe-signature"), secret))) return json({ error: "Invalid signature" }, 400);
  const ev = JSON.parse(raw);
  if (!["invoice.paid", "checkout.session.completed", "charge.refunded", "invoice.payment_succeeded"].includes(ev.type)) return json({ received: true, ignored: ev.type });
  SVC = context.getBase44().asServiceRole;
  const last = await getContent("last_sync");
  if (last && Date.now() - Date.parse(last.at) < 20000) return json({ received: true, debounced: true });
  try { const log = await syncFromStripe(); return json({ received: true, created: log.created, updated: log.updated }); }
  catch (e) { return json({ received: true, error: e.message }); }
}
