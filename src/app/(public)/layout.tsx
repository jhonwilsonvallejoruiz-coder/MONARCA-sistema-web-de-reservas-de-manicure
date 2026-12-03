import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { getPublicSettings } from "@/features/settings/settings";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-beige"
      >
        Saltar al contenido
      </a>
      <Header
        businessName={settings.businessName}
        tagline={settings.tagline}
        phone={settings.phone || settings.whatsapp}
      />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <WhatsAppFloat whatsapp={settings.whatsapp || settings.phone} />
    </div>
  );
}
