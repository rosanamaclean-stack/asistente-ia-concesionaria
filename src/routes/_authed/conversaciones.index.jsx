import { createFileRoute, Link } from "@tanstack/react-router";
import { MessagesSquare } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import NuevaConversacionDialog from "@/components/conversaciones/NuevaConversacionDialog";
import { CanalBadge, EstadoBadge } from "@/components/common/Badges";
import { listConversaciones } from "@/lib/server-fns";
import { hace } from "@/lib/formato";

export const Route = createFileRoute("/_authed/conversaciones/")({
  ssr: false,
  validateSearch: (s) => ({ canal: s.canal, interesado: s.interesado }),
  loaderDeps: ({ search }) => ({ canal: search.canal, interesado: search.interesado }),
  loader: ({ deps }) =>
    listConversaciones({ data: { canal: deps.canal, interesado: deps.interesado } }),
  head: () => ({ meta: [{ title: "Conversaciones · Recepción IA" }] }),
  component: ConversacionesPage,
});

const FILTROS = [
  { id: undefined, label: "Todas" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
];

function ConversacionesPage() {
  const conversaciones = Route.useLoaderData();
  const { canal, interesado } = Route.useSearch();

  return (
    <div>
      <PageHeader
        title="Conversaciones"
        subtitle="Todo lo que entra por WhatsApp, Instagram y Facebook, atendido por Sofía."
        action={<NuevaConversacionDialog />}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTROS.map((f) => {
          const activo = canal === f.id || (!canal && !f.id);
          return (
            <Link
              key={f.label}
              to="/conversaciones"
              search={{ canal: f.id }}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                activo ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {interesado && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
          Mostrando el historial completo de un interesado.
          <Link to="/conversaciones" search={{ canal }} className="font-medium text-accent hover:underline">
            Ver todas
          </Link>
        </div>
      )}

      {conversaciones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <MessagesSquare className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-heading text-sm font-semibold">Todavía no hay conversaciones</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Simulá una consulta para ver cómo responde la IA con el catálogo.
          </p>
          <div className="mt-5 flex justify-center">
            <NuevaConversacionDialog />
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {conversaciones.map((c) => (
            <li key={c.id}>
              <Link
                to="/conversaciones/$conversacionId"
                params={{ conversacionId: c.id }}
                className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50 sm:px-5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-xs font-semibold uppercase">
                  {(c.contacto_nombre || "?").slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{c.contacto_nombre || "Contacto sin nombre"}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{hace(c.ultima_actividad)}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.ultimo_mensaje || "Sin mensajes"}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <CanalBadge canal={c.canal} />
                    <EstadoBadge estado={c.estado} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}