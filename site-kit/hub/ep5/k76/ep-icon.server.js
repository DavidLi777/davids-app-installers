// EverProsperous · website icon chosen in the App Icon Studio (/ep-icons.html).
// GET  /api/ep-icon?s=32|180|192|512  -> the chosen icon as PNG (or the built-in icon if none is chosen yet)
// GET  /api/ep-icon?f=svg             -> the chosen icon as SVG
// GET  /api/ep-icon?meta=1            -> { set, name, design, updated }
// POST /api/ep-icon                   -> save a new icon (site owner / admin only)
const FALLBACK = { 32: "/favicon.ico", 180: "/apple-touch-icon.png", 192: "/icon-192.png", 512: "/icon-512.png", svg: "/icon.svg" };
const SIZES = [32, 180, 192, 512];
const json = (b, s = 200) => Response.json(b, { status: s, headers: { "Cache-Control": "no-store" } });
const svcOf = (context) => context.getBase44().asServiceRole;
async function current(context) {
  try { return (await svcOf(context).entities.EpSiteIcon.filter({ key: "site" }, "-updated_date", 1))[0] || null; } catch (e) { return null; }
}
function b64bytes(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
export async function handleIconGet(request, context) {
  const u = new URL(request.url);
  const row = await current(context);
  if (u.searchParams.get("meta")) return json(row ? { set: true, name: row.name || "", design: row.design || "", updated: row.updated_date || row.created_date || "" } : { set: false });
  const wantSvg = u.searchParams.get("f") === "svg";
  const s = +u.searchParams.get("s") || 512;
  const size = SIZES.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a), 512);
  if (!row) return Response.redirect(new URL(wantSvg ? FALLBACK.svg : FALLBACK[size], u.origin).toString(), 302);
  const head = { "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" };
  if (wantSvg) return new Response(row.svg || "", { headers: { ...head, "Content-Type": "image/svg+xml", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } });
  const data = row["png" + size];
  if (!data) return Response.redirect(new URL(FALLBACK[size], u.origin).toString(), 302);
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
