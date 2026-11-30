import { createFileRoute } from "@tanstack/react-router";
import { Users, MessageSquare, Timer, Sparkles, Flame, CalendarClock } from "lucide-react";
import PageHeader, { SectionCard, VerTodoLink } from "@/components/layout/PageHeader";
import NuevaConversacionDialog from "@/components/conversaciones/NuevaConversacionDialog";
import KpiCard from "@/components/dashboard/KpiCard";
import MensajesPorHoraChart from "@/components/dashboard/MensajesPorHoraChart";
import CanalDonut from "@/components/dashboard/CanalDonut";
import ResueltasChart from "@/components/dashboard/ResueltasChart";
import ConversionFunnel from "@/components/dashboard/ConversionFunnel";
import { CanalBadge, NivelBadge } from "@/components/common/Badges";
import { getPanel } from "@/lib/server-fns";
import { pesos } from "@/lib/formato";

export const Route = createFileRoute("/_authed/")({
  ssr: false,
  loader: () => getPanel(),
  head: () => ({ meta: [{ title: "Panel · Recepción IA" }] }),
  component: PanelPage,
});

function PanelPage() {
  const d = Route.useLoaderData();
  const totalConv = d.resueltas.resueltas + d.resueltas.derivadas;
  const resueltasPct = totalConv ? Math.round((d.resueltas.resueltas / totalConv) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="Panel de recepción"
        subtitle="Consultas atendidas por la IA, interesados registrados y conversión."
        action={<NuevaConversacionDialog />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Contactos hoy" value={d.contactos.hoy} hint={`${d.contactos.semana} en los últimos 7 días`} icon={Users} />
        <KpiCard label="Mensajes hoy" value={d.mensajes.hoy} hint="Atendidos 24x7 sin espera" icon={MessageSquare} accent />
        <KpiCard label="Tiempo de respuesta" value={d.respuestaPromedio} hint="Antes: 2 a 4 horas" icon={Timer} />
        <KpiCard label="Resueltas por IA" value={`${resueltasPct}%`} hint={`${d.resueltas.derivadas} derivadas a vendedores`} icon={Sparkles} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Mensajes por hora" subtitle="Últimas 24 horas" className="lg:col-span-2">
          <MensajesPorHoraChart data={d.mensajes.porHora} />
        </SectionCard>
        <SectionCard title="Consultas por red" subtitle="Conversaciones registradas">
          {d.canales.length ? <CanalDonut data={d.canales} /> : <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay conversaciones.</p>}
        </SectionCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Resueltas vs. derivadas" subtitle="Total de conversaciones">
          <ResueltasChart resueltas={d.resueltas.resueltas} derivadas={d.resueltas.derivadas} />
        </SectionCard>
        <SectionCard title="Embudo de conversión" subtitle="Interesados registrados">
          <ConversionFunnel stages={d.conversion} />
        </SectionCard>
        <SectionCard title="Consultas más frecuentes" subtitle="Qué pregunta el catálogo">
          {d.intenciones.length ? (
            <ul className="space-y-3">
              {d.intenciones.map((i) => (
                <li key={i.intencion}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{i.intencion}</span>
                    <span className="font-medium">{i.total}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-chart-2" style={{ width: `${(i.total / d.intenciones[0].total) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Sin consultas registradas.</p>
          )}
        </SectionCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard
          title="Listos para comprar"
          subtitle="Derivar a un vendedor con el resumen del chat"
          action={<VerTodoLink to="/interesados" />}
        >
          {d.calientes.length ? (
            <ul className="divide-y divide-border">
              {d.calientes.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{l.nombre}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {l.modelo_interes || "Modelo a definir"} · {pesos(l.presupuesto)} ·{" "}
                      {l.plazo_meses ? `${l.plazo_meses} cuotas` : "sin plazo"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <CanalBadge canal={l.canal} />
                    <NivelBadge nivel={l.nivel_interes} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay interesados con interés alto.</p>
          )}
        </SectionCard>

        <SectionCard
          title="Seguimientos pendientes"
          subtitle="Nadie queda sin respuesta"
          action={<VerTodoLink to="/interesados" />}
        >
          {d.seguimientos.length ? (
            <ul className="divide-y divide-border">
              {d.seguimientos.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.nombre}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarClock className="h-3 w-3" /> {s.proximo_seguimiento}
                    </p>
                  </div>
                  <CanalBadge canal={s.canal} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">No hay seguimientos vencidos.</p>
          )}
        </SectionCard>
      </div>

      <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Flame className="h-3 w-3" /> Los interesados se registran automáticamente con cada conversación.
      </p>
    </div>
  );
}