import type { NextRequest } from "next/server";

import { getClientIp, jsonError, jsonOk, zodErrorResponse } from "@/lib/api";
import { authenticateUser, createUserSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);

  if (!limit.success) {
    return jsonError(
      "Demasiados intentos de acceso. Espera unos minutos antes de intentar de nuevo.",
      429,
    );
  }

  const body = await request.json().catch(() => null);

  if (!body) {
    return jsonError("No pudimos leer los datos enviados.", 400);
  }

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  try {
    const user = await authenticateUser(
      parsed.data.email,
      parsed.data.password,
    );

    if (!user) {
      return jsonError("Correo o contraseña incorrectos.", 401);
    }

    await createUserSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return jsonOk({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    return jsonError(
      "No pudimos iniciar sesión. Intenta nuevamente en un momento.",
      500,
    );
  }
}
