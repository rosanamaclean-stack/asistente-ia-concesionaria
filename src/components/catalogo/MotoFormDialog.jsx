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
import { createMoto, updateMoto } from "@/lib/server-fns";

const TIPOS = ["Calle", "Trabajo", "Scooter", "Enduro", "Deportiva"];

export default function MotoFormDialog({ moto, open, onOpenChange }) {
  const [form, setForm] = useState({
    marca: moto?.marca || "",
    modelo: moto?.modelo || "",
    anio: moto?.anio ?? new Date().getFullYear(),
    tipo: moto?.tipo || "Calle",
    cilindrada: moto?.cilindrada ?? "",
    precio: moto?.precio ?? "",
    cuotas: moto?.cuotas ?? "",
    anticipo: moto?.anticipo ?? "",
    cuota_mensual: moto?.cuota_mensual ?? "",
    stock: moto?.stock ?? 0,
    colores: (moto?.colores || []).join(", "),
    descripcion: moto?.descripcion || "",
  });
  const crear = useServerFn(createMoto);
  const actualizar = useServerFn(updateMoto);
  const router = useRouter();
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const num = (v) => (v === "" || v === null ? undefined : Number(v));

  const mutation = useMutation({
    mutationFn: () => {
      const data = {
        marca: form.marca.trim(),
        modelo: form.modelo.trim(),
        anio: num(form.anio),
        tipo: form.tipo,
        cilindrada: num(form.cilindrada),
        precio: num(form.precio) || 0,
        cuotas: num(form.cuotas),
        anticipo: num(form.anticipo),
        cuota_mensual: num(form.cuota_mensual),
        stock: num(form.stock) || 0,
        colores: form.colores.split(",").map((c) => c.trim()).filter(Boolean),
        descripcion: form.descripcion.trim(),
      };
      return moto ? actualizar({ data: { id: moto.id, ...data } }) : crear({ data });
    },
    onSuccess: async () => {
      toast.success(moto ? "Modelo actualizado" : "Modelo agregado al catálogo");
      onOpenChange(false);
      await router.invalidate();
    },
    onError: () => toast.error("No se pudo guardar el modelo. Probá de nuevo."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{moto ? "Editar modelo" : "Agregar modelo"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5 block text-sm">Marca</Label>
            <Input value={form.marca} onChange={set("marca")} placeholder="Honda" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Modelo</Label>
            <Input value={form.modelo} onChange={set("modelo")} placeholder="Wave 110 S" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Tipo</Label>
            <Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIPOS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Cilindrada (cc)</Label>
            <Input value={form.cilindrada} onChange={set("cilindrada")} inputMode="numeric" placeholder="110" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Precio</Label>
            <Input value={form.precio} onChange={set("precio")} inputMode="numeric" placeholder="1899000" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Stock</Label>
            <Input value={form.stock} onChange={set("stock")} inputMode="numeric" placeholder="10" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Cuotas</Label>
            <Input value={form.cuotas} onChange={set("cuotas")} inputMode="numeric" placeholder="12" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Cuota mensual</Label>
            <Input value={form.cuota_mensual} onChange={set("cuota_mensual")} inputMode="numeric" placeholder="149000" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Anticipo</Label>
            <Input value={form.anticipo} onChange={set("anticipo")} inputMode="numeric" placeholder="300000" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Año</Label>
            <Input value={form.anio} onChange={set("anio")} inputMode="numeric" />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-sm">Colores (separados por coma)</Label>
            <Input value={form.colores} onChange={set("colores")} placeholder="Rojo, Negro, Blanco" />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-sm">Descripción</Label>
            <Textarea value={form.descripcion} onChange={set("descripcion")} rows={2} placeholder="Detalles que la IA puede usar para responder" />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.marca.trim() || !form.modelo.trim()} className="gap-2">
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {moto ? "Guardar cambios" : "Agregar modelo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}