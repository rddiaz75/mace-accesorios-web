"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fetchBcvUsdRate, truncateTwoDecimals } from "@/lib/currency";
import {
  addProductImagesSchema,
  adjustStockSchema,
  adminCreateUserSchema,
  adminUpdateUserRoleSchema,
  createProductSchema,
  updateExchangeRateSchema,
  updateOrderStatusSchema,
  updateProductSchema,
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

  const truncated = truncateTwoDecimals(parsed.data.rate);

  await prisma.$transaction([
    prisma.setting.upsert({
      where: { key: "exchange_rate_bs" },
      update: { value: truncated.toFixed(2) },
      create: { key: "exchange_rate_bs", value: truncated.toFixed(2) },
    }),
    prisma.setting.upsert({
      where: { key: "exchange_rate_auto" },
      update: { value: "false" },
      create: { key: "exchange_rate_auto", value: "false" },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  revalidatePath("/admin/configuracion");
  return { ok: true as const, rate: truncated };
}

export async function updateExchangeRateSettingsAction(input: {
  mode: "auto" | "manual";
  rate?: number;
}) {
  await requireAdmin();

  if (input.mode === "auto") {
    const live = await fetchBcvUsdRate();
    if (!live) {
      return {
        ok: false as const,
        error: "No se pudo consultar la API del BCV en este momento.",
      };
    }

    await prisma.$transaction([
      prisma.setting.upsert({
        where: { key: "exchange_rate_auto" },
        update: { value: "true" },
        create: { key: "exchange_rate_auto", value: "true" },
      }),
      prisma.setting.upsert({
        where: { key: "exchange_rate_bs" },
        update: { value: live.rate.toFixed(2) },
        create: { key: "exchange_rate_bs", value: live.rate.toFixed(2) },
      }),
    ]);

    revalidatePath("/");
    revalidatePath("/catalogo");
    revalidatePath("/admin");
    revalidatePath("/admin/configuracion");
    return { ok: true as const, rate: live.rate, isAuto: true };
  }

  const parsed = updateExchangeRateSchema.safeParse({ rate: input.rate });
  if (!parsed.success) {
    return { ok: false as const, error: "Ingresa una tasa válida mayor a 0." };
  }

  const truncated = truncateTwoDecimals(parsed.data.rate);
  await prisma.$transaction([
    prisma.setting.upsert({
      where: { key: "exchange_rate_auto" },
      update: { value: "false" },
      create: { key: "exchange_rate_auto", value: "false" },
    }),
    prisma.setting.upsert({
      where: { key: "exchange_rate_bs" },
      update: { value: truncated.toFixed(2) },
      create: { key: "exchange_rate_bs", value: truncated.toFixed(2) },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  revalidatePath("/admin/configuracion");
  return { ok: true as const, rate: truncated, isAuto: false };
}

export async function createProductAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Revisa los campos del producto." };
  }

  const d = parsed.data;
  const resolvedImages =
    d.imageUrls && d.imageUrls.length > 0
      ? d.imageUrls
      : d.imageUrl
      ? [d.imageUrl]
      : [];

  if (resolvedImages.length === 0) {
    return { ok: false as const, error: "Agrega al menos una foto del producto." };
  }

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
        create: resolvedImages.map((url, idx) => ({
          url,
          isPrimary: idx === 0,
          sortOrder: idx,
        })),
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
  revalidatePath("/");
  return { ok: true as const, id: product.id };
}

export async function addProductImagesAction(input: {
  productId: string;
  imageUrls: string[];
}) {
  await requireAdmin();
  const parsed = addProductImagesSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "URLs de imagen inválidas." };
  }

  const { productId, imageUrls } = parsed.data;
  const existingCount = await prisma.productImage.count({
    where: { productId },
  });

  await prisma.productImage.createMany({
    data: imageUrls.map((url, idx) => ({
      productId,
      url,
      isPrimary: existingCount === 0 && idx === 0,
      sortOrder: existingCount + idx,
    })),
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function toggleProductPublishedAction(
  productId: string,
  currentPublished: boolean
) {
  await requireAdmin();
  await prisma.product.update({
    where: { id: productId },
    data: { isPublished: !currentPublished },
  });
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const, isPublished: !currentPublished };
}

export async function deleteProductAction(productId: string) {
  await requireAdmin();
  await prisma.product.update({
    where: { id: productId },
    data: { deletedAt: new Date(), isPublished: false },
  });
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function updateProductAction(input: unknown) {
  await requireAdmin();
  const parsed = updateProductSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Revisa los campos del producto." };
  }

  const d = parsed.data;
  const updated = await prisma.product.update({
    where: { id: d.productId },
    data: {
      name: d.name,
      sku: d.sku.toUpperCase(),
      description: d.description,
      material: d.material || null,
      priceUsd: d.priceUsd,
      saleUsd: d.saleUsd ?? null,
      categoryId: d.categoryId,
      isNew: Boolean(d.isNew),
      isFeatured: Boolean(d.isFeatured),
    },
    select: { slug: true },
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  revalidatePath("/");
  revalidatePath(`/producto/${updated.slug}`);
  return { ok: true as const };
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

export async function createCategoryAction(input: {
  name: string;
  description?: string;
  coverImage?: string;
  isHighlight?: boolean;
}) {
  await requireAdmin();
  const name = (input.name || "").trim();
  if (name.length < 2) {
    return { ok: false as const, error: "Nombre de categoría inválido." };
  }
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const maxOrder = await prisma.category.aggregate({
    _max: { sortOrder: true },
  });
  const nextOrder = (maxOrder._max.sortOrder ?? 0) + 1;

  await prisma.category.upsert({
    where: { slug },
    update: {
      name,
      description: input.description?.trim() || null,
      coverImage: input.coverImage?.trim() || undefined,
      isHighlight: Boolean(input.isHighlight),
    },
    create: {
      name,
      slug,
      description: input.description?.trim() || null,
      isHighlight: Boolean(input.isHighlight),
      isPublished: true,
      sortOrder: nextOrder,
      coverImage:
        input.coverImage?.trim() ||
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80",
    },
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function updateCategoryAction(input: {
  categoryId: string;
  name: string;
  description?: string | null;
  coverImage?: string | null;
  isHighlight: boolean;
  isPublished: boolean;
  sortOrder: number;
}) {
  await requireAdmin();
  const name = (input.name || "").trim();
  if (name.length < 2) {
    return { ok: false as const, error: "El nombre debe tener al menos 2 caracteres." };
  }

  await prisma.category.update({
    where: { id: input.categoryId },
    data: {
      name,
      description: input.description?.trim() || null,
      coverImage: input.coverImage?.trim() || null,
      isHighlight: input.isHighlight,
      isPublished: input.isPublished,
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    },
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function moveCategoryOrderAction(
  categoryId: string,
  direction: "up" | "down"
) {
  await requireAdmin();
  const all = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const idx = all.findIndex((c) => c.id === categoryId);
  if (idx === -1) return { ok: false as const, error: "Categoría no encontrada." };

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= all.length) {
    return { ok: true as const };
  }

  const current = all[idx];
  const neighbor = all[targetIdx];
  const currentOrder = current.sortOrder === neighbor.sortOrder ? idx : current.sortOrder;
  const neighborOrder = current.sortOrder === neighbor.sortOrder ? targetIdx : neighbor.sortOrder;

  await prisma.$transaction([
    prisma.category.update({
      where: { id: current.id },
      data: { sortOrder: neighborOrder },
    }),
    prisma.category.update({
      where: { id: neighbor.id },
      data: { sortOrder: currentOrder },
    }),
  ]);

  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function toggleCategoryPublishedAction(
  categoryId: string,
  currentPublished: boolean
) {
  await requireAdmin();
  await prisma.category.update({
    where: { id: categoryId },
    data: { isPublished: !currentPublished },
  });
  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function deleteCategoryAction(categoryId: string) {
  await requireAdmin();
  const activeProducts = await prisma.product.count({
    where: { categoryId, deletedAt: null },
  });
  if (activeProducts > 0) {
    return {
      ok: false as const,
      error: `Tiene ${activeProducts} producto(s) activo(s). Muévelos u oculta la categoría primero.`,
    };
  }

  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
  revalidatePath("/");
  return { ok: true as const };
}

export async function createCouponAction(input: {
  code: string;
  isPercent: boolean;
  value: number;
  minUsd?: number | null;
}) {
  await requireAdmin();
  const code = (input.code || "").trim().toUpperCase();
  if (code.length < 3 || !Number.isFinite(input.value) || input.value <= 0) {
    return { ok: false as const, error: "Datos de cupón inválidos." };
  }

  await prisma.coupon.upsert({
    where: { code },
    update: {
      isPercent: input.isPercent,
      value: input.value,
      minUsd: input.minUsd ?? null,
      isActive: true,
    },
    create: {
      code,
      isPercent: input.isPercent,
      value: input.value,
      minUsd: input.minUsd ?? null,
      isActive: true,
    },
  });

  revalidatePath("/admin/cupones");
  return { ok: true as const };
}

export async function toggleCouponAction(couponId: string, isActive: boolean) {
  await requireAdmin();
  await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive: !isActive },
  });
  revalidatePath("/admin/cupones");
  return { ok: true as const };
}

export async function updateSettingsAction(entries: Record<string, string>) {
  await requireAdmin();
  for (const [key, value] of Object.entries(entries)) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    await prisma.setting.upsert({
      where: { key },
      update: { value: trimmed },
      create: { key, value: trimmed },
    });
  }
  revalidatePath("/admin/configuracion");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/catalogo");
  return { ok: true as const };
}

export async function createUserByAdminAction(input: unknown) {
  await requireAdmin();
  const parsed = adminCreateUserSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = Object.values(parsed.error.flatten().fieldErrors)
      .flat()
      .find(Boolean);
    return {
      ok: false as const,
      error: firstIssue || "Revisa los datos del usuario.",
    };
  }

  const d = parsed.data;
  const existing = await prisma.user.findUnique({
    where: { email: d.email },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false as const,
      error: "Ya existe un usuario registrado con ese correo.",
    };
  }

  const passwordHash = await bcrypt.hash(d.password, 12);
  await prisma.user.create({
    data: {
      firstName: d.firstName,
      lastName: d.lastName || null,
      email: d.email,
      phone: d.phone || null,
      passwordHash,
      role: d.role,
      consentAcceptedAt: new Date(),
      consentVersion: "1.0",
    },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}

export async function updateUserRoleAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = adminUpdateUserRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Datos inválidos." };
  }

  const { userId, role } = parsed.data;
  if (userId === admin.id && role !== "ADMIN") {
    return {
      ok: false as const,
      error: "No puedes quitarte tu propio rol de administrador.",
    };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}

export async function deleteUserByAdminAction(userId: string) {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    return {
      ok: false as const,
      error: "No puedes eliminar tu propia cuenta activa.",
    };
  }

  const ordersCount = await prisma.order.count({ where: { userId } });
  if (ordersCount > 0) {
    return {
      ok: false as const,
      error: `Este usuario tiene ${ordersCount} pedido(s) registrados; cambia su rol a CLIENTE en lugar de eliminarlo.`,
    };
  }

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}
