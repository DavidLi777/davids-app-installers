// EverProsperous Partner Program · site side (all 16 sites).
// Every partner record, contract, tax declaration and commission lives in ONE place: the
// EverProsperous Business Studios hub. This file lets each site talk to the hub server-to-server
// (shared secret EP_HUB_SECRET), checks referral codes at checkout, and builds the developer
// telemetry packet. The browser never sees the secret.
import { secrets } from "base44:runtime";
import { EP } from "@/lib/ep-stripe.server";

export const HUB_APP_ID = "6b163d9dafd7a72c06dfd0d2";
export const HUB_URL = "https://everprosperous-business-studios.base44.app";
export const isHub = () => EP.appId === HUB_APP_ID;

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const hubSecret = () => secrets.get("EP_HUB_SECRET") || "";
const svcOf = (context) => context.getBase44().asServiceRole;
export async function whoIs(context) { try { const u = await context.getBase44().auth.me(); return u && u.id ? u : null; } catch (e) { return null; } }

// Referral codes: 3–32 chars, letters, digits, dash, underscore. Anything else is ignored.
export const cleanRef = (r) => { const s = String(r || "").trim().toLowerCase(); return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(s) ? s : ""; };

// Ask the hub. On the hub itself the handler is called directly (no network hop).
export async function hubCall(payload, timeoutMs = 8000, context = null) {
  if (isHub()) {
    const mod = await import("@/lib/ep-aff-hub.server");
    return await mod.hubInternal(payload, context ? svcOf(context) : null);
  }
  const s = hubSecret();
  if (!s) throw new Error("Partner Program is not connected to the hub yet.");
  const r = await fetch(HUB_URL + "/api/ep-aff", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-EP-Hub-Secret": s },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "The partner hub did not answer."); e.status = r.status; e.body = j; throw e; }
  return j;
}

// Used by checkout: is this code a real, active partner, and is it NOT the buyer themself?
export async function refForCheckout(ref, buyerEmail, context = null) {
  const code = cleanRef(ref);
  if (!code) return "";
  try {
    const r = await hubCall({ action: "check_ref", code, email: String(buyerEmail || "").toLowerCase(), site: EP.slug }, 3500, context);
    return r.valid && !r.self ? code : "";
  } catch (e) {
    // Hub unreachable: keep the tag. The hub re-checks self-referrals when it books commissions.
    return code;
  }
}

// Checkout: which partner gets this sale (newest link first, then the buyer's account), and does
// that partner have a VIP audience promo code to apply automatically? Never the buyer's own code.
export async function refInfoForCheckout(ref, buyerEmail, context = null) {
  const code = cleanRef(ref);
  const email = String(buyerEmail || "").toLowerCase();
  try {
    const r = await hubCall({ action: "resolve_ref", code, email, site: EP.slug, ...(isHub() ? {} : {}) }, 4000, context);
    return r && r.code ? { code: r.code, via: r.via || "link", tier: r.tier || "standard", promo_id: r.promo_id || "", promo_code: r.promo_code || "", promo_pct: r.promo_pct || 0 } : { code: "" };
  } catch (e) {
    // Hub unreachable: keep the browser's tag (the hub re-checks self-referrals when it books), no discount.
    return { code, via: "link", tier: "", promo_id: "", promo_code: "" };
  }
}

const siteInfo = () => ({ slug: EP.slug, name: EP.name, appId: EP.appId, url: EP.canonical });
const ipOf = (request) => request.headers.get("cf-connecting-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "";

// /api/ep-partner — the Partner Portal on every site. The visitor's own sign-in is checked here,
// then the request is passed to the hub with the verified identity attached.
export async function handlePartner(request, context) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || "");
    const PUBLIC = ["content", "check_ref", "site_status", "invite_info"];
    const PARTNER = ["me", "sign", "tax", "payout_settings", "bind", "vip_token", "vip_apply"];
    if (!PUBLIC.includes(action) && !PARTNER.includes(action)) return json({ error: "Unknown action" }, 400);
    delete body.__secret; delete body.__internal;
    const user = await whoIs(context);
    if (!PUBLIC.includes(action) && !user) return json({ error: "Please sign in to your account first.", signIn: true }, 401);
    const as = user ? { id: String(user.id), email: String(user.email || "").toLowerCase(), name: String(user.full_name || ""), admin: user.role === "admin" } : null;
    const payload = { ...body, action, as, site: siteInfo(), ip: ipOf(request), ua: (request.headers.get("user-agent") || "").slice(0, 300) };
    if (action === "check_ref") payload.email = as ? as.email : "";
    const out = await hubCall(payload, 8000, context);
    return json(out);
  } catch (e) {
    return json({ error: e.message || "Partner Program is unavailable right now." }, e.status && e.status < 500 ? e.status : 502);
  }
}

// /api/ep-telemetry — the developer's packet for this site. Allowed for the hub (shared secret)
// or this site's own admin account. Never public.
export async function buildTelemetry(context) {
  const svc = svcOf(context);
  const safe = async (fn, d) => { try { return await fn(); } catch (e) { return d; } };
  const users = await safe(() => svc.entities.User.list("-created_date", 5000), []);
  const members = await safe(() => svc.entities.EpMember.list("-created_date", 5000), []);
  const purchases = await safe(() => svc.entities.EpPurchase.list("-created_date", 5000), []);
  const donations = await safe(() => svc.entities.EpDonation.list("-created_date", 5000), []);
  const byKey = new Map(members.map((m) => [m.player_key, m]));
  const tierName = (t) => (t === "biz" ? "business" : t || "free");
  const now = Date.now();
  const planOf = (m) => {
    if (!m) return "free";
    if (m.sub_active && m.sub_tier) return tierName(m.sub_tier);
    if (m.gift_tier && Date.parse(m.gift_until || 0) > now) return tierName(m.gift_tier) + " (gift)";
    return "free";
  };
  const applied = purchases.filter((p) => p.status === "applied");
  const subCents = applied.filter((p) => !/^donate/.test(p.product_key || "") && !/^gift_/.test(p.product_key || "")).reduce((a, p) => a + (+p.amount_cents || 0), 0);
  const giftCents = applied.filter((p) => /^gift_/.test(p.product_key || "")).reduce((a, p) => a + (+p.amount_cents || 0), 0);
  const donCents = donations.filter((d) => d.status === "succeeded").reduce((a, d) => a + (+d.amount_cents || 0), 0);
  const revenueByUser = {};
  for (const p of applied) { const k = p.player_key || ""; if (!k) continue; const r = (revenueByUser[k] ||= { sub: 0, don: 0 }); if (/^donate/.test(p.product_key || "")) r.don += +p.amount_cents || 0; else r.sub += +p.amount_cents || 0; }
  const outUsers = users.map((u) => {
    const key = ("u" + String(u.id)).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
    const m = byKey.get(key); const rv = revenueByUser[key] || { sub: 0, don: 0 };
    return { name: u.full_name || "", email: u.email || "", role: u.role || "user", registered_at: u.created_date || null, last_activity_at: u.updated_date || null, plan: planOf(m), billing_cycle: m?.sub_cycle || null, subscription_status: m?.subscription_status || null, subscription_revenue_cents: rv.sub, donations_cents: rv.don };
  });
  return {
    packet: "everprosperous.telemetry.v1",
    app_name: EP.name, slug: EP.slug, base44_app_id: EP.appId, url: EP.canonical,
    generated_at: new Date().toISOString(),
    totals: {
      registered_users: users.length,
      active_paid_subscribers: members.filter((m) => m.sub_active).length,
      active_gift_members: members.filter((m) => m.gift_tier && Date.parse(m.gift_until || 0) > now).length,
      gross_subscription_cents: subCents,
      gift_card_cents: giftCents,
      donations_cents: donCents,
      purchases: applied.length,
    },
    users: outUsers,
  };
}

export async function handleTelemetry(request, context) {
  try {
    const s = hubSecret();
    const viaHub = s && request.headers.get("X-EP-Hub-Secret") === s;
    let admin = false;
    if (!viaHub) { const u = await whoIs(context); admin = !!(u && u.role === "admin"); }
    if (!viaHub && !admin) return json({ error: "Developer sign-in required." }, 403);
    const packet = await buildTelemetry(context);
    if (admin) { try { const r = await hubCall({ action: "app_commissions", slug: EP.slug, ...(isHub() ? { __secret: true } : {}) }, 8000, context); packet.affiliate_commissions = r.commissions || []; } catch (e) { packet.affiliate_commissions = []; packet.affiliate_note = e.message; } }
    return json(packet);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
