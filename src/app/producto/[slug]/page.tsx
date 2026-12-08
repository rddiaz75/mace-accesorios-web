import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getExchangeRate, getProductBySlug } from "@/lib/catalog-data";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Producto no encontrado" };
  }
  const price = product.saleUsd ?? product.priceUsd;
  return {
    title: product.name,
    description: `${product.description} — $${price.toFixed(2)} USD`,
    openGraph: {
      title: `${product.name} | MACE Accesorios`,
      description: product.description,
      images: [{ url: product.imageUrl, width: 1200, height: 630 }],
    },
  };
}

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, exchangeRate] = await Promise.all([
    getProductBySlug(slug),
    getExchangeRate(),
  ]);

  if (!product) {
    notFound();
  }

  const effectivePrice = product.saleUsd ?? product.priceUsd;
  const inStock = product.variants.some((v) => v.stock > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: product.imageUrl,
    description: product.description,
    brand: { "@type": "Brand", name: "MACE Accesorios" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: effectivePrice.toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-body-sm text-on-surface-variant flex items-center gap-2">
        <Link href="/" className="hover:text-primary">
          Inicio
        </Link>
        <span>/</span>
        <Link
          href={`/catalogo?categoria=${product.category.slug}`}
          className="hover:text-primary"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="aspect-[4/5] rounded-lg overflow-hidden bg-surface-container-lowest border border-outline-variant">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <ProductDetailClient product={product} exchangeRate={exchangeRate} />
      </div>
    </div>
  );
}
