import { cn } from "@/lib/utils";

export default function KpiCard({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5 shadow-sm", accent && "border-primary/60 bg-primary/10")}>
      <div className="flex items-start justify-between">
        <p className={cn("text-xs font-medium uppercase tracking-wide", accent ? "text-primary" : "text-muted-foreground")}>
          {label}
        </p>
        {Icon && (
          <span className={cn("rounded-md p-1.5", accent ? "bg-primary/15" : "bg-muted")}>
            <Icon className={cn("h-4 w-4", accent ? "text-primary" : "text-muted-foreground")} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-4xl font-bold leading-none tracking-wide">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}