import type { Metadata } from "next";
import Image from "next/image";
import { CalendarDays, Heart, Leaf, Sparkles } from "lucide-react";

import { CtaBand } from "@/components/public/CtaBand";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Conoce la filosofía de Monarca: cuidado, calma y detalle en cada experiencia de manicure y pedicure.",
};

const commitments = [
  {
    icon: Heart,
    title: "Escuchamos primero",
    description:
      "Cada cita comienza entendiendo lo que buscas: tu estilo, tu rutina y la ocasión.",
  },
  {
    icon: Leaf,
    title: "Cuidado consciente",
    description:
      "Elegimos productos y procesos que respetan la salud de tus uñas y tu piel.",
  },
  {
    icon: Sparkles,
    title: "Detalle que se nota",
    description:
      "Del limado al acabado final, cuidamos cada paso para un resultado impecable.",
  },
];

const steps = [
  {
    number: "01",
    title: "Elige tu servicio",
    description: "Explora el menú y selecciona el ritual que quieres vivir.",
  },
  {
    number: "02",
    title: "Encuentra tu horario",
    description: "Consulta la disponibilidad real y elige el momento ideal.",
  },
  {
    number: "03",
    title: "Confirma tu cita",
    description: "Déjanos tus datos y recibe la confirmación de tu reserva.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-ink py-16 text-beige sm:py-20">
        <div className="container-monarca">
          <SectionHeading
            tone="light"
            eyebrow="Nosotros"
            title="La belleza también es una forma de cuidado."
            description="Monarca es un espacio creado para que te detengas, respires y te dediques ese tiempo que mereces. Manos y pies cuidados, pero sobre todo, una experiencia que se siente."
          />
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-monarca grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="relative">
            <div
              className="absolute -inset-3 rounded-[2rem] border border-petrol/15"
              aria-hidden
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-ink/10 shadow-soft">
              <Image
                src="/images/about.svg"
                alt="Universo visual de Monarca"
                fill
                unoptimized
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-8">
            <SectionHeading
              eyebrow="Nuestra filosofía"
              title="Menos prisa, más presencia."
              description="Creemos que el cuidado personal no es un lujo, sino un momento para reconectar contigo. Por eso cuidamos el ambiente, los tiempos y cada detalle de tu visita."
            />
            <div className="space-y-5">
              {commitments.map((commitment) => (
                <div key={commitment.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol/10 text-petrol">
                    <commitment.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-xl text-ink">
                      {commitment.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink/60">
                      {commitment.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <ButtonLink href="/reservar">
              <CalendarDays className="h-4 w-4" aria-hidden />
              Reserva tu experiencia
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="bg-white/50 py-20 sm:py-24">
        <div className="container-monarca">
          <SectionHeading
            align="center"
            eyebrow="Cómo funciona"
            title="Reservar es muy sencillo."
            description="Tres pasos para asegurar tu cita en Monarca."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-[1.75rem] border border-ink/10 bg-white/80 p-7 shadow-card"
              >
                <span className="font-display text-4xl text-terracotta/70">
                  {step.number}
                </span>
                <p className="mt-4 font-display text-2xl text-ink">
                  {step.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Dedícate ese momento."
        description="Tu cita de manicure o pedicure está a unos clics de distancia."
      />
    </>
  );
}
