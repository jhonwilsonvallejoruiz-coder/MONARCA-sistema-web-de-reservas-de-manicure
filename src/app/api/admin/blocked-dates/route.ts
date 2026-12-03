import type { NextRequest } from "next/server";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiAdmin, requireApiSession } from "@/lib/api-auth";
import {
  addBlockedDate,
  listBlockedDates,
} from "@/features/settings/business";
import { blockedDateSchema } from "@/lib/validations/business";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const blockedDates = await listBlockedDates();
    return jsonOk({ blockedDates });
  } catch (error) {
    console.error("Error listando fechas bloqueadas:", error);
    return jsonError("No pudimos cargar las fechas bloqueadas.", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const parsed = blockedDateSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const blockedDate = await addBlockedDate(
      parsed.data.date,
      parsed.data.reason,
    );
    return jsonOk({ blockedDate }, 201);
  } catch (error) {
    console.error("Error bloqueando fecha:", error);
    return jsonError("No pudimos bloquear la fecha.", 500);
  }
}
