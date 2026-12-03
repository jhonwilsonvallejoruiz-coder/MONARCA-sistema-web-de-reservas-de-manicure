import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .default("")
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/") ||
      /^https?:\/\/.+/i.test(value),
    "Usa una ruta local (/images/...) o una URL http(s) válida.",
  )
  .transform((value) => (value === "" ? null : value));

export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(120, "El nombre es demasiado largo."),
  description: z
    .string()
    .trim()
    .min(10, "Describe el servicio con al menos 10 caracteres.")
    .max(600, "La descripción es demasiado larga."),
  price: z.coerce
    .number({ message: "El precio debe ser un número." })
    .min(0, "El precio no puede ser negativo.")
    .max(100_000_000, "El precio es demasiado alto."),
  durationMinutes: z.coerce
    .number({ message: "La duración debe ser un número." })
    .int("La duración debe ser en minutos enteros.")
    .min(5, "La duración mínima es de 5 minutos.")
    .max(600, "La duración máxima es de 600 minutos."),
  imageUrl: imageUrlSchema,
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

export const serviceUpdateSchema = serviceSchema.partial();

export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
