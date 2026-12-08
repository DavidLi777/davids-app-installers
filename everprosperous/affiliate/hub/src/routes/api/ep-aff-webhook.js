import { createFileRoute } from "@tanstack/react-router";
import { handleHubWebhook } from "@/lib/ep-aff-hub.server";

// Optional Stripe webhook for instant commission booking (needs STRIPE_AFF_WEBHOOK_SECRET).
export const Route = createFileRoute("/api/ep-aff-webhook")({
  server: { handlers: { POST: ({ request, context }) => handleHubWebhook(request, context) } },
});
