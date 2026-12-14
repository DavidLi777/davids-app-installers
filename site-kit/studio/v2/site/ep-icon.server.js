// EverProsperous · this website's icon (tab icon, home-screen icon, app icon).
// The icon picked with ☆ in the Icon Studio on everprosperouscompany.com is authoritative; an icon saved later on
// this site's own Developer page wins only if it is newer. Without either, the built-in icon is used.
// GET  /api/ep-icon?s=32|180|192|512  -> PNG          GET /api/ep-icon?f=svg -> SVG
// GET  /api/ep-icon?meta=1            -> { set, source, name, updated }
// POST /api/ep-icon                   -> save an icon from this site's own Developer page (site owner only)
const EP_SITE_ID = "__EP_SITE_ID__";
const HUB = "https://everprosperous-business-studios.base44.app";
const FALLBACK = __EP_FALLBACK__;
const SIZES = [32, 180, 192, 512];
const json = (b, s = 200) => Response.json(b, { status: s, headers: { "Cache-Control": "no-store" } });
const svcOf = (context) => context.getBase44().asServiceRole;
let hubCache = { t: 0, v: null };
async function hubMeta() {
  if (Date.now() - hubCache.t < 30000) return hubCache.v;
  let v = null;
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch(HUB + "/api/ep-site-icon?meta=1&site=" + EP_SITE_ID, { signal: ctl.signal, headers: { Accept: "application/json" } });
    clearTimeout(tm);
    if (r.ok) { const j = await r.json(); v = j && j.set ? j : null; }
    hubCache = { t: Date.now(), v };
  } catch (e) { v = hubCache.v; hubCache = { t: Date.now() - 20000, v }; }
  return v;
}
async function current(context) {
  try { return (await svcOf(context).entities.EpSiteIcon.filter({ key: "site" }, "-updated_date", 1))[0] || null; } catch (e) { return null; }
}
const ts = (v) => Date.parse(v || "") || 0;
function b64bytes(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
export async function handleIconGet(request, context) {
  const u = new URL(request.url);
  const [hub, row] = await Promise.all([hubMeta(), current(context)]);
  const useHub = hub && (!row || ts(hub.updated) >= ts(row.updated_date || row.created_date));
  if (u.searchParams.get("meta")) {
    if (useHub) return json({ set: true, source: "hub", name: hub.name || "", updated: hub.updated || "" });
    return json(row ? { set: true, source: "site", name: row.name || "", design: row.design || "", updated: row.updated_date || row.created_date || "" } : { set: false });
  }
  const wantSvg = u.searchParams.get("f") === "svg";
  const s = +u.searchParams.get("s") || 512;
  const size = SIZES.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a), 512);
  if (useHub) {
    const to = HUB + "/api/ep-site-icon?site=" + EP_SITE_ID + (wantSvg ? "&f=svg" : "&s=" + size) + "&v=" + encodeURIComponent(hub.updated || "");
    return new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "public, max-age=60" } });
  }
  if (!row) return new Response(null, { status: 302, headers: { Location: new URL(wantSvg ? FALLBACK.svg : FALLBACK[size], u.origin).toString(), "Cache-Control": "public, max-age=60" } });
  const head = { "Cache-Control": "public, max-age=120", "X-Content-Type-Options": "nosniff" };
  if (wantSvg) return new Response(row.svg || "", { headers: { ...head, "Content-Type": "image/svg+xml", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } });
  const data = row["png" + size];
  if (!data) return new Response(null, { status: 302, headers: { Location: new URL(FALLBACK[size], u.origin).toString() } });
  return new Response(b64bytes(data), { headers: { ...head, "Content-Type": "image/png" } });
}
export async function handleIconPost(request, context) {
  try {
    let user = null; try { user = await context.getBase44().auth.me(); } catch (e) { user = null; }
    if (!user || !user.id) return json({ error: "Please sign in with the site owner’s account.", signIn: true }, 401);
    if (user.role !== "admin") return json({ error: "Only the site owner can change the website icon." }, 403);
    const b = await request.json().catch(() => ({}));
    const rec = { key: "site", name: String(b.name || "").slice(0, 120), design: String(b.design || "").slice(0, 60000), updated_by: String(user.email || "") };
    const svg = String(b.svg || "");
    if (!/^<svg[\s>]/.test(svg) || svg.length > 200000 || /<script|on\w+\s*=|javascript:|<foreignObject/i.test(svg)) return json({ error: "That icon could not be read." }, 400);
    rec.svg = svg;
    for (const s of SIZES) {
      const v = String(b["png" + s] || "");
      if (!/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(v) || v.length > 900000) return json({ error: "That icon could not be read." }, 400);
      rec["png" + s] = v;
    }
    const svc = svcOf(context);
    const cur = await current(context);
    if (cur) await svc.entities.EpSiteIcon.update(cur.id, rec); else await svc.entities.EpSiteIcon.create(rec);
    return json({ ok: true });
  } catch (e) {
    return json({ error: e.message || "Could not save the icon." }, 500);
  }
}
