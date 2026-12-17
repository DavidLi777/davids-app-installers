// Direct Stripe checkout, set up like the released davidsapplicationstore.com sites:
// real Products and Prices (one product per membership tier, a nontaxable donations product with
// $25 / $50 / $100 prices), promotion codes allowed, Stripe Tax on when it is active in Stripe.
// Same call shapes as base44 payments (createCheckout / listPurchases / cancelSubscription / refund),
// so the app's own commerce code keeps working. Keys come from the app secret STRIPE_SECRET_KEY.
import { secrets } from "base44:runtime";

let SITE = { name: "Site", tiers: {} };
export function setSite(s) { SITE = { ...SITE, ...s }; }
const slug = () => String(SITE.name).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);

function encode(obj, prefix, out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object" && !Array.isArray(v)) encode(v, key, out);
    else if (Array.isArray(v)) v.forEach((item, i) => (typeof item === "object" ? encode(item, `${key}[${i}]`, out) : out.push(`${encodeURIComponent(`${key}[${i}]`)}=${encodeURIComponent(item)}`)));
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export async function stripe(path, { method = "GET", body, query, idem } = {}) {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw Object.assign(new Error("payments_not_connected"), { code: "payments_not_connected" });
  let url = `https://api.stripe.com/v1${path}`;
  if (query) url += "?" + encode(query).join("&");
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": "2024-06-20" };
  if (idem) headers["Idempotency-Key"] = idem;
  const res = await fetch(url, { method, headers, body: body ? encode(body).join("&") : undefined });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json?.error?.message || `Payment provider error (${res.status}).`), { status: res.status >= 500 ? 502 : 400 });
  return json;
}

const cache = new Map();
async function product(id, fields) {
  if (cache.has("p:" + id)) return id;
  try { await stripe(`/products/${id}`); }
  catch (e) {
    if (!/No such product/i.test(String(e.message))) throw e;
    try { await stripe("/products", { method: "POST", body: { id, ...fields } }); }
    catch (e2) { if (!/already exists/i.test(String(e2.message))) throw e2; }
  }
  cache.set("p:" + id, 1);
  return id;
}
async function price(lookupKey, fields) {
  if (cache.has("x:" + lookupKey)) return cache.get("x:" + lookupKey);
  const found = await stripe("/prices", { query: { "lookup_keys[]": lookupKey, active: "true", limit: 1 } });
  let id = found?.data?.[0]?.id;
  if (!id) { const p = await stripe("/prices", { method: "POST", body: { lookup_key: lookupKey, tax_behavior: "exclusive", ...fields } }); id = p.id; }
  cache.set("x:" + lookupKey, id);
  return id;
}
let tax = { on: false, at: 0 };
async function taxOn() {
  if (Date.now() - tax.at > 600000) {
    try { const s = await stripe("/tax/settings"); tax = { on: s?.status === "active", at: Date.now() }; }
    catch { tax = { on: false, at: Date.now() }; }
  }
  return tax.on;
}

const DONATION_TIERS = [2500, 5000, 10000];
const tierName = (t) => SITE.tiers[t] || (t ? t[0].toUpperCase() + t.slice(1) : "Membership");
const INTERVAL = { day: "day", week: "week", month: "month", year: "year", monthly: "month", annual: "year", yearly: "year" };

// opts: { kind: "donation" | "membership" | "gift" | "purchase", tier, base } (base = list price in cents)
async function lineFor(item, currency, opts) {
  const s = slug(), cur = currency || "usd", cents = Math.round(item.amount);
  if (opts.kind === "donation") {
    const prod = await product(`das_${s}_donations`, { name: `${SITE.name} Donation`, description: `Voluntary donation to ${SITE.name}. Not tax-deductible.`, tax_code: "txcd_00000000", metadata: { app: s, kind: "donation" } });
    if (DONATION_TIERS.includes(cents)) return { quantity: 1, price: await price(`${s}_donation_${cents}_${cur}`, { product: prod, currency: cur, unit_amount: cents, nickname: `Donation $${cents / 100}`, metadata: { app: s, kind: "donation" } }) };
    return { quantity: 1, price_data: { currency: cur, unit_amount: cents, product: prod, tax_behavior: "exclusive" } };
  }
  const tier = String(opts.tier || "plus").toLowerCase();
  const prod = await product(`das_${s}_${tier}`, { name: `${SITE.name} ${tierName(tier)} Membership`, description: `${tierName(tier)} membership for ${SITE.name}.`, metadata: { app: s, plan: tier } });
  const rec = item.recurring ? { interval: INTERVAL[item.recurring.frequency] || "month", interval_count: item.recurring.interval || 1 } : undefined;
  // A promo already taken off by the site: charge the reduced amount on the same product.
  if (opts.base && cents !== Math.round(opts.base)) return { quantity: 1, price_data: { currency: cur, unit_amount: cents, product: prod, tax_behavior: "exclusive", ...(rec ? { recurring: rec } : {}) } };
  const term = rec ? `${rec.interval}${rec.interval_count > 1 ? rec.interval_count : ""}` : (opts.kind === "gift" ? "gift" : "once");
  return { quantity: 1, price: await price(`${s}_${tier}_${term}_${cents}_${cur}`.toLowerCase(), { product: prod, currency: cur, unit_amount: cents, nickname: item.name, ...(rec ? { recurring: rec } : {}), metadata: { app: s, plan: tier, term } }) };
}

export const payments = {
  // { items:[{name, amount, recurring?:{frequency, interval, free_trial?}}], currency, success_url, cancel_url, buyer?:{email}, metadata, kind, tier, base }
  async createCheckout(o) {
    const it = o.items[0], md = o.metadata || {};
    const recurring = !!it.recurring;
    const body = {
      mode: recurring ? "subscription" : "payment",
      line_items: [await lineFor(it, o.currency, { kind: o.kind, tier: o.tier, base: o.base })],
      success_url: o.success_url, cancel_url: o.cancel_url,
      customer_email: o.buyer?.email || undefined,
      client_reference_id: md.user_id || undefined,
      metadata: md, allow_promotion_codes: "true", billing_address_collection: "auto",
    };
    if (o.kind === "donation") body.submit_type = "donate";
    if (recurring) {
      body.subscription_data = { metadata: md };
      const t = it.recurring.free_trial;
      if (t && t.frequency === "day" && t.interval > 0) body.subscription_data.trial_period_days = t.interval;
    } else body.payment_intent_data = { metadata: md };
    if (await taxOn()) body.automatic_tax = { enabled: "true" };
    const s = await stripe("/checkout/sessions", { method: "POST", body });
    return { checkout_id: s.id, redirect_url: s.url, currency: s.currency, amount_total: s.amount_total };
  },
  async listPurchases({ checkout_id }) {
    const s = await stripe(`/checkout/sessions/${checkout_id}`, { query: { expand: ["line_items", "invoice"] } });
    const paid = s.payment_status === "paid" || s.payment_status === "no_payment_required";
    const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
    const inv = s.invoice && typeof s.invoice === "object" ? s.invoice : null;
    return { items: [{
      checkout_id: s.id, status: paid ? "paid" : s.status === "expired" ? "expired" : "open",
      amount_total: s.amount_total || 0, currency: s.currency || "usd", metadata: s.metadata || {},
      buyer_email: s.customer_details?.email || s.customer_email || "",
      subscription_id: typeof s.subscription === "string" ? s.subscription : s.subscription?.id || "",
      payment_id: pi || (typeof inv?.payment_intent === "string" ? inv.payment_intent : "") || "",
      items: (s.line_items?.data || []).map((l) => ({ name: l.description, amount: l.amount_total })),
    }] };
  },
  async cancelSubscription(id, { at_period_end } = {}) {
    const r = at_period_end ? await stripe(`/subscriptions/${id}`, { method: "POST", body: { cancel_at_period_end: "true" } }) : await stripe(`/subscriptions/${id}`, { method: "DELETE" });
    return { cancel_at_period_end: !!r.cancel_at_period_end, status: r.status };
  },
  async refund({ payment_id, amount, idempotency_key }) {
    const r = await stripe("/refunds", { method: "POST", body: { payment_intent: payment_id, amount }, idem: idempotency_key });
    return { status: r.status, id: r.id };
  },
};
