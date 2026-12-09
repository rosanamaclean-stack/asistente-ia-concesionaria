import { MessageSquare, Sparkles, Timer, Users } from "lucide-react";
import PageHeader, { SectionCard } from "@/components/layout/PageHeader";
import KpiCard from "@/components/dashboard/KpiCard";
import MensajesPorHoraChart from "@/components/dashboard/MensajesPorHoraChart";
import CanalDonut from "@/components/dashboard/CanalDonut";
import ResueltasChart from "@/components/dashboard/ResueltasChart";
import ConversionFunnel from "@/components/dashboard/ConversionFunnel";
import { CanalBadge, EstadoBadge, NivelBadge } from "@/components/common/Badges";
import { pesos } from "@/lib/formato";

export default function DemoPanel({ data }) {
  const total = data.resueltas.resueltas + data.resueltas.derivadas;
  const pct = total ? Math.round((data.resueltas.resueltas / total) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="Recepción con IA, en marcha"
        subtitle="Un vistazo real al panel: consultas atendidas, interesados registrados y conversión."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Contactos hoy" value={data.contactos.hoy} hint={`${data.contactos.semana} interesados registrados`} icon={Users} />
        <KpiCard label="Mensajes hoy" value={data.mensajes.hoy} hint="Atendidos 24x7 sin espera" icon={MessageSquare} accent />
        <KpiCard label="Tiempo de respuesta" value={data.respuestaPromedio} hint="Antes: 2 a 4 horas" icon={Timer} />
        <KpiCard label="Resueltas por IA" value={`${pct}%`} hint={`${data.resueltas.derivadas} derivadas a vendedores`} icon={Sparkles} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Mensajes por hora" subtitle="Últimas 24 horas" className="lg:col-span-2">
          <MensajesPorHoraChart data={data.mensajes.porHora} />
        </SectionCard>
        <SectionCard title="Consultas por red" subtitle="Conversaciones registradas">
          {data.canales.length ? (
            <CanalDonut data={data.canales} />
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay conversaciones.</p>
          )}
        </SectionCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Resueltas vs. derivadas" subtitle="Total de conversaciones">
          <ResueltasChart resueltas={data.resueltas.resueltas} derivadas={data.resueltas.derivadas} />
        </SectionCard>
        <SectionCard title="Embudo de conversión" subtitle="Interesados registrados">
          <ConversionFunnel stages={data.conversion} />
        </SectionCard>
        <SectionCard title="Consultas más frecuentes" subtitle="Qué pregunta el catálogo">
          {data.intenciones.length ? (
            <ul className="space-y-3">
              {data.intenciones.map((i) => (
                <li key={i.intencion}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{i.intencion}</span>
                    <span className="font-medium">{i.total}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-chart-2" style={{ width: `${(i.total / data.intenciones[0].total) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Sin consultas registradas.</p>
          )}
        </SectionCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Conversaciones recientes" subtitle="Atendidas por la IA en todos los canales" className="lg:col-span-2">
          {data.recientes.length ? (
            <ul className="divide-y divide-border">
              {data.recientes.map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {c.nombre} <CanalBadge canal={c.canal} />
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{c.ultimo_mensaje}</p>
                  </div>
                  <EstadoBadge estado={c.estado} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay conversaciones.</p>
          )}
        </SectionCard>

        <SectionCard title="Listos para comprar" subtitle="Derivar a un vendedor con el resumen del chat">
          {data.calientes.length ? (
            <ul className="divide-y divide-border">
              {data.calientes.map((l) => (
                <li key={l.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{l.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {l.modelo_interes || "Modelo a definir"} · {pesos(l.presupuesto)}
                      </p>
                    </div>
                    <NivelBadge nivel={l.nivel_interes} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay interesados con interés alto.</p>
          )}
        </SectionCard>
      </div>
    </div>
  );
}