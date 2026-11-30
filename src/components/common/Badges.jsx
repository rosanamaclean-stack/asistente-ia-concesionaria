import { Badge } from "@/components/ui/badge";

const CANAL = {
  whatsapp: { label: "WhatsApp", clase: "bg-chart-3/15 text-chart-3" },
  instagram: { label: "Instagram", clase: "bg-chart-4/15 text-chart-4" },
  facebook: { label: "Facebook", clase: "bg-chart-2/15 text-chart-2" },
};

const ETAPA = {
  nuevo: { label: "Nuevo", clase: "bg-blue-500/10 text-blue-600" },
  calificado: { label: "Calificado", clase: "bg-purple-500/10 text-purple-600" },
  derivado: { label: "Derivado", clase: "bg-amber-500/15 text-amber-700" },
  negociacion: { label: "Negociación", clase: "bg-pink-500/10 text-pink-600" },
  ganado: { label: "Ganado", clase: "bg-emerald-500/10 text-emerald-600" },
  perdido: { label: "Perdido", clase: "bg-muted text-muted-foreground" },
};

const NIVEL = {
  frio: { label: "Interés bajo", clase: "bg-muted text-muted-foreground" },
  tibio: { label: "Interés medio", clase: "bg-amber-500/15 text-amber-700" },
  caliente: { label: "Interés alto", clase: "bg-destructive/10 text-destructive" },
};

const ESTADO = {
  abierta: { label: "Abierta", clase: "bg-blue-500/10 text-blue-600" },
  esperando: { label: "Esperando", clase: "bg-amber-500/15 text-amber-700" },
  derivada: { label: "Derivada", clase: "bg-purple-500/10 text-purple-600" },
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