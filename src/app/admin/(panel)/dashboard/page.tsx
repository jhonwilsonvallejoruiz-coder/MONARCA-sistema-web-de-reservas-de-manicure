import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  QrCode,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { getDashboardStats } from "@/features/appointments/appointments";
import { DAY_NAMES_SHORT } from "@/lib/constants";
import {
  dayOfWeek,
  formatDateLong,
  formatTimeLabel,
  todayKey,
} from "@/lib/date";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  let stats: DashboardStats | null = null;
  let error = "";

  try {
    stats = await getDashboardStats();
  } catch (caught) {
    console.error("Error cargando dashboard:", caught);
    error =
      "No pudimos cargar el resumen. Verifica la conexión con la base de datos e inténtalo de nuevo.";
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow={formatDateLong(todayKey())}
        title="Resumen del día"
        description="Una vista rápida de la operación de Monarca: citas, ingresos y próximos encuentros."
        actions={
          <ButtonLink href="/admin/appointments" variant="primary">
            Gestionar citas
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        }
      />

      {error || !stats ? (
        <Alert tone="error" title="Panel no disponible">
          {error || "No pudimos cargar la información del panel."}
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={CalendarDays}
              label="Citas para hoy"
              value={String(stats.todayCount)}
              hint="Reservas activas del día"
              tone="petrol"
            />
            <StatCard
              icon={Clock3}
              label="Pendientes"
              value={String(stats.pendingCount)}
              hint="Por confirmar"
              tone="terracotta"
            />
            <StatCard
              icon={CheckCircle2}
              label="Confirmadas"
              value={String(stats.confirmedCount)}
              hint="Listas para atender"
              tone="success"
            />
            <StatCard
              icon={Wallet}
              label="Ingresos activos"
              value={formatCurrency(stats.estimatedRevenue)}
              hint={`${formatCurrency(stats.confirmedRevenue)} confirmados`}
              tone="aqua"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <p className="eyebrow text-petrol">Agenda</p>
                  <h2 className="mt-1 font-display text-2xl text-ink">
                    Próximas citas
                  </h2>
                </div>
                <Link
                  href="/admin/appointments"
                  className="text-xs font-medium uppercase tracking-[0.16em] text-petrol transition hover:text-terracotta"
                >
                  Ver todas
                </Link>
              </CardHeader>
              <CardBody className="pt-4">
                {stats.upcoming.length === 0 ? (
                  <EmptyState
                    icon={CalendarDays}
                    title="Sin citas próximas"
                    description="Cuando se registren nuevas reservas aparecerán aquí."
                    action={
                      <ButtonLink href="/reservar" target="_blank" variant="outline">
                        Ir a reservas
                      </ButtonLink>
                    }
                  />
                ) : (
                  <div className="divide-y divide-ink/5">
                    {stats.upcoming.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-petrol/8 px-2 py-1.5 text-center">
                            <span className="text-[0.6rem] uppercase tracking-[0.12em] text-petrol/60">
                              {appointment.appointmentDate.slice(8, 10)}/
                              {appointment.appointmentDate.slice(5, 7)}
                            </span>
                            <span className="text-xs font-medium text-petrol">
                              {formatTimeLabel(appointment.startTime)}
                            </span>
                          </span>
                          <div>
                            <p className="text-sm font-medium text-ink">
                              {appointment.client.fullName}
                            </p>
                            <p className="text-xs text-ink/50">
                              {appointment.service.name} ·{" "}
                              {appointment.professional.name}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={appointment.status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <p className="eyebrow text-petrol">Últimos 7 días</p>
                  <h2 className="mt-1 font-display text-2xl text-ink">
                    Flujo de citas
                  </h2>
                </CardHeader>
                <CardBody className="pt-4">
                  <div className="flex h-36 items-end gap-2">
                    {stats.lastSevenDays.map((day) => {
                      const max = Math.max(
                        1,
                        ...stats.lastSevenDays.map((item) => item.count),
                      );
                      const height = Math.max(
                        6,
                        Math.round((day.count / max) * 100),
                      );
                      const weekday = DAY_NAMES_SHORT[dayOfWeek(day.date)];

                      return (
                        <div
                          key={day.date}
                          className="flex flex-1 flex-col items-center gap-2"
                        >
                          <span className="text-[0.65rem] font-medium text-ink/50">
                            {day.count}
                          </span>
                          <div className="flex h-24 w-full items-end rounded-full bg-ink/5">
                            <div
                              className="w-full rounded-full bg-petrol/80 transition-all"
                              style={{ height: `${height}%` }}
                              title={`${day.count} citas`}
                            />
                          </div>
                          <span className="text-[0.6rem] uppercase tracking-[0.1em] text-ink/40">
                            {weekday}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardBody className="grid grid-cols-2 gap-3">
                  <QuickLink
                    href="/admin/clients"
                    icon={Users}
                    label="Clientes"
                    value={String(stats.clientCount)}
                  />
                  <QuickLink
                    href="/admin/services"
                    icon={TrendingUp}
                    label="Servicios activos"
                    value={String(stats.serviceCount)}
                  />
                  <QuickLink
                    href="/admin/settings"
                    icon={QrCode}
                    label="Código QR"
                    value="Ver"
                  />
                  <QuickLink
                    href="/admin/availability"
                    icon={Clock3}
                    label="Horarios"
                    value="Editar"
                  />
                </CardBody>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  tone: "petrol" | "terracotta" | "success" | "aqua";
}) {
  const tones = {
    petrol: "bg-petrol/10 text-petrol",
    terracotta: "bg-terracotta/10 text-terracotta",
    success: "bg-emerald-700/10 text-emerald-700",
    aqua: "bg-aqua/20 text-petrol-deep",
  } as const;

  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex items-center justify-between">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full ${tones[tone]}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        </div>
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-ink/45">
            {label}
          </p>
          <p className="mt-1 font-display text-3xl leading-none text-ink">
            {value}
          </p>
          <p className="mt-2 text-xs text-ink/45">{hint}</p>
        </div>
      </CardBody>
    </Card>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  value,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-ink/10 bg-white/60 p-3 transition hover:border-petrol/40 hover:bg-white"
    >
      <Icon className="h-4 w-4 text-petrol" aria-hidden />
      <p className="mt-2 text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">
        {label}
      </p>
      <p className="font-display text-xl text-ink group-hover:text-petrol">
        {value}
      </p>
    </Link>
  );
}
