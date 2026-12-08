"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  adjustStockSchema,
  createProductSchema,
  updateExchangeRateSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/admin";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Acceso denegado: se requiere rol ADMIN.");
  }
  return session.user;
}

export async function updateOrderStatusAction(input: unknown) {
  await requireAdmin();
  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Datos inválidos" };
  }

  const { orderId, status, verifyPayment } = parsed.data;
  await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!existing) throw new Error("Pedido no encontrado");

    await tx.order.update({
      where: { id: orderId },
      data: { status },
    });

    if (status === "CANCELADO" && existing.status !== "CANCELADO") {
      for (const item of existing.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    if (typeof verifyPayment === "boolean") {
      await tx.payment.updateMany({
        where: { orderId },
        data: { verified: verifyPayment },
      });
    }
  });

  revalidatePath("/admin");
  revalidatePath("/admin/pedidos");
  revalidatePath("/mi-cuenta");
  revalidatePath("/catalogo");
  return { ok: true as const };
}

export async function updateExchangeRateAction(input: unknown) {
  await requireAdmin();
  const parsed = updateExchangeRateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Tasa inválida" };
  }

  await prisma.setting.upsert({
    where: { key: "exchange_rate_bs" },
    update: { value: parsed.data.rate.toFixed(2) },
    create: { key: "exchange_rate_bs", value: parsed.data.rate.toFixed(2) },
  });

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function createProductAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Revisa los campos del producto." };
  }

  const d = parsed.data;
  const slug =
    d.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const product = await prisma.product.create({
    data: {
      name: d.name,
      slug,
      sku: d.sku.toUpperCase(),
      description: d.description,
      material: d.material || null,
      priceUsd: d.priceUsd,
      saleUsd: d.saleUsd ?? null,
      categoryId: d.categoryId,
      isNew: d.isNew ?? true,
      isFeatured: d.isFeatured ?? false,
      isPublished: true,
      images: {
        create: [{ url: d.imageUrl, isPrimary: true, sortOrder: 0 }],
      },
      variants: {
        create: [
          {
            name: d.variantName,
            stock: d.stock,
          },
        ],
      },
    },
    include: { variants: true },
  });

  if (product.variants[0]) {
    await prisma.inventoryMovement.create({
      data: {
        variantId: product.variants[0].id,
        userId: admin.id,
        delta: d.stock,
        reason: "Carga inicial de producto",
      },
    });
  }

  revalidatePath("/catalogo");
  revalidatePath("/admin/productos");
  return { ok: true as const, id: product.id };
}

export async function adjustStockAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = adjustStockSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Ajuste de stock inválido." };
  }

  const { variantId, delta, reason } = parsed.data;
  await prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.findUnique({
      where: { id: variantId },
    });
    if (!variant) throw new Error("Variante no encontrada");
    const newStock = Math.max(0, variant.stock + delta);
    await tx.productVariant.update({
      where: { id: variantId },
      data: { stock: newStock },
    });
    await tx.inventoryMovement.create({
      data: {
        variantId,
        userId: admin.id,
        delta,
        reason,
      },
    });
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true as const };
}
