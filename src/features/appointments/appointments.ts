import "server-only";

import type {
  Appointment,
  AppointmentStatus,
  Client,
  Professional,
  Service,
} from "@prisma/client";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { ACTIVE_APPOINTMENT_STATUSES } from "@/lib/constants";
import { addDays, dateKeyToDbDate, dbDateToKey, todayKey } from "@/lib/date";
import type { UpdateAppointmentInput } from "@/lib/validations/appointment";
import type { AppointmentDTO, DashboardStats } from "@/types";

export type AppointmentWithRelations = Appointment & {
  client: Client;
  service: Service;
  professional: Professional;
};

const appointmentInclude = {
  client: true,
  service: true,
  professional: true,
} satisfies Prisma.AppointmentInclude;

export function mapAppointment(
  appointment: AppointmentWithRelations,
): AppointmentDTO {
  return {
    id: appointment.id,
    code: appointment.code,
    appointmentDate: dbDateToKey(appointment.appointmentDate),
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    price: Number(appointment.price),
    durationMinutes: appointment.durationMinutes,
    status: appointment.status,
    notes: appointment.notes,
    createdAt: appointment.createdAt.toISOString(),
    client: {
      id: appointment.client.id,
      fullName: appointment.client.fullName,
      phone: appointment.client.phone,
      email: appointment.client.email,
    },
    service: {
      id: appointment.service.id,
      name: appointment.service.name,
      durationMinutes: appointment.service.durationMinutes,
    },
    professional: {
      id: appointment.professional.id,
      name: appointment.professional.name,
    },
  };
}

export type AppointmentFilters = {
  search?: string;
  status?: AppointmentStatus;
  date?: string;
  from?: string;
  to?: string;
  limit?: number;
};

export async function listAppointments(
  filters: AppointmentFilters = {},
): Promise<AppointmentDTO[]> {
  const where: Prisma.AppointmentWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.date) {
    where.appointmentDate = dateKeyToDbDate(filters.date);
  } else if (filters.from || filters.to) {
    where.appointmentDate = {
      ...(filters.from ? { gte: dateKeyToDbDate(filters.from) } : {}),
      ...(filters.to ? { lte: dateKeyToDbDate(filters.to) } : {}),
    };
  }

  if (filters.search) {
    const search = filters.search.trim();
    where.OR = [
      { code: { contains: search, mode: "insensitive" } },
      { client: { fullName: { contains: search, mode: "insensitive" } } },
      { client: { phone: { contains: search } } },
    ];
  }

  const appointments = await prisma.appointment.findMany({
    where,
    include: appointmentInclude,
    orderBy: [{ appointmentDate: "desc" }, { startTime: "desc" }],
    take: filters.limit ?? 200,
  });

  return appointments.map(mapAppointment);
}

export async function getAppointmentById(
  id: string,
): Promise<AppointmentDTO | null> {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: appointmentInclude,
  });

  return appointment ? mapAppointment(appointment) : null;
}

export async function getAppointmentByCode(
  code: string,
): Promise<AppointmentDTO | null> {
  const appointment = await prisma.appointment.findUnique({
    where: { code },
    include: appointmentInclude,
  });

  return appointment ? mapAppointment(appointment) : null;
}

export async function updateAppointment(
  id: string,
  input: UpdateAppointmentInput,
): Promise<AppointmentDTO | null> {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) return null;

  const nextStatus = input.status ?? existing.status;
  const slotKey = ACTIVE_APPOINTMENT_STATUSES.includes(nextStatus)
    ? existing.startTime
    : null;

  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      ...(input.status ? { status: input.status } : {}),
      slotKey,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    },
    include: appointmentInclude,
  });

  return mapAppointment(appointment);
}

export async function listUpcomingAppointments(
  limit = 6,
): Promise<AppointmentDTO[]> {
  const appointments = await prisma.appointment.findMany({
    where: {
      appointmentDate: { gte: dateKeyToDbDate(todayKey()) },
      status: { in: ACTIVE_APPOINTMENT_STATUSES },
    },
    include: appointmentInclude,
    orderBy: [{ appointmentDate: "asc" }, { startTime: "asc" }],
    take: limit,
  });

  return appointments.map(mapAppointment);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = todayKey();
  const weekStart = addDays(today, -6);
  const todayDate = dateKeyToDbDate(today);
  const weekStartDate = dateKeyToDbDate(weekStart);

  const [
    todayCount,
    pendingCount,
    confirmedCount,
    cancelledCount,
    completedCount,
    activeRevenue,
    confirmedRevenue,
    clientCount,
    serviceCount,
    upcoming,
    weekAppointments,
  ] = await Promise.all([
    prisma.appointment.count({
      where: {
        appointmentDate: todayDate,
        status: { not: "CANCELLED" },
      },
    }),
    prisma.appointment.count({ where: { status: "PENDING" } }),
    prisma.appointment.count({ where: { status: "CONFIRMED" } }),
    prisma.appointment.count({ where: { status: "CANCELLED" } }),
    prisma.appointment.count({ where: { status: "COMPLETED" } }),
    prisma.appointment.aggregate({
      where: { status: { in: ACTIVE_APPOINTMENT_STATUSES } },
      _sum: { price: true },
    }),
    prisma.appointment.aggregate({
      where: { status: "CONFIRMED" },
      _sum: { price: true },
    }),
    prisma.client.count(),
    prisma.service.count({ where: { isActive: true } }),
    listUpcomingAppointments(6),
    prisma.appointment.findMany({
      where: {
        appointmentDate: { gte: weekStartDate, lte: todayDate },
        status: { not: "CANCELLED" },
      },
      select: { appointmentDate: true },
    }),
  ]);

  const countsByDay = new Map<string, number>();
  for (let index = 0; index < 7; index += 1) {
    countsByDay.set(addDays(weekStart, index), 0);
  }

  for (const appointment of weekAppointments) {
    const key = dbDateToKey(appointment.appointmentDate);
    countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
  }

  return {
    todayCount,
    pendingCount,
    confirmedCount,
    cancelledCount,
    completedCount,
    estimatedRevenue: Number(activeRevenue._sum.price ?? 0),
    confirmedRevenue: Number(confirmedRevenue._sum.price ?? 0),
    clientCount,
    serviceCount,
    upcoming,
    lastSevenDays: Array.from(countsByDay.entries()).map(([date, count]) => ({
      date,
      count,
    })),
  };
}

