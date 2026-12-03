import type { Metadata } from "next";

import { BookingWizard } from "@/components/booking/BookingWizard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { addDays, todayKey } from "@/lib/date";
import { getPublicServices } from "@/features/services/services";
import { getPublicSettings } from "@/features/settings/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservar cita",
  description:
    "Agenda tu cita de manicure o pedicure en Monarca: elige servicio, fecha y hora disponible en pocos pasos.",
};

type BookingPageProps = {
  searchParams: Promise<{ service?: string | string[] }>;
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const [services, settings, params] = await Promise.all([
    getPublicServices(),
    getPublicSettings(),
    searchParams,
  ]);

  const requestedService = Array.isArray(params.service)
    ? params.service[0]
    : params.service;
  const today = todayKey();
  const maxDate = addDays(today, settings.maxAdvanceDays);

  return (
    <>
      <section className="bg-ink py-14 text-beige sm:py-18">
        <div className="container-monarca">
          <SectionHeading
            tone="light"
            eyebrow="Reserva en línea"
            title="Agenda tu cita."
            description="Elige el servicio, el día y la hora que mejor se ajusten a ti. Tu reserva queda registrada al instante."
          />
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-monarca">
          <BookingWizard
            services={services}
            initialServiceId={requestedService ?? null}
            minDate={today}
            maxDate={maxDate}
          />
        </div>
      </section>
    </>
  );
}
