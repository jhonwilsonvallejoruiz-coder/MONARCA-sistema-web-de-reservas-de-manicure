import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";

import { jsonError, jsonOk } from "@/lib/api";
import { requireApiAdmin } from "@/lib/api-auth";
import { removeBlockedDate } from "@/features/settings/business";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;

  try {
    await removeBlockedDate(id);
    return jsonOk({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return jsonError("La fecha bloqueada no existe.", 404);
    }

    console.error("Error eliminando fecha bloqueada:", error);
    return jsonError("No pudimos eliminar la fecha bloqueada.", 500);
  }
}
