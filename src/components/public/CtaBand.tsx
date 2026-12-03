import { ArrowRight, CalendarDays } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";

export function CtaBand({
  title = "Tu próxima cita empieza aquí.",
  description = "Elige tu servicio, encuentra el horario ideal y reserva en menos de un minuto.",
  ctaLabel = "Agendar mi cita",
  ctaHref = "/reservar",
}: {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="container-monarca">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-beige sm:px-12 sm:py-16">
          <div className="absolute inset-0 bg-arch opacity-90" aria-hidden />
          <div
            className="absolute -right-24 -top-24 h-64 w-64 rounded-full border border-terracotta/25"
            aria-hidden
          />
          <div
            className="absolute -bottom-20 right-16 h-40 w-40 rounded-full border border-aqua/20"
            aria-hidden
          />

          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="eyebrow text-terracotta">Reserva en línea</p>
              <h2 className="font-display text-3xl leading-tight sm:text-4xl">
                {title}
              </h2>
              <p className="text-sm leading-relaxed text-beige/60">
                {description}
              </p>
            </div>
            <ButtonLink href={ctaHref} variant="accent" size="lg">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
