import "server-only";

import type { NextResponse } from "next/server";

import { jsonError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { SessionPayload } from "@/lib/session-token";

type AdminAuthResult = {
  session: SessionPayload | null;
  error: NextResponse | null;
};

export async function requireApiAdmin(): Promise<AdminAuthResult> {
  const session = await getSession();

  if (!session) {
    return { session: null, error: jsonError("No autorizado.", 401) };
  }

  if (session.role !== "ADMIN") {
    return {
      session: null,
      error: jsonError("No tienes permisos para realizar esta acción.", 403),
    };
  }

  return { session, error: null };
}

export async function requireApiSession(): Promise<AdminAuthResult> {
  const session = await getSession();

  if (!session) {
    return { session: null, error: jsonError("No autorizado.", 401) };
  }

  return { session, error: null };
}
