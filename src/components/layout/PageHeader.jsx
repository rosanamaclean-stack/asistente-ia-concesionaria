import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Underline } from "@/components/brand/Decor";

export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-[28px]">{title}</h1>
        <Underline className="mt-2 h-2.5 w-24 text-primary" />
        {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function NewChatButton() {
  return (
    <Button asChild className="gap-2">
      <Link to="/conversaciones">
        <Plus className="h-4 w-4" /> Nueva conversación
      </Link>
    </Button>
  );
}

export function SectionCard({ title, subtitle, children, action, className = "" }) {
  return (
    <section className={`rounded-xl border border-border bg-card p-5 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-sm font-semibold">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function VerTodoLink({ to, label = "Ver todo" }) {
  return (
    <Link to={to} className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
      {label} <ArrowRight className="h-3 w-3" />
    </Link>
  );
}

export { CanalBadge } from "@/components/common/Badges";