import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ClientsManager } from "@/components/admin/ClientsManager";
import { Alert } from "@/components/ui/Feedback";
import { listClients } from "@/features/clients/clients";
import type { ClientDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clientes",
  robots: { index: false, follow: false },
};

export default async function ClientsPage() {
  let clients: ClientDTO[] = [];
  let error = "";

  try {
    clients = await listClients();
  } catch (caught) {
    console.error("Error cargando clientes:", caught);
    error =
      "No pudimos cargar las clientas. Verifica la conexión con la base de datos.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Relación"
        title="Clientes"
        description="Consulta el historial de clientas, sus datos de contacto y la cantidad de citas registradas."
      />

      {error ? <Alert tone="error" title="Clientes no disponibles">{error}</Alert> : null}

      {!error ? <ClientsManager initialClients={clients} /> : null}
    </div>
  );
}
