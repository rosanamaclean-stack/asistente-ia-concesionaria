import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Loader2, UserCheck, Bike, Wallet, CalendarRange, Building2, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EtapaBadge, NivelBadge } from "@/components/common/Badges";
import { derivarInteresado } from "@/lib/server-fns";
import { pesos } from "@/lib/formato";

export default function LeadSidebar({ interesado, vendedores }) {
  const [vendedor, setVendedor] = useState(interesado?.vendedor_id || "");
  const derivar = useServerFn(derivarInteresado);
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => derivar({ data: { id: interesado.id, vendedor_id: vendedor } }),
    onSuccess: async () => {
      toast.success("Interesado derivado al vendedor");
      await router.invalidate();
    },
    onError: () => toast.error("No se pudo derivar. Probá de nuevo."),
  });

  if (!interesado) {
    return (
      <div className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">
        Todavía no hay datos del interesado. Escribí otro mensaje para que Sofía los registre.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-heading text-sm font-semibold">{interesado.nombre}</p>
            <p className="text-xs text-muted-foreground">
              {interesado.tipo_cliente === "empresa" ? "Empresa" : "Particular"}
            </p>
          </div>
          <NivelBadge nivel={interesado.nivel_interes} />
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-2">
            <Bike className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Modelo:</span>
            <span className="ml-auto text-right font-medium">{interesado.modelo_interes || "A definir"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Presupuesto:</span>
            <span className="ml-auto font-medium">{pesos(interesado.presupuesto)}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarRange className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Plazo:</span>
            <span className="ml-auto font-medium">
              {interesado.plazo_meses ? `${interesado.plazo_meses} cuotas` : "—"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Etapa:</span>
            <span className="ml-auto"><EtapaBadge etapa={interesado.etapa} /></span>
          </div>
          {interesado.vendedor_nombre && (
            <div className="flex items-center gap-2">
              <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Vendedor:</span>
              <span className="ml-auto font-medium">{interesado.vendedor_nombre}</span>
            </div>
          )}
        </dl>

        {interesado.resumen && (
          <div className="mt-4 rounded-lg bg-muted/60 p-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Resumen para el vendedor</p>
            <p className="mt-1 text-sm leading-relaxed">{interesado.resumen}</p>
          </div>
        )}
      </div>

      <Link
        to="/conversaciones"
        search={{ interesado: interesado.id }}
        className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
      >
        <History className="h-4 w-4" /> Ver todas sus conversaciones
      </Link>

      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Derivar a un vendedor</p>
        <Select value={vendedor} onValueChange={setVendedor}>
          <SelectTrigger><SelectValue placeholder="Elegí un vendedor" /></SelectTrigger>
          <SelectContent>
            {vendedores.map((v) => (
              <SelectItem key={v.id} value={v.id}>{v.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          className="mt-3 w-full gap-2"
          disabled={!vendedor || mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
          Derivar interesado
        </Button>
      </div>
    </div>
  );
}