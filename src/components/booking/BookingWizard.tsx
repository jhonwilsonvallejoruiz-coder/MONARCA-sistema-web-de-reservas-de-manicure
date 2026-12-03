"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { Alert, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import {
  durationLabel,
  formatDateLong,
  formatTimeLabel,
} from "@/lib/date";
import { formatCurrency } from "@/lib/utils";
import type {
  AppointmentDTO,
  AvailabilityResult,
  AvailabilitySlot,
  ServiceDTO,
} from "@/types";

const STEPS = [
  { id: 1, label: "Servicio" },
  { id: 2, label: "Fecha" },
  { id: 3, label: "Hora" },
  { id: 4, label: "Tus datos" },
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FormField = "fullName" | "phone" | "email" | "notes" | "company";

type BookingForm = Record<FormField, string>;

const EMPTY_FORM: BookingForm = {
  fullName: "",
  phone: "",
  email: "",
  notes: "",
  company: "",
};

export function BookingWizard({
  services,
  initialServiceId,
  minDate,
  maxDate,
}: {
  services: ServiceDTO[];
  initialServiceId: string | null;
  minDate: string;
  maxDate: string;
}) {
  const validInitialId =
    initialServiceId && services.some((service) => service.id === initialServiceId)
      ? initialServiceId
      : "";

  const [step, setStep] = useState(validInitialId ? 2 : 1);
  const [serviceId, setServiceId] = useState(validInitialId);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<AvailabilitySlot | null>(null);
  const [availability, setAvailability] =
    useState<AvailabilityResult | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<AppointmentDTO | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const selectedService = services.find((service) => service.id === serviceId);

  async function loadAvailability(dateKey: string) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAvailabilityLoading(true);
    setAvailabilityError("");
    setAvailability(null);

    try {
      const params = new URLSearchParams({ serviceId, date: dateKey });
      const response = await fetch(`/api/availability?${params.toString()}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (controller.signal.aborted) return;

      if (!response.ok) {
        throw new Error(
          data?.error ?? "No pudimos consultar la disponibilidad.",
        );
      }

      setAvailability(data as AvailabilityResult);
    } catch (error) {
      if (controller.signal.aborted) return;
      setAvailabilityError(
        error instanceof Error
          ? error.message
          : "No pudimos consultar la disponibilidad.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setAvailabilityLoading(false);
      }
    }
  }

  function selectService(id: string) {
    if (id === serviceId) return;
    abortRef.current?.abort();
    setServiceId(id);
    setDate("");
    setSlot(null);
    setAvailability(null);
    setAvailabilityError("");
    setAvailabilityLoading(false);
  }

  function selectDate(dateKey: string) {
    setDate(dateKey);
    setSlot(null);
    void loadAvailability(dateKey);
  }

  function updateForm(field: FormField, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFormErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function canVisitStep(target: number): boolean {
    if (target === 1) return true;
    if (target === 2) return Boolean(serviceId);
    if (target === 3) {
      return Boolean(
        date && availability?.isOpen && availability.slots.length > 0,
      );
    }
    if (target === 4) return Boolean(slot);
    return false;
  }

  function goBack() {
    setSubmitError("");
    setStep((current) => Math.max(1, current - 1));
  }

  function resetBooking() {
    abortRef.current?.abort();
    setResult(null);
    setStep(1);
    setServiceId("");
    setDate("");
    setSlot(null);
    setAvailability(null);
    setAvailabilityError("");
    setAvailabilityLoading(false);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setSubmitError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    const errors: Record<string, string> = {};

    if (form.fullName.trim().length < 3) {
      errors.fullName = "Escribe tu nombre completo.";
    }
    if (form.phone.replace(/\D/g, "").length < 7) {
      errors.phone = "Escribe un número de celular válido.";
    }
    if (form.email.trim() && !EMAIL_REGEX.test(form.email.trim())) {
      errors.email = "El correo electrónico no es válido.";
    }
    if (form.notes.length > 500) {
      errors.notes = "La nota no puede superar los 500 caracteres.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (!selectedService || !slot || !date) {
      setSubmitError("Tu selección está incompleta. Vuelve al inicio.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          date,
          startTime: slot.startTime,
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          notes: form.notes,
          company: form.company,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data?.error ?? "No pudimos completar tu reserva. Intenta nuevamente.";

        if (response.status === 409) {
          setSubmitError(message);
          setSlot(null);
          setStep(3);
          void loadAvailability(date);
          return;
        }

        setSubmitError(message);
        return;
      }

      const appointment = data?.appointment as AppointmentDTO | undefined;

      if (!appointment) {
        setSubmitError(
          "Tu reserva se procesó, pero no pudimos mostrar el resumen. Contáctanos con tu número de teléfono.",
        );
        return;
      }

      setResult(appointment);
      setStep(5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <Card className="mx-auto max-w-2xl overflow-hidden">
        <div className="relative bg-petrol px-6 py-9 text-beige sm:px-9">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-beige/15">
              <CheckCircle2 className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="eyebrow text-aqua">Reserva confirmada</p>
              <h2 className="font-display text-3xl">¡Te esperamos!</h2>
            </div>
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.22em] text-beige/60">
            Código de reserva
          </p>
          <p className="mt-1 font-mono text-2xl tracking-[0.18em] text-beige">
            {result.code}
          </p>
        </div>

        <CardBody className="space-y-6">
          <div className="space-y-3 text-sm">
            <SummaryRow label="Servicio" value={result.service.name} />
            <SummaryRow
              label="Fecha"
              value={formatDateLong(result.appointmentDate)}
            />
            <SummaryRow
              label="Hora"
              value={`${formatTimeLabel(result.startTime)} – ${formatTimeLabel(result.endTime)}`}
            />
            <SummaryRow
              label="Duración"
              value={durationLabel(result.durationMinutes)}
            />
            <SummaryRow label="A nombre de" value={result.client.fullName} />
            <SummaryRow label="Total" value={formatCurrency(result.price)} />
          </div>

          <Alert tone="success" title="Tu cita quedó registrada">
            Guarda tu código de reserva. Si necesitas cancelar o reprogramar,
            comunícate con nosotros indicando este código.
          </Alert>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={resetBooking} fullWidth>
              Agendar otra cita
            </Button>
            <ButtonLink href="/" variant="outline" fullWidth>
              Volver al inicio
            </ButtonLink>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={Scissors}
        title="Aún no hay servicios disponibles"
        description="Estamos preparando nuestro catálogo. Escríbenos y con gusto te atendemos."
        action={<ButtonLink href="/contacto">Ir a contacto</ButtonLink>}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5">
        <ol className="grid grid-cols-4 gap-2" aria-label="Pasos de la reserva">
          {STEPS.map((item) => {
            const isComplete = step > item.id;
            const isCurrent = step === item.id;
            const clickable = item.id < step && canVisitStep(item.id);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => setStep(item.id)}
                  aria-current={isCurrent ? "step" : undefined}
                  className="group flex w-full flex-col items-center gap-2 text-center disabled:cursor-default"
                >
                  <span
                    className={[
                      "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-medium transition",
                      isComplete
                        ? "border-petrol bg-petrol text-beige"
                        : isCurrent
                          ? "border-petrol bg-petrol/10 text-petrol"
                          : "border-ink/15 text-ink/40",
                    ].join(" ")}
                  >
                    {isComplete ? (
                      <Check className="h-4 w-4" aria-hidden />
                    ) : (
                      item.id
                    )}
                  </span>
                  <span
                    className={[
                      "text-[0.65rem] font-medium uppercase tracking-[0.14em]",
                      isCurrent ? "text-petrol" : "text-ink/45",
                    ].join(" ")}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <Card>
          <CardBody className="space-y-6">
            {step === 1 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    Elige tu servicio
                  </h2>
                  <p className="mt-1 text-sm text-ink/55">
                    Selecciona el servicio que deseas agendar.
                  </p>
                </div>

                <div
                  className="grid gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label="Servicios disponibles"
                >
                  {services.map((service) => {
                    const selected = service.id === serviceId;

                    return (
                      <button
                        key={service.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => selectService(service.id)}
                        className={[
                          "flex h-full flex-col rounded-2xl border p-4 text-left transition",
                          selected
                            ? "border-petrol bg-petrol/5 shadow-glow"
                            : "border-ink/10 bg-white/60 hover:border-petrol/40",
                        ].join(" ")}
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="font-display text-lg leading-tight text-ink">
                            {service.name}
                          </span>
                          <span
                            className={[
                              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                              selected
                                ? "border-petrol bg-petrol text-beige"
                                : "border-ink/20 text-transparent",
                            ].join(" ")}
                          >
                            <Check className="h-3 w-3" aria-hidden />
                          </span>
                        </span>
                        <span className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/55">
                          {service.description}
                        </span>
                        <span className="mt-3 flex items-center gap-2 text-xs text-ink/60">
                          <Clock3 className="h-3.5 w-3.5" aria-hidden />
                          {durationLabel(service.durationMinutes)}
                          <span className="text-ink/25">•</span>
                          <span className="font-medium text-petrol">
                            {formatCurrency(service.price)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => setStep(2)}
                    disabled={!serviceId}
                    size="lg"
                  >
                    Elegir fecha
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl text-ink">
                      Elige la fecha
                    </h2>
                    <p className="mt-1 text-sm text-ink/55">
                      {selectedService
                        ? `${selectedService.name} · ${durationLabel(selectedService.durationMinutes)}`
                        : "Selecciona un día disponible."}
                    </p>
                  </div>
                </div>

                <BookingCalendar
                  value={date}
                  minDate={minDate}
                  maxDate={maxDate}
                  onChange={selectDate}
                  disabled={availabilityLoading}
                />

                {availabilityLoading ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/60 px-4 py-3 text-sm text-ink/60">
                    <Spinner />
                    Consultando horarios disponibles…
                  </div>
                ) : null}

                {availabilityError ? (
                  <Alert tone="error" title="No pudimos consultar la fecha">
                    <div className="space-y-3">
                      <p>{availabilityError}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => date && loadAvailability(date)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                        Reintentar
                      </Button>
                    </div>
                  </Alert>
                ) : null}

                {!availabilityLoading &&
                !availabilityError &&
                availability &&
                !availability.isOpen ? (
                  <Alert tone="info" title="Esta fecha no está disponible">
                    {availability.reason ??
                      "No atendemos este día. Por favor elige otra fecha."}
                  </Alert>
                ) : null}

                {!availabilityLoading &&
                !availabilityError &&
                availability?.isOpen &&
                availability.slots.length === 0 ? (
                  <Alert tone="info" title="No quedan horarios disponibles">
                    Prueba con otra fecha o contáctanos para revisar
                    alternativas.
                  </Alert>
                ) : null}

                {!availabilityLoading &&
                !availabilityError &&
                availability?.isOpen &&
                availability.slots.length > 0 ? (
                  <Alert tone="success">
                    Hay {availability.slots.length}{" "}
                    {availability.slots.length === 1
                      ? "horario disponible"
                      : "horarios disponibles"}{" "}
                    para este día.
                  </Alert>
                ) : null}

                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Atrás
                  </Button>
                  <Button
                    size="lg"
                    onClick={() => setStep(3)}
                    disabled={
                      !availability?.isOpen ||
                      availability.slots.length === 0
                    }
                  >
                    Elegir hora
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    Elige la hora
                  </h2>
                  <p className="mt-1 text-sm text-ink/55">
                    {date ? (
                      <span className="capitalize">{formatDateLong(date)}</span>
                    ) : (
                      "Selecciona un horario disponible."
                    )}
                  </p>
                </div>

                {availabilityLoading ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/60 px-4 py-3 text-sm text-ink/60">
                    <Spinner />
                    Actualizando horarios…
                  </div>
                ) : null}

                {availabilityError ? (
                  <Alert tone="error" title="No pudimos cargar los horarios">
                    <div className="space-y-3">
                      <p>{availabilityError}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => date && loadAvailability(date)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                        Reintentar
                      </Button>
                    </div>
                  </Alert>
                ) : null}

                {availability?.isOpen && availability.slots.length > 0 ? (
                  <div
                    className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                    role="radiogroup"
                    aria-label="Horarios disponibles"
                  >
                    {availability.slots.map((item) => {
                      const selected = slot?.startTime === item.startTime;

                      return (
                        <button
                          key={item.startTime}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setSlot(item)}
                          className={[
                            "rounded-xl border px-3 py-3 text-sm transition",
                            selected
                              ? "border-petrol bg-petrol text-beige shadow-glow"
                              : "border-ink/10 bg-white/70 text-ink hover:border-petrol/50 hover:bg-petrol/5",
                          ].join(" ")}
                        >
                          <span className="block font-medium">
                            {formatTimeLabel(item.startTime)}
                          </span>
                          <span
                            className={[
                              "mt-0.5 block text-[0.68rem]",
                              selected ? "text-beige/70" : "text-ink/45",
                            ].join(" ")}
                          >
                            hasta {formatTimeLabel(item.endTime)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {!availabilityLoading &&
                !availabilityError &&
                (!availability?.isOpen ||
                  availability.slots.length === 0) ? (
                  <EmptyState
                    icon={CalendarDays}
                    title="Sin horarios para este día"
                    description="Vuelve atrás y elige otra fecha, o contáctanos para ayudarte."
                    action={
                      <Button variant="outline" onClick={() => setStep(2)}>
                        Elegir otra fecha
                      </Button>
                    }
                  />
                ) : null}

                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Atrás
                  </Button>
                  <Button
                    size="lg"
                    onClick={() => setStep(4)}
                    disabled={!slot}
                  >
                    Continuar
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    Tus datos
                  </h2>
                  <p className="mt-1 text-sm text-ink/55">
                    Usaremos estos datos únicamente para gestionar tu cita.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Nombre completo"
                    htmlFor="fullName"
                    required
                    error={formErrors.fullName}
                    className="sm:col-span-2"
                  >
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
                        aria-hidden
                      />
                      <Input
                        id="fullName"
                        name="fullName"
                        autoComplete="name"
                        className="pl-11"
                        value={form.fullName}
                        onChange={(event) =>
                          updateForm("fullName", event.target.value)
                        }
                        placeholder="Nombre y apellido"
                      />
                    </div>
                  </Field>

                  <Field
                    label="Celular / WhatsApp"
                    htmlFor="phone"
                    required
                    error={formErrors.phone}
                  >
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
                        aria-hidden
                      />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        className="pl-11"
                        value={form.phone}
                        onChange={(event) =>
                          updateForm("phone", event.target.value)
                        }
                        placeholder="300 000 0000"
                      />
                    </div>
                  </Field>

                  <Field
                    label="Correo electrónico"
                    htmlFor="email"
                    error={formErrors.email}
                    hint="Opcional"
                  >
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
                        aria-hidden
                      />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="pl-11"
                        value={form.email}
                        onChange={(event) =>
                          updateForm("email", event.target.value)
                        }
                        placeholder="tucorreo@ejemplo.com"
                      />
                    </div>
                  </Field>

                  <Field
                    label="Notas para tu cita"
                    htmlFor="notes"
                    error={formErrors.notes}
                    hint="Opcional: preferencias, alergias o detalles que debamos saber."
                    className="sm:col-span-2"
                  >
                    <div className="relative">
                      <MessageSquare
                        className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-ink/35"
                        aria-hidden
                      />
                      <Textarea
                        id="notes"
                        name="notes"
                        className="pl-11"
                        value={form.notes}
                        onChange={(event) =>
                          updateForm("notes", event.target.value)
                        }
                        placeholder="Cuéntanos si tienes alguna preferencia."
                        maxLength={500}
                      />
                    </div>
                  </Field>
                </div>

                <div className="hidden" aria-hidden>
                  <label htmlFor="company">No completar este campo</label>
                  <input
                    id="company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={(event) =>
                      updateForm("company", event.target.value)
                    }
                  />
                </div>

                {submitError ? (
                  <Alert tone="error" title="No pudimos agendar tu cita">
                    {submitError}
                  </Alert>
                ) : null}

                <div className="rounded-2xl border border-ink/10 bg-beige/50 px-4 py-3 text-xs leading-relaxed text-ink/60">
                  <ShieldCheck className="mr-2 inline h-4 w-4 text-petrol" aria-hidden />
                  Revisa el resumen antes de confirmar. No solicitamos pagos en
                  línea: el valor se cancela en el salón.
                </div>

                <div className="flex flex-wrap justify-between gap-3">
                  <Button type="button" variant="ghost" onClick={goBack}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Atrás
                  </Button>
                  <Button type="submit" size="lg" loading={submitting}>
                    <CalendarCheck2 className="h-4 w-4" aria-hidden />
                    Confirmar reserva
                  </Button>
                </div>
              </form>
            ) : null}
          </CardBody>
        </Card>
      </div>

      <aside>
        <Card variant="dark" className="lg:sticky lg:top-24">
          <CardBody className="space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-aqua" aria-hidden />
              <p className="eyebrow text-aqua">Tu reserva</p>
            </div>

            <div className="space-y-4 text-sm">
              <SummaryItem
                label="Servicio"
                value={selectedService?.name ?? "Por seleccionar"}
              />
              <SummaryItem
                label="Fecha"
                value={
                  date ? (
                    <span className="capitalize">{formatDateLong(date)}</span>
                  ) : (
                    "Por seleccionar"
                  )
                }
              />
              <SummaryItem
                label="Hora"
                value={slot ? `${formatTimeLabel(slot.startTime)} – ${formatTimeLabel(slot.endTime)}` : "Por seleccionar"}
              />
              <SummaryItem
                label="Duración"
                value={
                  selectedService
                    ? durationLabel(selectedService.durationMinutes)
                    : "—"
                }
              />
            </div>

            <div className="flex items-end justify-between border-t border-white/10 pt-4">
              <span className="text-xs uppercase tracking-[0.18em] text-beige/50">
                Total
              </span>
              <span className="font-display text-2xl text-beige">
                {selectedService
                  ? formatCurrency(selectedService.price)
                  : "—"}
              </span>
            </div>

            <p className="text-[0.68rem] leading-relaxed text-beige/50">
              Sin pagos en línea. Si necesitas cancelar o reprogramar,
              comunícate con nosotros.
            </p>
          </CardBody>
        </Card>
      </aside>
    </div>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[0.68rem] uppercase tracking-[0.16em] text-beige/45">
        {label}
      </span>
      <span className="max-w-[65%] text-right font-medium text-beige">
        {value}
      </span>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/5 pb-2 last:border-none last:pb-0">
      <span className="text-ink/50">{label}</span>
      <span className="text-right font-medium text-ink">{value}</span>
    </div>
  );
}
