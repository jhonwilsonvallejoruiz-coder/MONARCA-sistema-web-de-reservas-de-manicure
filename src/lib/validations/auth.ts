import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Escribe tu correo.")
    .max(160)
    .email("El correo no es válido.")
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(1, "Escribe tu contraseña.")
    .max(200, "La contraseña es demasiado larga."),
});

export type LoginInput = z.infer<typeof loginSchema>;
