import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import QRCode from "qrcode";

import { jsonError } from "@/lib/api";
import { requireApiSession } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const origin = request.nextUrl.origin;
  const target = configuredUrl ? configuredUrl.replace(/\/$/, "") : origin;
  const download = request.nextUrl.searchParams.get("download") === "1";

  try {
    const png = await QRCode.toBuffer(target, {
      type: "png",
      width: 1024,
      margin: 2,
      color: { dark: "#0A0F14", light: "#EADCC8" },
    });

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
        ...(download
          ? {
              "Content-Disposition":
                'attachment; filename="monarca-reservas.png"',
            }
          : {}),
      },
    });
  } catch (error) {
    console.error("Error generando código QR:", error);
    return jsonError("No pudimos generar el código QR.", 500);
  }
}
