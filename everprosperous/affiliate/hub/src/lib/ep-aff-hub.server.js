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
// the partner's rate of Net Subscription Revenue: amount paid − sales tax − refunds (coupons are
// already deducted by Stripe). Donations and app-store purchases are never tagged, so never commissioned.
// Two tiers: Standard Affiliate 25% (no customer discount) and VIP Top Influencer 30% (optionally
// with one Stripe promotion code for their audience, applied automatically through their link).
import { secrets } from "base44:runtime";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const API = "https://api.stripe.com/v1";
const VER = "2024-06-20";
const RATE_STD = 0.25;
const RATE_VIP = 0.30;
const RATE = RATE_STD;
const VIP_AUTO_REFERRALS = 20;
const ACTIVE_SUB = ["active", "trialing", "past_due"];
const HOLD_DAYS = 30;
const MIN_PAYOUT_CENTS = 5000;
const NEC_CENTS = 60000;
const CONTRACT_VERSION = "2026-12-B";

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
    tier: tierOf(a), adult_confirmed: !!a.adult_confirmed,
    vip: { status: a.vip_status || "none", token: a.vip_token || "", platform: a.vip_platform || "", profile_url: a.vip_profile_url || "", method: a.vip_method || "", proof_url: a.vip_proof_url || "",
      samples: safeArr(a.vip_samples), commitment: a.vip_commitment || "", audience: a.vip_audience || "", applied_at: a.vip_applied_at || null, decided_at: a.vip_decided_at || null,
      note: a.vip_note || "", promo_code: a.vip_promo_code || "", promo_pct: a.vip_promo_pct || 0 },
  };
}
function safeArr(s) { try { const v = JSON.parse(s || "[]"); return Array.isArray(v) ? v.slice(0, 5).map((x) => clip(x, 300)) : []; } catch (e) { return []; } }
const tierOf = (a) => (a && (a.tier === "vip" || +a.commission_rate >= RATE_VIP) ? "vip" : "standard");
const ACTIVE_STATUSES = ["active", "invited"];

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
  // A payment keeps the rate it was first booked at; later payments use the partner's current rate.
  const rate = existing?.rate || aff?.commission_rate || RATE;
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
    sub_status: src.sub_status || "", promo_code: clip(src.promo_code, 40), attribution: src.attribution || "link",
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

// VIP audience promotion codes: Stripe promotion-code id → partner code.
async function vipPromoMap() {
  const m = new Map();
  for (const a of await all("EpAffiliate", { tier: "vip" })) if (a.vip_promo_id && ACTIVE_STATUSES.includes(a.status)) m.set(a.vip_promo_id, a);
  return m;
}
const promoIdOf = (d) => (d && (typeof d.promotion_code === "string" ? d.promotion_code : d.promotion_code?.id)) || "";

// Buyers who typed a VIP partner's promo code at Stripe checkout WITHOUT clicking a partner link:
// tag that subscription / payment with the VIP partner, so it is commissioned like a link sale.
// A partner link (ep_aff already set) always wins.
async function tagManualPromoCheckouts(log) {
  const promos = await vipPromoMap();
  if (!promos.size) return [];
  const since = Math.floor(Date.now() / 1000) - 120 * 864e2;
  const sessions = await listAll("/checkout/sessions", { status: "complete", "created[gte]": String(since), "expand[]": "data.total_details.breakdown" }, 3000);
  const tagged = [];
  for (const cs of sessions) {
    const m = cs.metadata || {};
    if (!APP_IDS.has(m.base44_app_id) || m.ep_aff === "1" || m.kind === "donation") continue;
    const ds = cs.total_details?.breakdown?.discounts || [];
    const hit = ds.map((x) => promos.get(promoIdOf(x.discount))).find(Boolean);
    if (!hit) continue;
    const app = appBy(m);
    const tags = { affiliate_id: hit.code, app_name: app?.name || "", app_slug: app?.slug || "", plan_tier: m.productKey || "", billing_cycle: /yearly|_year$/.test(m.productKey || "") ? "yearly" : /monthly/.test(m.productKey || "") ? "monthly" : "", ep_aff: "1", ep_promo_code: hit.vip_promo_code || "", ep_attribution: "promo_code" };
    const params = {}; for (const [k, v] of Object.entries(tags)) params[`metadata[${k}]`] = v;
    try {
      if (cs.subscription) { await stripe(`/subscriptions/${cs.subscription}`, { method: "POST", params }); tagged.push({ kind: "sub", id: cs.subscription }); }
      else if (cs.payment_intent) { await stripe(`/payment_intents/${cs.payment_intent}`, { method: "POST", params }); tagged.push({ kind: "pi", id: cs.payment_intent }); }
      log.promo_tagged++;
    } catch (e) { log.errors.push(`${cs.id}: ${e.message}`); }
  }
  return tagged;
}

export async function syncFromStripe() {
  if (!sk()) throw new Error("No Stripe key on the hub.");
  const log = { subscriptions: 0, invoices: 0, gifts: 0, created: 0, updated: 0, promo_tagged: 0, vip_auto_upgraded: [], errors: [] };
  let tagged = [];
  try { tagged = await tagManualPromoCheckouts(log); } catch (e) { log.errors.push("promo-code check: " + e.message); }
  const affs = await all("EpAffiliate");
  const affMap = new Map(affs.map((a) => [a.code, a]));
  const tally = (r) => { if (r === "created") log.created++; else log.updated++; };
  const activeByCode = {};

  // 1) Subscriptions that came through a partner link (or a VIP promo code), and every paid invoice on them.
  const subs = await searchAll("/subscriptions/search", "metadata['ep_aff']:'1'");
  const seen = new Set(subs.map((x) => x.id));
  for (const t of tagged) if (t.kind === "sub" && !seen.has(t.id)) { try { subs.push(await stripe(`/subscriptions/${t.id}`)); seen.add(t.id); } catch (e) { log.errors.push(`${t.id}: ${e.message}`); } }
  log.subscriptions = subs.length;
  for (const sub of subs) {
    const m = sub.metadata || {}; const app = appBy(m);
    const code = cleanRef(m.affiliate_id);
    if (code && ACTIVE_SUB.includes(sub.status)) activeByCode[code] = (activeByCode[code] || 0) + 1;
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
          paid_at: inv.status_transitions?.paid_at || inv.created, sub_status: sub.status, promo_code: m.ep_promo_code || "", attribution: m.ep_attribution || "link",
        }, affMap));
      }
    } catch (e) { log.errors.push(`${sub.id}: ${e.message}`); }
  }

  // 1b) Track B: Standard partners with 20+ active paid subscribers move up to VIP (30%) automatically.
  for (const a of affs) {
    const n = activeByCode[a.code] || 0;
    if (a.active_referrals !== n) await E().EpAffiliate.update(a.id, { active_referrals: n }).catch(() => {});
    if (n >= VIP_AUTO_REFERRALS && tierOf(a) !== "vip" && a.status === "active") {
      await E().EpAffiliate.update(a.id, { tier: "vip", commission_rate: RATE_VIP, vip_status: "approved", vip_track: "B", vip_decided_at: nowIso(), vip_note: `Automatic upgrade — ${n} active paid subscribers (20+ qualifies).` });
      log.vip_auto_upgraded.push(a.code);
    }
  }

  // 2) Gift cards bought through a partner link (one-time payments).
  const pis = await searchAll("/payment_intents/search", "metadata['ep_aff']:'1' AND status:'succeeded'", ["data.latest_charge"]);
  const seenPi = new Set(pis.map((x) => x.id));
  for (const t of tagged) if (t.kind === "pi" && !seenPi.has(t.id)) { try { pis.push(await stripe(`/payment_intents/${t.id}`, { params: { "expand[]": "latest_charge" } })); } catch (e) { log.errors.push(`${t.id}: ${e.message}`); } }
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
        amount_paid: pi.amount_received || 0, refunded: ch ? ch.amount_refunded || 0 : 0, paid_at: pi.created, promo_code: m.ep_promo_code || "", attribution: m.ep_attribution || "link",
      }, affMap));
    } catch (e) { log.errors.push(`${pi.id}: ${e.message}`); }
  }

  // 3) Age the 30-day holds of rows that were not touched above.
  for (const c of await all("EpAffCommission", { status: "pending" })) {
    if (Date.now() >= Date.parse(c.hold_until)) await E().EpAffCommission.update(c.id, { status: "cleared" });
  }
  await setContent("last_sync", { at: nowIso(), log: { ...log, errors: log.errors.slice(0, 20) } });
  if (log.vip_auto_upgraded.length) console.log("[ep-aff] VIP auto-upgrade", log.vip_auto_upgraded.join(", "));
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
    ok: true, partner: partnerView(a), balances: b, gate: payoutGate(a, b), rules: rules(), by_app: byApp(comms), active_referrals: a.active_referrals || 0,
    commissions: comms.filter((c) => !["void"].includes(c.status)).map((c) => ({ id: c.source_id.slice(-8), app_name: c.app_name, plan_tier: c.plan_tier, billing_cycle: c.billing_cycle, kind: c.source_type, paid_at: c.paid_at, net_cents: c.net_cents, commission_cents: c.commission_cents, status: c.status, hold_until: c.hold_until, clawback_cents: c.clawback_cents || 0 })),
    payouts: pays.map((p) => ({ payout_id: p.payout_id, amount_cents: p.amount_cents, method: p.method, reference: p.reference, paid_at: p.paid_at })),
  };
}
// Privacy-safe "Performance by app": counts and money only — never names, emails or billing details.
function byApp(comms) {
  const per = {};
  const latest = {};
  for (const c of comms) {
    if (["void", "blocked_self"].includes(c.status)) continue;
    const r = (per[c.app_name || "EverProsperous"] ||= { app_name: c.app_name || "EverProsperous", plans: {}, gifts: 0, payments: 0, commission_cents: 0, active: 0 });
    r.payments++; if (c.status !== "reversed") r.commission_cents += +c.commission_cents || 0;
    if (c.source_type === "gift") { r.gifts++; continue; }
    if (c.subscription_id) { const k = c.subscription_id; if (!latest[k] || c.paid_at > latest[k].paid_at) latest[k] = c; }
  }
  for (const c of Object.values(latest)) {
    if (!ACTIVE_SUB.includes(c.sub_status || "active")) continue;
    const r = per[c.app_name || "EverProsperous"]; r.active++;
    const plan = (c.plan_tier || "Plan") + (c.billing_cycle ? " · " + c.billing_cycle : "");
    r.plans[plan] = (r.plans[plan] || 0) + 1;
  }
  return Object.values(per).map((r) => ({ ...r, plans: Object.entries(r.plans).map(([name, n]) => ({ name, n })) })).sort((x, y) => y.commission_cents - x.commission_cents);
}
const rules = () => ({ rate: RATE, rate_standard: RATE_STD, rate_vip: RATE_VIP, vip_auto_referrals: VIP_AUTO_REFERRALS, hold_days: HOLD_DAYS, min_payout_cents: MIN_PAYOUT_CENTS, nec_threshold_cents: NEC_CENTS, contract_version: CONTRACT_VERSION, cookie_days: 60 });

async function partnerSign(as, b, site, ip, ua) {
  const mine = await affByEmail(as.email);
  let invite = null;
  if (b.invite) {
    invite = (await E().EpAffiliate.filter({ invite_token: clip(b.invite, 40) }, "-created_date", 1))[0] || null;
    if (!invite || invite.status !== "invited") return { error: "This invite link has already been used or is no longer valid.", status: 409 };
    if (mine && mine.id !== invite.id) return { error: "This account already has a partner agreement. Sign in with a different account to accept the invite.", status: 409 };
  } else if (mine && mine.status !== "invited") return { error: "This account has already signed the Partner Agreement.", status: 409 };
  else if (mine) invite = mine;
  const legal = clip(b.legal_name, 120), sig = clip(b.signature, 120);
  if (legal.length < 3) return { error: "Enter your full legal name.", status: 400 };
  if (!sig || sig.toLowerCase().replace(/\s+/g, " ") !== legal.toLowerCase().replace(/\s+/g, " ")) return { error: "Type your full legal name exactly as your electronic signature.", status: 400 };
  if (b.agree !== true || b.adult !== true) return { error: "Tick the box to confirm you are 18 or older and agree to the Agreement.", status: 400 };
  const ct = b.country_type === "US" ? "US" : "INTL";
  const country = ct === "US" ? "United States" : clip(b.country, 80);
  if (ct === "INTL" && country.length < 2) return { error: "Enter your country of tax residence.", status: 400 };
  const payout = lc(b.payout_email);
  if (!emailOk(payout)) return { error: "Enter a valid payout email (PayPal or Wise).", status: 400 };
  let code = invite ? invite.code : cleanRef(b.preferred_code);
  if (!invite && code && (await affByCode(code))) return { error: `The referral code “${code}” is taken. Try another, or leave it blank.`, status: 409 };
  if (!code) {
    const base = (legal.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 12) || "partner");
    for (let i = 0; i < 6 && !code; i++) { const c = `${base}${rnd(4, "23456789abcdefghjkmnpqrstuvwxyz")}`; if (!(await affByCode(c))) code = c; }
  }
  const at = nowIso();
  const contract_id = `EPA-${at.slice(0, 10).replace(/-/g, "")}-${rnd(8)}`;
  const rec = {
    code, email: as.email, account_name: clip(as.name, 120), legal_name: legal, entity_name: clip(b.entity_name, 160), country_type: ct, country,
    payout_email: payout, payout_method: ["paypal", "wise", "bank"].includes(b.payout_method) ? b.payout_method : "paypal",
    contract_id, contract_version: CONTRACT_VERSION, signed_at: at, signature: sig, signed_site: clip(site?.name || "", 80), signed_ip: clip(ip, 64), signed_ua: clip(ua, 300),
    status: "active", tax_status: "missing", adult_confirmed: true,
  };
  let a;
  if (invite) a = await E().EpAffiliate.update(invite.id, { ...rec, invite_token: "", invite_used_at: at });
  else a = await E().EpAffiliate.create({ ...rec, tier: "standard", commission_rate: RATE_STD, vip_status: "none" });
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
  if (!a || !ACTIVE_STATUSES.includes(a.status)) return { ok: true, valid: false };
  const vip = tierOf(a) === "vip" && a.vip_promo_id ? { promo_code: a.vip_promo_code, percent: a.vip_promo_pct || 0 } : null;
  return { ok: true, valid: true, self: !!email && lc(email) === lc(a.email), vip };
}

// Checkout (server-to-server only): which partner gets this sale, and is there a VIP discount?
// Last click wins: the browser's referral (newest link) first, then the code saved on the buyer's account.
async function resolveRef(code, email) {
  const tryCode = async (c, via) => {
    const a = c ? await affByCode(c) : null;
    if (!a || !ACTIVE_STATUSES.includes(a.status)) return null;
    if (email && lc(email) === lc(a.email)) return { self: true };
    const vip = tierOf(a) === "vip" && a.vip_promo_id;
    return { code: a.code, via, tier: tierOf(a), promo_id: vip ? a.vip_promo_id : "", promo_code: vip ? a.vip_promo_code || "" : "", promo_pct: vip ? a.vip_promo_pct || 0 : 0 };
  };
  const first = await tryCode(cleanRef(code), "link");
  if (first && !first.self) return { ok: true, ...first };
  if (email) {
    const bnd = (await E().EpAffBinding.filter({ email: lc(email) }, "-updated_date", 1).catch(() => []))[0];
    if (bnd && Date.now() - Date.parse(bnd.bound_at || bnd.updated_date) < 60 * 864e5) { const r = await tryCode(bnd.code, "account"); if (r && !r.self) return { ok: true, ...r }; }
  }
  return { ok: true, code: "", self: !!first?.self };
}

// Account-level lock-in: a signed-in visitor with an active referral is linked to that partner (newest click wins).
async function bindRef(as, code) {
  const c = cleanRef(code); if (!c) return { ok: true, bound: false };
  const a = await affByCode(c);
  if (!a || !ACTIVE_STATUSES.includes(a.status) || lc(a.email) === lc(as.email)) return { ok: true, bound: false };
  const ex = (await E().EpAffBinding.filter({ email: lc(as.email) }, "-updated_date", 1))[0];
  const row = { email: lc(as.email), user_id: clip(as.id, 64), code: c, bound_at: nowIso() };
  if (ex) { if (ex.code !== c || Date.now() - Date.parse(ex.bound_at || 0) > 864e5) await E().EpAffBinding.update(ex.id, row); }
  else await E().EpAffBinding.create(row);
  return { ok: true, bound: true };
}

// ---------- VIP Top Influencer application ----------
const VIP_METHODS = ["bio_token", "account_dm", "domain_email"];
async function vipToken(as) {
  const a = await affByEmail(as.email);
  if (!a || a.status === "invited") return { error: "Sign the Partner Agreement first — then you can apply for VIP.", status: 400 };
  if (a.vip_token) return { ok: true, token: a.vip_token };
  const token = "EP-" + rnd(4);
  await E().EpAffiliate.update(a.id, { vip_token: token });
  return { ok: true, token };
}
async function vipApply(as, b) {
  const a = await affByEmail(as.email);
  if (!a || a.status === "invited") return { error: "Sign the Partner Agreement first — then you can apply for VIP.", status: 400 };
  if (tierOf(a) === "vip") return { error: "You are already a VIP Top Influencer.", status: 409 };
  const url = (x) => { const v = clip(x, 300); try { const u = new URL(v); return /^https?:$/.test(u.protocol) ? u.toString() : ""; } catch (e) { return ""; } };
  const platform = clip(b.platform, 60), profile = url(b.profile_url), method = VIP_METHODS.includes(b.method) ? b.method : "";
  const proof = url(b.proof_url);
  const samples = (Array.isArray(b.samples) ? b.samples : []).map(url).filter(Boolean).slice(0, 3);
  const commitment = clip(b.commitment, 600), audience = clip(b.audience, 200);
  if (!platform) return { error: "Choose your main platform.", status: 400 };
  if (!profile) return { error: "Enter the full link to your public profile or channel (starting with https://).", status: 400 };
  if (!method) return { error: "Choose how you will prove the account is yours.", status: 400 };
  if (method !== "domain_email" && !proof) return { error: "Add the proof link: the live page where your token is shown (your bio or pinned post), or the account you sent the DM from. Screenshots are not accepted.", status: 400 };
  if (method === "domain_email" && !/@/.test(clip(b.domain_email, 190))) return { error: "Enter the email address on your official newsletter or media domain.", status: 400 };
  if (samples.length < 3) return { error: "Add 3 links to recent public posts or videos so we can see real views and engagement.", status: 400 };
  if (commitment.length < 10) return { error: "Tell us what you will publish in the next 30 days.", status: 400 };
  if (!a.vip_token) return { error: "Copy your verification token first.", status: 400 };
  const u = await E().EpAffiliate.update(a.id, { vip_status: "submitted", vip_track: "A", vip_platform: platform, vip_profile_url: profile, vip_method: method, vip_proof_url: method === "domain_email" ? clip(b.domain_email, 190) : proof, vip_samples: JSON.stringify(samples), vip_commitment: commitment, vip_audience: audience, vip_applied_at: nowIso(), vip_note: "" });
  return { ok: true, partner: partnerView(u) };
}

// ---------- Stripe promotion codes for VIP partners ----------
const EP_PRODUCTS = () => APPS.map((a) => "prod_ep_" + a.slug.replace(/-/g, "_"));
async function ensurePromo(codeText, create) {
  const code = String(codeText || "").trim().toUpperCase();
  if (!code) return null;
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) throw new Error("Promo codes use 3–40 letters, numbers, dashes or underscores (for example SARAH10).");
  const found = (await stripe("/promotion_codes", { params: { code, limit: "1", "expand[]": "data.coupon" } })).data?.[0];
  if (found) {
    if (!found.active) throw new Error(`The Stripe promotion code ${code} exists but is switched off. Turn it on in Stripe, or use another code.`);
    return { id: found.id, code: found.code, pct: found.coupon?.percent_off || 0, created: false };
  }
  if (!create) throw new Error(`No Stripe promotion code named ${code} yet. Choose how long the discount lasts and tick “Create it in Stripe”, or create it in Stripe first.`);
  const dur = ["once", "repeating", "forever"].includes(create.duration) ? create.duration : "";
  if (!dur) throw new Error("Choose how long the customer discount lasts.");
  const pct = Math.max(1, Math.min(25, Math.round(+create.percent || 10)));
  const products = [];
  for (const id of EP_PRODUCTS()) { try { await stripe(`/products/${id}`); products.push(id); } catch (e) { /* not in this Stripe account */ } }
  const cp = { percent_off: String(pct), duration: dur, name: `VIP partner ${pct}% — ${code}`.slice(0, 40), "metadata[ep_vip]": "1" };
  if (dur === "repeating") cp.duration_in_months = String(Math.max(1, Math.min(36, Math.round(+create.months || 3))));
  products.forEach((p, i) => (cp[`applies_to[products][${i}]`] = p));
  const coupon = await stripe("/coupons", { method: "POST", params: cp });
  const promo = await stripe("/promotion_codes", { method: "POST", params: { coupon: coupon.id, code, "metadata[ep_vip]": "1" } });
  return { id: promo.id, code: promo.code, pct, created: true, products: products.length };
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
    const active = a.active_referrals || 0;
    return { ...partnerView(a), active_referrals: active, vip_eligible: tierOf(a) !== "vip" && active >= VIP_AUTO_REFERRALS, invite_url: a.status === "invited" && a.invite_token ? `https://everprosperouscompany.com/ep-partner.html?invite=${a.invite_token}#join` : "", tin_last4: a.tin_last4 ? "•••• " + a.tin_last4 : "", signed_ip: a.signed_ip || "", account_name: a.account_name || "", notes: a.notes || "", balances: b, gate: payoutGate(a, b), needs_1099: a.country_type === "US" && b.ytd_paid >= NEC_CENTS, needs_1099_prior: a.country_type === "US" && b.prior_year_paid >= NEC_CENTS, near_1099: a.country_type === "US" && b.ytd_paid >= NEC_CENTS * 0.75 && b.ytd_paid < NEC_CENTS };
  });
  const k = { partners: affs.length, active: affs.filter((a) => a.status === "active").length, vip: affs.filter((a) => tierOf(a) === "vip").length, vip_review: affs.filter((a) => a.vip_status === "submitted").length, pending: 0, payable_ready: 0, paid_ytd: 0 };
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
  if (b.tier !== undefined) { if (!["standard", "vip"].includes(b.tier)) return { error: "Unknown tier.", status: 400 }; patch.tier = b.tier; if (b.commission_rate === undefined) patch.commission_rate = b.tier === "vip" ? RATE_VIP : RATE_STD; if (b.tier === "standard" && a.vip_status === "approved") patch.vip_status = "none"; }
  const u = await E().EpAffiliate.update(a.id, patch);
  return { ok: true, partner: partnerView(u) };
}

async function adminVipDecide(b) {
  const a = await affByCode(b.code);
  if (!a) return { error: "Unknown partner.", status: 404 };
  const note = clip(b.note, 600);
  if (b.decision === "decline") {
    if (!note) return { error: "Write the reason — the partner sees it on their dashboard.", status: 400 };
    const u = await E().EpAffiliate.update(a.id, { vip_status: "declined", vip_decided_at: nowIso(), vip_note: note, tier: "standard", commission_rate: RATE_STD });
    return { ok: true, partner: partnerView(u) };
  }
  if (b.decision !== "approve") return { error: "Choose approve or decline.", status: 400 };
  let promo = null;
  try { promo = await ensurePromo(b.promo_code, b.create_promo ? b.create : null); } catch (e) { return { error: e.message, status: 400 }; }
  if (promo) { const other = (await all("EpAffiliate", { vip_promo_id: promo.id })).find((x) => x.id !== a.id); if (other) return { error: `That promo code already belongs to partner ${other.code}.`, status: 409 }; }
  const u = await E().EpAffiliate.update(a.id, { tier: "vip", commission_rate: RATE_VIP, vip_status: "approved", vip_decided_at: nowIso(), vip_note: note, ...(promo ? { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct } : {}) });
  return { ok: true, partner: partnerView(u), promo };
}

async function adminVipPromo(b) {
  const a = await affByCode(b.code);
  if (!a) return { error: "Unknown partner.", status: 404 };
  if (b.remove) { const u = await E().EpAffiliate.update(a.id, { vip_promo_id: "", vip_promo_code: "", vip_promo_pct: 0 }); return { ok: true, partner: partnerView(u) }; }
  let promo; try { promo = await ensurePromo(b.promo_code, b.create_promo ? b.create : null); } catch (e) { return { error: e.message, status: 400 }; }
  if (!promo) return { error: "Enter a promo code.", status: 400 };
  const other = (await all("EpAffiliate", { vip_promo_id: promo.id })).find((x) => x.id !== a.id); if (other) return { error: `That promo code already belongs to partner ${other.code}.`, status: 409 };
  const u = await E().EpAffiliate.update(a.id, { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct });
  return { ok: true, partner: partnerView(u), promo };
}

async function adminPrecreate(b) {
  const name = clip(b.name, 120), email = lc(b.email);
  if (name.length < 2) return { error: "Enter the creator's name.", status: 400 };
  if (!emailOk(email)) return { error: "Enter the creator's email.", status: 400 };
  if (await affByEmail(email)) return { error: "A partner with that email already exists.", status: 409 };
  const code = cleanRef(b.slug); if (!code) return { error: "Referral code: 3–32 letters, numbers, dashes or underscores.", status: 400 };
  if (await affByCode(code)) return { error: `The referral code “${code}” is taken.`, status: 409 };
  const rate = Math.max(RATE_STD, Math.min(0.6, Number(b.rate) || RATE_VIP));
  let promo = null;
  try { promo = await ensurePromo(b.promo_code, b.create_promo ? b.create : null); } catch (e) { return { error: e.message, status: 400 }; }
  if (promo && (await all("EpAffiliate", { vip_promo_id: promo.id })).length) return { error: "That promo code already belongs to another partner.", status: 409 };
  const invite_token = rnd(24, "abcdefghjkmnpqrstuvwxyz23456789");
  const a = await E().EpAffiliate.create({ code, email, account_name: name, legal_name: name, status: "invited", tier: "vip", commission_rate: rate, vip_status: "approved", vip_track: "invite", vip_decided_at: nowIso(), vip_note: clip(b.note, 600), tax_status: "missing", invite_token, invited_at: nowIso(), ...(promo ? { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct } : {}) });
  return { ok: true, partner: partnerView(a), invite_url: `https://everprosperouscompany.com/ep-partner.html?invite=${invite_token}#join`, promo };
}

async function inviteInfo(token) {
  const a = (await E().EpAffiliate.filter({ invite_token: clip(token, 40) }, "-created_date", 1))[0];
  if (!a || a.status !== "invited") return { ok: true, valid: false };
  return { ok: true, valid: true, name: a.account_name || "", code: a.code, rate: a.commission_rate, promo_code: a.vip_promo_code || "", promo_pct: a.vip_promo_pct || 0 };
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
    case "invite_info": return await inviteInfo(p.invite);
    case "resolve_ref": { if (!p.__secret && !p.__internal) return { error: "Not allowed", status: 403 }; return await resolveRef(p.code, lc(p.email)); }
    case "bind": need(); return await bindRef(as, p.code);
    case "vip_token": need(); return await vipToken(as);
    case "vip_apply": need(); return await vipApply(as, p);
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
      case "admin_vip_decide": return await adminVipDecide(p);
      case "admin_vip_promo": return await adminVipPromo(p);
      case "admin_precreate": return await adminPrecreate(p);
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
  const r = await dispatch({ ...payload, __internal: true }, { adminOk: false });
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
    delete p.__secret; delete p.__internal;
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
