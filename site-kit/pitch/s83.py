#!/usr/bin/env python3
# EP-S83: graceful partner program before the hub key is added; quiet legacy /api/health and /api/config probes.
import os, re
log = []
p = "src/lib/ep-aff.server.js"
if os.path.exists(p):
    s = open(p).read()
    if "EP-S83" not in s:
        old = "    const out = await hubCall(payload, 8000, context);\n    return json(out);"
        new = ("    if (!isHub() && !hubSecret()) return json({ connected: false, error: \"The Partner Program is being set up for this site. Please check back soon.\" }, PUBLIC.includes(action) ? 200 : 503); // EP-S83\n"
               "    const out = await hubCall(payload, 8000, context);\n    return json(out);")
        if old in s and "function isHub" in s or ("isHub(" in s and old in s):
            s = s.replace(old, new, 1); open(p, "w").write(s); log.append("partner")
        else: log.append("partner-nomatch")
    else: log.append("partner-done")
R = """import { createFileRoute } from "@tanstack/react-router";

// EP-S83: an older payment check in the page asks for this address. Payments are handled by /api/ep-checkout.
export const Route = createFileRoute("/api/%s")({
  server: { handlers: { GET: () => new Response(JSON.stringify({ ok: false }), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }) } },
});
"""
for name in ("health", "config"):
    f = "src/routes/api/%s.js" % name
    if not os.path.exists(f) and not os.path.exists("src/routes/api/%s.ts" % name) and not os.path.isdir("src/routes/api/" + name):
        open(f, "w").write(R % name); log.append(name)
print("EP-S83", " ".join(log))
