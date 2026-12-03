import "server-only";

import { prisma } from "@/lib/prisma";
import { DAY_NAMES } from "@/lib/constants";
import { dbDateToKey, dateKeyToDbDate } from "@/lib/date";
import { mapSettings } from "@/features/settings/settings";
import type {
  BlockedDateDTO,
  BusinessHourDTO,
  BusinessSettingsDTO,
} from "@/types";

export async function getBusinessHours(): Promise<BusinessHourDTO[]> {
  const hours = await prisma.businessHour.findMany({
    orderBy: { dayOfWeek: "asc" },
  });

  const byDay = new Map(hours.map((hour) => [hour.dayOfWeek, hour]));

  return DAY_NAMES.map((_, dayOfWeek) => {
    const hour = byDay.get(dayOfWeek);

    return {
      id: hour?.id,
      dayOfWeek,
      openingTime: hour?.openingTime ?? "09:00",
      closingTime: hour?.closingTime ?? "19:00",
      breakStart: hour?.breakStart ?? null,
      breakEnd: hour?.breakEnd ?? null,
      isActive: hour?.isActive ?? false,
    };
  });
}

export async function saveBusinessHours(
  hours: BusinessHourDTO[],
): Promise<BusinessHourDTO[]> {
  await prisma.$transaction(
    hours.map((hour) =>
      prisma.businessHour.upsert({
        where: { dayOfWeek: hour.dayOfWeek },
        update: {
          openingTime: hour.openingTime,
          closingTime: hour.closingTime,
          breakStart: hour.breakStart,
          breakEnd: hour.breakEnd,
          isActive: hour.isActive,
        },
        create: {
          dayOfWeek: hour.dayOfWeek,
          openingTime: hour.openingTime,
          closingTime: hour.closingTime,
          breakStart: hour.breakStart,
          breakEnd: hour.breakEnd,
          isActive: hour.isActive,
        },
      }),
    ),
  );

  return getBusinessHours();
}

export async function listBlockedDates(): Promise<BlockedDateDTO[]> {
  const blockedDates = await prisma.blockedDate.findMany({
    orderBy: { date: "asc" },
  });

  return blockedDates.map((blocked) => ({
    id: blocked.id,
    date: dbDateToKey(blocked.date),
    reason: blocked.reason,
    createdAt: blocked.createdAt.toISOString(),
  }));
}

export async function addBlockedDate(
  date: string,
  reason: string | null,
): Promise<BlockedDateDTO> {
  const blocked = await prisma.blockedDate.upsert({
    where: { date: dateKeyToDbDate(date) },
    update: { reason },
    create: { date: dateKeyToDbDate(date), reason },
  });

  return {
    id: blocked.id,
    date: dbDateToKey(blocked.date),
    reason: blocked.reason,
    createdAt: blocked.createdAt.toISOString(),
  };
}

export async function removeBlockedDate(id: string): Promise<void> {
  await prisma.blockedDate.delete({ where: { id } });
}

export async function updateSettings(input: {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  minNoticeMinutes: number;
  maxAdvanceDays: number;
}): Promise<BusinessSettingsDTO> {
  const settings = await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {
      ...input,
      timezone: "America/Bogota",
    },
    create: {
      id: "default",
      ...input,
      timezone: "America/Bogota",
    },
  });

  return mapSettings(settings);
}
