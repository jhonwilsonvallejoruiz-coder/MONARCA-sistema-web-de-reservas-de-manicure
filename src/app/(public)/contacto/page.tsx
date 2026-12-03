import type { Metadata } from "next";
import { Clock } from "lucide-react";

import { ContactSection } from "@/components/public/ContactSection";
import { CtaBand } from "@/components/public/CtaBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBusinessHours } from "@/features/settings/business";
import { getPublicSettings } from "@/features/settings/settings";
import { DAY_NAMES } from "@/lib/constants";
import { formatTimeLabel } from "@/lib/date";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Datos de contacto, horarios de atención y reservas de Monarca.",
};

export default async function ContactPage() {
  const [settings, hours] = await Promise.all([
    getPublicSettings(),
    getBusinessHours().catch(() => []),
  ]);

  const activeHours = hours.filter((hour) => hour.isActive);

  return (
    <>
      <section className="bg-ink py-16 text-beige sm:py-20">
        <div className="container-monarca">
          <SectionHeading
            tone="light"
            eyebrow="Contacto"
            title="Hablemos de tu próxima cita."
            description="Estamos para ayudarte a elegir el servicio y el horario perfecto. También puedes reservar directamente en línea."
          />
        </div>
      </section>

      <ContactSection settings={settings} />

      {activeHours.length > 0 ? (
        <section className="pb-16 sm:pb-20">
          <div className="container-monarca">
            <div className="rounded-[1.75rem] border border-ink/10 bg-white/70 p-7 shadow-card">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-petrol/10 text-petrol">
                  <Clock className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="eyebrow text-petrol">Horario de atención</p>
                  <p className="mt-1 text-sm text-ink/55">
                    Estos son nuestros días y horarios disponibles.
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {activeHours.map((hour) => (
                  <div
                    key={hour.dayOfWeek}
                    className="rounded-2xl border border-ink/10 bg-beige/40 px-4 py-3"
                  >
                    <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-ink/45">
                      {DAY_NAMES[hour.dayOfWeek]}
                    </dt>
                    <dd className="mt-1 text-sm text-ink/75">
                      {formatTimeLabel(hour.openingTime)} —{" "}
                      {formatTimeLabel(hour.closingTime)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand
        title="Reserva sin llamadas ni esperas."
        description="Elige tu servicio, fecha y hora en pocos pasos."
      />
    </>
  );
}
