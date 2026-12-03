"use client";

import {
  Check,
  Clock3,
  Copy,
  Download,
  Globe2,
  QrCode,
  Save,
  Settings2,
  Share2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { FormEvent } from "react";

import { Button, buttonClasses } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import type { BusinessSettingsDTO } from "@/types";

type SettingsFormValues = {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  slotIntervalMinutes: string;
  bufferMinutes: string;
  minNoticeMinutes: string;
  maxAdvanceDays: string;
};

function toFormValues(settings: BusinessSettingsDTO): SettingsFormValues {
  return {
    businessName: settings.businessName,
    tagline: settings.tagline,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    email: settings.email,
    address: settings.address,
    instagram: settings.instagram,
    facebook: settings.facebook,
    tiktok: settings.tiktok,
    slotIntervalMinutes: String(settings.slotIntervalMinutes),
    bufferMinutes: String(settings.bufferMinutes),
    minNoticeMinutes: String(settings.minNoticeMinutes),
    maxAdvanceDays: String(settings.maxAdvanceDays),
  };
}

export function SettingsManager({
  settings,
  appUrl,
}: {
  settings: BusinessSettingsDTO;
  appUrl: string;
}) {
  const [values, setValues] = useState<SettingsFormValues>(() =>
    toFormValues(settings),
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const bookingPath = "/reservar";
  const displayUrl = appUrl
    ? `${appUrl.replace(/\/$/, "")}${bookingPath}`
    : "Se usará el dominio actual.";

  function update<K extends keyof SettingsFormValues>(
    key: K,
    value: SettingsFormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");

    if (!values.businessName.trim()) {
      setError("El nombre del negocio es obligatorio.");
      return;
    }
    if (
      values.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())
    ) {
      setError("El correo electrónico no es válido.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: values.businessName.trim(),
          tagline: values.tagline.trim(),
          phone: values.phone.trim(),
          whatsapp: values.whatsapp.trim(),
          email: values.email.trim(),
          address: values.address.trim(),
          instagram: values.instagram.trim(),
          facebook: values.facebook.trim(),
          tiktok: values.tiktok.trim(),
          slotIntervalMinutes: Number(values.slotIntervalMinutes),
          bufferMinutes: Number(values.bufferMinutes),
          minNoticeMinutes: Number(values.minNoticeMinutes),
          maxAdvanceDays: Number(values.maxAdvanceDays),
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const detail = Array.isArray(data?.details)
          ? data.details[0]?.message
          : null;
        throw new Error(
          detail
            ? `${data?.error ?? "Revisa los datos."} ${detail}`
            : (data?.error ?? "No pudimos guardar la configuración."),
        );
      }

      const saved = data?.settings as BusinessSettingsDTO | undefined;
      if (saved) setValues(toFormValues(saved));
      setNotice("Configuración guardada correctamente.");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos guardar la configuración.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function copyBookingLink() {
    const origin = appUrl
      ? appUrl.replace(/\/$/, "")
      : window.location.origin;

    try {
      await navigator.clipboard.writeText(`${origin}${bookingPath}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("No pudimos copiar el enlace. Cópialo manualmente.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-petrol" aria-hidden />
            <p className="eyebrow text-petrol">Datos del negocio</p>
          </div>
          <h2 className="mt-1 font-display text-2xl text-ink">
            Información pública
          </h2>
          <p className="mt-1 text-xs text-ink/50">
            Estos datos se muestran en el sitio y se usan para contacto.
          </p>
        </CardHeader>
        <CardBody className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {notice ? <Alert tone="success">{notice}</Alert> : null}
            {error ? <Alert tone="error">{error}</Alert> : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre del negocio" htmlFor="businessName" required>
                <Input
                  id="businessName"
                  value={values.businessName}
                  onChange={(event) =>
                    update("businessName", event.target.value)
                  }
                />
              </Field>
              <Field label="Eslogan" htmlFor="tagline">
                <Input
                  id="tagline"
                  value={values.tagline}
                  onChange={(event) => update("tagline", event.target.value)}
                />
              </Field>
              <Field label="Teléfono" htmlFor="phone">
                <Input
                  id="phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="+57 300 000 0000"
                />
              </Field>
              <Field
                label="WhatsApp"
                htmlFor="whatsapp"
                hint="Incluye el indicativo del país."
              >
                <Input
                  id="whatsapp"
                  type="tel"
                  value={values.whatsapp}
                  onChange={(event) => update("whatsapp", event.target.value)}
                  placeholder="+57 300 000 0000"
                />
              </Field>
              <Field label="Correo electrónico" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  value={values.email}
                  onChange={(event) => update("email", event.target.value)}
                  placeholder="hola@monarca.com"
                />
              </Field>
              <Field label="Dirección" htmlFor="address">
                <Input
                  id="address"
                  value={values.address}
                  onChange={(event) => update("address", event.target.value)}
                  placeholder="Dirección del salón"
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/50 p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-ink/50">
                <Share2 className="h-3.5 w-3.5" aria-hidden />
                Redes sociales
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Instagram" htmlFor="instagram">
                  <div className="relative">
                    <Globe2
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30"
                      aria-hidden
                    />
                    <Input
                      id="instagram"
                      className="pl-11"
                      value={values.instagram}
                      onChange={(event) =>
                        update("instagram", event.target.value)
                      }
                      placeholder="@monarca"
                    />
                  </div>
                </Field>
                <Field label="Facebook" htmlFor="facebook">
                  <div className="relative">
                    <Globe2
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30"
                      aria-hidden
                    />
                    <Input
                      id="facebook"
                      className="pl-11"
                      value={values.facebook}
                      onChange={(event) =>
                        update("facebook", event.target.value)
                      }
                      placeholder="@monarca"
                    />
                  </div>
                </Field>
                <Field label="TikTok" htmlFor="tiktok">
                  <div className="relative">
                    <Globe2
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30"
                      aria-hidden
                    />
                    <Input
                      id="tiktok"
                      className="pl-11"
                      value={values.tiktok}
                      onChange={(event) => update("tiktok", event.target.value)}
                      placeholder="@monarca"
                    />
                  </div>
                </Field>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/50 p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-ink/50">
                <Clock3 className="h-3.5 w-3.5" aria-hidden />
                Reglas de reserva
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Intervalo entre turnos (min)"
                  htmlFor="slotIntervalMinutes"
                  hint="Cada cuántos minutos se generan horarios."
                >
                  <Input
                    id="slotIntervalMinutes"
                    type="number"
                    min="5"
                    max="120"
                    step="5"
                    value={values.slotIntervalMinutes}
                    onChange={(event) =>
                      update("slotIntervalMinutes", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Margen entre citas (min)"
                  htmlFor="bufferMinutes"
                  hint="Tiempo de limpieza o transición."
                >
                  <Input
                    id="bufferMinutes"
                    type="number"
                    min="0"
                    max="120"
                    step="5"
                    value={values.bufferMinutes}
                    onChange={(event) =>
                      update("bufferMinutes", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Anticipación mínima (min)"
                  htmlFor="minNoticeMinutes"
                  hint="Tiempo mínimo antes de una cita."
                >
                  <Input
                    id="minNoticeMinutes"
                    type="number"
                    min="0"
                    max="10080"
                    step="30"
                    value={values.minNoticeMinutes}
                    onChange={(event) =>
                      update("minNoticeMinutes", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Máximo de días de anticipación"
                  htmlFor="maxAdvanceDays"
                  hint="Hasta cuántos días al futuro se puede reservar."
                >
                  <Input
                    id="maxAdvanceDays"
                    type="number"
                    min="1"
                    max="365"
                    value={values.maxAdvanceDays}
                    onChange={(event) =>
                      update("maxAdvanceDays", event.target.value)
                    }
                  />
                </Field>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" aria-hidden />
                Guardar configuración
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-petrol" aria-hidden />
              <p className="eyebrow text-petrol">Reserva compartible</p>
            </div>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Código QR
            </h2>
            <p className="mt-1 text-xs text-ink/50">
              Imprímelo o compártelo para que tus clientas reserven directo.
            </p>
          </CardHeader>
          <CardBody className="space-y-4 pt-4">
            <div className="overflow-hidden rounded-2xl border border-ink/10 bg-beige">
              <Image
                src="/api/admin/qr"
                alt="Código QR de reservas de Monarca"
                width={360}
                height={360}
                unoptimized
                className="h-auto w-full"
              />
            </div>

            <div className="rounded-xl border border-ink/10 bg-white/60 px-3 py-2 text-xs text-ink/60">
              {displayUrl}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="subtle"
                size="sm"
                onClick={() => void copyBookingLink()}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                )}
                {copied ? "Enlace copiado" : "Copiar enlace"}
              </Button>
              <a
                href="/api/admin/qr?download=1"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Descargar PNG
              </a>
            </div>

            <p className="text-[0.68rem] leading-relaxed text-ink/40">
              El QR apunta al dominio configurado en NEXT_PUBLIC_APP_URL o, si
              no está definido, al dominio actual.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
