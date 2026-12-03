import { z } from "zod";

import { isValidDateKey, isValidTime, timeToMinutes } from "@/lib/date";

const timeSchema = z
  .string()
  .trim()
  .refine(isValidTime, "Usa un formato de hora válido (HH:mm).");

export const businessHourSchema = z
  .object({
    dayOfWeek: z.coerce.number().int().min(0).max(6),
    openingTime: timeSchema,
    closingTime: timeSchema,
    breakStart: timeSchema.nullable().optional().default(null),
    breakEnd: timeSchema.nullable().optional().default(null),
    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (timeToMinutes(value.openingTime) >= timeToMinutes(value.closingTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["closingTime"],
        message: "La hora de cierre debe ser posterior a la de apertura.",
      });
    }

    if (value.breakStart && value.breakEnd) {
      const breakStart = timeToMinutes(value.breakStart);
      const breakEnd = timeToMinutes(value.breakEnd);

      if (breakStart >= breakEnd) {
        ctx.addIssue({
          code: "custom",
          path: ["breakEnd"],
          message: "El descanso debe terminar después de iniciar.",
        });
      }

      if (
        breakStart < timeToMinutes(value.openingTime) ||
        breakEnd > timeToMinutes(value.closingTime)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["breakStart"],
          message: "El descanso debe estar dentro del horario de atención.",
        });
      }
    }
  });

export const businessHoursSchema = z.array(businessHourSchema).length(7);

export const blockedDateSchema = z.object({
  date: z.string().trim().refine(isValidDateKey, "La fecha no es válida."),
  reason: z
    .string()
    .trim()
    .max(200, "El motivo es demasiado largo.")
    .optional()
    .default("")
    .transform((value) => (value === "" ? null : value)),
});

const optionalEmail = z
  .string()
  .trim()
  .max(160)
  .optional()
  .default("")
  .refine(
    (value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
    "El correo no es válido.",
  );

export const settingsSchema = z.object({
  businessName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(160).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  whatsapp: z.string().trim().max(30).optional().default(""),
  email: optionalEmail,
  address: z.string().trim().max(240).optional().default(""),
  instagram: z.string().trim().max(240).optional().default(""),
  facebook: z.string().trim().max(240).optional().default(""),
  tiktok: z.string().trim().max(240).optional().default(""),
  slotIntervalMinutes: z.coerce.number().int().min(5).max(120),
  bufferMinutes: z.coerce.number().int().min(0).max(120),
  minNoticeMinutes: z.coerce.number().int().min(0).max(10_080),
  maxAdvanceDays: z.coerce.number().int().min(1).max(365),
});
