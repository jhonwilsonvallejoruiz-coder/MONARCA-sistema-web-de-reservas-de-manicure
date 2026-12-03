import "server-only";

import type { BusinessSettings } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { BusinessSettingsDTO } from "@/types";

export const DEFAULT_SETTINGS: BusinessSettingsDTO = {
  id: "default",
  businessName: "Monarca",
  tagline: "Manicure & Pedicure",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  slotIntervalMinutes: 15,
  bufferMinutes: 10,
  minNoticeMinutes: 120,
  maxAdvanceDays: 60,
  timezone: "America/Bogota",
};

export function mapSettings(
  settings: BusinessSettings | null | undefined,
): BusinessSettingsDTO {
  if (!settings) return DEFAULT_SETTINGS;

  return {
    id: settings.id,
    businessName: settings.businessName || DEFAULT_SETTINGS.businessName,
    tagline: settings.tagline || DEFAULT_SETTINGS.tagline,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    email: settings.email,
    address: settings.address,
    instagram: settings.instagram,
    facebook: settings.facebook,
    tiktok: settings.tiktok,
    slotIntervalMinutes: settings.slotIntervalMinutes,
    bufferMinutes: settings.bufferMinutes,
    minNoticeMinutes: settings.minNoticeMinutes,
    maxAdvanceDays: settings.maxAdvanceDays,
    timezone: settings.timezone,
  };
}

export async function getSettings(): Promise<BusinessSettingsDTO> {
  const settings = await prisma.businessSettings.findUnique({
    where: { id: "default" },
  });

  return mapSettings(settings);
}

export async function getPublicSettings(): Promise<BusinessSettingsDTO> {
  try {
    return await getSettings();
  } catch {
    return DEFAULT_SETTINGS;
  }
}
