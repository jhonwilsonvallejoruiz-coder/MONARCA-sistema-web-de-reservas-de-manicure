import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";

import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Monarca | Manicure & Pedicure",
    template: "%s | Monarca",
  },
  description:
    "Reserva tu cita de manicure y pedicure en Monarca. Elegancia, cuidado y bienestar para tus manos y pies.",
  applicationName: "Monarca",
  keywords: [
    "manicure",
    "pedicure",
    "uñas",
    "reservas",
    "belleza",
    "Monarca",
  ],
  openGraph: {
    title: "Monarca | Manicure & Pedicure",
    description:
      "Reserva tu cita de manicure y pedicure en Monarca. Elegancia, cuidado y bienestar para tus manos y pies.",
    type: "website",
    locale: "es_CO",
    siteName: "Monarca",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0F14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${cormorant.variable} ${jost.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-beige font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
