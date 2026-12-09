import { Link, createFileRoute } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { LOGO_URL } from "@/lib/marca";
import DemoPanel from "@/components/demo/DemoPanel";
import { getDemoPanel } from "@/lib/server-fns";

export const Route = createFileRoute("/demo")({
  // Usa la foto que arma el servidor: evita recalcular métricas en el navegador.
  staleTime: 5 * 60 * 1000,
  loader: () => getDemoPanel(),
  head: () => ({
    meta: [
      { title: "Demo · Motos del Sur" },
      { name: "description", content: "Recorrido de la recepción con IA de Motos del Sur con datos de ejemplo, sin registro." },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const data = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-sidebar">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <Image src={LOGO_URL} alt="Motos del Sur" fittingType="contain" className="h-10 w-auto" />
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-foreground">
              Demo
            </span>
          </div>
          <Link
            to="/login"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Entrar al panel completo
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <DemoPanel data={data} />
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Vista de demostración, sin registro y de solo lectura, con datos de ejemplo. En el panel completo se responde cada
          chat, se derivan interesados y se edita el catálogo.
        </p>
      </main>
    </div>
  );
}