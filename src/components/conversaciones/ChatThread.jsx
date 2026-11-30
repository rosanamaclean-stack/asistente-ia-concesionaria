import { hora } from "@/lib/formato";

export default function ChatThread({ mensajes }) {
  return (
    <div className="space-y-3">
      {mensajes.map((m) => {
        const cliente = m.autor === "cliente";
        return (
          <div key={m.id} className={`flex ${cliente ? "justify-start" : "justify-end"}`}>
            <div className={`max-w-[85%] sm:max-w-[75%] ${cliente ? "" : "text-right"}`}>
              <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                {cliente ? "Cliente" : m.autor === "ia" ? "Sofía · IA" : "Vendedor"} · {hora(m.fecha)}
              </p>
              <div
                className={`inline-block whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  cliente
                    ? "rounded-tl-sm bg-muted text-foreground"
                    : m.autor === "ia"
                      ? "rounded-tr-sm bg-primary text-primary-foreground"
                      : "rounded-tr-sm bg-accent text-accent-foreground"
                }`}
              >
                {m.contenido}
              </div>
              {m.autor === "ia" && m.espera_segundos != null && (
                <p className="mt-1 text-[11px] text-muted-foreground">Respondido en {m.espera_segundos}s</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}