import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/onderdelen")({
  component: () => <Outlet />,
});
