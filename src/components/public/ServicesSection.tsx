import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ServiceGrid } from "@/components/services/ServiceGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ServiceDTO } from "@/types";

export function ServicesSection({
  services,
  limit = 3,
}: {
  services: ServiceDTO[];
  limit?: number;
}) {
  return (
    <section id="servicios" className="relative py-20 sm:py-24">
      <div className="container-monarca">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Nuestros servicios"
            title="Rituales para consentirte"
            description="Elige el servicio que mejor acompañe tu estilo. Cada cita se adapta a ti, con calma y dedicación."
          />
          <Link
            href="/servicios"
            className="group inline-flex shrink-0 items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-petrol transition-colors hover:text-terracotta"
          >
            Ver todos los servicios
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-12">
          <ServiceGrid services={services.slice(0, limit)} />
        </div>
      </div>
    </section>
  );
}
