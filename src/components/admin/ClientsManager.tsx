"use client";

import { Mail, Phone, RefreshCw, Search, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { formatDateShort } from "@/lib/date";
import { initials } from "@/lib/utils";
import type { ClientDTO } from "@/types";

export function ClientsManager({
  initialClients,
}: {
  initialClients: ClientDTO[];
}) {
  const [clients, setClients] = useState(initialClients);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load(term: string) {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (term.trim()) params.set("search", term.trim());

    try {
      const response = await fetch(`/api/admin/clients?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "No pudimos cargar los clientes.");
      }

      setClients((data?.clients ?? []) as ClientDTO[]);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "No pudimos cargar los clientes.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(search);
  }

  function resetSearch() {
    setSearch("");
    void load("");
  }

  return (
    <Card>
      <CardBody className="space-y-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
              aria-hidden
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, teléfono o correo"
              aria-label="Buscar clientes"
              className="h-11 w-full rounded-xl border border-ink/15 bg-white/80 pl-11 pr-4 text-sm text-ink outline-none transition focus:border-petrol focus:ring-2 focus:ring-petrol/15"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              <Search className="h-4 w-4" aria-hidden />
              Buscar
            </Button>
            <Button
              type="button"
              variant="subtle"
              onClick={resetSearch}
              disabled={loading}
            >
              <X className="h-4 w-4" aria-hidden />
              Limpiar
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-ink/5 py-2 text-xs text-ink/50">
          <span>
            {clients.length} {clients.length === 1 ? "clienta" : "clientas"}
          </span>
          <button
            type="button"
            onClick={() => void load(search)}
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
            Cargando clientes…
          </div>
        ) : clients.length === 0 ? (
          <EmptyState
            title="No encontramos clientes"
            description="Las clientas aparecen aquí cuando realizan su primera reserva."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.14em] text-ink/40">
                  <th className="pb-3 pr-3 font-medium">Clienta</th>
                  <th className="pb-3 pr-3 font-medium">Contacto</th>
                  <th className="pb-3 pr-3 font-medium">Citas</th>
                  <th className="pb-3 font-medium">Última cita</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {clients.map((client) => (
                  <tr key={client.id} className="align-top">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol/10 text-xs font-medium text-petrol">
                          {initials(client.fullName)}
                        </span>
                        <div>
                          <p className="font-medium text-ink">
                            {client.fullName}
                          </p>
                          <p className="text-xs text-ink/40">
                            Registrada el{" "}
                            {formatDateShort(client.createdAt.slice(0, 10))}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <a
                        href={`tel:${client.phone}`}
                        className="flex items-center gap-1.5 text-xs text-petrol hover:underline"
                      >
                        <Phone className="h-3 w-3" aria-hidden />
                        {client.phone}
                      </a>
                      {client.email ? (
                        <a
                          href={`mailto:${client.email}`}
                          className="mt-1 flex items-center gap-1.5 text-xs text-ink/50 hover:text-petrol"
                        >
                          <Mail className="h-3 w-3" aria-hidden />
                          {client.email}
                        </a>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3 text-ink/70">
                      {client.appointmentCount ?? 0}
                    </td>
                    <td className="py-3 text-ink/70">
                      {client.lastAppointmentDate
                        ? formatDateShort(client.lastAppointmentDate)
                        : "—"}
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
