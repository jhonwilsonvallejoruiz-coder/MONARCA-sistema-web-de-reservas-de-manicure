import type { NextRequest } from "next/server";

import { getAvailability } from "@/features/availability/availability";
import { jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { availabilityQuerySchema } from "@/lib/validations/booking";

export async function GET(request: NextRequest) {
  const parsed = availabilityQuerySchema.safeParse({
    serviceId: request.nextUrl.searchParams.get("serviceId") ?? "",
    date: request.nextUrl.searchParams.get("date") ?? "",
  });

  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  try {
    const availability = await getAvailability(
      parsed.data.serviceId,
      parsed.data.date,
    );

    return jsonOk(availability);
  } catch (error) {
    console.error("Error calculando disponibilidad:", error);
    return jsonError(
      "No pudimos consultar la disponibilidad. Intenta nuevamente.",
      500,
    );
  }
}
