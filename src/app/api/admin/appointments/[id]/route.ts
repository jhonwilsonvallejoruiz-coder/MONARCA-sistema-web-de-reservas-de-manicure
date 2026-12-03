import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";

import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { requireApiSession } from "@/lib/api-auth";
import { updateAppointment } from "@/features/appointments/appointments";
import { updateAppointmentSchema } from "@/lib/validations/appointment";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) return jsonError("No pudimos leer los datos enviados.", 400);

  const parsed = updateAppointmentSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const appointment = await updateAppointment(id, parsed.data);
    if (!appointment) return jsonError("La reserva no existe.", 404);

    return jsonOk({ appointment });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return jsonError(
        "Ese horario ya está ocupado por otra cita activa. Elige otro estado u horario.",
        409,
      );
    }

    console.error("Error actualizando reserva:", error);
    return jsonError("No pudimos actualizar la reserva.", 500);
  }
}
