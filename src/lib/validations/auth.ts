import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido").toLowerCase(),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(100),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, "Ingresa tu nombre").max(60),
  lastName: z.string().trim().max(60).optional(),
  email: z.string().trim().email("Ingresa un correo electrónico válido").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Teléfono inválido (ej. +58 412 1234567)")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .max(100)
    .regex(/[A-Z]/, "Debe incluir al menos una letra mayúscula")
    .regex(/[0-9]/, "Debe incluir al menos un número"),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Debes aceptar la Política de Privacidad y los Términos y Condiciones" }),
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
