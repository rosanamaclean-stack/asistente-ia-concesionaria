import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { CanalBadge, EstadoBadge } from "@/components/common/Badges";
import ChatThread from "@/components/conversaciones/ChatThread";
import ChatComposer from "@/components/conversaciones/ChatComposer";
import LeadSidebar from "@/components/conversaciones/LeadSidebar";
import { getConversacion, enviarMensaje } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/conversaciones/$conversacionId")({
  ssr: false,
  loader: async ({ params }) => {
    const data = await getConversacion({ data: { id: params.conversacionId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.conversacion?.contacto_nombre || "Conversación"} · Recepción IA` }] }),
  component: ConversacionDetalle,
});

function ConversacionDetalle() {
  const { conversacion, mensajes, interesado, vendedores } = Route.useLoaderData();
  const enviar = useServerFn(enviarMensaje);
  const router = useRouter();
  const fin = useRef(null);

  const mutation = useMutation({
    mutationFn: (texto) => enviar({ data: { conversacion_id: conversacion.id, texto } }),
    onSuccess: () => router.invalidate(),
  });

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" });
  }, [mensajes.length, mutation.isPending]);

  return (
    <div>
      <Link to="/conversaciones" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Conversaciones
      </Link>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <div>
                <p className="font-heading text-sm font-semibold">{conversacion.contacto_nombre || "Contacto sin nombre"}</p>
                <p className="text-xs text-muted-foreground">Conversación por {conversacion.canal}</p>
              </div>
              <div className="flex items-center gap-2">
                <CanalBadge canal={conversacion.canal} />
                <EstadoBadge estado={conversacion.estado} />
              </div>
            </div>

            <div className="max-h-[52vh] min-h-[280px] overflow-y-auto bg-background/40 px-4 py-4 sm:px-5">
              <ChatThread mensajes={mensajes} />
              <div ref={fin} />
            </div>

            <ChatComposer onSend={(texto) => mutation.mutate(texto)} pendiente={mutation.isPending} />
          </div>
        </div>

        <div>
          <LeadSidebar interesado={interesado} vendedores={vendedores} />
        </div>
      </div>
    </div>
  );
}