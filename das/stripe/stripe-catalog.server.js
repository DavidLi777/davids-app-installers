// Stripe catalog, set up like the released davidsapplicationstore.com sites:
// real Products and Prices in Stripe (memberships per tier, gifts, and a Nontaxable donations product
// with $25 / $50 / $100 prices), promotion codes allowed, Stripe Tax applied automatically when it is on.
// Everything is created on first use and then reused (idempotent by product id and price lookup key).
import { stripe } from "@/lib/stripe.server";
import { SITE } from "@/site.config";

const slug = String(SITE.name || SITE.key || "site").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
const cache = new Map();
const TERM_LABEL = { monthly: "Monthly", "6m": "6-month", "1y": "Annual", "2y": "2-year" };
const RECUR = { monthly: { interval: "month", interval_count: 1 }, "6m": { interval: "month", interval_count: 6 }, "1y": { interval: "year", interval_count: 1 }, "2y": { interval: "year", interval_count: 2 } };
export const DONATION_TIERS = [2500, 5000, 10000];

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

function tierName(plan) { const t = (SITE.tiers || []).find((x) => x.id === plan); return t ? t.name : plan; }

async function membershipProduct(plan) {
  return product(`das_${slug}_${String(plan).toLowerCase()}`, { name: `${SITE.name} ${tierName(plan)} Membership`, description: `${tierName(plan)} membership for ${SITE.name}.`, metadata: { app: slug, plan } });
}

export async function membershipPrice(plan, term, cents, currency = "usd") {
  const prod = await membershipProduct(plan);
  return price(`${slug}_${plan}_${term}_${cents}_${currency}`.toLowerCase(), { product: prod, currency, unit_amount: cents, recurring: RECUR[term] || RECUR.monthly, nickname: `${tierName(plan)} ${TERM_LABEL[term] || term}`, metadata: { app: slug, plan, term } });
}

export async function giftPrice(plan, term, cents, currency = "usd") {
  const prod = await membershipProduct(plan);
  return price(`${slug}_${plan}_${term}_gift_${cents}_${currency}`.toLowerCase(), { product: prod, currency, unit_amount: cents, nickname: `Gift: ${tierName(plan)} ${TERM_LABEL[term] || term}`, metadata: { app: slug, plan, term, gift: "1" } });
}

async function donationProduct() {
  return product(`das_${slug}_donations`, { name: `${SITE.name} Donation`, description: `Voluntary donation to ${SITE.name}. Not tax-deductible.`, tax_code: "txcd_00000000", metadata: { app: slug, kind: "donation" } });
}

export async function donationLine(cents, currency = "usd") {
  const prod = await donationProduct();
  if (DONATION_TIERS.includes(cents)) return { quantity: 1, price: await price(`${slug}_donation_${cents}_${currency}`, { product: prod, currency, unit_amount: cents, nickname: `Donation $${cents / 100}`, metadata: { app: slug, kind: "donation" } }) };
  return { quantity: 1, price_data: { currency, unit_amount: cents, product: prod, tax_behavior: "exclusive" } };
}

let tax = { on: false, at: 0 };
export async function taxOn() {
  if (Date.now() - tax.at > 600000) {
    try { const s = await stripe("/tax/settings"); tax = { on: s?.status === "active", at: Date.now() }; }
    catch { tax = { on: false, at: Date.now() }; }
  }
  return tax.on;
}
