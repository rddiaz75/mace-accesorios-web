"use client";

import { useState } from "react";
import { ShoppingBag, Check, MessageCircle, Trash2 } from "lucide-react";
import { StoreProduct } from "@/lib/catalog-data";
import { formatBs, formatUsd } from "@/lib/currency";
import { useCart } from "@/components/CartProvider";
import { flyFromBag, flyToBag } from "@/lib/fly-to-bag";

export function ProductDetailClient({
  product,
  exchangeRate,
}: {
  product: StoreProduct;
  exchangeRate: number;
}) {
  const { items, addItem, updateQuantity } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ""
  );
  const [added, setAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const effectivePrice = product.saleUsd ?? product.priceUsd;
  const inCartItem = selectedVariant
    ? items.find((i) => i.variantId === selectedVariant.id)
    : undefined;
  const remainingStock = selectedVariant
    ? selectedVariant.stock - (inCartItem?.quantity ?? 0)
    : 0;
  const isAtMaxStock = !selectedVariant || remainingStock <= 0;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!selectedVariant || remainingStock <= 0) return;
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
    setTimeout(() => setAdded(false), 1600);
  };

  const whatsappText = encodeURIComponent(
    `¡Hola MACE! Me interesa "${product.name}" (${selectedVariant?.name || ""}) - ${formatUsd(effectivePrice)}`
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-label-md text-secondary uppercase tracking-wider">
          {product.category.name} · SKU {product.sku}
        </p>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
          {product.name}
        </h1>
      </div>

      <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant tabular-nums">
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-bold text-primary">
            {formatUsd(effectivePrice)}
          </span>
          {product.saleUsd !== null && (
            <span className="text-body-md text-outline line-through">
              {formatUsd(product.priceUsd)}
            </span>
          )}
        </div>
        <p className="text-body-md text-on-surface-variant mt-0.5">
          Referencial: {formatBs(effectivePrice, exchangeRate)}
        </p>
      </div>

      <p className="text-body-lg text-on-surface-variant">{product.description}</p>

      {product.variants.length > 0 && (
        <div className="space-y-2">
          <p className="text-label-md text-on-surface">Elige variante:</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantId(v.id)}
                className={`min-h-[48px] px-4 py-2 rounded-md text-label-md border transition-colors ${
                  v.id === selectedVariant?.id
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
                }`}
              >
                {v.name} ({v.stock > 0 ? `${v.stock} disp.` : "Agotado"})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <div className="flex items-center gap-2 flex-1">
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
              className="min-w-[48px] min-h-[48px] px-3 inline-flex items-center justify-center rounded-md border border-error/40 text-error hover:bg-error/10 active:scale-95 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            disabled={isAtMaxStock}
            onClick={handleAdd}
            className="relative flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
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
                Agregar al carrito
              </>
            )}
            {inCartItem && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {inCartItem.quantity}
              </span>
            )}
          </button>
        </div>

        <a
          href={`https://wa.me/584125550192?text=${whatsappText}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border border-success text-success text-label-lg hover:bg-success/10 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          Consultar por WhatsApp
        </a>
      </div>

      {(product.material || product.careNotes) && (
        <div className="pt-4 border-t border-outline-variant space-y-2 text-body-sm text-on-surface-variant">
          {product.material && (
            <p>
              <strong className="text-on-surface">Material:</strong>{" "}
              {product.material}
            </p>
          )}
          {product.careNotes && (
            <p>
              <strong className="text-on-surface">Cuidados:</strong>{" "}
              {product.careNotes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
