// David's Application Store Partner Program · HUB (davidsapplicationstore.com/functions/dasAff).
// Adapted from the EverProsperous Partner Program. The single source of truth for partners, signed
// agreements, tax declarations, commissions and payouts across the participating sites.
//
// Who may call what:
//   • Partner actions (me, sign, tax, payout_settings, vip_*): a signed-in account on the store
//     (davidsapplicationstore.com). Participating sites may pass a verified identity together with the
//     shared secret DAS_HUB_SECRET (header X-DAS-Hub-Secret).
//   • resolve_ref / bind / sync_ping: participating sites only (shared secret).
//   • Admin actions (admin_*): only the store's admin account.
//
// Commissions are booked from Stripe itself, never from the browser. Every membership or gift checkout on a
// participating site that came through a partner link is tagged with metadata
// { das_aff: "1", affiliate_id, das_site, app_name, plan_tier, billing_cycle }. "Sync from Stripe" reads
// those payments back and books the partner's rate of Net Revenue: amount paid − sales tax − refunds
// (coupons are already deducted by Stripe). Donations are never tagged, so never commissioned.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.63';
import { secrets } from 'base44:runtime';

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const API = 'https://api.stripe.com/v1';
const VER = '2024-06-20';
const RATE_STD = 0.25;
const RATE_VIP = 0.30;
const VIP_AUTO_REFERRALS = 20;
const ACTIVE_SUB = ['active', 'trialing', 'past_due'];
const HOLD_DAYS = 30;
const MIN_PAYOUT_CENTS = 5000;
const NEC_CENTS = 200000; // IRS 1099-NEC reporting threshold for payments made in 2026
const CONTRACT_VERSION = '2026-12-DAS1';
const TERM_MONTHS = 12;
const RESUB_GRACE_DAYS = 90;
const LINK_DAYS = 60;      // a partner link (cookie) counts for 60 days
const ACCOUNT_DAYS = 365;  // once linked to a signed-in account, purchases on any participating site count for 12 months
const STORE = 'https://davidsapplicationstore.com';

// The participating sites (UltimaVPN and the hidden health / safety apps are deliberately NOT here).
export const APPS = [
  ['ultimacanvas', 'UltimaCanvas'],
  ['ultima-image-editor', 'Ultima Image Editor'],
  ['ultima-recorder-and-editor', 'Ultima Recorder and Studio'],
  ['typest', 'Typest: Typing Course and Game'],
  ['ultimacalculator', 'UltimaCalculator'],
  ['suprameasure', 'SupraMeasure'],
  ['mapography', 'Mapography'],
  ['fantasti-steak-reference', 'Fantasti Steak Reference'],
  ['my-perfect-shopping-list', 'My Perfect Shopping List'],
  ['ultimajournal', 'UltimaJournal'],
  ['yours-sleep-clinic', 'Yours Sleep Clinic'],
  ['my-breathing-studio', 'My Breathing Studio'],
  ['screen-enlarger-max', 'Screen Enlarger Max'],
  ['screen-enlarger-caster', 'Screen Enlarger Caster'],
  ['all-meteorology', 'All Meteorology'],
  ['my-water-studio', 'My Water Studio'],
].map(([slug, name]) => ({ slug, name, url: `https://${slug}.davidsapplicationstore.com` }));
const APP_SLUGS = new Set(APPS.map((a) => a.slug));
const appBy = (m: any) => APPS.find((a) => a.slug === m?.das_site) || APPS.find((a) => a.name === m?.app_name) || null;

let SVC: any = null; // service-role client, set per request
const norm = (x: any) => (Array.isArray(x) ? x : x?.items || x?.data || []);
// Entities, with list/filter answers always as plain arrays (whatever the SDK version returns).
const E = (): any => new Proxy({}, { get: (_t, name: string) => {
  const ent = SVC.entities[name];
  return {
    filter: async (q: any, sort?: string, limit?: number) => norm(await ent.filter(q, sort, limit)),
    list: async (sort?: string, limit?: number) => norm(await ent.list(sort, limit)),
    create: (d: any) => ent.create(d),
    update: (id: string, d: any) => ent.update(id, d),
  };
} });
const sk = () => secrets.get('STRIPE_SECRET_KEY') || '';
const hubSecret = () => secrets.get('DAS_HUB_SECRET') || '';
const lc = (s: unknown) => String(s || '').trim().toLowerCase();
const clip = (s: unknown, n = 200) => String(s ?? '').trim().slice(0, n);
const nowIso = () => new Date().toISOString();
const cleanRef = (r: unknown) => { const s = lc(r); return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(s) ? s : ''; };
const rnd = (n: number, abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => abc[b % abc.length]).join('');
const emailOk = (e: unknown) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(String(e || ''));
const err = (error: string, status = 400) => ({ error, status });

async function stripe(path: string, { method = 'GET', params = null as any } = {}) {
  const headers: Record<string, string> = { Authorization: `Bearer ${sk()}`, 'Stripe-Version': VER };
  let url = API + path, body;
  if (params && method === 'GET') url += '?' + new URLSearchParams(params);
  else if (params) { headers['Content-Type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(params); }
  const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(20000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message || `Stripe answered ${res.status}`);
  return j;
}

// ---------- 12-month commission term (Agreement, Section 2) ----------
// Each referred subscription has its own term: 12 calendar months from its first paid payment. A payment
// earns commission when the billing period it pays for STARTS inside the term (monthly: 12 payments;
// annual: the first annual payment only). Re-subscribing to the same app within 90 days continues the term.
function addMonths(sec: number, m: number) {
  const d = new Date(sec * 1000); const day = d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return Math.floor(d.getTime() / 1000);
}
function periodStartOf(inv: any) {
  const starts = ((inv?.lines?.data) || []).map((l: any) => l?.period?.start).filter((x: any) => typeof x === 'number' && x > 0);
  if (starts.length) return Math.min(...starts);
  return inv?.status_transitions?.paid_at || inv?.created || 0;
}
function termClocks(subs: any[]) {
  const out = new Map(); const groups = new Map();
  for (const s of subs) { if (!groups.has(s.key)) groups.set(s.key, []); groups.get(s.key).push(s); }
  for (const list of groups.values()) {
    list.sort((a: any, b: any) => a.firstStart - b.firstStart);
    let prev: any = null;
    for (const s of list) {
      let start = s.firstStart;
      if (prev && prev.endedAt && s.firstStart >= prev.endedAt && s.firstStart - prev.endedAt <= RESUB_GRACE_DAYS * 86400) start = out.get(prev.id).termStart;
      out.set(s.id, { termStart: start, termEnd: addMonths(start, TERM_MONTHS) });
      prev = s;
    }
  }
  return out;
}
const inTerm = (ps: number, c: any) => !!c && ps >= c.termStart - 86400 && ps < c.termEnd;

// ---------- data helpers ----------
async function all(entity: string, query: any = null, sort = '-created_date', max = 10000) {
  return query ? await E()[entity].filter(query, sort, max) : await E()[entity].list(sort, max);
}
const affByEmail = async (email: string) => (await E().DasAffiliate.filter({ email: lc(email) }, '-created_date', 1))[0] || null;
const affByCode = async (code: string) => { const c = cleanRef(code); return c ? (await E().DasAffiliate.filter({ code: c }, '-created_date', 1))[0] || null : null; };
async function getContent(key: string) { const r = (await E().DasAffContent.filter({ key }, '-updated_date', 1))[0]; try { return r ? JSON.parse(r.json || 'null') : null; } catch { return null; } }
async function setContent(key: string, value: unknown) {
  const r = (await E().DasAffContent.filter({ key }, '-updated_date', 1))[0];
  const data = { key, json: JSON.stringify(value) };
  return r ? await E().DasAffContent.update(r.id, data) : await E().DasAffContent.create(data);
}
function safeArr(s: string) { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v.slice(0, 5).map((x) => clip(x, 300)) : []; } catch { return []; } }
const tierOf = (a: any) => (a && (a.tier === 'vip' || +a.commission_rate >= RATE_VIP) ? 'vip' : 'standard');
const ACTIVE_STATUSES = ['active', 'invited'];

function partnerView(a: any) {
  if (!a) return null;
  return {
    code: a.code, email: a.email, legal_name: a.legal_name, entity_name: a.entity_name || '', country_type: a.country_type, country: a.country || '',
    payout_email: a.payout_email, payout_method: a.payout_method || 'paypal', contract_id: a.contract_id, contract_version: a.contract_version,
    signed_at: a.signed_at, signed_site: a.signed_site, signature: a.signature, status: a.status, commission_rate: a.commission_rate || RATE_STD,
    tax_status: a.tax_status || 'missing', tax_form_type: a.tax_form_type || '', tax_legal_name: a.tax_legal_name || '', tax_classification: a.tax_classification || '',
    tax_country: a.tax_country || '', tin_last4: a.tin_last4 ? '•••• ' + a.tin_last4 : '', tax_submitted_at: a.tax_submitted_at || null, tax_verified_at: a.tax_verified_at || null,
    tier: tierOf(a), adult_confirmed: !!a.adult_confirmed, active_referrals: a.active_referrals || 0,
    vip: { status: a.vip_status || 'none', token: a.vip_token || '', platform: a.vip_platform || '', profile_url: a.vip_profile_url || '', method: a.vip_method || '', proof_url: a.vip_proof_url || '',
      samples: safeArr(a.vip_samples), commitment: a.vip_commitment || '', audience: a.vip_audience || '', applied_at: a.vip_applied_at || null, decided_at: a.vip_decided_at || null,
      note: a.vip_note || '', promo_code: a.vip_promo_code || '', promo_pct: a.vip_promo_pct || 0 },
  };
}

function balances(comms: any[], payouts: any[], year = new Date().getUTCFullYear()) {
  const b: any = { pending: 0, cleared: 0, paid: 0, reversed: 0, clawback: 0, lifetime: 0, sales: 0, net_revenue: 0, ytd_paid: 0, prior_year_paid: 0 };
  for (const c of comms) {
    if (['void', 'blocked_self'].includes(c.status)) continue;
    b.sales++; b.net_revenue += +c.net_cents || 0;
    if (c.status === 'pending') b.pending += +c.commission_cents || 0;
    if (c.status === 'cleared') b.cleared += +c.commission_cents || 0;
    if (c.status === 'paid') b.paid += +c.commission_cents || 0;
    if (c.status === 'reversed') b.reversed += +c.original_commission_cents || 0;
    if (c.status === 'paid' && +c.clawback_cents > 0 && !c.clawback_applied) b.clawback += +c.clawback_cents;
    if (c.status !== 'reversed') b.lifetime += +c.commission_cents || 0;
  }
  for (const p of payouts) { const y = new Date(p.paid_at || p.created_date).getUTCFullYear(); if (y === year) b.ytd_paid += +p.amount_cents || 0; if (y === year - 1) b.prior_year_paid += +p.amount_cents || 0; }
  b.payable = Math.max(0, b.cleared - b.clawback);
  return b;
}

function payoutGate(a: any, b: any) {
  const reasons: string[] = [];
  if (!a.contract_id || !a.signed_at) reasons.push('Agreement not signed');
  if (!['w9_verified', 'w8_verified'].includes(a.tax_status)) reasons.push('Tax form not received or not checked yet');
  if (b.payable < MIN_PAYOUT_CENTS) reasons.push('Less than $50 ready to be paid');
  if (a.status !== 'active') reasons.push('Partner is ' + (a.status || 'inactive'));
  if (!emailOk(a.payout_email)) reasons.push('No payout email');
  return { ok: reasons.length === 0, reasons };
}

// ---------- Stripe → commissions ----------
async function searchAll(path: string, query: string, expand: string[] = []) {
  const out: any[] = []; let page = null;
  for (let i = 0; i < 40; i++) {
    const params: any = { query, limit: '100' }; if (page) params.page = page;
    expand.forEach((x, k) => (params[`expand[${k}]`] = x));
    const r = await stripe(path, { params });
    out.push(...(r.data || []));
    if (!r.has_more || !r.next_page) break; page = r.next_page;
  }
  return out;
}
async function listAll(path: string, params: any, max = 3000) {
  const out: any[] = []; let after = null;
  while (out.length < max) {
    const p = { ...params, limit: '100' }; if (after) p.starting_after = after;
    const r = await stripe(path, { params: p });
    out.push(...(r.data || []));
    if (!r.has_more || !r.data?.length) break; after = r.data[r.data.length - 1].id;
  }
  return out;
}

function statusFor(existing: any, netAfter: number, holdUntil: string) {
  if (existing && existing.status === 'paid') return 'paid';
  if (netAfter <= 0) return 'reversed';
  return Date.now() >= Date.parse(holdUntil) ? 'cleared' : 'pending';
}

async function bookCommission(src: any, affMap: Map<string, any>) {
  const code = cleanRef(src.affiliate_id);
  const aff = code ? affMap.get(code) : null;
  const existing = (await E().DasAffCommission.filter({ source_id: src.source_id }, '-created_date', 1))[0] || null;
  // A payment keeps the rate it was first booked at; later payments use the partner's current rate.
  const rate = existing?.rate || aff?.commission_rate || RATE_STD;
  const paid = Math.max(0, src.amount_paid);
  const tax = Math.max(0, Math.min(paid, src.tax));
  const net = paid - tax;
  const refundedNet = paid > 0 ? Math.round(Math.min(src.refunded, paid) * (net / paid)) : 0;
  const netAfter = Math.max(0, net - refundedNet);
  const commission = Math.round(netAfter * rate);
  const holdUntil = new Date(src.paid_at * 1000 + HOLD_DAYS * 864e5).toISOString();
  let status = statusFor(existing, netAfter, holdUntil);
  if (!aff || aff.status === 'terminated_fraud') status = 'void';
  else if (src.customer_email && lc(src.customer_email) === lc(aff.email)) status = 'blocked_self';
  const row: any = {
    source_id: src.source_id, source_type: src.source_type, affiliate_code: code || String(src.affiliate_id || '').slice(0, 40),
    app_slug: src.app_slug, app_name: src.app_name, plan_tier: src.plan_tier, billing_cycle: src.billing_cycle,
    customer_email: lc(src.customer_email), subscription_id: src.subscription_id || '', currency: src.currency || 'usd',
    gross_cents: src.gross, discount_cents: src.discount, tax_cents: tax, amount_paid_cents: paid, refunded_cents: src.refunded,
    net_cents: netAfter, rate, commission_cents: status === 'void' || status === 'blocked_self' ? 0 : commission,
    paid_at: new Date(src.paid_at * 1000).toISOString(), hold_until: holdUntil, status, synced_at: nowIso(),
    sub_status: src.sub_status || '', promo_code: clip(src.promo_code, 40), attribution: src.attribution || 'link',
  };
  if (existing?.status === 'paid') {
    // Already paid out: a later refund becomes a claw-back deducted from the next payout.
    const was = +existing.commission_cents || 0;
    row.commission_cents = was;
    row.clawback_cents = Math.max(0, was - commission);
    row.clawback_applied = !!existing.clawback_applied && row.clawback_cents === (+existing.clawback_cents || 0);
    row.payout_id = existing.payout_id;
  }
  if (status === 'reversed') row.original_commission_cents = Math.round(net * rate);
  if (existing) { await E().DasAffCommission.update(existing.id, row); return 'updated'; }
  await E().DasAffCommission.create(row); return 'created';
}

async function vipPromoMap() {
  const m = new Map();
  for (const a of await all('DasAffiliate', { tier: 'vip' })) if (a.vip_promo_id && ACTIVE_STATUSES.includes(a.status)) m.set(a.vip_promo_id, a);
  return m;
}
const promoIdOf = (d: any) => (d && (typeof d.promotion_code === 'string' ? d.promotion_code : d.promotion_code?.id)) || '';
const cycleOf = (term: string) => (term === '1y' ? 'annual' : term === 'monthly' ? 'monthly' : term || '');

// Buyers who typed a VIP partner's promo code WITHOUT a partner link: tag that subscription / gift payment
// with the VIP partner, so it is commissioned like a link sale. A partner link (das_aff already set) always wins.
async function tagManualPromoCheckouts(log: any) {
  const promos = await vipPromoMap();
  if (!promos.size) return [];
  const since = Math.floor(Date.now() / 1000) - 120 * 864e2;
  const sessions = await listAll('/checkout/sessions', { status: 'complete', 'created[gte]': String(since), 'expand[]': 'data.total_details.breakdown' }, 3000);
  const tagged: any[] = [];
  for (const cs of sessions) {
    const m = cs.metadata || {};
    if (!APP_SLUGS.has(m.das_site) || m.das_aff === '1' || !['membership', 'gift'].includes(m.kind)) continue;
    const ds = cs.total_details?.breakdown?.discounts || [];
    const hit = ds.map((x: any) => promos.get(promoIdOf(x.discount))).find(Boolean);
    if (!hit) continue;
    if (lc(cs.customer_details?.email || m.user_email) === lc(hit.email)) continue; // no self-referral
    const app = appBy(m);
    const tags: any = { das_aff: '1', affiliate_id: hit.code, das_site: m.das_site, app_name: app?.name || '', plan_tier: m.plan || '', billing_cycle: cycleOf(m.term), das_promo_code: hit.vip_promo_code || '', das_attribution: 'promo_code' };
    const params: any = {}; for (const [k, v] of Object.entries(tags)) params[`metadata[${k}]`] = v;
    try {
      if (cs.subscription) { await stripe(`/subscriptions/${cs.subscription}`, { method: 'POST', params }); tagged.push({ kind: 'sub', id: cs.subscription }); }
      else if (cs.payment_intent) { await stripe(`/payment_intents/${cs.payment_intent}`, { method: 'POST', params }); tagged.push({ kind: 'pi', id: cs.payment_intent }); }
      log.promo_tagged++;
    } catch (e) { log.errors.push(`${cs.id}: ${(e as Error).message}`); }
  }
  return tagged;
}

async function syncFromStripe() {
  if (!sk()) throw new Error('No Stripe key on the store.');
  const log: any = { subscriptions: 0, invoices: 0, gifts: 0, created: 0, updated: 0, promo_tagged: 0, outside_term: 0, vip_auto_upgraded: [], errors: [] };
  await setContent('sync_lock', { at: nowIso() });
  let tagged: any[] = [];
  try { tagged = await tagManualPromoCheckouts(log); } catch (e) { log.errors.push('promo-code check: ' + (e as Error).message); }
  const affs = await all('DasAffiliate');
  const affMap = new Map(affs.map((a: any) => [a.code, a]));
  const tally = (r: string) => { if (r === 'created') log.created++; else log.updated++; };
  const activeByCode: Record<string, number> = {};

  // 1) Subscriptions that came through a partner link (or a VIP promo code), and every paid invoice on them.
  const subs = await searchAll('/subscriptions/search', "metadata['das_aff']:'1'");
  const seen = new Set(subs.map((x) => x.id));
  for (const t of tagged) if (t.kind === 'sub' && !seen.has(t.id)) { try { subs.push(await stripe(`/subscriptions/${t.id}`)); seen.add(t.id); } catch (e) { log.errors.push(`${t.id}: ${(e as Error).message}`); } }
  log.subscriptions = subs.length;
  const subInfo: any[] = [];
  for (const sub of subs) {
    const m = sub.metadata || {}; const app = appBy(m);
    if (!app) continue;
    const code = cleanRef(m.affiliate_id);
    if (code && ACTIVE_SUB.includes(sub.status)) activeByCode[code] = (activeByCode[code] || 0) + 1;
    try {
      const invs = (await listAll('/invoices', { subscription: sub.id, status: 'paid', 'expand[]': 'data.charge' }, 600)).filter((inv) => inv.amount_paid > 0);
      const starts = invs.map(periodStartOf).filter((x) => x > 0);
      const cust = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || '';
      const who = cust || lc(invs[0]?.customer_email || '');
      subInfo.push({ sub, m, app, invs, id: sub.id, key: `${who}|${app.slug}|${code}`, firstStart: starts.length ? Math.min(...starts) : (sub.start_date || sub.created), endedAt: sub.ended_at || sub.canceled_at || null });
    } catch (e) { log.errors.push(`${sub.id}: ${(e as Error).message}`); }
  }
  const clocks = termClocks(subInfo);
  for (const it of subInfo) {
    const { sub, m, app, invs } = it; const clock = clocks.get(it.id);
    for (const inv of invs) {
      if (!inTerm(periodStartOf(inv), clock)) { log.outside_term++; continue; } // after the 12-month term: no commission
      log.invoices++;
      const discount = (inv.total_discount_amounts || []).reduce((a: number, d: any) => a + (d.amount || 0), 0);
      const tax = typeof inv.tax === 'number' ? inv.tax : Math.max(0, (inv.total || 0) - (inv.total_excluding_tax ?? inv.total ?? 0));
      const ch = inv.charge && typeof inv.charge === 'object' ? inv.charge : null;
      try {
        tally(await bookCommission({
          source_id: inv.id, source_type: 'subscription', affiliate_id: m.affiliate_id, app_slug: app.slug, app_name: app.name,
          plan_tier: m.plan_tier || m.plan || '', billing_cycle: m.billing_cycle || cycleOf(m.term), customer_email: inv.customer_email || m.user_email || '', subscription_id: sub.id, currency: inv.currency,
          gross: inv.subtotal || 0, discount, tax, amount_paid: inv.amount_paid, refunded: ch ? ch.amount_refunded || 0 : 0,
          paid_at: inv.status_transitions?.paid_at || inv.created, sub_status: sub.status, promo_code: m.das_promo_code || '', attribution: m.das_attribution || 'link',
        }, affMap));
      } catch (e) { log.errors.push(`${inv.id}: ${(e as Error).message}`); }
    }
  }

  // 1b) Standard partners with 20+ active paid subscribers move up to VIP (30%) automatically.
  for (const a of affs) {
    const n = activeByCode[a.code] || 0;
    if (a.active_referrals !== n) await E().DasAffiliate.update(a.id, { active_referrals: n }).catch(() => {});
    if (n >= VIP_AUTO_REFERRALS && tierOf(a) !== 'vip' && a.status === 'active') {
      await E().DasAffiliate.update(a.id, { tier: 'vip', commission_rate: RATE_VIP, vip_status: 'approved', vip_track: 'B', vip_decided_at: nowIso(), vip_note: `Automatic upgrade — ${n} active paid subscribers (20+ qualifies).` });
      log.vip_auto_upgraded.push(a.code);
    }
  }

  // 2) Gift memberships bought through a partner link (one-time payments, commissioned once).
  const pis = await searchAll('/payment_intents/search', "metadata['das_aff']:'1' AND status:'succeeded'", ['data.latest_charge']);
  const seenPi = new Set(pis.map((x) => x.id));
  for (const t of tagged) if (t.kind === 'pi' && !seenPi.has(t.id)) { try { pis.push(await stripe(`/payment_intents/${t.id}`, { params: { 'expand[]': 'latest_charge' } })); } catch (e) { log.errors.push(`${t.id}: ${(e as Error).message}`); } }
  for (const pi of pis) {
    const m = pi.metadata || {}; const app = appBy(m);
    if (!app || m.kind === 'donation') continue;
    try {
      let sess: any = null;
      try { sess = (await stripe('/checkout/sessions', { params: { payment_intent: pi.id, limit: '1' } })).data?.[0] || null; } catch { /* tax unknown → 0 */ }
      const ch = pi.latest_charge && typeof pi.latest_charge === 'object' ? pi.latest_charge : null;
      log.gifts++;
      tally(await bookCommission({
        source_id: pi.id, source_type: 'gift', affiliate_id: m.affiliate_id, app_slug: app.slug, app_name: app.name,
        plan_tier: m.plan_tier || m.plan || '', billing_cycle: m.billing_cycle || cycleOf(m.term), customer_email: sess?.customer_details?.email || pi.receipt_email || m.user_email || '',
        currency: pi.currency, gross: sess?.amount_subtotal ?? pi.amount_received, discount: sess?.total_details?.amount_discount || 0, tax: sess?.total_details?.amount_tax || 0,
        amount_paid: pi.amount_received || 0, refunded: ch ? ch.amount_refunded || 0 : 0, paid_at: pi.created, promo_code: m.das_promo_code || '', attribution: m.das_attribution || 'link',
      }, affMap));
    } catch (e) { log.errors.push(`${pi.id}: ${(e as Error).message}`); }
  }

  // 3) Age the 30-day holds of rows that were not touched above.
  for (const c of await all('DasAffCommission', { status: 'pending' })) {
    if (Date.now() >= Date.parse(c.hold_until)) await E().DasAffCommission.update(c.id, { status: 'cleared' });
  }
  await setContent('last_sync', { at: nowIso(), log: { ...log, errors: log.errors.slice(0, 20) } });
  return log;
}

// Runs a sync unless one ran very recently (sites ping after a partner sale; dashboards refresh when stale).
async function syncIfStale(maxAgeMs: number) {
  const last = await getContent('last_sync');
  const lock = await getContent('sync_lock');
  const age = (x: any) => (x?.at ? Date.now() - Date.parse(x.at) : Infinity);
  if (age(last) < maxAgeMs || age(lock) < 120000) return null;
  return await syncFromStripe();
}

// ---------- partner actions ----------
const rules = () => ({ term_months: TERM_MONTHS, link_days: LINK_DAYS, account_days: ACCOUNT_DAYS, resubscribe_days: RESUB_GRACE_DAYS, rate_standard: RATE_STD, rate_vip: RATE_VIP, vip_auto_referrals: VIP_AUTO_REFERRALS, hold_days: HOLD_DAYS, min_payout_cents: MIN_PAYOUT_CENTS, nec_threshold_cents: NEC_CENTS, contract_version: CONTRACT_VERSION, apps: APPS });

function byApp(comms: any[]) {
  const per: Record<string, any> = {}; const latest: Record<string, any> = {};
  for (const c of comms) {
    if (['void', 'blocked_self'].includes(c.status)) continue;
    const k = c.app_name || 'Store';
    const r = (per[k] ||= { app_name: k, plans: {}, gifts: 0, payments: 0, commission_cents: 0, active: 0 });
    r.payments++; if (c.status !== 'reversed') r.commission_cents += +c.commission_cents || 0;
    if (c.source_type === 'gift') { r.gifts++; continue; }
    if (c.subscription_id) { const s = c.subscription_id; if (!latest[s] || c.paid_at > latest[s].paid_at) latest[s] = c; }
  }
  for (const c of Object.values(latest)) {
    if (!ACTIVE_SUB.includes(c.sub_status || 'active')) continue;
    const r = per[c.app_name || 'Store']; r.active++;
    const plan = (c.plan_tier || 'Plan') + (c.billing_cycle ? ' · ' + c.billing_cycle : '');
    r.plans[plan] = (r.plans[plan] || 0) + 1;
  }
  return Object.values(per).map((r: any) => ({ ...r, plans: Object.entries(r.plans).map(([name, n]) => ({ name, n })) })).sort((x: any, y: any) => y.commission_cents - x.commission_cents);
}

async function partnerMe(as: any) {
  const a = await affByEmail(as.email);
  if (!a) return { ok: true, partner: null, rules: rules() };
  try { await syncIfStale(60 * 60 * 1000); } catch { /* show what we have */ }
  const comms = await all('DasAffCommission', { affiliate_code: a.code }, '-paid_at', 2000);
  const pays = await all('DasAffPayout', { affiliate_code: a.code }, '-paid_at', 500);
  const b = balances(comms, pays);
  const fresh = await affByEmail(as.email);
  return {
    ok: true, partner: partnerView(fresh || a), balances: b, gate: payoutGate(fresh || a, b), rules: rules(), by_app: byApp(comms), last_sync: (await getContent('last_sync'))?.at || null,
    commissions: comms.filter((c: any) => c.status !== 'void').map((c: any) => ({ id: String(c.source_id).slice(-8), app_name: c.app_name, plan_tier: c.plan_tier, billing_cycle: c.billing_cycle, kind: c.source_type, paid_at: c.paid_at, net_cents: c.net_cents, commission_cents: c.commission_cents, status: c.status, hold_until: c.hold_until, clawback_cents: c.clawback_cents || 0 })),
    payouts: pays.map((p: any) => ({ payout_id: p.payout_id, amount_cents: p.amount_cents, method: p.method, reference: p.reference, paid_at: p.paid_at })),
  };
}

async function partnerSign(as: any, b: any, ip: string, ua: string) {
  const mine = await affByEmail(as.email);
  let invite: any = null;
  if (b.invite) {
    invite = (await E().DasAffiliate.filter({ invite_token: clip(b.invite, 40) }, '-created_date', 1))[0] || null;
    if (!invite || invite.status !== 'invited') return err('This invite link has already been used or is no longer valid.', 409);
    if (mine && mine.id !== invite.id) return err('This account already has a partner agreement. Sign in with a different account to accept the invite.', 409);
  } else if (mine && mine.status !== 'invited') return err('This account has already signed the Partner Agreement.', 409);
  else if (mine) invite = mine;
  const legal = clip(b.legal_name, 120), sig = clip(b.signature, 120);
  if (legal.length < 3) return err('Enter your full legal name.');
  if (!sig || sig.toLowerCase().replace(/\s+/g, ' ') !== legal.toLowerCase().replace(/\s+/g, ' ')) return err('Type your full legal name exactly as your electronic signature.');
  if (b.agree !== true || b.adult !== true) return err('Tick the boxes to confirm you are 18 or older and agree to the Agreement.');
  const ct = b.country_type === 'US' ? 'US' : 'INTL';
  const country = ct === 'US' ? 'United States' : clip(b.country, 80);
  if (ct === 'INTL' && country.length < 2) return err('Enter your country of tax residence.');
  const payout = lc(b.payout_email);
  if (!emailOk(payout)) return err('Enter a valid payout email (PayPal or Wise).');
  let code = invite ? invite.code : cleanRef(b.preferred_code);
  if (!invite && code && (await affByCode(code))) return err(`The referral code “${code}” is taken. Try another, or leave it blank.`, 409);
  if (!code) {
    const base = (legal.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'partner');
    for (let i = 0; i < 6 && !code; i++) { const c = `${base}${rnd(4, '23456789abcdefghjkmnpqrstuvwxyz')}`; if (!(await affByCode(c))) code = c; }
  }
  const at = nowIso();
  const rec = {
    code, email: as.email, account_name: clip(as.name, 120), legal_name: legal, entity_name: clip(b.entity_name, 160), country_type: ct, country,
    payout_email: payout, payout_method: ['paypal', 'wise', 'bank'].includes(b.payout_method) ? b.payout_method : 'paypal',
    contract_id: `DAS-${at.slice(0, 10).replace(/-/g, '')}-${rnd(8)}`, contract_version: CONTRACT_VERSION, signed_at: at, signature: sig, signed_site: "David's Application Store", signed_ip: clip(ip, 64), signed_ua: clip(ua, 300),
    status: 'active', tax_status: 'missing', adult_confirmed: true,
  };
  let a;
  if (invite) a = await E().DasAffiliate.update(invite.id, { ...rec, invite_token: '', invite_used_at: at });
  else a = await E().DasAffiliate.create({ ...rec, tier: 'standard', commission_rate: RATE_STD, vip_status: 'none', active_referrals: 0 });
  return { ok: true, partner: partnerView(a) };
}

async function partnerTax(as: any, b: any) {
  const a = await affByEmail(as.email);
  if (!a) return err('Sign the Partner Agreement first.');
  const form = ['W-9', 'W-8BEN', 'W-8BEN-E'].includes(b.form) ? b.form : '';
  if (!form) return err('Choose the tax form that applies to you.');
  const name = clip(b.tax_legal_name, 160), cls = clip(b.classification, 80), country = clip(b.country, 80);
  const last4 = String(b.tin_last4 || '').replace(/[^A-Za-z0-9]/g, '');
  if (name.length < 3) return err('Enter the legal name exactly as it appears on your tax return.');
  if (!/^[A-Za-z0-9]{4}$/.test(last4)) return err('Enter only the LAST 4 characters of your tax ID — never the full number.');
  if (b.certify !== true) return err('Tick the box to confirm the information is correct.');
  const patch: any = { tax_form_type: form, tax_legal_name: name, tax_classification: cls, tax_country: form === 'W-9' ? 'United States' : country, tin_last4: last4, tax_submitted_at: nowIso() };
  if (!['w9_verified', 'w8_verified'].includes(a.tax_status)) patch.tax_status = 'submitted';
  return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, patch)) };
}

async function partnerPayoutSettings(as: any, b: any) {
  const a = await affByEmail(as.email);
  if (!a) return err('Sign the Partner Agreement first.');
  const payout = lc(b.payout_email);
  if (!emailOk(payout)) return err('Enter a valid payout email.');
  return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, { payout_email: payout, payout_method: ['paypal', 'wise', 'bank'].includes(b.payout_method) ? b.payout_method : a.payout_method })) };
}

async function checkRef(code: string, email: string) {
  const a = await affByCode(code);
  if (!a || !ACTIVE_STATUSES.includes(a.status)) return { ok: true, valid: false };
  const vip = tierOf(a) === 'vip' && a.vip_promo_id ? { promo_code: a.vip_promo_code, percent: a.vip_promo_pct || 0 } : null;
  return { ok: true, valid: true, self: !!email && lc(email) === lc(a.email), vip };
}

async function affByPromo(promo: string) {
  const p = String(promo || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40);
  if (!p) return null;
  const hits = await E().DasAffiliate.filter({ vip_promo_code: p }, '-created_date', 1).catch(() => []);
  return hits[0] || null;
}

async function bindRef(email: string, userId: string, code: string) {
  const c = cleanRef(code); if (!c || !emailOk(email)) return { ok: true, bound: false };
  const a = await affByCode(c);
  if (!a || !ACTIVE_STATUSES.includes(a.status) || lc(a.email) === lc(email)) return { ok: true, bound: false };
  const ex = (await E().DasAffBinding.filter({ email: lc(email) }, '-updated_date', 1))[0];
  const row = { email: lc(email), user_id: clip(userId, 64), code: c, bound_at: nowIso() };
  // Newest link wins: a different partner's link replaces the old one and starts a new 12 months.
  if (ex) { if (ex.code !== c) await E().DasAffBinding.update(ex.id, row); }
  else await E().DasAffBinding.create(row);
  return { ok: true, bound: true };
}

// Checkout (server-to-server only): which partner gets this sale, and is there a VIP discount?
// Newest link first (the visitor's partner cookie, shared by every *.davidsapplicationstore.com site),
// then a VIP code typed at checkout, then the partner saved on the buyer's account (12 months, any participating site).
async function resolveRef(code: string, email: string, userId: string, promo: string) {
  const tryCode = async (c: string, via: string) => {
    const a = c ? await affByCode(c) : null;
    if (!a || !ACTIVE_STATUSES.includes(a.status)) return null;
    if (email && lc(email) === lc(a.email)) return { self: true };
    const vip = tierOf(a) === 'vip' && a.vip_promo_id;
    return { code: a.code, via, tier: tierOf(a), promo_id: vip ? a.vip_promo_id : '', promo_code: vip ? a.vip_promo_code || '' : '', promo_pct: vip ? a.vip_promo_pct || 0 : 0 };
  };
  const first = await tryCode(cleanRef(code), 'link');
  if (first && !(first as any).self) { if (email) await bindRef(email, userId, (first as any).code).catch(() => {}); return { ok: true, ...first }; }
  if (promo) { const pa = await affByPromo(promo); if (pa) { const r = await tryCode(pa.code, 'promo'); if (r && !(r as any).self) return { ok: true, ...r, promo_id: '' }; } }
  if (email) {
    const bnd = (await E().DasAffBinding.filter({ email: lc(email) }, '-updated_date', 1).catch(() => []))[0];
    if (bnd && Date.now() - Date.parse(bnd.bound_at || bnd.updated_date) < ACCOUNT_DAYS * 864e5) { const r = await tryCode(bnd.code, 'account'); if (r && !(r as any).self) return { ok: true, ...r }; }
  }
  return { ok: true, code: '', self: !!(first as any)?.self };
}

// ---------- VIP Top Influencer application ----------
const VIP_METHODS = ['bio_token', 'account_dm', 'domain_email'];
async function vipToken(as: any) {
  const a = await affByEmail(as.email);
  if (!a || a.status === 'invited') return err('Sign the Partner Agreement first — then you can apply for VIP.');
  if (a.vip_token) return { ok: true, token: a.vip_token };
  const token = 'DAS-' + rnd(4);
  await E().DasAffiliate.update(a.id, { vip_token: token });
  return { ok: true, token };
}
async function vipApply(as: any, b: any) {
  const a = await affByEmail(as.email);
  if (!a || a.status === 'invited') return err('Sign the Partner Agreement first — then you can apply for VIP.');
  if (tierOf(a) === 'vip') return err('You are already a VIP Top Influencer.', 409);
  const url = (x: unknown) => { const v = clip(x, 300); try { const u = new URL(v); return /^https?:$/.test(u.protocol) ? u.toString() : ''; } catch { return ''; } };
  const platform = clip(b.platform, 60), profile = url(b.profile_url), method = VIP_METHODS.includes(b.method) ? b.method : '';
  const proof = url(b.proof_url);
  const samples = (Array.isArray(b.samples) ? b.samples : []).map(url).filter(Boolean).slice(0, 3);
  const commitment = clip(b.commitment, 600), audience = clip(b.audience, 200);
  if (!platform) return err('Choose your main platform.');
  if (!profile) return err('Enter the full link to your public profile or channel (starting with https://).');
  if (!method) return err('Choose how you will prove the account is yours.');
  if (method !== 'domain_email' && !proof) return err('Add the proof link: the live page where your token is shown (your bio or pinned post), or the account you sent the DM from. Screenshots are not accepted.');
  if (method === 'domain_email' && !/@/.test(clip(b.domain_email, 190))) return err('Enter the email address on your official newsletter or media domain.');
  if (samples.length < 3) return err('Add 3 links to recent public posts or videos so we can see real views and engagement.');
  if (commitment.length < 10) return err('Tell us what you will publish in the next 30 days.');
  if (!a.vip_token) return err('Copy your verification token first.');
  const u = await E().DasAffiliate.update(a.id, { vip_status: 'submitted', vip_track: 'A', vip_platform: platform, vip_profile_url: profile, vip_method: method, vip_proof_url: method === 'domain_email' ? clip(b.domain_email, 190) : proof, vip_samples: JSON.stringify(samples), vip_commitment: commitment, vip_audience: audience, vip_applied_at: nowIso(), vip_note: '' });
  return { ok: true, partner: partnerView(u) };
}

// ---------- Stripe promotion codes for VIP partners (10% off, participating sites' memberships only) ----------
const nameSlug = (n: string) => String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
async function participatingProducts() {
  const ids: string[] = [];
  for (const a of APPS) for (const t of ['core', 'plus', 'ultimate']) {
    const id = `das_${nameSlug(a.name)}_${t}`;
    try { await stripe(`/products/${id}`); ids.push(id); } catch { /* not created yet */ }
  }
  return ids;
}
async function ensurePromo(codeText: string, create: any) {
  const code = String(codeText || '').trim().toUpperCase();
  if (!code) return null;
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) throw new Error('Promo codes use 3–40 letters, numbers, dashes or underscores (for example SARAH10).');
  const found = (await stripe('/promotion_codes', { params: { code, limit: '1', 'expand[]': 'data.coupon' } })).data?.[0];
  if (found) {
    if (!found.active) throw new Error(`The Stripe promotion code ${code} exists but is switched off. Turn it on in Stripe, or use another code.`);
    return { id: found.id, code: found.code, pct: found.coupon?.percent_off || 0, created: false };
  }
  if (!create) throw new Error(`No Stripe promotion code named ${code} yet. Tick “Create it in Stripe”, or create it in Stripe first.`);
  const dur = ['once', 'repeating', 'forever'].includes(create.duration) ? create.duration : 'once';
  const pct = Math.max(1, Math.min(25, Math.round(+create.percent || 10)));
  const products = await participatingProducts();
  if (!products.length) throw new Error('No membership products from the participating sites exist in Stripe yet, so the discount could not be limited to them.');
  const cp: any = { percent_off: String(pct), duration: dur, name: `VIP partner ${pct}% — ${code}`.slice(0, 40), 'metadata[das_vip]': '1' };
  if (dur === 'repeating') cp.duration_in_months = String(Math.max(1, Math.min(36, Math.round(+create.months || 3))));
  products.forEach((p, i) => (cp[`applies_to[products][${i}]`] = p));
  const coupon = await stripe('/coupons', { method: 'POST', params: cp });
  const promo = await stripe('/promotion_codes', { method: 'POST', params: { coupon: coupon.id, code, 'metadata[das_vip]': '1' } });
  return { id: promo.id, code: promo.code, pct, created: true, products: products.length };
}

// ---------- admin actions ----------
async function adminOverview() {
  const [affs, comms, pays] = await Promise.all([all('DasAffiliate'), all('DasAffCommission', null, '-paid_at', 20000), all('DasAffPayout', null, '-paid_at', 5000)]);
  const byCode: Record<string, any[]> = {}; for (const c of comms) (byCode[c.affiliate_code] ||= []).push(c);
  const pByCode: Record<string, any[]> = {}; for (const p of pays) (pByCode[p.affiliate_code] ||= []).push(p);
  const partners = affs.map((a: any) => {
    const b = balances(byCode[a.code] || [], pByCode[a.code] || []);
    const active = a.active_referrals || 0;
    return { ...partnerView(a), active_referrals: active, vip_eligible: tierOf(a) !== 'vip' && active >= VIP_AUTO_REFERRALS, invite_url: a.status === 'invited' && a.invite_token ? `${STORE}/partners?invite=${a.invite_token}#join` : '', signed_ip: a.signed_ip || '', account_name: a.account_name || '', notes: a.notes || '', balances: b, gate: payoutGate(a, b), needs_1099: a.country_type === 'US' && b.ytd_paid >= NEC_CENTS, near_1099: a.country_type === 'US' && b.ytd_paid >= NEC_CENTS * 0.75 && b.ytd_paid < NEC_CENTS };
  });
  const k: any = { partners: affs.length, active: affs.filter((a: any) => a.status === 'active').length, vip: affs.filter((a: any) => tierOf(a) === 'vip').length, vip_review: affs.filter((a: any) => a.vip_status === 'submitted').length, tax_review: affs.filter((a: any) => a.tax_status === 'submitted').length, pending: 0, payable_ready: 0, paid_ytd: 0 };
  for (const p of partners) { k.pending += p.balances.pending; if (p.gate.ok) k.payable_ready += p.balances.payable; k.paid_ytd += p.balances.ytd_paid; }
  return { ok: true, kpis: k, partners, commissions: comms.slice(0, 3000), payouts: pays, last_sync: await getContent('last_sync'), rules: rules() };
}

async function adminMarkPaid(b: any) {
  const a = await affByCode(b.code);
  if (!a) return err('Unknown partner.', 404);
  const comms = await all('DasAffCommission', { affiliate_code: a.code }, '-paid_at', 5000);
  const pays = await all('DasAffPayout', { affiliate_code: a.code }, '-paid_at', 500);
  const bal = balances(comms, pays);
  const gate = payoutGate(a, bal);
  if (!gate.ok) return err('Payout locked: ' + gate.reasons.join(' · '), 409);
  const method = ['paypal', 'wise', 'bank', 'other'].includes(b.method) ? b.method : a.payout_method || 'paypal';
  const payout_id = `DASP-${new Date().toISOString().slice(0, 7).replace('-', '')}-${rnd(6)}`;
  const cleared = comms.filter((c: any) => c.status === 'cleared');
  const claws = comms.filter((c: any) => c.status === 'paid' && +c.clawback_cents > 0 && !c.clawback_applied);
  const p = await E().DasAffPayout.create({ payout_id, affiliate_code: a.code, email: a.email, payout_email: a.payout_email, legal_name: a.legal_name, country_type: a.country_type, amount_cents: bal.payable, method, reference: clip(b.reference, 160), note: clip(b.note, 300), paid_at: nowIso(), year: new Date().getUTCFullYear(), commission_ids: JSON.stringify(cleared.map((c: any) => c.source_id)) });
  for (const c of cleared) await E().DasAffCommission.update(c.id, { status: 'paid', payout_id });
  for (const c of claws) await E().DasAffCommission.update(c.id, { clawback_applied: true });
  return { ok: true, payout: p };
}

async function adminUpdatePartner(b: any) {
  const a = await affByCode(b.code);
  if (!a) return err('Unknown partner.', 404);
  const patch: any = {};
  if (b.tax_status !== undefined) {
    if (!['missing', 'submitted', 'w9_verified', 'w8_verified'].includes(b.tax_status)) return err('Unknown tax status.');
    patch.tax_status = b.tax_status; patch.tax_verified_at = /verified/.test(b.tax_status) ? nowIso() : null;
  }
  if (b.status !== undefined) { if (!['active', 'suspended', 'terminated', 'terminated_fraud'].includes(b.status)) return err('Unknown status.'); patch.status = b.status; }
  if (b.commission_rate !== undefined) { const r = Number(b.commission_rate); if (!(r >= 0 && r <= 0.6)) return err('Commission rate must be between 0 and 60%.'); patch.commission_rate = r; }
  if (b.notes !== undefined) patch.notes = clip(b.notes, 2000);
  if (b.tier !== undefined) { if (!['standard', 'vip'].includes(b.tier)) return err('Unknown tier.'); patch.tier = b.tier; if (b.commission_rate === undefined) patch.commission_rate = b.tier === 'vip' ? RATE_VIP : RATE_STD; if (b.tier === 'standard' && a.vip_status === 'approved') patch.vip_status = 'none'; }
  return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, patch)) };
}

async function adminVipDecide(b: any) {
  const a = await affByCode(b.code);
  if (!a) return err('Unknown partner.', 404);
  const note = clip(b.note, 600);
  if (b.decision === 'decline') {
    if (!note) return err('Write the reason — the partner sees it on their dashboard.');
    return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, { vip_status: 'declined', vip_decided_at: nowIso(), vip_note: note, tier: 'standard', commission_rate: RATE_STD })) };
  }
  if (b.decision !== 'approve') return err('Choose approve or decline.');
  let promo: any = null;
  try { promo = await ensurePromo(b.promo_code, b.create_promo ? (b.create || { percent: 10, duration: 'once' }) : null); } catch (e) { return err((e as Error).message); }
  if (promo) { const other = (await all('DasAffiliate', { vip_promo_id: promo.id })).find((x: any) => x.id !== a.id); if (other) return err(`That promo code already belongs to partner ${other.code}.`, 409); }
  const u = await E().DasAffiliate.update(a.id, { tier: 'vip', commission_rate: RATE_VIP, vip_status: 'approved', vip_decided_at: nowIso(), vip_note: note, ...(promo ? { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct } : {}) });
  return { ok: true, partner: partnerView(u), promo };
}

async function adminVipPromo(b: any) {
  const a = await affByCode(b.code);
  if (!a) return err('Unknown partner.', 404);
  if (b.remove) return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, { vip_promo_id: '', vip_promo_code: '', vip_promo_pct: 0 })) };
  let promo; try { promo = await ensurePromo(b.promo_code, b.create_promo ? (b.create || { percent: 10, duration: 'once' }) : null); } catch (e) { return err((e as Error).message); }
  if (!promo) return err('Enter a promo code.');
  const other = (await all('DasAffiliate', { vip_promo_id: promo.id })).find((x: any) => x.id !== a.id); if (other) return err(`That promo code already belongs to partner ${other.code}.`, 409);
  return { ok: true, partner: partnerView(await E().DasAffiliate.update(a.id, { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct })), promo };
}

async function adminPrecreate(b: any) {
  const name = clip(b.name, 120), email = lc(b.email);
  if (name.length < 2) return err("Enter the creator's name.");
  if (!emailOk(email)) return err("Enter the creator's email.");
  if (await affByEmail(email)) return err('A partner with that email already exists.', 409);
  const code = cleanRef(b.slug); if (!code) return err('Referral code: 3–32 letters, numbers, dashes or underscores.');
  if (await affByCode(code)) return err(`The referral code “${code}” is taken.`, 409);
  const rate = Math.max(RATE_STD, Math.min(0.6, Number(b.rate) || RATE_VIP));
  let promo: any = null;
  try { promo = await ensurePromo(b.promo_code, b.create_promo ? (b.create || { percent: 10, duration: 'once' }) : null); } catch (e) { return err((e as Error).message); }
  if (promo && (await all('DasAffiliate', { vip_promo_id: promo.id })).length) return err('That promo code already belongs to another partner.', 409);
  const invite_token = rnd(24, 'abcdefghjkmnpqrstuvwxyz23456789');
  const a = await E().DasAffiliate.create({ code, email, account_name: name, legal_name: name, status: 'invited', tier: 'vip', commission_rate: rate, vip_status: 'approved', vip_track: 'invite', vip_decided_at: nowIso(), vip_note: clip(b.note, 600), tax_status: 'missing', invite_token, invited_at: nowIso(), active_referrals: 0, ...(promo ? { vip_promo_id: promo.id, vip_promo_code: promo.code, vip_promo_pct: promo.pct } : {}) });
  return { ok: true, partner: partnerView(a), invite_url: `${STORE}/partners?invite=${invite_token}#join`, promo };
}

async function inviteInfo(token: string) {
  const a = (await E().DasAffiliate.filter({ invite_token: clip(token, 40) }, '-created_date', 1))[0];
  if (!a || a.status !== 'invited') return { ok: true, valid: false };
  return { ok: true, valid: true, name: a.account_name || '', code: a.code, rate: a.commission_rate, promo_code: a.vip_promo_code || '', promo_pct: a.vip_promo_pct || 0 };
}

// ---------- dispatcher ----------
async function dispatch(p: any, ctx: { adminOk: boolean; viaSecret: boolean; ip: string; ua: string }) {
  const as = p.as && emailOk(p.as.email) ? p.as : null;
  const need = () => { if (!as) { const e: any = new Error('Please sign in to your account first.'); e.status = 401; throw e; } };
  const site = () => { if (!ctx.viaSecret) { const e: any = new Error('Not allowed'); e.status = 403; throw e; } };
  switch (p.action) {
    case 'rules': return { ok: true, rules: rules(), library: await getContent('library') };
    case 'check_ref': { const code = cleanRef(p.code); if (!code) return { ok: true, valid: false }; return await checkRef(code, as?.email || ''); }
    case 'invite_info': return await inviteInfo(p.invite);
    case 'resolve_ref': site(); return await resolveRef(p.code, lc(p.email), clip(p.user_id, 64), clip(p.promo, 60));
    case 'bind': site(); return await bindRef(lc(p.email), clip(p.user_id, 64), p.code);
    case 'sync_ping': site(); { const r = await syncIfStale(60000).catch((e) => ({ error_text: e.message })); return { ok: true, ran: !!r }; }
    case 'vip_token': need(); return await vipToken(as);
    case 'vip_apply': need(); return await vipApply(as, p);
    case 'me': need(); return await partnerMe(as);
    case 'sign': need(); return await partnerSign(as, p, ctx.ip, ctx.ua);
    case 'tax': need(); return await partnerTax(as, p);
    case 'payout_settings': need(); return await partnerPayoutSettings(as, p);
  }
  if (String(p.action || '').startsWith('admin_') || p.action === 'scheduled_sync') {
    if (!ctx.adminOk) return err("Developer sign-in required (the store's admin account).", 403);
    switch (p.action) {
      case 'scheduled_sync': return { ok: true, log: await syncFromStripe() };
      case 'admin_overview': return await adminOverview();
      case 'admin_sync': return { ok: true, log: await syncFromStripe() };
      case 'admin_update_partner': return await adminUpdatePartner(p);
      case 'admin_vip_decide': return await adminVipDecide(p);
      case 'admin_vip_promo': return await adminVipPromo(p);
      case 'admin_precreate': return await adminPrecreate(p);
      case 'admin_mark_paid': return await adminMarkPaid(p);
      case 'admin_content_save': { if (p.library !== null && typeof p.library !== 'object') return err('Library must be an object.'); const s = JSON.stringify(p.library || null); if (s.length > 1500000) return err('Library is too large.', 413); await setContent('library', p.library || null); return { ok: true }; }
      case 'admin_stripe_check': {
        // Confirms the store's Stripe account is the one the participating sites use.
        const found: any = {};
        for (const a of APPS) for (const t of ['core', 'plus', 'ultimate']) { try { await stripe(`/products/das_${nameSlug(a.name)}_${t}`); (found[a.slug] ||= []).push(t); } catch { /* none */ } }
        return { ok: true, products: found };
      }
    }
  }
  return err('Unknown action');
}

export default async function (req: Request) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  try {
    const base44 = createClientFromRequest(req);
    SVC = base44.asServiceRole;
    const p = await req.json().catch(() => ({}));
    const s = hubSecret();
    const viaSecret = !!s && req.headers.get('X-DAS-Hub-Secret') === s;
    let adminOk = false;
    if (!viaSecret) {
      let u: any = null; try { u = await base44.auth.me(); } catch { /* not signed in */ }
      adminOk = !!(u && u.role === 'admin');
      p.as = u && u.id ? { id: String(u.id), email: lc(u.email), name: String(u.full_name || '') } : null;
    } else if (p.as && !emailOk(p.as.email)) p.as = null;
    const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '';
    const r: any = await dispatch(p, { adminOk, viaSecret, ip, ua: req.headers.get('user-agent') || '' });
    return r && r.error ? json({ error: r.error }, r.status || 400) : json(r);
  } catch (e) {
    const x = e as any;
    console.error('[dasAff]', x?.message);
    return json({ error: x?.message || 'Partner hub error' }, x?.status || 500);
  }
}
