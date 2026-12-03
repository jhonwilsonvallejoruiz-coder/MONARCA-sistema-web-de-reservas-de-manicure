import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { Alert } from "@/components/ui/Feedback";
import { getSettings } from "@/features/settings/settings";
import type { BusinessSettingsDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Configuración",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  let settings: BusinessSettingsDTO | null = null;
  let error = "";

  try {
    settings = await getSettings();
  } catch (caught) {
    console.error("Error cargando configuración:", caught);
    error =
      "No pudimos cargar la configuración. Verifica la conexión con la base de datos.";
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Sistema"
        title="Configuración"
        description="Actualiza los datos del negocio, las reglas de reserva y el código QR para compartir."
      />

      {error ? <Alert tone="error" title="Configuración no disponible">{error}</Alert> : null}

      {settings ? (
        <SettingsManager settings={settings} appUrl={appUrl} />
      ) : null}
    </div>
  );
}
