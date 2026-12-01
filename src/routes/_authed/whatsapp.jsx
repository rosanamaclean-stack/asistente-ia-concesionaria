import { createFileRoute } from "@tanstack/react-router";
import PageHeader from "@/components/layout/PageHeader";
import CanalWhatsAppCard from "@/components/whatsapp/CanalWhatsAppCard";

export const Route = createFileRoute("/_authed/whatsapp")({
  ssr: false,
  head: () => ({ meta: [{ title: "WhatsApp · Recepción IA" }] }),
  component: WhatsAppPage,
});

function WhatsAppPage() {
  return (
    <div>
      <PageHeader
        title="WhatsApp"
        subtitle="Conectá el número del negocio para que las consultas reales entren a la app."
      />
      <CanalWhatsAppCard />
    </div>
  );
}