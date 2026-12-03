import { jsonError, jsonOk } from "@/lib/api";
import { requireApiSession } from "@/lib/api-auth";
import { getDashboardStats } from "@/features/appointments/appointments";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const stats = await getDashboardStats();
    return jsonOk({ stats });
  } catch (error) {
    console.error("Error cargando panel:", error);
    return jsonError("No pudimos cargar el resumen.", 500);
  }
}
