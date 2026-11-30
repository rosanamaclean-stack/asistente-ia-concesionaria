import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { crearConversacion } from "@/lib/server-fns";

const CANALES = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
];

export default function NuevaConversacionDialog({ trigger }) {
  const [open, setOpen] = useState(false);
  const [canal, setCanal] = useState("whatsapp");
  const [nombre, setNombre] = useState("");
  const [texto, setTexto] = useState("");
  const crear = useServerFn(crearConversacion);
  const navigate = useNavigate();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => crear({ data: { canal, contacto_nombre: nombre.trim(), texto: texto.trim() } }),
    onSuccess: async (res) => {
      setOpen(false);
      setNombre("");
      setTexto("");
      await router.invalidate();
      navigate({ to: "/conversaciones/$conversacionId", params: { conversacionId: res.id } });
    },
    onError: () => toast.error("No se pudo enviar la consulta. Probá de nuevo."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Nueva conversación
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Simular una consulta</DialogTitle>
          <DialogDescription>
            Cargá el mensaje como si lo escribiera un cliente. Sofía responde al instante con el catálogo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">Red social</Label>
            <div className="grid grid-cols-3 gap-2">
              {CANALES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCanal(c.id)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    canal === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="contacto" className="mb-1.5 block text-sm">Nombre del contacto</Label>
            <Input id="contacto" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Lucía Fernández" />
          </div>

          <div>
            <Label htmlFor="consulta" className="mb-1.5 block text-sm">Consulta</Label>
            <Textarea
              id="consulta"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={3}
              placeholder="Ej: Hola, cuánto está la Wave 110 en cuotas?"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !nombre.trim() || !texto.trim()}
            className="gap-2"
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mutation.isPending ? "Sofía está respondiendo…" : "Enviar consulta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}