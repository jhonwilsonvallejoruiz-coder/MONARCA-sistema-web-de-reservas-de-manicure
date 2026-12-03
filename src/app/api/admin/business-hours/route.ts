import type { NextRequest } from "next/server";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiAdmin, requireApiSession } from "@/lib/api-auth";
import {
  getBusinessHours,
  saveBusinessHours,
} from "@/features/settings/business";
import { businessHoursSchema } from "@/lib/validations/business";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const hours = await getBusinessHours();
    return jsonOk({ hours });
  } catch (error) {
    console.error("Error cargando horarios:", error);
    return jsonError("No pudimos cargar los horarios.", 500);
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const payload = Array.isArray(body) ? body : body.hours;
  const parsed = businessHoursSchema.safeParse(payload);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const hours = await saveBusinessHours(parsed.data);
    return jsonOk({ hours });
  } catch (error) {
    console.error("Error guardando horarios:", error);
    return jsonError("No pudimos guardar los horarios.", 500);
  }
}
