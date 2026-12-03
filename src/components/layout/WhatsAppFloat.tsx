import { SocialIcon } from "@/components/ui/SocialIcon";

export function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  const digits = whatsapp.replace(/\D/g, "");
  if (digits.length < 7) return null;

  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-petrol text-beige shadow-soft transition-transform hover:-translate-y-1 hover:bg-petrol-deep sm:bottom-7 sm:right-7"
    >
      <SocialIcon name="whatsapp" className="h-6 w-6" />
    </a>
  );
}
