import type { NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api";
import { requireApiSession } from "@/lib/api-auth";
import { appointmentStatusValues } from "@/lib/validations/appointment";
import type { AppointmentStatus } from "@prisma/client";
import {
  listAppointments,
  type AppointmentFilters,
} from "@/features/appointments/appointments";
import { isValidDateKey } from "@/lib/date";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const params = request.nextUrl.searchParams;
  const filters: AppointmentFilters = {};

  const search = params.get("search");
  if (search) filters.search = search;

  const status = params.get("status");
  if (status) {
    if (!appointmentStatusValues.includes(status as AppointmentStatus)) {
      return jsonError("El estado solicitado no es válido.", 422);
    }
    filters.status = status as AppointmentStatus;
  }

  const date = params.get("date");
  if (date) {
    if (!isValidDateKey(date)) {
      return jsonError("La fecha solicitada no es válida.", 422);
    }
    filters.date = date;
  }

  const from = params.get("from");
  if (from) {
    if (!isValidDateKey(from)) {
      return jsonError("La fecha inicial no es válida.", 422);
    }
    filters.from = from;
  }

  const to = params.get("to");
  if (to) {
    if (!isValidDateKey(to)) {
      return jsonError("La fecha final no es válida.", 422);
    }
    filters.to = to;
  }

  try {
    const appointments = await listAppointments(filters);
    return jsonOk({ appointments });
  } catch (error) {
    console.error("Error listando reservas:", error);
    return jsonError("No pudimos cargar las reservas.", 500);
  }
}
