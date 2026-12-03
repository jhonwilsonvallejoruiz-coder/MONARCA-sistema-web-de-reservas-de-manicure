import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { Alert } from "@/components/ui/Feedback";
import { getAdminServices } from "@/features/services/services";
import type { ServiceDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios",
  robots: { index: false, follow: false },
};

export default async function ServicesPage() {
  let services: ServiceDTO[] = [];
  let error = "";

  try {
    services = await getAdminServices();
  } catch (caught) {
    console.error("Error cargando servicios:", caught);
    error =
      "No pudimos cargar los servicios. Verifica la conexión con la base de datos.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Catálogo"
        title="Servicios"
        description="Administra precios, duración, imágenes y visibilidad de cada servicio."
      />

      {error ? <Alert tone="error" title="Servicios no disponibles">{error}</Alert> : null}

      {!error ? <ServicesManager initialServices={services} /> : null}
    </div>
  );
}
