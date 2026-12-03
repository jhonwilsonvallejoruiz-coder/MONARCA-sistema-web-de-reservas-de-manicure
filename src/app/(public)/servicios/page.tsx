import type { Metadata } from "next";

import { CtaBand } from "@/components/public/CtaBand";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublicServices } from "@/features/services/services";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Consulta el menú de servicios de manicure y pedicure de Monarca, con precios y duración estimada.",
};

export default async function ServicesPage() {
  const services = await getPublicServices();

  return (
    <>
      <section className="bg-ink py-16 text-beige sm:py-20">
        <div className="container-monarca">
          <SectionHeading
            tone="light"
            eyebrow="Carta de servicios"
            title="Cada detalle, pensado para ti."
            description="Explora nuestros rituales de manos y pies. Selecciona tu favorito y reserva el horario que mejor se adapte a tu día."
          />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-monarca">
          <ServiceGrid services={services} />
          <p className="mt-8 text-center text-xs text-ink/45">
            Los precios y la duración pueden variar según el estado de tus uñas y
            el diseño elegido. La administración confirmará cualquier detalle
            adicional.
          </p>
        </div>
      </section>

      <CtaBand
        title="Encuentra tu momento Monarca."
        description="Reserva tu servicio favorito y elige entre los horarios disponibles."
      />
    </>
  );
}
