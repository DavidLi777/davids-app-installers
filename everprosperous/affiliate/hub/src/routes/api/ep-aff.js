import { createFileRoute } from "@tanstack/react-router";
import { handleHub } from "@/lib/ep-aff-hub.server";

// EverProsperous Partner Program hub (see src/lib/ep-aff-hub.server.js).
export const Route = createFileRoute("/api/ep-aff")({
  server: { handlers: { POST: ({ request, context }) => handleHub(request, context) } },
});
