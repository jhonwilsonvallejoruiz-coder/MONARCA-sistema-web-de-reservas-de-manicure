import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AvailabilityManager } from "@/components/admin/AvailabilityManager";
import { Alert } from "@/components/ui/Feedback";
import {
  getBusinessHours,
  listBlockedDates,
} from "@/features/settings/business";
import type { BlockedDateDTO, BusinessHourDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Disponibilidad",
  robots: { index: false, follow: false },
};

export default async function AvailabilityPage() {
  let hours: BusinessHourDTO[] = [];
  let blockedDates: BlockedDateDTO[] = [];
  let error = "";

  try {
    [hours, blockedDates] = await Promise.all([
      getBusinessHours(),
      listBlockedDates(),
    ]);
  } catch (caught) {
    console.error("Error cargando disponibilidad:", caught);
    error =
      "No pudimos cargar la disponibilidad. Verifica la conexión con la base de datos.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Operación"
        title="Disponibilidad"
        description="Define los días y horas de atención, los descansos y las fechas en las que no habrá servicio."
      />

      {error ? <Alert tone="error" title="Disponibilidad no disponible">{error}</Alert> : null}

      {!error ? (
        <AvailabilityManager
          initialHours={hours}
          initialBlockedDates={blockedDates}
        />
      ) : null}
    </div>
  );
}
