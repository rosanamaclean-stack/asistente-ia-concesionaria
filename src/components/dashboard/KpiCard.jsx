import { cn } from "@/lib/utils";

export default function KpiCard({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5 shadow-sm", accent && "bg-primary text-primary-foreground border-primary")}>
      <div className="flex items-start justify-between">
        <p className={cn("text-xs font-medium uppercase tracking-wide", accent ? "text-primary-foreground/60" : "text-muted-foreground")}>
          {label}
        </p>
        {Icon && (
          <span className={cn("rounded-md p-1.5", accent ? "bg-primary-foreground/10" : "bg-muted")}>
            <Icon className={cn("h-4 w-4", accent ? "text-accent" : "text-foreground/70")} />
          </span>
        )}
      </div>
      <p className="mt-3 font-heading text-3xl font-semibold leading-none">{value}</p>
      {hint && (
        <p className={cn("mt-2 text-xs", accent ? "text-primary-foreground/60" : "text-muted-foreground")}>{hint}</p>
      )}
    </div>
  );
}