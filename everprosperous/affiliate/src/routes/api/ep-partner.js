import { createFileRoute } from "@tanstack/react-router";
import { handlePartner } from "@/lib/ep-aff.server";

// EverProsperous Partner Program (see src/lib/ep-aff.server.js).
export const Route = createFileRoute("/api/ep-partner")({
  server: { handlers: { POST: ({ request, context }) => handlePartner(request, context) } },
});
