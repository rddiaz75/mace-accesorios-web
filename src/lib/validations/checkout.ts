import { z } from "zod";

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1, "Variante inválida"),
  quantity: z.number().int().min(1).max(20),
});

export const createOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Tu bolsa está vacía"),
  deliveryMethod: z.enum(["RETIRO_TIENDA", "DELIVERY_LOCAL", "ENVIO_NACIONAL"]),
  paymentMethod: z.enum(["PAGO_MOVIL", "TRANSFERENCIA", "ZELLE", "BINANCE_USDT", "EFECTIVO"]),
  agencyOffice: z.string().trim().max(150).optional(),
  couponCode: z.string().trim().max(30).optional(),
  guestEmail: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  guestPhone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Teléfono inválido")
    .optional()
    .or(z.literal("")),
  paymentReference: z.string().trim().max(80).optional(),
  proofUrl: z.string().url("URL de comprobante inválida").optional().or(z.literal("")),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Debes aceptar los Términos y la Política de Privacidad para completar tu pedido" }),
  }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
