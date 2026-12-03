"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Menu, Phone, X } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { PUBLIC_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({
  businessName,
  tagline,
  phone,
}: {
  businessName: string;
  tagline: string;
  phone: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-beige/85 backdrop-blur-xl">
      <div className="container-monarca flex h-20 items-center justify-between gap-4">
        <Link href="/" aria-label={`${businessName} — inicio`}>
          <Logo subtitle={tagline || "Manicure & Pedicure"} />
        </Link>

        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Navegación principal"
        >
          {PUBLIC_NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative py-2 text-sm tracking-wide transition-colors",
                  active ? "text-petrol" : "text-ink/70 hover:text-ink",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-px origin-left bg-petrol transition-transform duration-300",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                  aria-hidden
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {phone ? (
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-xs text-ink/60 transition-colors hover:text-petrol xl:flex"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              {phone}
            </a>
          ) : null}

          <ButtonLink
            href="/reservar"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <CalendarDays className="h-4 w-4" aria-hidden />
            Agendar cita
          </ButtonLink>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-white/50 text-ink transition-colors hover:border-petrol/40 hover:text-petrol lg:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className={cn(
            "absolute inset-0 h-full w-full cursor-default bg-ink/60 backdrop-blur-sm transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
        />

        <div
          id="mobile-navigation"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className={cn(
            "absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-beige shadow-soft transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex h-20 items-center justify-between border-b border-ink/10 px-5">
            <Logo subtitle={tagline || "Manicure & Pedicure"} />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-petrol/40 hover:text-petrol"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <nav
            className="flex flex-1 flex-col gap-1 px-5 py-8"
            aria-label="Navegación móvil"
          >
            {PUBLIC_NAV.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-4 font-display text-2xl transition-colors",
                  isActivePath(pathname, item.href)
                    ? "bg-petrol/10 text-petrol"
                    : "text-ink hover:bg-white/60",
                )}
                style={{ transitionDelay: open ? `${index * 30}ms` : "0ms" }}
              >
                {item.label}
                <span className="text-xs tracking-[0.3em] text-ink/30">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="space-y-4 border-t border-ink/10 px-5 py-6">
            <ButtonLink href="/reservar" fullWidth onClick={() => setOpen(false)}>
              <CalendarDays className="h-4 w-4" aria-hidden />
              Agendar mi cita
            </ButtonLink>
            {phone ? (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center justify-center gap-2 text-xs text-ink/60"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden />
                {phone}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
