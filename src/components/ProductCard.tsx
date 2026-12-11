"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus, Check, ArrowRight, Eye, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { StoreProduct } from "@/lib/catalog-data";
import { formatBs, formatUsd } from "@/lib/currency";
import { useCart } from "@/components/CartProvider";
import { useQuickView } from "@/components/QuickViewProvider";
import { flyFromBag, flyToBag } from "@/lib/fly-to-bag";

export function ProductCard({
  product,
  exchangeRate,
}: {
  product: StoreProduct;
  exchangeRate: number;
}) {
  const { items, addItem, updateQuantity } = useCart();
  const { openQuickView } = useQuickView();
  const [added, setAdded] = useState(false);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const tiltRafRef = useRef<number>(0);

  const handleTiltMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const card = cardRef.current;
    if (!card) return;

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = (clientX - rect.left) / rect.width - 0.5;
      const py = (clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-py * 10).toFixed(2);
      const rotateY = (px * 10).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -4px, 0)`;
    });
  };

  const handleTiltLeave = () => {
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    const card = cardRef.current;
    if (card) {
      card.style.transform = "";
    }
  };

  const effectivePrice = product.saleUsd ?? product.priceUsd;
  const availableVariant = product.variants.find((v) => v.stock > 0);
  const hasStock = Boolean(availableVariant);
  const hasMultipleVariants = product.variants.length > 1;
  const inCartItem =
    availableVariant && !hasMultipleVariants
      ? items.find((i) => i.variantId === availableVariant.id)
      : undefined;
  const remainingStock = availableVariant
    ? availableVariant.stock - (inCartItem?.quantity ?? 0)
    : 0;
  const isAtMaxStock = !availableVariant || remainingStock <= 0;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!availableVariant || hasMultipleVariants || remainingStock <= 0) return;
    flyToBag(e.currentTarget, product.imageUrl);
    addItem({
      variantId: availableVariant.id,
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      variantName: availableVariant.name,
      priceUsd: effectivePrice,
      imageUrl: product.imageUrl,
      maxStock: availableVariant.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleTiltMove}
      onMouseLeave={handleTiltLeave}
      className="h-full group bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-terracota hover:shadow-md"
    >
      <div ref={imageWrapRef} className="relative aspect-[4/5] overflow-hidden bg-surface-container-low">
        <Link
          href={`/producto/${product.slug}`}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className={`object-cover transition-transform duration-card-hover group-hover:scale-[1.03] ${
              !hasStock ? "opacity-75 grayscale-[25%]" : ""
            }`}
          />
        </Link>
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1 pointer-events-none">
          {!hasStock ? (
            <span className="px-2 py-1 rounded-full bg-on-surface text-surface text-label-sm">
              Agotado
            </span>
          ) : (
            <>
              {product.isNew && (
                <span className="px-2 py-1 rounded-full bg-accent text-on-accent text-label-sm">
                  Nuevo
                </span>
              )}
              {product.saleUsd !== null && (
                <span className="px-2 py-1 rounded-full bg-secondary text-on-secondary text-label-sm">
                  Oferta
                </span>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() =>
            openQuickView(product, exchangeRate, imageWrapRef.current)
          }
          title={`Vista rápida de ${product.name}`}
          aria-label={`Vista rápida de ${product.name}`}
          className="absolute top-2 right-2 min-w-[48px] min-h-[48px] w-12 h-12 rounded-full bg-surface-container-lowest/95 backdrop-blur-sm border border-outline-variant text-primary flex items-center justify-center opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-primary hover:text-on-primary transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-2">
        <div>
          <p className="text-label-sm text-secondary uppercase tracking-wider">
            {product.category.name}
          </p>
          <Link
            href={`/producto/${product.slug}`}
            className="font-title text-title-md text-on-surface hover:text-primary line-clamp-2 min-h-[2.75rem] mt-0.5 block focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </Link>
        </div>

        <div
          className={`mt-auto flex flex-col gap-2 pt-2 ${
            inCartItem ? "" : "lg:flex-row lg:items-end lg:justify-between"
          }`}
        >
          <div className="tabular-nums min-w-0">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-title-md font-bold text-primary">
                {formatUsd(effectivePrice)}
              </span>
              {product.saleUsd !== null && (
                <span className="text-body-sm text-on-surface-variant/80 line-through">
                  {formatUsd(product.priceUsd)}
                </span>
              )}
            </div>
            <p className="text-body-sm text-on-surface-variant whitespace-nowrap">
              {formatBs(effectivePrice, exchangeRate)}
            </p>
          </div>

          {!hasStock ? (
            <span className="min-h-[48px] w-full lg:w-auto px-2 inline-flex items-center justify-center rounded-md bg-surface-container-high text-on-surface text-label-sm shrink-0">
              Agotado
            </span>
          ) : hasMultipleVariants ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                openQuickView(product, exchangeRate, imageWrapRef.current);
              }}
              className="min-h-[48px] w-full lg:w-auto px-4 inline-flex items-center justify-center gap-1 rounded-md border border-primary text-primary hover:bg-primary hover:text-on-primary active:scale-95 text-label-sm transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Elegir variante para ${product.name}`}
            >
              Opciones
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center justify-end gap-2 w-full lg:w-auto shrink-0">
              {inCartItem && availableVariant && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    flyFromBag(e.currentTarget, product.imageUrl);
                    updateQuantity(availableVariant.id, inCartItem.quantity - 1);
                    setAdded(false);
                  }}
                  title={`Quitar 1 ${product.name} de la bolsa (en bolsa: ${inCartItem.quantity})`}
                  aria-label={`Eliminar 1 ${product.name} de la bolsa`}
                  className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-md border border-error/40 text-error hover:bg-error/10 active:scale-95 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={isAtMaxStock}
                title={
                  isAtMaxStock
                    ? "Máximo disponible en tu bolsa"
                    : added
                    ? "Agregado a la bolsa"
                    : `Agregar ${product.name} a la bolsa`
                }
                className={`relative min-w-[48px] min-h-[48px] ${
                  inCartItem ? "w-12 lg:w-12" : "flex-1 lg:flex-initial lg:px-4"
                } inline-flex items-center justify-center gap-1 rounded-md bg-primary text-on-primary hover:bg-secondary disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`}
                aria-label={
                  isAtMaxStock
                    ? `Sin más unidades de ${product.name}`
                    : `Agregar ${product.name} a la bolsa`
                }
              >
                {added ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                <span className={inCartItem || added ? "sr-only" : "lg:hidden text-label-sm"}>
                  Agregar
                </span>
                {inCartItem && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-on-accent text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                    {inCartItem.quantity}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        <span className="sr-only" aria-live="polite">
          {added ? `${product.name} agregado a la bolsa` : ""}
        </span>
      </div>
    </article>
  );
}
