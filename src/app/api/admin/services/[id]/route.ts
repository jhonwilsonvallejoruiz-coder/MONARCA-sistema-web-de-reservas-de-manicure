import type { NextRequest } from "next/server";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiAdmin } from "@/lib/api-auth";
import {
  removeService,
  updateService,
} from "@/features/services/admin-services";
import { serviceUpdateSchema } from "@/lib/validations/service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const parsed = serviceUpdateSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const service = await updateService(id, parsed.data);
    if (!service) return jsonError("El servicio no existe.", 404);

    return jsonOk({ service });
  } catch (error) {
    console.error("Error actualizando servicio:", error);
    return jsonError("No pudimos actualizar el servicio.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;

  try {
    const result = await removeService(id);
    if (!result) return jsonError("El servicio no existe.", 404);

    return jsonOk(result);
  } catch (error) {
    console.error("Error eliminando servicio:", error);
    return jsonError("No pudimos eliminar el servicio.", 500);
  }
}
