import { getPublicServices } from "@/features/services/services";
import { jsonOk } from "@/lib/api";

export async function GET() {
  const services = await getPublicServices();
  return jsonOk({ services });
}
