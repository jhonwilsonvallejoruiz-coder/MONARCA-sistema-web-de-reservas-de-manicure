import "server-only";

import { prisma } from "@/lib/prisma";
import type { AvailabilityResult, AvailabilitySlot } from "@/types";
import { ACTIVE_APPOINTMENT_STATUSES } from "@/lib/constants";
import {
  currentMinutes,
  dateKeyToDbDate,
  dayOfWeek,
  diffDays,
  formatTimeLabel,
  minutesToTime,
  todayKey,
  timeToMinutes,
} from "@/lib/date";
import { getSettings } from "@/features/settings/settings";
import type { BusinessSettingsDTO } from "@/types";

type BusyBlock = { startTime: string; endTime: string };

type BuildSlotsInput = {
  date: string;
  durationMinutes: number;
  openingTime: string;
  closingTime: string;
  breakStart: string | null;
  breakEnd: string | null;
  busy: BusyBlock[];
  settings: BusinessSettingsDTO;
  now?: Date;
};

export function hasEnoughGap(
  start: number,
  end: number,
  block: BusyBlock,
  bufferMinutes: number,
): boolean {
  const blockStart = timeToMinutes(block.startTime);
  const blockEnd = timeToMinutes(block.endTime);

  return end + bufferMinutes <= blockStart || start >= blockEnd + bufferMinutes;
}

export function buildSlots(input: BuildSlotsInput): AvailabilitySlot[] {
  const {
    date,
    durationMinutes,
    openingTime,
    closingTime,
    breakStart,
    breakEnd,
    busy,
    settings,
    now = new Date(),
  } = input;

  const today = todayKey(now);
  const opening = timeToMinutes(openingTime);
  const closing = timeToMinutes(closingTime);
  const step = Math.max(5, settings.slotIntervalMinutes);
  const buffer = Math.max(0, settings.bufferMinutes);
  const nowMinutes = currentMinutes(now);

  const blocks: BusyBlock[] = [...busy];

  if (breakStart && breakEnd) {
    blocks.push({ startTime: breakStart, endTime: breakEnd });
  }

  const slots: AvailabilitySlot[] = [];

  for (let start = opening; start + durationMinutes <= closing; start += step) {
    const end = start + durationMinutes;

    if (date === today && start < nowMinutes + settings.minNoticeMinutes) {
      continue;
    }

    const overlaps = blocks.some(
      (block) => !hasEnoughGap(start, end, block, buffer),
    );

    if (overlaps) continue;

    const startTime = minutesToTime(start);
    const endTime = minutesToTime(end);
    slots.push({
      startTime,
      endTime,
      label: formatTimeLabel(startTime),
    });
  }

  return slots;
}

function closedResult(
  date: string,
  serviceId: string,
  serviceName: string,
  durationMinutes: number,
  reason: string,
  minNoticeMinutes: number,
): AvailabilityResult {
  return {
    date,
    serviceId,
    serviceName,
    durationMinutes,
    slots: [],
    isOpen: false,
    reason,
    minNoticeMinutes,
  };
}

export async function getAvailability(
  serviceId: string,
  date: string,
): Promise<AvailabilityResult> {
  const settings = await getSettings();
  const service = await prisma.service.findUnique({ where: { id: serviceId } });

  if (!service || !service.isActive) {
    return closedResult(
      date,
      serviceId,
      "Servicio no disponible",
      0,
      "Este servicio ya no está disponible.",
      settings.minNoticeMinutes,
    );
  }

  const today = todayKey();

  if (date < today) {
    return closedResult(
      date,
      serviceId,
      service.name,
      service.durationMinutes,
      "No puedes reservar en una fecha pasada.",
      settings.minNoticeMinutes,
    );
  }

  if (diffDays(today, date) > settings.maxAdvanceDays) {
    return closedResult(
      date,
      serviceId,
      service.name,
      service.durationMinutes,
      `Solo aceptamos reservas con hasta ${settings.maxAdvanceDays} días de anticipación.`,
      settings.minNoticeMinutes,
    );
  }

  const blocked = await prisma.blockedDate.findUnique({
    where: { date: dateKeyToDbDate(date) },
  });

  if (blocked) {
    return closedResult(
      date,
      serviceId,
      service.name,
      service.durationMinutes,
      blocked.reason
        ? `Fecha no disponible: ${blocked.reason}.`
        : "Esta fecha no está disponible.",
      settings.minNoticeMinutes,
    );
  }

  const weekday = dayOfWeek(date);
  const businessHour = await prisma.businessHour.findUnique({
    where: { dayOfWeek: weekday },
  });

  if (!businessHour || !businessHour.isActive) {
    return closedResult(
      date,
      serviceId,
      service.name,
      service.durationMinutes,
      "No atendemos este día.",
      settings.minNoticeMinutes,
    );
  }

  const professional = await prisma.professional.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  if (!professional) {
    return closedResult(
      date,
      serviceId,
      service.name,
      service.durationMinutes,
      "Aún no hay disponibilidad configurada.",
      settings.minNoticeMinutes,
    );
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      appointmentDate: dateKeyToDbDate(date),
      professionalId: professional.id,
      status: { in: ACTIVE_APPOINTMENT_STATUSES },
    },
    select: { startTime: true, endTime: true },
  });

  const slots = buildSlots({
    date,
    durationMinutes: service.durationMinutes,
    openingTime: businessHour.openingTime,
    closingTime: businessHour.closingTime,
    breakStart: businessHour.breakStart,
    breakEnd: businessHour.breakEnd,
    busy: appointments,
    settings,
  });

  return {
    date,
    serviceId,
    serviceName: service.name,
    durationMinutes: service.durationMinutes,
    slots,
    isOpen: true,
    reason:
      slots.length === 0
        ? "No quedan horarios disponibles para este día."
        : null,
    minNoticeMinutes: settings.minNoticeMinutes,
  };
}
