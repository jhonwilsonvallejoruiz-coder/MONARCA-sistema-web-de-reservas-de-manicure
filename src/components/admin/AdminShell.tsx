"use client";

import {
  CalendarDays,
  Clock3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Settings,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Panel", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Citas", href: "/admin/appointments", icon: CalendarDays },
  { label: "Servicios", href: "/admin/services", icon: Scissors },
  { label: "Clientes", href: "/admin/clients", icon: Users },
  { label: "Disponibilidad", href: "/admin/availability", icon: Clock3 },
  { label: "Configuración", href: "/admin/settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  user,
  businessName,
  children,
}: {
  user: { name: string; email: string; role: string };
  businessName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const current = NAV.find((item) => isActive(pathname, item.href));

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-6">
        <Link href="/admin/dashboard" onClick={() => setOpen(false)}>
          <Logo tone="light" subtitle="Panel administrativo" />
        </Link>
        <p className="mt-3 text-[0.65rem] uppercase tracking-[0.18em] text-beige/40">
          {businessName}
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Administración">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition",
                active
                  ? "bg-beige/10 text-beige"
                  : "text-beige/60 hover:bg-white/5 hover:text-beige",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 px-4 py-5">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl px-2 py-2 text-xs text-beige/55 transition hover:text-beige"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          Ver sitio público
        </Link>
        <div className="rounded-2xl bg-white/5 px-3 py-3">
          <p className="truncate text-sm font-medium text-beige">{user.name}</p>
          <p className="truncate text-[0.68rem] text-beige/45">{user.email}</p>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="mt-3 inline-flex items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-terracotta transition hover:text-[#e08a52] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            {loggingOut ? "Saliendo…" : "Cerrar sesión"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-beige/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink text-beige lg:block">
        {sidebarContent}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-ink text-beige shadow-soft">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-beige"
              aria-label="Cerrar menú"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
            {sidebarContent}
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink/10 bg-beige/80 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink lg:hidden"
                aria-label="Abrir menú"
              >
                <Menu className="h-4 w-4" aria-hidden />
              </button>
              <div>
                <p className="text-[0.62rem] uppercase tracking-[0.2em] text-ink/40">
                  Administración
                </p>
                <p className="font-display text-lg leading-tight text-ink">
                  {current?.label ?? "Panel"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-xs font-medium text-ink/70 transition hover:border-petrol hover:text-petrol sm:inline-flex"
              >
                Ver sitio
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <div className="flex h-10 items-center justify-center rounded-full bg-petrol px-4 text-xs font-medium uppercase tracking-[0.16em] text-beige">
                {user.name.slice(0, 1)}
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
