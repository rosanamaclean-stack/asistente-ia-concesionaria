import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Bike } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import MotoCard from "@/components/catalogo/MotoCard";
import MotoFormDialog from "@/components/catalogo/MotoFormDialog";
import { Button } from "@/components/ui/button";
import { listMotos, deleteMoto } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/catalogo")({
  ssr: false,
  loader: () => listMotos(),
  head: () => ({ meta: [{ title: "Catálogo · Recepción IA" }] }),
  component: CatalogoPage,
});

function CatalogoPage() {
  const motos = Route.useLoaderData();
  const [nuevo, setNuevo] = useState(false);
  const [editar, setEditar] = useState(null);
  const eliminar = useServerFn(deleteMoto);
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (id) => eliminar({ data: { id } }),
    onSuccess: async () => {
      toast.success("Modelo eliminado");
      await router.invalidate();
    },
    onError: () => toast.error("No se pudo eliminar el modelo."),
  });

  return (
    <div>
      <PageHeader
        title="Catálogo"
        subtitle="La IA responde solo con esta información: precios, cuotas, colores y stock."
        action={
          <Button className="gap-2" onClick={() => setNuevo(true)}>
            <Plus className="h-4 w-4" /> Agregar modelo
          </Button>
        }
      />

      {motos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <Bike className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-heading text-sm font-semibold">El catálogo está vacío</p>
          <p className="mt-1 text-sm text-muted-foreground">Cargá el primer modelo para que Sofía pueda responder.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {motos.map((moto) => (
            <MotoCard
              key={moto.id}
              moto={moto}
              onEditar={setEditar}
              onEliminar={(m) => {
                if (confirm(`¿Eliminar ${m.marca} ${m.modelo} del catálogo?`)) mutation.mutate(m.id);
              }}
            />
          ))}
        </div>
      )}

      {nuevo && <MotoFormDialog open={nuevo} onOpenChange={setNuevo} />}
      {editar && <MotoFormDialog moto={editar} open={!!editar} onOpenChange={(v) => !v && setEditar(null)} />}
    </div>
  );
}