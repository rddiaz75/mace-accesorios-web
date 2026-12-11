"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, Check, ArrowRight, Trash2 } from "lucide-react";
import { StoreProduct } from "@/lib/catalog-data";
import { formatBs, formatUsd } from "@/lib/currency";
import { useCart } from "@/components/CartProvider";
import { ProductGallery } from "@/components/ProductGallery";
import { flyFromBag, flyToBag } from "@/lib/fly-to-bag";

interface QuickViewContextValue {
  openQuickView: (
    product: StoreProduct,
    exchangeRate: number,
    sourceEl?: HTMLElement | null
  ) => void;
}

const QuickViewContext = createContext<QuickViewContextValue | undefined>(
  undefined
);

export function QuickViewProvider({ children }: { children: React.ReactNode }) {
  const { items, addItem, updateQuantity } = useCart();
  const [state, setState] = useState<{
    product: StoreProduct;
    exchangeRate: number;
  } | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [added, setAdded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const runViewTransition = (update: () => void) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!reduced && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(update);
    } else {
      update();
    }
  };

  const openQuickView = (
    product: StoreProduct,
    exchangeRate: number,
    sourceEl?: HTMLElement | null
  ) => {
    const firstAvailable =
      product.variants.find((v) => v.stock > 0)?.id ||
      product.variants[0]?.id ||
      "";
    setSelectedVariantId(firstAvailable);
    setAdded(false);

    if (typeof document !== "undefined") {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
    }

    if (sourceEl) {
      sourceEl.style.viewTransitionName = "mace-quickview-photo";
    }

    runViewTransition(() => {
      if (sourceEl) sourceEl.style.viewTransitionName = "";
      setState({ product, exchangeRate });
    });
  };

  const closeQuickView = () => {
    runViewTransition(() => {
      setState(null);
    });
    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!state) return;
    closeButtonRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeQuickView();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state]);

  const product = state?.product;
  const exchangeRate = state?.exchangeRate ?? 45;
  const selectedVariant =
    product?.variants.find((v) => v.id === selectedVariantId) ||
    product?.variants[0];
  const effectivePrice = product ? product.saleUsd ?? product.priceUsd : 0;
  const inCartItem = selectedVariant
    ? items.find((i) => i.variantId === selectedVariant.id)
    : undefined;
  const remainingStock = selectedVariant
    ? selectedVariant.stock - (inCartItem?.quantity ?? 0)
    : 0;
  const isAtMaxStock = !selectedVariant || remainingStock <= 0;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!product || !selectedVariant || remainingStock <= 0) return;
    flyToBag(e.currentTarget, product.imageUrl);
    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      variantName: selectedVariant.name,
      priceUsd: effectivePrice,
      imageUrl: product.imageUrl,
      maxStock: selectedVariant.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <QuickViewContext.Provider value={{ openQuickView }}>
      {children}

      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista rápida de ${product.name}`}
          onClick={closeQuickView}
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            ref={dialogRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-xl bg-surface-container-lowest border border-outline-variant shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
          >
            <div
              style={{ viewTransitionName: "mace-quickview-photo" }}
              className="p-4 bg-surface-container-low"
            >
              <ProductGallery
                images={
                  product.images && product.images.length > 0
                    ? product.images
                    : [product.imageUrl]
                }
                productName={product.name}
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-label-sm text-secondary uppercase tracking-wider">
                      {product.category.name} · {product.sku}
                    </p>
                    <h2 className="font-headline text-headline-md text-primary mt-0.5">
                      {product.name}
                    </h2>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={closeQuickView}
                    aria-label="Cerrar vista rápida"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant tabular-nums">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-primary">
                      {formatUsd(effectivePrice)}
                    </span>
                    {product.saleUsd !== null && (
                      <span className="text-body-sm text-on-surface-variant/80 line-through">
                        {formatUsd(product.priceUsd)}
                      </span>
                    )}
                  </div>
                  <p className="text-body-sm text-on-surface-variant">
                    Referencial: {formatBs(effectivePrice, exchangeRate)}
                  </p>
                </div>

                <p className="text-body-sm text-on-surface-variant line-clamp-4">
                  {product.description}
                </p>

                {product.variants.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-label-sm text-on-surface">Variante:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`min-h-[44px] px-3 py-2 rounded-md text-label-sm border transition-colors ${
                            v.id === selectedVariant?.id
                              ? "bg-primary text-on-primary border-primary"
                              : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
                          }`}
                        >
                          {v.name} ({v.stock > 0 ? `${v.stock}` : "Agotado"})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2">
                  {inCartItem && selectedVariant && (
                    <button
                      type="button"
                      onClick={(e) => {
                        flyFromBag(e.currentTarget, product.imageUrl);
                        updateQuantity(selectedVariant.id, inCartItem.quantity - 1);
                        setAdded(false);
                      }}
                      title={`Quitar 1 ${product.name} de la bolsa (en bolsa: ${inCartItem.quantity})`}
                      aria-label={`Eliminar 1 ${product.name} de la bolsa`}
                      className="min-w-[44px] min-h-[44px] px-3 inline-flex items-center justify-center rounded-md border border-error/40 text-error hover:bg-error/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isAtMaxStock}
                    onClick={handleAdd}
                    className="relative flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {!selectedVariant || selectedVariant.stock <= 0 ? (
                      "Agotado"
                    ) : remainingStock <= 0 ? (
                      "Máximo en bolsa"
                    ) : added ? (
                      <>
                        <Check className="w-5 h-5" />
                        ¡Agregado a tu bolsa!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-5 h-5" />
                        Agregar a la bolsa
                      </>
                    )}
                    {inCartItem && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                        {inCartItem.quantity}
                      </span>
                    )}
                  </button>
                </div>

                <Link
                  href={`/producto/${product.slug}`}
                  onClick={closeQuickView}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 text-label-md text-primary hover:underline"
                >
                  Ver ficha completa
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </QuickViewContext.Provider>
  );
}

export function useQuickView() {
  const ctx = useContext(QuickViewContext);
  if (!ctx) throw new Error("useQuickView debe usarse dentro de QuickViewProvider");
  return ctx;
}
