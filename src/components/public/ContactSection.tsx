import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { SocialIcon, type SocialName } from "@/components/ui/SocialIcon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { BusinessSettingsDTO } from "@/types";

function socialUrl(base: string, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${base}/${trimmed.replace(/^@/, "")}`;
}

export function ContactSection({
  settings,
}: {
  settings: BusinessSettingsDTO;
}) {
  const whatsapp = (settings.whatsapp || settings.phone).replace(/\D/g, "");
  const socials: { name: SocialName; href: string; label: string }[] = [];

  const instagram = socialUrl("https://instagram.com", settings.instagram);
  const facebook = socialUrl("https://facebook.com", settings.facebook);
  const tiktok = socialUrl("https://tiktok.com/@", settings.tiktok);

  if (instagram)
    socials.push({ name: "instagram", href: instagram, label: "Instagram" });
  if (facebook)
    socials.push({ name: "facebook", href: facebook, label: "Facebook" });
  if (tiktok)
    socials.push({ name: "tiktok", href: tiktok, label: "TikTok" });

  const hasContact = Boolean(
    settings.address ||
      settings.phone ||
      settings.whatsapp ||
      settings.email ||
      socials.length > 0,
  );

  return (
    <section id="contacto" className="py-20 sm:py-24">
      <div className="container-monarca grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <SectionHeading
          eyebrow="Contacto"
          title="Estamos cerca de ti"
          description="Escríbenos o agenda tu cita directamente. Te acompañamos con gusto para encontrar el horario perfecto."
        />

        <div className="space-y-4">
          {settings.address ? (
            <div className="flex gap-4 rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol/10 text-petrol">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">
                  Dirección
                </p>
                <p className="mt-1 text-sm text-ink/75">{settings.address}</p>
              </div>
            </div>
          ) : null}

          {settings.phone || settings.whatsapp ? (
            <div className="flex gap-4 rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol/10 text-petrol">
                <Phone className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">
                  Teléfono / WhatsApp
                </p>
                <p className="mt-1 text-sm text-ink/75">
                  {settings.phone || settings.whatsapp}
                </p>
              </div>
            </div>
          ) : null}

          {settings.email ? (
            <div className="flex gap-4 rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol/10 text-petrol">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">
                  Correo
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-1 block break-all text-sm text-ink/75 transition-colors hover:text-petrol"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          ) : null}

          {!hasContact ? (
            <div className="rounded-2xl border border-dashed border-ink/20 bg-white/40 p-6 text-sm text-ink/55">
              Los datos de contacto se están configurando. Mientras tanto, puedes
              reservar tu cita en línea.
            </div>
          ) : null}

          {socials.length > 0 ? (
            <div className="flex items-center gap-3 pt-1">
              <span className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/40">
                Síguenos
              </span>
              {socials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white/60 text-petrol transition-colors hover:border-petrol/50 hover:bg-petrol/10"
                >
                  <SocialIcon name={social.name} className="h-4 w-4" />
                </a>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <ButtonLink href="/reservar">
              <CalendarDays className="h-4 w-4" aria-hidden />
              Agendar mi cita
            </ButtonLink>
            {whatsapp.length >= 7 ? (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-petrol/30 px-6 text-sm text-petrol transition-colors hover:bg-petrol/5"
              >
                <SocialIcon name="whatsapp" className="h-4 w-4" />
                Escribir por WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
