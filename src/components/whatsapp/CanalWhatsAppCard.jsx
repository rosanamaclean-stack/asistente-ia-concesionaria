import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { MessageCircle, ShieldCheck, Sparkles, Inbox } from "lucide-react";

const PASOS = [
  {
    icon: MessageCircle,
    titulo: "Conectá el WhatsApp del negocio",
    texto: "Escaneá el código con el teléfono que atiende hoy. El número sigue siendo el mismo.",
  },
  {
    icon: Sparkles,
    titulo: "Sofía responde al instante",
    texto: "Contesta con el catálogo real: precio, cuotas, colores y stock, a cualquier hora.",
  },
  {
    icon: Inbox,
    titulo: "Todo entra a la app",
    texto: "Cada chat queda en Conversaciones y el interesado se registra solo, con su resumen.",
  },
];

export default function CanalWhatsAppCard() {
  const url = base44.agents.getWhatsAppConnectURL("recepcionista_whatsapp");

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-chart-3/15">
              <MessageCircle className="h-5 w-5 text-chart-3" />
            </span>
            <div>
              <h2 className="font-heading text-base font-semibold">Canal WhatsApp</h2>
              <p className="text-xs text-muted-foreground">Recepción automática 24x7 con Sofía</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Conectá el número del negocio una sola vez. Desde ese momento las consultas reales de WhatsApp
            llegan a la app, la IA las responde y el interesado queda cargado con su nivel de interés.
          </p>
          <Button asChild size="lg" className="mt-5">
            <a href={url} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" /> Conectar WhatsApp
            </a>
          </Button>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> La conexión se autoriza con el teléfono del negocio, sin claves a mano.
          </p>
        </div>

        <ul className="flex-1 space-y-4 lg:max-w-sm">
          {PASOS.map((p) => (
            <li key={p.titulo} className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted">
                <p.icon className="h-4 w-4 text-muted-foreground" />
              </span>
              <div>
                <p className="text-sm font-medium">{p.titulo}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{p.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}