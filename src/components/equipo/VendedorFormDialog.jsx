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
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveVendedor } from "@/lib/server-fns";

export default function VendedorFormDialog({ vendedor, open, onOpenChange }) {
  const [form, setForm] = useState({
    nombre: vendedor?.nombre || "",
    email: vendedor?.email || "",
    telefono: vendedor?.telefono || "",
    especialidad: vendedor?.especialidad || "",
    rol: vendedor?.rol || "vendedor",
    activo: vendedor?.activo ?? true,
  });
  const guardar = useServerFn(saveVendedor);
  const router = useRouter();
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const mutation = useMutation({
    mutationFn: () => guardar({ data: { id: vendedor?.id, ...form, nombre: form.nombre.trim() } }),
    onSuccess: async () => {
      toast.success(vendedor ? "Vendedor actualizado" : "Vendedor agregado");
      onOpenChange(false);
      await router.invalidate();
    },
    onError: (error) => toast.error(error?.message || "No se pudo guardar. Probá de nuevo."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{vendedor ? "Editar vendedor" : "Agregar vendedor"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="mb-1.5 block text-sm">Nombre</Label>
            <Input value={form.nombre} onChange={set("nombre")} placeholder="Sofía Aguirre" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Usuario (email de acceso)</Label>
            <Input value={form.email} onChange={set("email")} placeholder="sofia@motosdelsur.com.ar" />
            <p className="mt-1 text-xs text-muted-foreground">
              El mismo email con el que la persona inicia sesión en la app.
            </p>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Rol en la app</Label>
            <Select value={form.rol} onValueChange={(v) => setForm((f) => ({ ...f, rol: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="vendedor">Vendedor · ve sólo lo que se le deriva</SelectItem>
                <SelectItem value="administrador">Administrador · ve todo y gestiona el equipo</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Teléfono</Label>
            <Input value={form.telefono} onChange={set("telefono")} placeholder="11 5555-1201" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Especialidad</Label>
            <Input value={form.especialidad} onChange={set("especialidad")} placeholder="Calle y scooters" />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
            <div>
              <p className="text-sm font-medium">Activo</p>
              <p className="text-xs text-muted-foreground">Puede recibir interesados derivados</p>
            </div>
            <Switch checked={form.activo} onCheckedChange={(v) => setForm((f) => ({ ...f, activo: v }))} />
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !form.nombre.trim() || !form.email.trim()}
            className="gap-2"
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}