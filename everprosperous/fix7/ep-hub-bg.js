import { createFileRoute } from "@tanstack/react-router";

// Background design of the app tile pane on the hub page. Anyone can read it; only the site admin can change it.
const KEY = "hub-bg";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function admin(context) { try { const u = await context.getBase44().auth.me(); return u && u.role === "admin" ? u : null; } catch (e) { return null; } }
async function load(svc) { return (await svc.entities.EpHubSetting.filter({ key: KEY }, "-updated_date", 1))[0] || null; }

export const Route = createFileRoute("/api/ep-hub-bg")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        try { const row = await load(context.getBase44().asServiceRole); return json({ ok: true, bg: row ? String(row.value || "") : "", admin: !!(await admin(context)) }); }
        catch (e) { return json({ ok: true, bg: "", admin: false }); }
      },
      POST: async ({ request, context }) => {
        if (!(await admin(context))) return json({ error: "Only the site admin can change this." }, 403);
        const body = await request.json().catch(() => ({}));
        const bg = String(body.bg || "").replace(/[^a-z0-9-]/g, "").slice(0, 40);
        const svc = context.getBase44().asServiceRole;
        const row = await load(svc);
        if (row) await svc.entities.EpHubSetting.update(row.id, { value: bg }); else await svc.entities.EpHubSetting.create({ key: KEY, value: bg });
        return json({ ok: true, bg });
      },
    },
  },
});
