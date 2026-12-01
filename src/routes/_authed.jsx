import { Outlet, createFileRoute } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import AppShell from "@/components/layout/AppShell";
import { getMiAcceso } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  loader: () => getMiAcceso(),
  component: AuthedLayout,
});

function AuthedLayout() {
  const acceso = Route.useLoaderData();
  return (
    <AppShell acceso={acceso}>
      <Outlet />
    </AppShell>
  );
}