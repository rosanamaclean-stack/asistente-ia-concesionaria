import { Badge } from "@/components/ui/badge";

const CANAL = {
  whatsapp: { label: "WhatsApp", clase: "bg-primary/15 text-primary" },
  instagram: { label: "Instagram", clase: "bg-secondary text-foreground" },
  facebook: { label: "Facebook", clase: "bg-muted text-muted-foreground" },
};

const ETAPA = {
  nuevo: { label: "Nuevo", clase: "bg-muted text-muted-foreground" },
  calificado: { label: "Calificado", clase: "bg-secondary text-foreground" },
  derivado: { label: "Derivado", clase: "bg-primary/15 text-primary" },
  negociacion: { label: "Negociación", clase: "bg-primary/25 text-primary" },
  ganado: { label: "Ganado", clase: "bg-primary text-primary-foreground" },
  perdido: { label: "Perdido", clase: "bg-muted text-muted-foreground" },
};

const NIVEL = {
  frio: { label: "Interés bajo", clase: "bg-muted text-muted-foreground" },
  tibio: { label: "Interés medio", clase: "bg-secondary text-foreground" },
  caliente: { label: "Interés alto", clase: "bg-primary text-primary-foreground" },
};

const ESTADO = {
  abierta: { label: "Abierta", clase: "bg-primary/15 text-primary" },
  esperando: { label: "Esperando", clase: "bg-secondary text-foreground" },
  derivada: { label: "Derivada", clase: "bg-primary text-primary-foreground" },
  cerrada: { label: "Cerrada", clase: "bg-muted text-muted-foreground" },
};

function Simple({ mapa, valor }) {
  const item = mapa[valor];
  if (!item) return null;
  return <Badge variant="outline" className={`border-0 ${item.clase}`}>{item.label}</Badge>;
}

export const CanalBadge = ({ canal }) => <Simple mapa={CANAL} valor={canal} />;
export const EtapaBadge = ({ etapa }) => <Simple mapa={ETAPA} valor={etapa} />;
export const NivelBadge = ({ nivel }) => <Simple mapa={NIVEL} valor={nivel} />;
export const EstadoBadge = ({ estado }) => <Simple mapa={ESTADO} valor={estado} />;