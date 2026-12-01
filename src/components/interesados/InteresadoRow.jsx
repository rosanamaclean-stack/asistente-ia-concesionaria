import { Link } from "@tanstack/react-router";
import { History, MessagesSquare, Pencil, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CanalBadge, EtapaBadge, NivelBadge } from "@/components/common/Badges";
import { hace, pesos } from "@/lib/formato";

export default function InteresadoRow({ lead, onEditar, onDerivar }) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">{lead.nombre}</p>
          {lead.tipo_cliente === "empresa" && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Empresa
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {lead.modelo_interes || "Modelo a definir"} · {pesos(lead.presupuesto)} ·{" "}
          {lead.plazo_meses ? `${lead.plazo_meses} cuotas` : "sin plazo"} · {hace(lead.fecha_contacto)}
        </p>
        {lead.resumen && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{lead.resumen}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <CanalBadge canal={lead.canal} />
        <NivelBadge nivel={lead.nivel_interes} />
        <EtapaBadge etapa={lead.etapa} />
      </div>

      <div className="flex items-center gap-1 sm:shrink-0">
        {lead.conversacion_id && (
          <Button asChild variant="ghost" size="icon" title="Abrir conversación">
            <Link to="/conversaciones/$conversacionId" params={{ conversacionId: lead.conversacion_id }}>
              <MessagesSquare className="h-4 w-4" />
            </Link>
          </Button>
        )}
        <Button asChild variant="ghost" size="icon" title="Ver todas sus conversaciones">
          <Link to="/conversaciones" search={{ interesado: lead.id }}>
            <History className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onEditar(lead)} title="Editar">
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant={lead.etapa === "derivado" ? "ghost" : "outline"}
          size="sm"
          className="gap-1.5"
          onClick={() => onDerivar(lead)}
        >
          <UserCheck className="h-3.5 w-3.5" />
          {lead.vendedor_nombre ? lead.vendedor_nombre.split(" ")[0] : "Derivar"}
        </Button>
      </div>
    </li>
  );
}