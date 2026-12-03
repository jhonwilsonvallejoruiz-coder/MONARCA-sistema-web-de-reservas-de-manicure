import { z } from "zod";

import { isValidDateKey, isValidTime } from "@/lib/date";
import { normalizeEmail, normalizePhone } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const createAppointmentSchema = z.object({
  serviceId: z.string().trim().min(1, "Selecciona un servicio."),
  date: z.string().trim().refine(isValidDateKey, "La fecha no es válida."),
  startTime: z.string().trim().refine(isValidTime, "La hora no es válida."),
  fullName: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre completo.")
    .max(120, "El nombre es demasiado largo."),
  phone: z
    .string()
    .trim()
    .min(7, "Escribe un número de celular válido.")
    .max(25, "El número de celular es demasiado largo.")
    .transform(normalizePhone)
    .refine(
      (value) => value.replace(/\D/g, "").length >= 7,
      "Escribe un número de celular válido.",
    ),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default("")
    .transform((value) => (value === "" ? null : normalizeEmail(value)))
    .refine(
      (value) => value === null || EMAIL_REGEX.test(value),
      "El correo electrónico no es válido.",
    ),
  notes: z
    .string()
    .trim()
    .max(500, "La nota es demasiado larga.")
    .optional()
    .default("")
    .transform((value) => (value === "" ? null : value)),
  company: z.string().max(0).optional().default(""),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export const availabilityQuerySchema = z.object({
  serviceId: z.string().trim().min(1, "Selecciona un servicio."),
  date: z.string().trim().refine(isValidDateKey, "La fecha no es válida."),
});
