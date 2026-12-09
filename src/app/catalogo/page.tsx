import Link from "next/link";
import { getCategories, getExchangeRate, getProducts } from "@/lib/catalog-data";
import { ProductCard } from "@/components/ProductCard";
import { ScrollRevealItem } from "@/components/ScrollRevealItem";

export const revalidate = 60;

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string; orden?: string }>;
}) {
  const params = await searchParams;
  const [categories, rawProducts, exchangeRate] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug: params.categoria, query: params.q }),
    getExchangeRate(),
  ]);

  const products = [...rawProducts];
  if (params.orden === "precio-asc") {
    products.sort((a, b) => (a.saleUsd ?? a.priceUsd) - (b.saleUsd ?? b.priceUsd));
  } else if (params.orden === "precio-desc") {
    products.sort((a, b) => (b.saleUsd ?? b.priceUsd) - (a.saleUsd ?? a.priceUsd));
  }

  const activeCategory = params.categoria
    ? categories.find((c) => c.slug === params.categoria)
    : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
            {activeCategory ? activeCategory.name : "Catálogo MACE"}
          </h1>
          {activeCategory?.description && (
            <p className="text-body-md text-on-surface-variant mt-1 max-w-2xl">
              {activeCategory.description}
            </p>
          )}
          <p className="text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {products.length} piezas disponibles · Tasa referencial: Bs.{" "}
            {exchangeRate.toFixed(2).replace(".", ",")}
          </p>
        </div>

        <div className="flex items-center gap-2 text-body-sm">
          <Link
            href={`/catalogo${params.categoria ? `?categoria=${params.categoria}&orden=precio-asc` : "?orden=precio-asc"}`}
            className="px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest hover:border-primary"
          >
            Menor precio
          </Link>
          <Link
            href={`/catalogo${params.categoria ? `?categoria=${params.categoria}&orden=precio-desc` : "?orden=precio-desc"}`}
            className="px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest hover:border-primary"
          >
            Mayor precio
          </Link>
        </div>
      </div>

      {/* Chips de categorías */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Link
          href="/catalogo"
          className={`px-4 py-1.5 rounded-full text-label-md shrink-0 border transition-colors ${
            !params.categoria
              ? "bg-primary text-on-primary border-primary"
              : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
          }`}
        >
          Todo
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/catalogo?categoria=${cat.slug}`}
            className={`px-4 py-1.5 rounded-full text-label-md shrink-0 border transition-colors ${
              params.categoria === cat.slug
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="p-10 text-center rounded-lg bg-surface-container-lowest border border-outline-variant space-y-3">
          <p className="text-title-lg text-primary">
            No encontramos piezas con ese filtro
          </p>
          <Link
            href="/catalogo"
            className="inline-block px-5 py-2 rounded-md bg-primary text-on-primary text-label-md"
          >
            Ver todo el catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
          {products.map((product, idx) => (
            <ScrollRevealItem key={product.id} index={idx}>
              <ProductCard
                product={product}
                exchangeRate={exchangeRate}
              />
            </ScrollRevealItem>
          ))}
        </div>
      )}
    </div>
  );
}
