import { createFileRoute } from "@tanstack/react-router";

// Hub visibility: which app cards are hidden on everprosperouscompany.com.
// Anyone can read the list; only the site admin can change it (Developer Console → Sites shown on the hub).
// Apps added to the catalog after the admin's last save (id above "max") start hidden automatically.
const KEY = "hub-visibility";
const FIRST_NEW = 16, CEIL = 400;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function load(svc) {
  const row = (await svc.entities.EpHubSetting.filter({ key: KEY }, "-updated_date", 1))[0];
  let hidden = null, max = FIRST_NEW - 1;
  if (row) { try { const v = JSON.parse(row.value || "{}"); if (Array.isArray(v.hidden)) hidden = v.hidden.map(String); max = Number.isFinite(+v.max) ? +v.max : 36; } catch (e) { /* defaults */ } }
  if (!hidden) hidden = [];
  return { row, hidden, max };
}
const withNew = (hidden, max) => { const s = new Set(hidden); for (let i = max + 1; i <= CEIL; i++) s.add(String(i)); return [...s]; };
async function admin(context) { try { const u = await context.getBase44().auth.me(); return u && u.role === "admin" ? u : null; } catch (e) { return null; } }

export const Route = createFileRoute("/api/ep-hub-vis")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        try { const { hidden, max } = await load(context.getBase44().asServiceRole); return json({ ok: true, hidden: withNew(hidden, max), max, admin: !!(await admin(context)) }); }
        catch (e) { return json({ ok: true, hidden: withNew([], FIRST_NEW - 1), admin: false }); }
      },
      POST: async ({ request, context }) => {
        if (!(await admin(context))) return json({ error: "Only the site admin can change this." }, 403);
        const body = await request.json().catch(() => ({}));
        const svc = context.getBase44().asServiceRole;
        const { row, hidden, max } = await load(svc);
        const set = new Set(withNew(hidden, max));
        const newMax = Math.max(max, Number.isFinite(+body.max) ? Math.min(+body.max, CEIL) : max);
        if (Array.isArray(body.hidden)) { set.clear(); body.hidden.forEach((x) => set.add(String(x))); }
        else if (body.id != null) { const id = String(body.id); if (body.hidden) set.add(id); else set.delete(id); }
        const keep = [...set].filter((x) => +x <= newMax || !(+x > 0));
        const value = JSON.stringify({ hidden: keep, max: newMax });
        if (row) await svc.entities.EpHubSetting.update(row.id, { value }); else await svc.entities.EpHubSetting.create({ key: KEY, value });
        return json({ ok: true, hidden: withNew(keep, newMax), max: newMax });
      },
    },
  },
});
