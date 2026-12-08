"use client";

import { useState } from "react";
import { ShoppingBag, Check, MessageCircle } from "lucide-react";
import { StoreProduct } from "@/lib/catalog-data";
import { formatBs, formatUsd } from "@/lib/currency";
import { useCart } from "@/components/CartProvider";

export function ProductDetailClient({
  product,
  exchangeRate,
}: {
  product: StoreProduct;
  exchangeRate: number;
}) {
  const { addItem } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ""
  );
  const [added, setAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const effectivePrice = product.saleUsd ?? product.priceUsd;

  const handleAdd = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      variantName: selectedVariant.name,
      priceUsd: effectivePrice,
      imageUrl: product.imageUrl,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const whatsappText = encodeURIComponent(
    `¡Hola MACE! Me interesa "${product.name}" (${selectedVariant?.name || ""}) - ${formatUsd(effectivePrice)}`
  );

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-label-md text-terracota uppercase tracking-wider">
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
                className={`px-3.5 py-2 rounded-md text-label-md border transition-colors ${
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

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          disabled={!selectedVariant || selectedVariant.stock <= 0}
          onClick={handleAdd}
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-40 transition-colors"
        >
          {added ? (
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
        </button>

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
