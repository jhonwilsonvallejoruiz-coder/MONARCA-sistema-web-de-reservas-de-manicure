"use client";

import {
  Image as ImageIcon,
  Pencil,
  Plus,
  Scissors,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { durationLabel } from "@/lib/date";
import { formatCurrency } from "@/lib/utils";
import type { ServiceDTO } from "@/types";

type EditorState = { service: ServiceDTO | null } | null;

export function ServicesManager({
  initialServices,
}: {
  initialServices: ServiceDTO[];
}) {
  const [services, setServices] = useState(initialServices);
  const [editor, setEditor] = useState<EditorState>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleSaved(service: ServiceDTO) {
    setServices((current) => {
      const exists = current.some((item) => item.id === service.id);
      if (exists) {
        return current.map((item) => (item.id === service.id ? service : item));
      }
      return [...current, service].sort((a, b) => a.sortOrder - b.sortOrder);
    });
    setEditor(null);
    setNotice("Servicio guardado correctamente.");
    setError("");
  }

  async function handleDelete(service: ServiceDTO) {
    const confirmed = window.confirm(
      `¿Eliminar “${service.name}”? Si tiene citas asociadas, se desactivará para conservar el historial.`,
    );
    if (!confirmed) return;

    setDeletingId(service.id);
    setError("");

    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos eliminar el servicio.");
      }

      if (data?.result === "deleted") {
        setServices((current) =>
          current.filter((item) => item.id !== service.id),
        );
        setNotice("Servicio eliminado.");
      } else {
        setServices((current) =>
          current.map((item) =>
            item.id === service.id ? { ...item, isActive: false } : item,
          ),
        );
        setNotice(
          "El servicio tiene citas asociadas, así que quedó desactivado.",
        );
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos eliminar el servicio.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/55">
          {services.length} {services.length === 1 ? "servicio" : "servicios"} en
          el catálogo.
        </p>
        <Button onClick={() => setEditor({ service: null })}>
          <Plus className="h-4 w-4" aria-hidden />
          Nuevo servicio
        </Button>
      </div>

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      {services.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="Sin servicios todavía"
          description="Crea tu primer servicio para que las clientas puedan reservar en línea."
          action={
            <Button onClick={() => setEditor({ service: null })}>
              <Plus className="h-4 w-4" aria-hidden />
              Crear servicio
            </Button>
          }
        />
      ) : (
        <Card>
          <CardBody className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.14em] text-ink/40">
                  <th className="pb-3 pr-3 font-medium">Servicio</th>
                  <th className="pb-3 pr-3 font-medium">Duración</th>
                  <th className="pb-3 pr-3 font-medium">Precio</th>
                  <th className="pb-3 pr-3 font-medium">Orden</th>
                  <th className="pb-3 pr-3 font-medium">Estado</th>
                  <th className="pb-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {services.map((service) => (
                  <tr key={service.id} className="align-top">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-ink">{service.name}</p>
                      <p className="line-clamp-2 max-w-sm text-xs leading-relaxed text-ink/45">
                        {service.description}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-ink/70">
                      {durationLabel(service.durationMinutes)}
                    </td>
                    <td className="py-3 pr-3 text-ink/70">
                      {formatCurrency(service.price)}
                    </td>
                    <td className="py-3 pr-3 text-ink/70">
                      {service.sortOrder}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={
                          service.isActive
                            ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-700/25 bg-emerald-700/10 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-emerald-800"
                            : "inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-ink/5 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-ink/50"
                        }
                      >
                        {service.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => setEditor({ service })}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/60 transition hover:border-petrol hover:text-petrol"
                          aria-label={`Editar ${service.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(service)}
                          disabled={deletingId === service.id}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/60 transition hover:border-red-600 hover:text-red-700 disabled:opacity-50"
                          aria-label={`Eliminar ${service.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}

      {editor ? (
        <ServiceFormModal
          key={editor.service?.id ?? "new"}
          service={editor.service}
          onClose={() => setEditor(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}

function ServiceFormModal({
  service,
  onClose,
  onSaved,
}: {
  service: ServiceDTO | null;
  onClose: () => void;
  onSaved: (service: ServiceDTO) => void;
}) {
  const [values, setValues] = useState({
    name: service?.name ?? "",
    description: service?.description ?? "",
    price: service ? String(service.price) : "",
    durationMinutes: service ? String(service.durationMinutes) : "60",
    imageUrl: service?.imageUrl ?? "",
    sortOrder: service ? String(service.sortOrder) : "0",
    isActive: service?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function update<K extends keyof typeof values>(
    key: K,
    value: (typeof values)[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const price = Number(values.price);
    const durationMinutes = Number(values.durationMinutes);
    const sortOrder = Number(values.sortOrder);

    if (values.name.trim().length < 2) {
      setError("Escribe un nombre de al menos 2 caracteres.");
      return;
    }
    if (values.description.trim().length < 10) {
      setError("Describe el servicio con al menos 10 caracteres.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("Ingresa un precio válido.");
      return;
    }
    if (
      !Number.isFinite(durationMinutes) ||
      durationMinutes < 5 ||
      durationMinutes > 600
    ) {
      setError("La duración debe estar entre 5 y 600 minutos.");
      return;
    }

    setSaving(true);

    try {
      const endpoint = service
        ? `/api/admin/services/${service.id}`
        : "/api/admin/services";
      const response = await fetch(endpoint, {
        method: service ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          description: values.description.trim(),
          price,
          durationMinutes,
          imageUrl: values.imageUrl.trim(),
          sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
          isActive: values.isActive,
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
            : (data?.error ?? "No pudimos guardar el servicio."),
        );
      }

      const saved = data?.service as ServiceDTO | undefined;
      if (!saved) {
        throw new Error("El servicio se guardó, pero no recibimos el detalle.");
      }

      onSaved(saved);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos guardar el servicio.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Cerrar"
      />
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] bg-beige shadow-soft">
        <div className="flex items-start justify-between border-b border-ink/10 px-6 py-4">
          <div>
            <p className="eyebrow text-petrol">
              {service ? "Editar" : "Crear"}
            </p>
            <h2
              id="service-modal-title"
              className="font-display text-2xl text-ink"
            >
              {service ? service.name : "Nuevo servicio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/60 transition hover:border-petrol hover:text-petrol"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          {error ? <Alert tone="error">{error}</Alert> : null}

          <Field label="Nombre" htmlFor="service-name" required>
            <Input
              id="service-name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              autoFocus
              placeholder="Manicure clásico"
            />
          </Field>

          <Field
            label="Descripción"
            htmlFor="service-description"
            required
            hint="Se muestra en la página pública de servicios."
          >
            <Textarea
              id="service-description"
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Describe el servicio, lo que incluye y el resultado esperado."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Precio (COP)" htmlFor="service-price" required>
              <Input
                id="service-price"
                type="number"
                min="0"
                step="1000"
                value={values.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="65000"
              />
            </Field>

            <Field
              label="Duración (min)"
              htmlFor="service-duration"
              required
            >
              <Input
                id="service-duration"
                type="number"
                min="5"
                max="600"
                step="5"
                value={values.durationMinutes}
                onChange={(event) =>
                  update("durationMinutes", event.target.value)
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Orden"
              htmlFor="service-order"
              hint="Menor número aparece primero."
            >
              <Input
                id="service-order"
                type="number"
                min="0"
                max="999"
                value={values.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
            </Field>

            <Field
              label="Imagen"
              htmlFor="service-image"
              hint="Ruta local o URL http(s)."
            >
              <div className="relative">
                <ImageIcon
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
                  aria-hidden
                />
                <Input
                  id="service-image"
                  className="pl-11"
                  value={values.imageUrl}
                  onChange={(event) => update("imageUrl", event.target.value)}
                  placeholder="/images/service-clasico.svg"
                />
              </div>
            </Field>
          </div>

          <label className="flex items-center gap-3 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) => update("isActive", event.target.checked)}
              className="h-4 w-4 rounded border-ink/30 text-petrol focus:ring-petrol/30"
            />
            Servicio activo (visible para reservas)
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              {service ? "Guardar cambios" : "Crear servicio"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
