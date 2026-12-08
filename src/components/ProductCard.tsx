"use client";

import Link from "next/link";
import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import { StoreProduct } from "@/lib/catalog-data";
import { formatBs, formatUsd } from "@/lib/currency";
import { useCart } from "@/components/CartProvider";

export function ProductCard({
  product,
  exchangeRate,
}: {
  product: StoreProduct;
  exchangeRate: number;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const effectivePrice = product.saleUsd ?? product.priceUsd;
  const defaultVariant = product.variants[0];
  const hasStock = product.variants.some((v) => v.stock > 0);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!defaultVariant || !hasStock) return;
    addItem({
      variantId: defaultVariant.id,
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      variantName: defaultVariant.name,
      priceUsd: effectivePrice,
      imageUrl: product.imageUrl,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col transition-all duration-card-hover hover:border-terracota">
      <Link href={`/producto/${product.slug}`} className="relative aspect-[4/5] overflow-hidden bg-surface-container-low">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-card-hover group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.isNew && (
            <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent text-label-sm">
              Nuevo
            </span>
          )}
          {product.saleUsd !== null && (
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary text-label-sm">
              Oferta
            </span>
          )}
        </div>
      </Link>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <p className="text-label-sm text-terracota uppercase tracking-wider">
            {product.category.name}
          </p>
          <Link
            href={`/producto/${product.slug}`}
            className="font-title text-title-md text-on-surface hover:text-primary line-clamp-2 mt-0.5"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-end justify-between gap-2 pt-1">
          <div className="tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-title-md font-bold text-primary">
                {formatUsd(effectivePrice)}
              </span>
              {product.saleUsd !== null && (
                <span className="text-body-sm text-outline line-through">
                  {formatUsd(product.priceUsd)}
                </span>
              )}
            </div>
            <p className="text-body-sm text-on-surface-variant">
              {formatBs(effectivePrice, exchangeRate)}
            </p>
          </div>

          <button
            type="button"
            disabled={!hasStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary text-on-primary hover:bg-secondary disabled:opacity-40 transition-colors"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
