import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, MessagesSquare, Users, Bike, UserCog, LogOut, Menu, X, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

const NAV = [
  { label: "Panel", to: "/", icon: LayoutDashboard, exact: true },
  { label: "Conversaciones", to: "/conversaciones", icon: MessagesSquare },
  { label: "WhatsApp", to: "/whatsapp", icon: MessageCircle },
  { label: "Interesados", to: "/interesados", icon: Users },
  { label: "Catálogo", to: "/catalogo", icon: Bike },
  { label: "Equipo", to: "/equipo", icon: UserCog },
];

export default function AppShell({ children, acceso }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const esAdmin = !!acceso?.esAdmin;
  const rolTexto = esAdmin ? "Administrador" : acceso?.rol === "vendedor" ? "Vendedor" : "Sin ficha en Equipo";

  const nav = (
    <nav className="flex-1 space-y-1 px-3">
      {NAV.filter((item) => item.to !== "/equipo" || esAdmin).map((item) => {
        const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
            }`}
          >
            <item.icon className={`h-[18px] w-[18px] ${active ? "text-accent" : ""}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar lg:flex">
        <div className="px-6 pb-6 pt-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent">
              <Bike className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <p className="font-heading text-sm font-semibold leading-tight text-sidebar-foreground">Motos del Sur</p>
              <p className="text-[11px] text-sidebar-foreground/50">Recepción IA</p>
            </div>
          </div>
        </div>
        {nav}
        <div className="border-t border-sidebar-border p-3">
          <div className="mb-2 px-3 py-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.full_name || "Equipo comercial"}</p>
            <p className="truncate text-[11px] text-sidebar-foreground/50">{user?.email || ""}</p>
            <p className="mt-1 inline-flex rounded-full bg-sidebar-accent px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-sidebar-foreground/70">
              {rolTexto}
            </p>
          </div>
          <button
            onClick={async () => { await logout(); navigate({ to: "/login" }); }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <Bike className="h-4 w-4 text-accent-foreground" />
          </div>
          <span className="font-heading text-sm font-semibold">Motos del Sur</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setOpen((v) => !v)} aria-label="Menú">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </header>
      {open && (
        <div className="fixed inset-0 top-[57px] z-20 bg-sidebar p-4 lg:hidden">
          {nav}
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">{children}</div>
      </main>
    </div>
  );
}