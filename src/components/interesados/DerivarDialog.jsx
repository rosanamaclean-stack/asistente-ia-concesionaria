import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { derivarInteresado } from "@/lib/server-fns";

export default function DerivarDialog({ lead, vendedores, open, onOpenChange }) {
  const [vendedor, setVendedor] = useState("");
  const derivar = useServerFn(derivarInteresado);
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => derivar({ data: { id: lead.id, vendedor_id: vendedor } }),
    onSuccess: async () => {
      toast.success(`Derivado a ${vendedores.find((v) => v.id === vendedor)?.nombre || "un vendedor"}`);
      onOpenChange(false);
      setVendedor("");
      await router.invalidate();
    },
    onError: (error) => toast.error(error?.message || "No se pudo derivar. Probá de nuevo."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Derivar a un vendedor</DialogTitle>
          <DialogDescription>
            {lead?.nombre} pasa a la etapa Derivado con el resumen del chat.
          </DialogDescription>
        </DialogHeader>

        {lead?.resumen && (
          <div className="rounded-lg bg-muted/60 p-3 text-sm leading-relaxed">{lead.resumen}</div>
        )}

        <Select value={vendedor} onValueChange={setVendedor}>
          <SelectTrigger><SelectValue placeholder="Elegí un vendedor" /></SelectTrigger>
          <SelectContent>
            {vendedores.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.nombre}{v.especialidad ? ` · ${v.especialidad}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DialogFooter>
          <Button disabled={!vendedor || mutation.isPending} onClick={() => mutation.mutate()} className="gap-2">
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
            Derivar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}