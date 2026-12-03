import { jsonOk } from "@/lib/api";
import { destroyUserSession } from "@/lib/auth";

export async function POST() {
  await destroyUserSession();
  return jsonOk({ success: true });
}
