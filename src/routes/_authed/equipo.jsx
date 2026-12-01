import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Mail, Phone, Plus, UserCog } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import VendedorFormDialog from "@/components/equipo/VendedorFormDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMiAcceso, listVendedores } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/equipo")({
  ssr: false,
  loader: async () => {
    const acceso = await getMiAcceso();
    if (!acceso.esAdmin) throw redirect({ to: "/" });
    return listVendedores();
  },
  head: () => ({ meta: [{ title: "Equipo · Recepción IA" }] }),
  component: EquipoPage,
});

function EquipoPage() {
  const vendedores = Route.useLoaderData();
  const [nuevo, setNuevo] = useState(false);
  const [editar, setEditar] = useState(null);

  return (
    <div>
      <PageHeader
        title="Equipo de ventas"
        subtitle="Los interesados listos para comprar se derivan a estas personas."
        action={
          <Button className="gap-2" onClick={() => setNuevo(true)}>
            <Plus className="h-4 w-4" /> Agregar vendedor
          </Button>
        }
      />

      <div className="mb-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        El rol se asigna por email: con rol Administrador la persona ve todas las conversaciones e interesados y gestiona
        el equipo; con rol Vendedor ve únicamente los interesados y chats que se le derivan.
      </div>

      {vendedores.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <UserCog className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-heading text-sm font-semibold">Todavía no hay vendedores</p>
          <p className="mt-1 text-sm text-muted-foreground">Agregá al equipo para poder derivar interesados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {vendedores.map((v) => (
            <div key={v.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-heading text-sm font-semibold uppercase">
                    {v.nombre.slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-heading text-sm font-semibold leading-tight">{v.nombre}</p>
                    <p className="text-xs text-muted-foreground">{v.especialidad || "Ventas"}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge
                    variant="outline"
                    className={`border-0 ${
                      v.rol === "administrador"
                        ? "bg-violet-500/10 text-violet-600"
                        : "bg-sky-500/10 text-sky-600"
                    }`}
                  >
                    {v.rol === "administrador" ? "Administrador" : "Vendedor"}
                  </Badge>
                  <Badge variant="outline" className={`border-0 ${v.activo ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
                    {v.activo ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {v.email || "Sin email de acceso"}
                </p>
                {v.telefono && <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {v.telefono}</p>}
              </div>

              <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => setEditar(v)}>
                Editar
              </Button>
            </div>
          ))}
        </div>
      )}

      {nuevo && <VendedorFormDialog open={nuevo} onOpenChange={setNuevo} />}
      {editar && <VendedorFormDialog vendedor={editar} open={!!editar} onOpenChange={(v) => !v && setEditar(null)} />}
    </div>
  );
}