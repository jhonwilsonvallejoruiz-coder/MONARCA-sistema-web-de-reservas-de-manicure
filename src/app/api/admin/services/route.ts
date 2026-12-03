import type { NextRequest } from "next/server";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiAdmin } from "@/lib/api-auth";
import { createService } from "@/features/services/admin-services";
import { getAdminServices } from "@/features/services/services";
import { serviceSchema } from "@/lib/validations/service";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const services = await getAdminServices();
    return jsonOk({ services });
  } catch (error) {
    console.error("Error listando servicios:", error);
    return jsonError("No pudimos cargar los servicios.", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const service = await createService(parsed.data);
    return jsonOk({ service }, 201);
  } catch (error) {
    console.error("Error creando servicio:", error);
    return jsonError("No pudimos crear el servicio.", 500);
  }
}
