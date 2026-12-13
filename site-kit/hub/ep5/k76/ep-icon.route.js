import { createFileRoute } from "@tanstack/react-router";
import { handleIconGet, handleIconPost } from "@/lib/ep-icon.server";

// EverProsperous: the website icon chosen in the App Icon Studio. See src/lib/ep-icon.server.js.
export const Route = createFileRoute("/api/ep-icon")({
  server: {
    handlers: {
      GET: ({ request, context }) => handleIconGet(request, context),
      POST: ({ request, context }) => handleIconPost(request, context),
    },
  },
});
