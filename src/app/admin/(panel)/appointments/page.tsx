import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AppointmentsManager } from "@/components/admin/AppointmentsManager";
import { Alert } from "@/components/ui/Feedback";
import { listAppointments } from "@/features/appointments/appointments";
import type { AppointmentDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Citas",
  robots: { index: false, follow: false },
};

export default async function AppointmentsPage() {
  let appointments: AppointmentDTO[] = [];
  let error = "";

  try {
    appointments = await listAppointments({ limit: 200 });
  } catch (caught) {
    console.error("Error cargando citas:", caught);
    error =
      "No pudimos cargar las citas. Verifica la conexión con la base de datos.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Operación"
        title="Citas"
        description="Consulta, filtra y actualiza el estado de cada reserva. Los cambios se guardan al instante."
      />

      {error ? <Alert tone="error" title="Citas no disponibles">{error}</Alert> : null}

      {!error ? (
        <AppointmentsManager initialAppointments={appointments} />
      ) : null}
    </div>
  );
}
