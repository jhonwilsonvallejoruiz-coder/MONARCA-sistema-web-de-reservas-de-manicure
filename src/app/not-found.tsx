import Link from "next/link";
import { ArrowLeft, CalendarDays, Sparkles } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-beige">
      <div className="container-monarca flex items-center justify-between py-5">
        <Link href="/" aria-label="Ir al inicio">
          <Logo />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink/50 transition hover:text-petrol"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Inicio
        </Link>
      </div>

      <div className="container-monarca flex flex-1 items-center justify-center py-16">
        <div className="max-w-lg text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-petrol/10 text-petrol">
            <Sparkles className="h-7 w-7" aria-hidden />
          </span>
          <p className="eyebrow mt-6 justify-center text-petrol">Error 404</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            Esta página no existe.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink/55">
            Puede que el enlace haya cambiado o que la página ya no esté
            disponible. Vuelve al inicio o consulta nuestros servicios.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/reservar" variant="primary">
              <CalendarDays className="h-4 w-4" aria-hidden />
              Reservar una cita
            </ButtonLink>
            <ButtonLink href="/servicios" variant="outline">
              Ver servicios
            </ButtonLink>
          </div>
        </div>
      </div>
    </main>
  );
}
