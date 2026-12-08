import { createFileRoute } from "@tanstack/react-router";
import { handleTelemetry } from "@/lib/ep-aff.server";

// EverProsperous developer telemetry packet: the hub (shared secret) or this site's admin only.
export const Route = createFileRoute("/api/ep-telemetry")({
  server: { handlers: { GET: ({ request, context }) => handleTelemetry(request, context), POST: ({ request, context }) => handleTelemetry(request, context) } },
});
