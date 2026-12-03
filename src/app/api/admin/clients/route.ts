import type { NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api";
import { requireApiSession } from "@/lib/api-auth";
import { listClients } from "@/features/clients/clients";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const search = request.nextUrl.searchParams.get("search") ?? undefined;

  try {
    const clients = await listClients(search);
    return jsonOk({ clients });
  } catch (error) {
    console.error("Error listando clientes:", error);
    return jsonError("No pudimos cargar los clientes.", 500);
  }
}
