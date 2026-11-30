import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateInteresado } from "@/lib/server-fns";

export default function EditarInteresadoDialog({ lead, open, onOpenChange }) {
  const [form, setForm] = useState({
    nombre: lead?.nombre || "",
    telefono: lead?.telefono || "",
    modelo_interes: lead?.modelo_interes || "",
    presupuesto: lead?.presupuesto ?? "",
    plazo_meses: lead?.plazo_meses ?? "",
    nivel_interes: lead?.nivel_interes || "tibio",
    etapa: lead?.etapa || "nuevo",
    tipo_cliente: lead?.tipo_cliente || "particular",
    proximo_seguimiento: lead?.proximo_seguimiento || "",
    notas: lead?.notas || "",
  });
  const actualizar = useServerFn(updateInteresado);
  const router = useRouter();
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const mutation = useMutation({
    mutationFn: () =>
      actualizar({
        data: {
          id: lead.id,
          nombre: form.nombre,
          telefono: form.telefono,
          modelo_interes: form.modelo_interes,
          presupuesto: form.presupuesto === "" ? undefined : Number(form.presupuesto),
          plazo_meses: form.plazo_meses === "" ? undefined : Number(form.plazo_meses),
          nivel_interes: form.nivel_interes,
          etapa: form.etapa,
          tipo_cliente: form.tipo_cliente,
          proximo_seguimiento: form.proximo_seguimiento || undefined,
          notas: form.notas,
        },
      }),
    onSuccess: async () => {
      toast.success("Interesado actualizado");
      onOpenChange(false);
      await router.invalidate();
    },
    onError: () => toast.error("No se pudo guardar. Probá de nuevo."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar interesado</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-sm">Nombre</Label>
            <Input value={form.nombre} onChange={set("nombre")} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Teléfono</Label>
            <Input value={form.telefono} onChange={set("telefono")} placeholder="11 5555-0000" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Modelo de interés</Label>
            <Input value={form.modelo_interes} onChange={set("modelo_interes")} placeholder="Ej: Wave 110 S" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Presupuesto</Label>
            <Input value={form.presupuesto} onChange={set("presupuesto")} inputMode="numeric" placeholder="1900000" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Plazo (meses)</Label>
            <Input value={form.plazo_meses} onChange={set("plazo_meses")} inputMode="numeric" placeholder="12" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Nivel de interés</Label>
            <Select value={form.nivel_interes} onValueChange={(v) => setForm((f) => ({ ...f, nivel_interes: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="frio">Interés bajo</SelectItem>
                <SelectItem value="tibio">Interés medio</SelectItem>
                <SelectItem value="caliente">Interés alto</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Etapa</Label>
            <Select value={form.etapa} onValueChange={(v) => setForm((f) => ({ ...f, etapa: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nuevo">Nuevo</SelectItem>
                <SelectItem value="calificado">Calificado</SelectItem>
                <SelectItem value="derivado">Derivado</SelectItem>
                <SelectItem value="negociacion">Negociación</SelectItem>
                <SelectItem value="ganado">Ganado</SelectItem>
                <SelectItem value="perdido">Perdido</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Tipo de cliente</Label>
            <Select value={form.tipo_cliente} onValueChange={(v) => setForm((f) => ({ ...f, tipo_cliente: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="particular">Particular</SelectItem>
                <SelectItem value="empresa">Empresa</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Próximo seguimiento</Label>
            <Input type="date" value={form.proximo_seguimiento} onChange={set("proximo_seguimiento")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-sm">Notas</Label>
            <Textarea value={form.notas} onChange={set("notas")} rows={2} placeholder="Ej: pidió que lo llamen después de las 18" />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="gap-2">
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}