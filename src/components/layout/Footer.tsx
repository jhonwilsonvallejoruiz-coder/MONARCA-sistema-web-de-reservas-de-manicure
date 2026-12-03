import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { SocialIcon, type SocialName } from "@/components/ui/SocialIcon";
import { PUBLIC_NAV } from "@/lib/constants";
import type { BusinessSettingsDTO } from "@/types";

function socialUrl(base: string, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${base}/${trimmed.replace(/^@/, "")}`;
}

function whatsappUrl(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

export function Footer({ settings }: { settings: BusinessSettingsDTO }) {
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

  const whatsapp = whatsappUrl(settings.whatsapp || settings.phone);
  const hasContact =
    Boolean(settings.phone || settings.whatsapp || settings.email) ||
    Boolean(settings.address);

  return (
    <footer className="bg-ink text-beige">
      <div className="container-monarca py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-5">
            <Logo tone="light" subtitle={settings.tagline} />
            <p className="max-w-sm text-sm leading-relaxed text-beige/60">
              Un espacio dedicado al cuidado de tus manos y pies, donde la
              elegancia, la calma y el detalle se encuentran en cada cita.
            </p>
            {socials.length > 0 ? (
              <div className="flex items-center gap-3 pt-2">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-beige/70 transition-colors hover:border-aqua/60 hover:text-aqua"
                  >
                    <SocialIcon name={social.name} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <p className="eyebrow text-aqua/80">Explorar</p>
            <ul className="mt-5 space-y-3 text-sm">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-beige/65 transition-colors hover:text-beige"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/reservar"
                  className="text-beige/65 transition-colors hover:text-beige"
                >
                  Agendar cita
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-aqua/80">Contacto</p>
            <ul className="mt-5 space-y-4 text-sm text-beige/65">
              {settings.address ? (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden />
                  <span>{settings.address}</span>
                </li>
              ) : null}
              {settings.phone || settings.whatsapp ? (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden />
                  <span>{settings.phone || settings.whatsapp}</span>
                </li>
              ) : null}
              {settings.email ? (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden />
                  <a
                    href={`mailto:${settings.email}`}
                    className="break-all transition-colors hover:text-beige"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {!hasContact ? (
                <li className="rounded-2xl border border-dashed border-white/15 px-4 py-3 text-xs text-beige/45">
                  Los datos de contacto están pendientes de configurar en el
                  panel administrativo.
                </li>
              ) : null}
            </ul>

            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm text-aqua transition-colors hover:text-beige"
              >
                <SocialIcon name="whatsapp" className="h-4 w-4" />
                Escríbenos por WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-beige/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Todos los
            derechos reservados.
          </p>
          <div className="flex items-center gap-5">
            <span>Hecho con cuidado para Monarca</span>
            <Link
              href="/admin/login"
              className="transition-colors hover:text-beige/70"
            >
              Acceso administrativo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
