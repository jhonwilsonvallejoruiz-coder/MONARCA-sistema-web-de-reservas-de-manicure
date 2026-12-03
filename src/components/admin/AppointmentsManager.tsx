"use client";

import { Filter, RefreshCw, Search, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { APPOINTMENT_STATUS_META } from "@/lib/constants";
import { formatDateShort, formatTimeLabel } from "@/lib/date";
import { formatCurrency } from "@/lib/utils";
import type { AppointmentStatus } from "@prisma/client";
import type { AppointmentDTO } from "@/types";

type Filters = {
  search: string;
  status: string;
  date: string;
};

const EMPTY_FILTERS: Filters = { search: "", status: "", date: "" };

export function AppointmentsManager({
  initialAppointments,
}: {
  initialAppointments: AppointmentDTO[];
}) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function load(nextFilters: Filters) {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (nextFilters.search.trim()) params.set("search", nextFilters.search.trim());
    if (nextFilters.status) params.set("status", nextFilters.status);
    if (nextFilters.date) params.set("date", nextFilters.date);

    try {
      const response = await fetch(
        `/api/admin/appointments?${params.toString()}`,
        { cache: "no-store" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos cargar las citas.");
      }

      setAppointments((data?.appointments ?? []) as AppointmentDTO[]);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos cargar las citas.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(filters);
  }

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
    void load(EMPTY_FILTERS);
  }

  async function updateStatus(id: string, status: AppointmentStatus) {
    setUpdatingId(id);
    setError("");

    try {
      const response = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos actualizar la cita.");
      }

      const updated = data?.appointment as AppointmentDTO | undefined;
      if (updated) {
        setAppointments((current) =>
          current.map((appointment) =>
            appointment.id === id ? updated : appointment,
          ),
        );
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos actualizar la cita.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const pending = appointments.filter(
    (appointment) => appointment.status === "PENDING",
  ).length;

  return (
    <Card>
      <CardBody className="space-y-5">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 lg:flex-row lg:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="search"
              className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink/50"
            >
              Buscar
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
                aria-hidden
              />
              <input
                id="search"
                value={filters.search}
                onChange={(event) =>
                  setFilters((previous) => ({
                    ...previous,
                    search: event.target.value,
                  }))
                }
                placeholder="Nombre, teléfono o código"
                className="h-11 w-full rounded-xl border border-ink/15 bg-white/80 pl-11 pr-4 text-sm text-ink outline-none transition focus:border-petrol focus:ring-2 focus:ring-petrol/15"
              />
            </div>
          </div>

          <div className="w-full lg:w-44">
            <label
              htmlFor="status"
              className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink/50"
            >
              Estado
            </label>
            <select
              id="status"
              value={filters.status}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  status: event.target.value,
                }))
              }
              className="h-11 w-full rounded-xl border border-ink/15 bg-white/80 px-3 text-sm text-ink outline-none transition focus:border-petrol focus:ring-2 focus:ring-petrol/15"
            >
              <option value="">Todos</option>
              {Object.entries(APPOINTMENT_STATUS_META).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-44">
            <label
              htmlFor="date"
              className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink/50"
            >
              Fecha
            </label>
            <input
              id="date"
              type="date"
              value={filters.date}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  date: event.target.value,
                }))
              }
              className="h-11 w-full rounded-xl border border-ink/15 bg-white/80 px-3 text-sm text-ink outline-none transition focus:border-petrol focus:ring-2 focus:ring-petrol/15"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              <Filter className="h-4 w-4" aria-hidden />
              Filtrar
            </Button>
            <Button
              type="button"
              variant="subtle"
              onClick={resetFilters}
              disabled={loading}
            >
              <X className="h-4 w-4" aria-hidden />
              Limpiar
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-ink/5 py-2 text-xs text-ink/50">
          <span>
            {appointments.length}{" "}
            {appointments.length === 1 ? "reserva" : "reservas"}
            {pending > 0 ? ` · ${pending} pendientes` : ""}
          </span>
          <button
            type="button"
            onClick={() => void load(filters)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-petrol transition hover:text-terracotta disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden
            />
            Actualizar
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-700/25 bg-red-700/10 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-ink/50">
            <Spinner />
            Cargando citas…
          </div>
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No hay citas con estos filtros"
            description="Prueba con otros criterios o limpia los filtros para ver todas las reservas."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.14em] text-ink/40">
                  <th className="pb-3 pr-3 font-medium">Fecha y hora</th>
                  <th className="pb-3 pr-3 font-medium">Cliente</th>
                  <th className="pb-3 pr-3 font-medium">Servicio</th>
                  <th className="pb-3 pr-3 font-medium">Código</th>
                  <th className="pb-3 pr-3 font-medium">Total</th>
                  <th className="pb-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="align-top">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-ink">
                        {formatDateShort(appointment.appointmentDate)}
                      </p>
                      <p className="text-xs text-ink/50">
                        {formatTimeLabel(appointment.startTime)} –{" "}
                        {formatTimeLabel(appointment.endTime)}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-medium text-ink">
                        {appointment.client.fullName}
                      </p>
                      <a
                        href={`tel:${appointment.client.phone}`}
                        className="text-xs text-petrol hover:underline"
                      >
                        {appointment.client.phone}
                      </a>
                      {appointment.client.email ? (
                        <p className="text-xs text-ink/45">
                          {appointment.client.email}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-ink">{appointment.service.name}</p>
                      <p className="text-xs text-ink/45">
                        {appointment.professional.name}
                      </p>
                      {appointment.notes ? (
                        <p
                          className="mt-1 max-w-[16rem] text-xs italic text-ink/45"
                          title={appointment.notes}
                        >
                          {appointment.notes}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-ink/60">
                      {appointment.code}
                    </td>
                    <td className="py-3 pr-3 text-ink">
                      {formatCurrency(appointment.price)}
                    </td>
                    <td className="py-3">
                      <div className="space-y-2">
                        <StatusBadge status={appointment.status} />
                        <select
                          aria-label={`Cambiar estado de ${appointment.client.fullName}`}
                          value={appointment.status}
                          disabled={updatingId === appointment.id}
                          onChange={(event) =>
                            void updateStatus(
                              appointment.id,
                              event.target.value as AppointmentStatus,
                            )
                          }
                          className="block h-9 w-full rounded-lg border border-ink/15 bg-white px-2 text-xs text-ink outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/15 disabled:opacity-60"
                        >
                          {Object.entries(APPOINTMENT_STATUS_META).map(
                            ([value, meta]) => (
                              <option key={value} value={value}>
                                {meta.label}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
