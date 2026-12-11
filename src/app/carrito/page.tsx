"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { DEFAULT_EXCHANGE_RATE_BS, formatBs, formatUsd } from "@/lib/currency";

export default function CarritoPage() {
  const { items, subtotalUsd, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
        Mi bolsa de compras
      </h1>

      {items.length === 0 ? (
        <div className="p-10 rounded-lg bg-surface-container-lowest border border-outline-variant text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-terracota mx-auto" />
          <p className="text-title-lg text-on-surface">Tu bolsa está vacía</p>
          <p className="text-body-md text-on-surface-variant">
            Descubre nuestras piezas de acero inoxidable, relojes y amuletos.
          </p>
          <Link
            href="/catalogo"
            className="inline-block px-6 py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary transition-colors"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-4 p-4 rounded-lg bg-surface-container-lowest border border-outline-variant items-start sm:items-center"
              >
                <div className="relative w-20 h-24 rounded-md overflow-hidden bg-surface-container-low shrink-0">
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/producto/${item.slug}`}
                      className="font-title text-title-md text-on-surface hover:text-primary block truncate"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-body-sm text-on-surface-variant">
                      {item.variantName}
                    </p>
                    <p className="text-title-md font-bold text-primary tabular-nums">
                      {formatUsd(item.priceUsd * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="min-w-[48px] min-h-[48px] rounded-md border border-outline-variant flex items-center justify-center hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-6 text-center text-label-lg tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="min-w-[48px] min-h-[48px] rounded-md border border-outline-variant flex items-center justify-center hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="min-w-[48px] min-h-[48px] flex items-center justify-center text-error hover:bg-error/10 rounded-md ml-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
                      aria-label="Eliminar producto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
            <h2 className="font-title text-title-lg text-primary">
              Resumen de compra
            </h2>
            <div className="space-y-2 text-body-md tabular-nums">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Subtotal USD</span>
                <span className="font-bold text-primary">
                  {formatUsd(subtotalUsd)}
                </span>
              </div>
              <div className="flex justify-between text-body-sm text-on-surface-variant">
                <span>Referencial en Bs.</span>
                <span>{formatBs(subtotalUsd, DEFAULT_EXCHANGE_RATE_BS)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-2 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary transition-colors"
            >
              Finalizar compra
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={clearCart}
              className="w-full min-h-[48px] py-2 rounded-md border border-error text-error text-label-md hover:bg-error/10 transition-colors"
            >
              Cancelar compra y vaciar bolsa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
