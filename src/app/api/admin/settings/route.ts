import type { NextRequest } from "next/server";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiAdmin, requireApiSession } from "@/lib/api-auth";
import { getSettings } from "@/features/settings/settings";
import { updateSettings } from "@/features/settings/business";
import { settingsSchema } from "@/lib/validations/business";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const settings = await getSettings();
    return jsonOk({ settings });
  } catch (error) {
    console.error("Error cargando configuración:", error);
    return jsonError("No pudimos cargar la configuración.", 500);
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const settings = await updateSettings(parsed.data);
    return jsonOk({ settings });
  } catch (error) {
    console.error("Error guardando configuración:", error);
    return jsonError("No pudimos guardar la configuración.", 500);
  }
}
