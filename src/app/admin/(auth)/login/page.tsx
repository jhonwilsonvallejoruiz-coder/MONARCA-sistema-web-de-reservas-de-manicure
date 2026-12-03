import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarCheck2, ShieldCheck, Sparkles } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acceso administrativo",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const requestedNext = Array.isArray(params.next)
    ? params.next[0]
    : params.next;
  const next =
    requestedNext &&
    requestedNext.startsWith("/admin") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : "/admin/dashboard";

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink px-10 py-12 text-beige lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-arch opacity-80" aria-hidden />
        <div
          className="absolute -right-28 -top-28 h-72 w-72 rounded-full border border-terracotta/25"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 left-16 h-56 w-56 rounded-full border border-aqua/20"
          aria-hidden
        />

        <div className="relative">
          <Logo tone="light" />
        </div>

        <div className="relative max-w-md space-y-5">
          <p className="eyebrow text-terracotta">Monarca · Administración</p>
          <h2 className="font-display text-4xl leading-[1.1]">
            El detalle que cuidamos también vive detrás de cada cita.
          </h2>
          <p className="text-sm leading-relaxed text-beige/60">
            Gestiona reservas, servicios, horarios y clientes desde un solo
            lugar, con una experiencia clara y sin complicaciones.
          </p>

          <div className="grid gap-3 pt-2 text-sm">
            <div className="flex items-center gap-3 text-beige/75">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <CalendarCheck2 className="h-4 w-4" aria-hidden />
              </span>
              Citas ordenadas y confirmadas en tiempo real.
            </div>
            <div className="flex items-center gap-3 text-beige/75">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <ShieldCheck className="h-4 w-4" aria-hidden />
              </span>
              Acceso privado para el equipo autorizado.
            </div>
            <div className="flex items-center gap-3 text-beige/75">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              Una operación tan cuidada como tus uñas.
            </div>
          </div>
        </div>

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-beige/50 transition hover:text-beige"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Volver al sitio
          </Link>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <Logo />
          </div>

          <LoginForm next={next} />

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink/40 transition hover:text-petrol lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Volver al sitio
          </Link>
        </div>
      </section>
    </main>
  );
}
