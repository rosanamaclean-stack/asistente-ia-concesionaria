import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ChatComposer({ onSend, pendiente }) {
  const [texto, setTexto] = useState("");

  const enviar = () => {
    const limpio = texto.trim();
    if (!limpio || pendiente) return;
    setTexto("");
    onSend(limpio);
  };

  return (
    <div className="border-t border-border bg-card p-3">
      <div className="flex items-end gap-2">
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              enviar();
            }
          }}
          rows={1}
          placeholder="Escribí como si fueras el cliente…"
          className="min-h-[44px] resize-none"
        />
        <Button onClick={enviar} disabled={pendiente || !texto.trim()} size="icon" className="h-11 w-11 shrink-0">
          {pendiente ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
      <p className="mt-2 px-1 text-[11px] text-muted-foreground">
        {pendiente ? "Sofía está buscando en el catálogo…" : "Enter para enviar · Shift + Enter para salto de línea"}
      </p>
    </div>
  );
}