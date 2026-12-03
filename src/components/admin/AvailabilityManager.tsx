"use client";

import { CalendarOff, Clock3, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { DAY_NAMES } from "@/lib/constants";
import {
  formatDateLong,
  timeToMinutes,
  todayKey,
} from "@/lib/date";
import type { BlockedDateDTO, BusinessHourDTO } from "@/types";

const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function normalizeHours(hours: BusinessHourDTO[]): BusinessHourDTO[] {
  return [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => {
    const found = hours.find((hour) => hour.dayOfWeek === dayOfWeek);
    return (
      found ?? {
        dayOfWeek,
        openingTime: "09:00",
        closingTime: "19:00",
        breakStart: null,
        breakEnd: null,
        isActive: false,
      }
    );
  });
}

export function AvailabilityManager({
  initialHours,
  initialBlockedDates,
}: {
  initialHours: BusinessHourDTO[];
  initialBlockedDates: BlockedDateDTO[];
}) {
  const [hours, setHours] = useState(() => normalizeHours(initialHours));
  const [hoursSaving, setHoursSaving] = useState(false);
  const [hoursNotice, setHoursNotice] = useState("");
  const [hoursError, setHoursError] = useState("");

  const [blockedDates, setBlockedDates] = useState(initialBlockedDates);
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");
  const [blockedSaving, setBlockedSaving] = useState(false);
  const [blockedNotice, setBlockedNotice] = useState("");
  const [blockedError, setBlockedError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function updateHour(dayOfWeek: number, patch: Partial<BusinessHourDTO>) {
    setHours((current) =>
      current.map((hour) =>
        hour.dayOfWeek === dayOfWeek ? { ...hour, ...patch } : hour,
      ),
    );
    setHoursNotice("");
  }

  async function saveHours(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setHoursError("");
    setHoursNotice("");

    for (const hour of hours) {
      if (!hour.isActive) continue;

      if (timeToMinutes(hour.openingTime) >= timeToMinutes(hour.closingTime)) {
        setHoursError(
          `${DAY_NAMES[hour.dayOfWeek]}: la hora de cierre debe ser posterior a la de apertura.`,
        );
        return;
      }

      const hasBreakStart = Boolean(hour.breakStart);
      const hasBreakEnd = Boolean(hour.breakEnd);

      if (hasBreakStart !== hasBreakEnd) {
        setHoursError(
          `${DAY_NAMES[hour.dayOfWeek]}: completa el inicio y el fin del descanso, o deja ambos vacíos.`,
        );
        return;
      }

      if (
        hour.breakStart &&
        hour.breakEnd &&
        timeToMinutes(hour.breakStart) >= timeToMinutes(hour.breakEnd)
      ) {
        setHoursError(
          `${DAY_NAMES[hour.dayOfWeek]}: el descanso debe terminar después de iniciar.`,
        );
        return;
      }
    }

    setHoursSaving(true);

    try {
      const response = await fetch("/api/admin/business-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hours }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const detail = Array.isArray(data?.details)
          ? data.details[0]?.message
          : null;
        throw new Error(
          detail
            ? `${data?.error ?? "Revisa los horarios."} ${detail}`
            : (data?.error ?? "No pudimos guardar los horarios."),
        );
      }

      setHours(normalizeHours((data?.hours ?? hours) as BusinessHourDTO[]));
      setHoursNotice("Horarios actualizados correctamente.");
    } catch (caught) {
      setHoursError(
        caught instanceof Error
          ? caught.message
          : "No pudimos guardar los horarios.",
      );
    } finally {
      setHoursSaving(false);
    }
  }

  async function addBlockedDate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBlockedError("");
    setBlockedNotice("");

    if (!newDate) {
      setBlockedError("Selecciona una fecha para bloquear.");
      return;
    }

    setBlockedSaving(true);

    try {
      const response = await fetch("/api/admin/blocked-dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newDate, reason: newReason }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos bloquear la fecha.");
      }

      const blocked = data?.blockedDate as BlockedDateDTO | undefined;
      if (blocked) {
        setBlockedDates((current) =>
          [...current.filter((item) => item.id !== blocked.id), blocked].sort(
            (a, b) => a.date.localeCompare(b.date),
          ),
        );
      }
      setNewDate("");
      setNewReason("");
      setBlockedNotice("Fecha bloqueada correctamente.");
    } catch (caught) {
      setBlockedError(
        caught instanceof Error
          ? caught.message
          : "No pudimos bloquear la fecha.",
      );
    } finally {
      setBlockedSaving(false);
    }
  }

  async function removeBlocked(id: string) {
    if (!window.confirm("¿Desbloquear esta fecha? Volverá a estar disponible.")) {
      return;
    }

    setDeletingId(id);
    setBlockedError("");
    setBlockedNotice("");

    try {
      const response = await fetch(`/api/admin/blocked-dates/${id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos desbloquear la fecha.");
      }

      setBlockedDates((current) => current.filter((item) => item.id !== id));
      setBlockedNotice("Fecha desbloqueada.");
    } catch (caught) {
      setBlockedError(
        caught instanceof Error
          ? caught.message
          : "No pudimos desbloquear la fecha.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-petrol" aria-hidden />
            <p className="eyebrow text-petrol">Horario semanal</p>
          </div>
          <h2 className="mt-1 font-display text-2xl text-ink">
            Días y horas de atención
          </h2>
          <p className="mt-1 text-xs text-ink/50">
            Zona horaria America/Bogota. Los cambios aplican a nuevas reservas.
          </p>
        </CardHeader>
        <CardBody className="pt-4">
          <form onSubmit={saveHours} className="space-y-3">
            {hoursNotice ? <Alert tone="success">{hoursNotice}</Alert> : null}
            {hoursError ? <Alert tone="error">{hoursError}</Alert> : null}

            <div className="space-y-2">
              {DISPLAY_ORDER.map((dayOfWeek) => {
                const hour = hours.find(
                  (item) => item.dayOfWeek === dayOfWeek,
                );
                if (!hour) return null;

                return (
                  <div
                    key={dayOfWeek}
                    className={`rounded-2xl border px-3 py-3 transition ${
                      hour.isActive
                        ? "border-petrol/25 bg-white/70"
                        : "border-ink/10 bg-ink/[0.02]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={hour.isActive}
                          onChange={(event) =>
                            updateHour(dayOfWeek, {
                              isActive: event.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-ink/30 text-petrol focus:ring-petrol/30"
                        />
                        {DAY_NAMES[dayOfWeek]}
                      </label>

                      {hour.isActive ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink/60">
                          <input
                            type="time"
                            aria-label={`Apertura de ${DAY_NAMES[dayOfWeek]}`}
                            value={hour.openingTime}
                            onChange={(event) =>
                              updateHour(dayOfWeek, {
                                openingTime: event.target.value,
                              })
                            }
                            className="h-9 rounded-lg border border-ink/15 bg-white px-2 text-xs text-ink outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/15"
                          />
                          <span>a</span>
                          <input
                            type="time"
                            aria-label={`Cierre de ${DAY_NAMES[dayOfWeek]}`}
                            value={hour.closingTime}
                            onChange={(event) =>
                              updateHour(dayOfWeek, {
                                closingTime: event.target.value,
                              })
                            }
                            className="h-9 rounded-lg border border-ink/15 bg-white px-2 text-xs text-ink outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/15"
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-ink/40">Cerrado</span>
                      )}
                    </div>

                    {hour.isActive ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink/50">
                        <span className="uppercase tracking-[0.12em]">
                          Descanso
                        </span>
                        <input
                          type="time"
                          aria-label={`Inicio del descanso de ${DAY_NAMES[dayOfWeek]}`}
                          value={hour.breakStart ?? ""}
                          onChange={(event) =>
                            updateHour(dayOfWeek, {
                              breakStart: event.target.value || null,
                            })
                          }
                          className="h-8 rounded-lg border border-ink/15 bg-white px-2 text-xs text-ink outline-none focus:border-petrol"
                        />
                        <span>a</span>
                        <input
                          type="time"
                          aria-label={`Fin del descanso de ${DAY_NAMES[dayOfWeek]}`}
                          value={hour.breakEnd ?? ""}
                          onChange={(event) =>
                            updateHour(dayOfWeek, {
                              breakEnd: event.target.value || null,
                            })
                          }
                          className="h-8 rounded-lg border border-ink/15 bg-white px-2 text-xs text-ink outline-none focus:border-petrol"
                        />
                        <span className="text-ink/35">Opcional</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={hoursSaving}>
                <Save className="h-4 w-4" aria-hidden />
                Guardar horarios
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarOff className="h-4 w-4 text-terracotta" aria-hidden />
              <p className="eyebrow text-terracotta">Excepciones</p>
            </div>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Fechas bloqueadas
            </h2>
            <p className="mt-1 text-xs text-ink/50">
              Festivos, vacaciones o cierres puntuales.
            </p>
          </CardHeader>
          <CardBody className="space-y-4 pt-4">
            {blockedNotice ? (
              <Alert tone="success">{blockedNotice}</Alert>
            ) : null}
            {blockedError ? <Alert tone="error">{blockedError}</Alert> : null}

            <form onSubmit={addBlockedDate} className="space-y-3">
              <Field label="Fecha" htmlFor="blocked-date" required>
                <Input
                  id="blocked-date"
                  type="date"
                  min={todayKey()}
                  value={newDate}
                  onChange={(event) => setNewDate(event.target.value)}
                />
              </Field>
              <Field label="Motivo" htmlFor="blocked-reason" hint="Opcional">
                <Input
                  id="blocked-reason"
                  value={newReason}
                  onChange={(event) => setNewReason(event.target.value)}
                  placeholder="Festivo, mantenimiento…"
                />
              </Field>
              <Button
                type="submit"
                variant="accent"
                fullWidth
                loading={blockedSaving}
              >
                <Plus className="h-4 w-4" aria-hidden />
                Bloquear fecha
              </Button>
            </form>

            {blockedDates.length === 0 ? (
              <EmptyState
                icon={CalendarOff}
                title="Sin fechas bloqueadas"
                description="Agrega excepciones cuando no haya atención."
              />
            ) : (
              <div className="divide-y divide-ink/5">
                {blockedDates.map((blocked) => (
                  <div
                    key={blocked.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium capitalize text-ink">
                        {formatDateLong(blocked.date)}
                      </p>
                      {blocked.reason ? (
                        <p className="text-xs text-ink/50">{blocked.reason}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeBlocked(blocked.id)}
                      disabled={deletingId === blocked.id}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink/50 transition hover:border-red-600 hover:text-red-700 disabled:opacity-50"
                      aria-label={`Desbloquear ${blocked.date}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
