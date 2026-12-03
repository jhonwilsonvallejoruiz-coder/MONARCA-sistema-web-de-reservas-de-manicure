import { z } from "zod";

export const appointmentStatusValues = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
] as const;

export const updateAppointmentSchema = z
  .object({
    status: z.enum(appointmentStatusValues).optional(),
    notes: z
      .string()
      .trim()
      .max(1000, "La nota es demasiado larga.")
      .nullable()
      .optional(),
  })
  .refine(
    (value) => value.status !== undefined || value.notes !== undefined,
    "No hay cambios para guardar.",
  );

export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
