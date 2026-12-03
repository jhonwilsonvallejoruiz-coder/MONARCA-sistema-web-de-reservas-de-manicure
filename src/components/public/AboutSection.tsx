import Image from "next/image";
import { Clock, Heart, ShieldCheck, Sparkles } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

const values = [
  {
    icon: Sparkles,
    title: "Detalle artesanal",
    description:
      "Cada acabado se trabaja con precisión para que el resultado se sienta tan bien como se ve.",
  },
  {
    icon: ShieldCheck,
    title: "Higiene y cuidado",
    description:
      "Herramientas y espacios preparados con protocolos de limpieza en cada servicio.",
  },
  {
    icon: Heart,
    title: "Atención cercana",
    description:
      "Escuchamos lo que buscas para crear una experiencia cómoda y a tu medida.",
  },
  {
    icon: Clock,
    title: "Tiempo para ti",
    description:
      "Reservas organizadas para que disfrutes tu cita sin afanes ni esperas innecesarias.",
  },
] as const;

export function AboutSection() {
  return (
    <section id="nosotros" className="bg-petrol-deep py-20 text-beige sm:py-24">
      <div className="container-monarca grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="relative order-2 lg:order-1">
          <div
            className="absolute -inset-3 rounded-[2rem] border border-aqua/20"
            aria-hidden
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/10">
            <Image
              src="/images/about.svg"
              alt="Detalle artístico del universo Monarca"
              fill
              unoptimized
              sizes="(max-width: 1024px) 90vw, 40vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-petrol-deep/50 via-transparent to-transparent" />
          </div>
          <div className="absolute -right-3 bottom-6 rounded-2xl border border-white/15 bg-petrol-deep/85 px-5 py-4 backdrop-blur sm:-right-5">
            <p className="text-[0.6rem] uppercase tracking-[0.28em] text-aqua">
              Nuestra promesa
            </p>
            <p className="mt-1 font-display text-lg">
              Sentirte en calma
            </p>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            tone="light"
            eyebrow="Nuestra esencia"
            title="Un ritual de calma, color y cuidado."
            description="Monarca nace de la idea de convertir el cuidado de manos y pies en un momento propio. Un lugar donde la estética se encuentra con el bienestar y cada clienta se siente acompañada."
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {values.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <value.icon className="h-5 w-5 text-aqua" aria-hidden />
                <p className="mt-3 font-display text-lg text-beige">
                  {value.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-beige/60">
                  {value.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <ButtonLink href="/nosotros" variant="light">
              Conoce más sobre Monarca
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
