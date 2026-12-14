import { createFileRoute } from "@tanstack/react-router";

// EverProsperous · the live website icon of every EverProsperous website, chosen with ☆ in the hub's Icon Studio.
// GET    /api/ep-site-icon?all=1               -> { sites: { "<id>": { name, idx, updated } } }
// GET    /api/ep-site-icon?site=ID&meta=1      -> { set, name, idx, updated }
// GET    /api/ep-site-icon?site=ID&s=32|180|192|512  -> PNG     ( &f=svg -> SVG )
// POST   /api/ep-site-icon   { site, name, idx, svg, png32, png180, png192, png512 }   (site admin only)
// DELETE /api/ep-site-icon?site=ID                                                     (site admin only)
const SIZES = [32, 180, 192, 512];
const CORS = { "Access-Control-Allow-Origin": "*" };
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS } });
const okSite = (v) => /^\d{1,3}$/.test(String(v || "")) && +v <= 400;
function b64bytes(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function rowOf(svc, site) { return (await svc.entities.EpHubIcon.filter({ site: String(site) }, "-updated_date", 1))[0] || null; }
async function admin(context) { try { const u = await context.getBase44().auth.me(); return u && u.role === "admin" ? u : null; } catch (e) { return null; } }
const stamp = (r) => r.updated_date || r.created_date || "";

export const Route = createFileRoute("/api/ep-site-icon")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const u = new URL(request.url), svc = context.getBase44().asServiceRole;
        try {
          if (u.searchParams.get("all")) {
            const rows = await svc.entities.EpHubIcon.list("-updated_date", 500);
            const sites = {};
            rows.forEach((r) => { if (!sites[r.site]) sites[r.site] = { name: r.name || "", idx: r.idx ?? null, updated: stamp(r) }; });
            return json({ ok: true, sites });
          }
          const site = u.searchParams.get("site");
          if (!okSite(site)) return json({ error: "Unknown website." }, 400);
          const r = await rowOf(svc, site);
          if (u.searchParams.get("meta")) return json(r ? { set: true, name: r.name || "", idx: r.idx ?? null, updated: stamp(r) } : { set: false });
          if (!r) return new Response("Not set", { status: 404, headers: { "Cache-Control": "no-store", ...CORS } });
          const head = { "Cache-Control": "public, max-age=120", "X-Content-Type-Options": "nosniff", ...CORS };
          if (u.searchParams.get("f") === "svg") return new Response(r.svg || "", { headers: { ...head, "Content-Type": "image/svg+xml", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:" } });
          const s = +u.searchParams.get("s") || 512;
          const size = SIZES.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a), 512);
          const data = r["png" + size] || r.png512;
          return new Response(b64bytes(data), { headers: { ...head, "Content-Type": "image/png" } });
        } catch (e) { return json({ error: "Could not read the icon." }, 500); }
      },
      POST: async ({ request, context }) => {
        const user = await admin(context);
        if (!user) return json({ error: "Sign in on everprosperouscompany.com with the site owner’s account to change live icons.", signIn: true }, 403);
        const b = await request.json().catch(() => ({}));
        if (!okSite(b.site)) return json({ error: "Unknown website." }, 400);
        const svg = String(b.svg || "");
        if (!/^<svg[\s>]/.test(svg) || svg.length > 1500000 || /<script|\son\w+\s*=|javascript:|<foreignObject|href="(?!data:image\/(png|jpeg|webp);base64,)/i.test(svg)) return json({ error: "That icon could not be read." }, 400);
        const rec = { site: String(b.site), name: String(b.name || "").slice(0, 160), idx: Number.isFinite(+b.idx) ? +b.idx : null, svg, updated_by: String(user.email || "") };
        for (const s of SIZES) {
          const v = String(b["png" + s] || "");
          if (!/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(v) || v.length > 1500000) return json({ error: "That icon could not be read." }, 400);
          rec["png" + s] = v;
        }
        const svc = context.getBase44().asServiceRole;
        const all = await svc.entities.EpHubIcon.filter({ site: rec.site }, "-updated_date", 20);
        let saved;
        if (all[0]) { saved = await svc.entities.EpHubIcon.update(all[0].id, rec); for (const x of all.slice(1)) await svc.entities.EpHubIcon.delete(x.id); }
        else saved = await svc.entities.EpHubIcon.create(rec);
        return json({ ok: true, updated: stamp(saved || {}) || new Date().toISOString() });
      },
      DELETE: async ({ request, context }) => {
        if (!(await admin(context))) return json({ error: "Only the site owner can do this." }, 403);
        const site = new URL(request.url).searchParams.get("site");
        if (!okSite(site)) return json({ error: "Unknown website." }, 400);
        const svc = context.getBase44().asServiceRole;
        const all = await svc.entities.EpHubIcon.filter({ site: String(site) }, "-updated_date", 20);
        for (const x of all) await svc.entities.EpHubIcon.delete(x.id);
        return json({ ok: true });
      },
      OPTIONS: () => new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" } }),
    },
  },
});
