import type { NextRequest } from "next/server";

import {
  BookingError,
  createAppointment,
} from "@/features/appointments/create-appointment";
import { getClientIp, jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { createAppointmentSchema } from "@/lib/validations/booking";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = rateLimit(`booking:${ip}`, 8, 10 * 60 * 1000);

  if (!limit.success) {
    return jsonError(
      "Has realizado demasiados intentos de reserva. Espera unos minutos e intenta de nuevo.",
      429,
    );
  }

  const body = await request.json().catch(() => null);

  if (!body) {
    return jsonError("No pudimos leer los datos enviados.", 400);
  }

  const parsed = createAppointmentSchema.safeParse(body);

  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  if (parsed.data.company) {
    return jsonError("No se pudo procesar la reserva.", 400);
  }

  try {
    const appointment = await createAppointment({
      serviceId: parsed.data.serviceId,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      notes: parsed.data.notes,
    });

    return jsonOk({ appointment }, 201);
  } catch (error) {
    if (error instanceof BookingError) {
      return jsonError(error.message, error.status);
    }

    console.error("Error creando reserva:", error);
    return jsonError(
      "No pudimos completar tu reserva. Intenta nuevamente en un momento.",
      500,
    );
  }
}
