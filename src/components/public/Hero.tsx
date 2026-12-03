import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-beige">
      <div className="absolute inset-0 bg-grain opacity-90" aria-hidden />
      <div
        className="absolute -left-40 top-1/3 h-96 w-96 rounded-full border border-aqua/15"
        aria-hidden
      />
      <div
        className="absolute -left-24 top-1/3 h-72 w-72 rounded-full border border-aqua/10"
        aria-hidden
      />

      <div className="container-monarca relative grid gap-14 py-16 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:py-24">
        <div className="max-w-xl animate-fade-up">
          <p className="eyebrow text-aqua">
            <span className="h-px w-8 bg-aqua/60" aria-hidden />
            Manicure &amp; Pedicure
          </p>

          <h1 className="mt-6 font-display text-[3.6rem] leading-[0.9] text-beige sm:text-7xl lg:text-[5.4rem]">
            MONARCA
            <span className="mt-3 block font-display text-[1.85rem] italic leading-tight text-aqua sm:text-4xl">
              el arte de cuidar tus manos y pies
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-beige/65 sm:text-base">
            Un espacio íntimo donde cada detalle está pensado para que te
            sientas cuidada. Reserva tu cita de forma sencilla y disfruta de un
            ritual de belleza hecho a tu medida.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/reservar" variant="accent" size="lg">
              <CalendarDays className="h-4 w-4" aria-hidden />
              Agendar mi cita
            </ButtonLink>
            <Link
              href="/servicios"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/20 px-7 text-sm text-beige/80 transition-colors hover:border-aqua/50 hover:text-beige sm:h-14"
            >
              Ver servicios
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 border-t border-white/10 pt-7 text-xs text-beige/55 sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-aqua" aria-hidden />
              Atención personalizada
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-aqua" aria-hidden />
              Reserva en línea
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-aqua" aria-hidden />
              Detalle en cada cita
            </p>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-fade-in lg:max-w-none">
          <div
            className="absolute -inset-4 rounded-[14rem_14rem_2.5rem_2.5rem] border border-aqua/15"
            aria-hidden
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[13rem_13rem_2rem_2rem] border border-white/10 shadow-soft">
            <Image
              src="/images/hero.svg"
              alt="Composición artística de Monarca inspirada en el cuidado de manos y pies"
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
          </div>

          <div className="animate-float-slow absolute -bottom-5 left-3 rounded-2xl border border-white/15 bg-ink/80 px-5 py-4 shadow-soft backdrop-blur sm:-left-6">
            <p className="text-[0.62rem] uppercase tracking-[0.28em] text-aqua">
              Experiencia Monarca
            </p>
            <p className="mt-1 font-display text-xl text-beige">
              Belleza sin prisa
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
