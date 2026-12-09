import { z } from "zod";

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "PENDIENTE_PAGO",
    "PAGO_EN_VERIFICACION",
    "PAGADO",
    "EN_PREPARACION",
    "ENVIADO",
    "ENTREGADO",
    "CANCELADO",
  ]),
  verifyPayment: z.boolean().optional(),
});

export const updateExchangeRateSchema = z.object({
  rate: z.coerce.number().positive("La tasa debe ser mayor a 0").max(10000),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(2).max(40),
  description: z.string().trim().min(10).max(2000),
  material: z.string().trim().max(120).optional(),
  priceUsd: z.coerce.number().positive().max(10000),
  saleUsd: z.coerce.number().positive().max(10000).optional().nullable(),
  categoryId: z.string().min(1),
  imageUrl: z.string().url("URL de imagen inválida").optional(),
  imageUrls: z.array(z.string().url("URL de imagen inválida")).min(1).max(10).optional(),
  variantName: z.string().trim().min(1).max(60).default("Única"),
  stock: z.coerce.number().int().min(0).max(10000),
  isNew: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export const addProductImagesSchema = z.object({
  productId: z.string().min(1),
  imageUrls: z.array(z.string().url("URL de imagen inválida")).min(1).max(10),
});

export const updateProductSchema = z.object({
  productId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(2).max(40),
  description: z.string().trim().min(10).max(2000),
  material: z.string().trim().max(120).optional().nullable(),
  priceUsd: z.coerce.number().positive().max(10000),
  saleUsd: z.coerce.number().positive().max(10000).optional().nullable(),
  categoryId: z.string().min(1),
  isNew: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export const adjustStockSchema = z.object({
  variantId: z.string().min(1),
  delta: z.coerce.number().int().min(-1000).max(1000),
  reason: z.string().trim().min(2).max(120),
});
