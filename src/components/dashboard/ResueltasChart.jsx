export default function ResueltasChart({ resueltas, derivadas }) {
  const total = resueltas + derivadas || 1;
  const pct = Math.round((resueltas / total) * 100);
  return (
    <div>
      <div className="flex items-end gap-2">
        <span className="font-heading text-3xl font-semibold leading-none">{pct}%</span>
        <span className="pb-0.5 text-xs text-muted-foreground">resueltas por la IA</span>
      </div>
      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full">
        <div className="bg-chart-3" style={{ width: `${pct}%` }} />
        <div className="bg-chart-2" style={{ width: `${100 - pct}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-chart-3" /> Resueltas {resueltas}
        </span>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-chart-2" /> Derivadas {derivadas}
        </span>
      </div>
    </div>
  );
}