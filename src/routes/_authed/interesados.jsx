import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import InteresadoRow from "@/components/interesados/InteresadoRow";
import EditarInteresadoDialog from "@/components/interesados/EditarInteresadoDialog";
import DerivarDialog from "@/components/interesados/DerivarDialog";
import { Input } from "@/components/ui/input";
import { listInteresados, listVendedores } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/interesados")({
  ssr: false,
  validateSearch: (s) => ({ etapa: s.etapa, nivel: s.nivel, q: s.q }),
  loaderDeps: ({ search }) => ({ etapa: search.etapa, nivel: search.nivel, q: search.q }),
  loader: async ({ deps }) => {
    const [interesados, vendedores] = await Promise.all([
      listInteresados({ data: { etapa: deps.etapa, nivel: deps.nivel, q: deps.q } }),
      listVendedores(),
    ]);
    return { interesados, vendedores };
  },
  head: () => ({ meta: [{ title: "Interesados · Recepción IA" }] }),
  component: InteresadosPage,
});

const ETAPAS = [
  { id: undefined, label: "Todos" },
  { id: "nuevo", label: "Nuevos" },
  { id: "calificado", label: "Calificados" },
  { id: "derivado", label: "Derivados" },
  { id: "negociacion", label: "Negociación" },
  { id: "ganado", label: "Ganados" },
  { id: "perdido", label: "Perdidos" },
];

function InteresadosPage() {
  const { interesados, vendedores } = Route.useLoaderData();
  const { etapa, q } = Route.useSearch();
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState(q || "");
  const [editar, setEditar] = useState(null);
  const [derivar, setDerivar] = useState(null);

  return (
    <div>
      <PageHeader
        title="Interesados"
        subtitle="Cada consulta queda registrada con modelo, presupuesto, plazo y temperatura."
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {ETAPAS.map((e) => {
            const activo = etapa === e.id || (!etapa && !e.id);
            return (
              <Link
                key={e.label}
                to="/interesados"
                search={{ etapa: e.id, q: q || undefined }}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  activo ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {e.label}
              </Link>
            );
          })}
        </div>

        <form
          className="relative w-full lg:w-72"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/interesados", search: { etapa, q: busqueda || undefined } });
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o modelo"
            className="pl-9"
          />
        </form>
      </div>

      {interesados.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <Users className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-heading text-sm font-semibold">No hay interesados con este filtro</p>
          <p className="mt-1 text-sm text-muted-foreground">Cuando alguien escriba, Sofía lo registra automáticamente.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {interesados.map((lead) => (
            <InteresadoRow key={lead.id} lead={lead} onEditar={setEditar} onDerivar={setDerivar} />
          ))}
        </ul>
      )}

      {editar && (
        <EditarInteresadoDialog lead={editar} open={!!editar} onOpenChange={(v) => !v && setEditar(null)} />
      )}
      {derivar && (
        <DerivarDialog lead={derivar} vendedores={vendedores} open={!!derivar} onOpenChange={(v) => !v && setDerivar(null)} />
      )}
    </div>
  );
}