import { Sparkles } from "lucide-react";

import { ServiceCard } from "@/components/services/ServiceCard";
import { EmptyState } from "@/components/ui/Feedback";
import type { ServiceDTO } from "@/types";

export function ServiceGrid({ services }: { services: ServiceDTO[] }) {
  if (services.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Servicios en preparación"
        description="Estamos afinando el menú de servicios. Muy pronto podrás reservar tu experiencia Monarca."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => (
        <ServiceCard key={service.id} service={service} priority={index < 3} />
      ))}
    </div>
  );
}
