import { AboutSection } from "@/components/public/AboutSection";
import { ContactSection } from "@/components/public/ContactSection";
import { CtaBand } from "@/components/public/CtaBand";
import { Hero } from "@/components/public/Hero";
import { ServicesSection } from "@/components/public/ServicesSection";
import { getPublicServices } from "@/features/services/services";
import { getPublicSettings } from "@/features/settings/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, settings] = await Promise.all([
    getPublicServices(),
    getPublicSettings(),
  ]);

  return (
    <>
      <Hero />
      <ServicesSection services={services} limit={3} />
      <AboutSection />
      <ContactSection settings={settings} />
      <CtaBand />
    </>
  );
}
