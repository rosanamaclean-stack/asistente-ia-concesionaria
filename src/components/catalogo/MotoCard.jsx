import { Bike, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { pesos } from "@/lib/formato";

export default function MotoCard({ moto, onEditar, onEliminar }) {
  const sinStock = !moto.stock;
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{moto.marca}</p>
          <h3 className="font-heading text-base font-semibold leading-tight">{moto.modelo}</h3>
        </div>
        <Badge
          variant="outline"
          className={`border-0 ${sinStock ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"}`}
        >
          {sinStock ? "Sin stock" : `${moto.stock} en stock`}
        </Badge>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <Bike className="h-3.5 w-3.5" />
        {[moto.tipo, moto.cilindrada ? `${moto.cilindrada}cc` : null, moto.anio].filter(Boolean).join(" · ")}
      </div>

      <p className="mt-3 font-display text-2xl font-bold text-primary">{pesos(moto.precio)}</p>
      <p className="text-xs text-muted-foreground">
        {moto.cuotas
          ? `${moto.cuotas} cuotas de ${pesos(moto.cuota_mensual)} · anticipo ${pesos(moto.anticipo)}`
          : "Sin financiación cargada"}
      </p>

      {!!moto.colores?.length && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {moto.colores.map((c) => (
            <span key={c} className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
              {c}
            </span>
          ))}
        </div>
      )}

      {moto.descripcion && <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{moto.descripcion}</p>}

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
        <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={() => onEditar(moto)}>
          <Pencil className="h-3.5 w-3.5" /> Editar
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onEliminar(moto)} title="Eliminar">
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}