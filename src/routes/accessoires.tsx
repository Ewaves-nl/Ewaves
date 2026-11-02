import { createFileRoute, redirect } from "@tanstack/react-router";

// Legacy URL: Accessoires is renamed to Tuning; keep old links and search results working.
export const Route = createFileRoute("/accessoires")({
  beforeLoad: () => { throw redirect({ to: "/tuning", statusCode: 301 }); },
});
