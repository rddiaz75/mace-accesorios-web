"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createOrderSchema, CreateOrderInput } from "@/lib/validations/checkout";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { DEFAULT_EXCHANGE_RATE_BS } from "@/lib/currency";

export async function createOrderAction(input: CreateOrderInput) {
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const rate = checkRateLimit(`checkout:${ip}`, 8, 60_000);

  if (!rate.allowed) {
    return {
      ok: false as const,
      error: "Demasiadas solicitudes de pedido. Espera un minuto antes de intentar de nuevo.",
    };
  }

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: "Revisa los datos del formulario de compra.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const session = await getServerSession(authOptions);

  if (!session?.user && (!data.guestEmail || !data.guestPhone)) {
    return {
      ok: false as const,
      error: "Ingresa tu correo y teléfono WhatsApp para continuar como invitada.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const rateSetting = await tx.setting.findUnique({
        where: { key: "exchange_rate_bs" },
      });
      const exchangeRate = rateSetting
        ? parseFloat(rateSetting.value) || DEFAULT_EXCHANGE_RATE_BS
        : DEFAULT_EXCHANGE_RATE_BS;

      const variantIds = data.items.map((item) => item.variantId);
      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: true },
      });

      if (variants.length !== variantIds.length) {
        throw new Error("Uno o más productos seleccionados ya no están disponibles.");
      }

      let subtotalUsd = 0;
      const orderItemsData: Array<{
        variantId: string;
        productName: string;
        variantName: string;
        quantity: number;
        unitPriceUsd: number;
      }> = [];

      for (const item of data.items) {
        const variant = variants.find((v) => v.id === item.variantId);
        if (!variant || !variant.product.isPublished || variant.product.deletedAt) {
          throw new Error("Producto no disponible.");
        }
        if (variant.stock < item.quantity) {
          throw new Error(
            `Stock insuficiente para ${variant.product.name} (${variant.name}). Disponible: ${variant.stock}.`
          );
        }

        const unitPrice = Number(variant.product.saleUsd ?? variant.product.priceUsd);
        subtotalUsd += unitPrice * item.quantity;

        orderItemsData.push({
          variantId: variant.id,
          productName: variant.product.name,
          variantName: variant.name,
          quantity: item.quantity,
          unitPriceUsd: unitPrice,
        });

        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      let discountUsd = 0;
      if (data.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: data.couponCode.toUpperCase() },
        });
        if (
          coupon &&
          coupon.isActive &&
          (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
          (!coupon.maxUses || coupon.usedCount < coupon.maxUses) &&
          (!coupon.minUsd || subtotalUsd >= Number(coupon.minUsd))
        ) {
          discountUsd = coupon.isPercent
            ? (subtotalUsd * Number(coupon.value)) / 100
            : Number(coupon.value);
          discountUsd = Math.min(discountUsd, subtotalUsd);

          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const shippingUsd = data.deliveryMethod === "DELIVERY_LOCAL" ? 3.0 : 0.0;
      const totalUsd = Math.max(0, subtotalUsd - discountUsd + shippingUsd);
      const orderNumber = `MACE-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id ?? null,
          guestEmail: session?.user ? null : data.guestEmail || null,
          guestPhone: session?.user ? null : data.guestPhone || null,
          status:
            data.paymentReference || data.proofUrl
              ? "PAGO_EN_VERIFICACION"
              : "PENDIENTE_PAGO",
          deliveryMethod: data.deliveryMethod,
          agencyOffice: data.agencyOffice || null,
          shippingUsd,
          discountUsd,
          totalUsd,
          exchangeRate,
          consentAcceptedAt: new Date(),
          items: {
            create: orderItemsData,
          },
          payment: {
            create: {
              method: data.paymentMethod,
              reference: data.paymentReference || null,
              proofUrl: data.proofUrl || null,
              verified: false,
            },
          },
        },
        select: {
          id: true,
          orderNumber: true,
          totalUsd: true,
          exchangeRate: true,
        },
      });

      return order;
    });

    return {
      ok: true as const,
      orderNumber: result.orderNumber,
      totalUsd: Number(result.totalUsd),
      exchangeRate: Number(result.exchangeRate),
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo procesar el pedido.";
    return { ok: false as const, error: message };
  }
}

export async function cancelOrderAction(orderId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { ok: false as const, error: "Debes iniciar sesión para cancelar." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!order) {
        throw new Error("Pedido no encontrado.");
      }

      if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
        throw new Error("No tienes permiso para cancelar este pedido.");
      }

      if (
        order.status !== "PENDIENTE_PAGO" &&
        order.status !== "PAGO_EN_VERIFICACION"
      ) {
        throw new Error(
          "Solo se pueden cancelar pedidos pendientes de pago o en verificación."
        );
      }

      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELADO" },
      });

      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    });

    revalidatePath("/mi-cuenta");
    revalidatePath("/admin/pedidos");
    revalidatePath("/catalogo");
    return { ok: true as const };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo cancelar el pedido.";
    return { ok: false as const, error: message };
  }
}
