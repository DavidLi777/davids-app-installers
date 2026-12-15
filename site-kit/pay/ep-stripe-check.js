import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";

// EP-CHECK84: tells the owner whether Stripe accepts this site's key. Never returns the key or any part of it.
let cache = null;
async function check() {
  if (cache && Date.now() - cache.at < 120000) return cache.v;
  const raw = secrets.get("STRIPE_SECRET_KEY") || "";
  let v;
  if (!raw) v = { key: false };
  else {
    const k = raw.trim();
    const h = { Authorization: "Bearer " + k };
    const r = await fetch("https://api.stripe.com/v1/prices?limit=100&active=true", { headers: h, signal: AbortSignal.timeout(10000) });
    const j = await r.json().catch(() => ({}));
    let siteProduct = null, sitePrices = null;
    if (r.ok) {
      try {
        const m = await import("@/lib/ep-stripe.server");
        const id = m.EP && m.EP.product;
        if (id) { const p = await fetch("https://api.stripe.com/v1/products/" + encodeURIComponent(id), { headers: h, signal: AbortSignal.timeout(10000) }); siteProduct = p.ok; if (p.ok) sitePrices = (j.data || []).filter((x) => x.product === id).length; }
      } catch (e) {}
    }
    v = { key: true, accepted: r.ok, status: r.status, live: k.startsWith("sk_live_") || k.startsWith("rk_live_"), extraSpaces: raw !== k, siteProduct, sitePrices, errorType: r.ok ? undefined : (j.error && j.error.type) || "unknown" };
  }
  cache = { at: Date.now(), v };
  return v;
}
export const Route = createFileRoute("/api/ep-stripe-check")({
  server: { handlers: { GET: async () => new Response(JSON.stringify(await check()), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }) } },
});
