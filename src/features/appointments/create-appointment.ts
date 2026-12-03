import "server-only";

import { randomBytes } from "node:crypto";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { ACTIVE_APPOINTMENT_STATUSES } from "@/lib/constants";
import {
  dateKeyToDbDate,
  dayOfWeek,
  diffDays,
  todayKey,
} from "@/lib/date";
import { buildSlots } from "@/features/availability/availability";
import {
  DEFAULT_SETTINGS,
  mapSettings,
} from "@/features/settings/settings";
import { mapAppointment } from "@/features/appointments/appointments";
import type { AppointmentDTO } from "@/types";

export class BookingError extends Error {
  status: number;

  constructor(message: string, status = 409) {
    super(message);
    this.name = "BookingError";
    this.status = status;
  }
}

export type CreateAppointmentServiceInput = {
  serviceId: string;
  date: string;
  startTime: string;
  fullName: string;
  phone: string;
  email: string | null;
  notes: string | null;
};

function generateCode(): string {
  return `MON-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function runCreateAppointment(
  input: CreateAppointmentServiceInput,
): Promise<AppointmentDTO> {
  return prisma.$transaction(
    async (tx) => {
      const service = await tx.service.findUnique({
        where: { id: input.serviceId },
      });

      if (!service || !service.isActive) {
        throw new BookingError(
          "El servicio seleccionado ya no está disponible.",
          404,
        );
      }

      const today = todayKey();

      if (input.date < today) {
        throw new BookingError(
          "La fecha seleccionada ya pasó. Elige otra fecha.",
          409,
        );
      }

      const settingsRecord = await tx.businessSettings.findUnique({
        where: { id: "default" },
      });
      const settings = settingsRecord
        ? mapSettings(settingsRecord)
        : DEFAULT_SETTINGS;

      if (diffDays(today, input.date) > settings.maxAdvanceDays) {
        throw new BookingError(
          `Solo aceptamos reservas con hasta ${settings.maxAdvanceDays} días de anticipación.`,
          409,
        );
      }

      const blocked = await tx.blockedDate.findUnique({
        where: { date: dateKeyToDbDate(input.date) },
      });

      if (blocked) {
        throw new BookingError(
          blocked.reason
            ? `Esta fecha no está disponible: ${blocked.reason}.`
            : "Esta fecha no está disponible.",
          409,
        );
      }

      const businessHour = await tx.businessHour.findUnique({
        where: { dayOfWeek: dayOfWeek(input.date) },
      });

      if (!businessHour || !businessHour.isActive) {
        throw new BookingError("No atendemos este día.", 409);
      }

      const professional = await tx.professional.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      });

      if (!professional) {
        throw new BookingError(
          "No hay disponibilidad configurada. Contacta al negocio.",
          503,
        );
      }

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${professional.id}:${input.date}`}))`;

      const activeAppointments = await tx.appointment.findMany({
        where: {
          appointmentDate: dateKeyToDbDate(input.date),
          professionalId: professional.id,
          status: { in: ACTIVE_APPOINTMENT_STATUSES },
        },
        select: { startTime: true, endTime: true },
      });

      const slots = buildSlots({
        date: input.date,
        durationMinutes: service.durationMinutes,
        openingTime: businessHour.openingTime,
        closingTime: businessHour.closingTime,
        breakStart: businessHour.breakStart,
        breakEnd: businessHour.breakEnd,
        busy: activeAppointments,
        settings,
      });

      const slot = slots.find(
        (candidate) => candidate.startTime === input.startTime,
      );

      if (!slot) {
        throw new BookingError(
          "Ese horario acaba de dejar de estar disponible. Elige otro.",
          409,
        );
      }

      const client = await tx.client.upsert({
        where: { phone: input.phone },
        update: {
          fullName: input.fullName,
          ...(input.email ? { email: input.email } : {}),
        },
        create: {
          fullName: input.fullName,
          phone: input.phone,
          email: input.email,
        },
      });

      const appointment = await tx.appointment.create({
        data: {
          code: generateCode(),
          clientId: client.id,
          serviceId: service.id,
          professionalId: professional.id,
          appointmentDate: dateKeyToDbDate(input.date),
          startTime: slot.startTime,
          endTime: slot.endTime,
          slotKey: slot.startTime,
          price: service.price,
          durationMinutes: service.durationMinutes,
          status: "PENDING",
          notes: input.notes,
        },
        include: { client: true, service: true, professional: true },
      });

      return mapAppointment(appointment);
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15_000,
    },
  );
}

export async function createAppointment(
  input: CreateAppointmentServiceInput,
): Promise<AppointmentDTO> {
  let attempt = 0;

  while (attempt < 3) {
    try {
      return await runCreateAppointment(input);
    } catch (error) {
      if (error instanceof BookingError) throw error;

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          const target = String(error.meta?.target ?? "");

          if (target.includes("code") && attempt < 2) {
            attempt += 1;
            continue;
          }

          throw new BookingError(
            "Ese horario acaba de ser reservado por otra clienta. Elige otro horario.",
            409,
          );
        }

        if (error.code === "P2034" && attempt < 2) {
          attempt += 1;
          continue;
        }
      }

      throw error;
    }
  }

  throw new BookingError(
    "No pudimos completar la reserva por alta demanda. Intenta de nuevo.",
    503,
  );
}
