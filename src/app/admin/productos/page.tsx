import Link from "next/link";
import { getCategories, getProducts } from "@/lib/catalog-data";
import { formatUsd } from "@/lib/currency";
import { adjustStockAction } from "@/actions/admin";
import { AdminProductForm } from "@/components/AdminProductForm";
import { AdminAddPhotosButton } from "@/components/AdminAddPhotosButton";
import { AdminProductActions } from "@/components/AdminProductActions";
import { AdminBulkProducts } from "@/components/AdminBulkProducts";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoria?: string; estado?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim();
  const categoria = (params.categoria || "").trim();
  const estado = params.estado || "all";

  const [allProducts, categories] = await Promise.all([
    getProducts({
      includeUnpublished: true,
      categorySlug: categoria || undefined,
      query: q || undefined,
    }),
    getCategories(),
  ]);

  const products = allProducts.filter((p) => {
    const published = p.isPublished ?? true;
    if (estado === "published") return published;
    if (estado === "hidden") return !published;
    return true;
  });

  async function addOneStock(formData: FormData) {
    "use server";
    const variantId = String(formData.get("variantId") || "");
    await adjustStockAction({
      variantId,
      delta: 1,
      reason: "Reposición manual desde Admin",
    });
  }

  async function removeOneStock(formData: FormData) {
    "use server";
    const variantId = String(formData.get("variantId") || "");
    await adjustStockAction({
      variantId,
      delta: -1,
      reason: "Ajuste manual desde Admin",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-headline text-headline-lg text-primary">
          Productos e inventario
        </h1>
        <span className="text-body-sm text-on-surface-variant">
          {products.length} {products.length === 1 ? "producto" : "productos"}
        </span>
      </div>

      <AdminProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />

      <AdminBulkProducts />

      {/* Filtros de productos */}
      <form
        method="GET"
        className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant grid grid-cols-1 sm:grid-cols-4 gap-3 items-center"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o SKU..."
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        />
        <select
          name="categoria"
          defaultValue={categoria}
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          name="estado"
          defaultValue={estado}
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        >
          <option value="all">Todos los estados</option>
          <option value="published">Mostrados en tienda</option>
          <option value="hidden">Ocultos</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
          >
            Filtrar
          </button>
          {(q || categoria || estado !== "all") && (
            <Link
              href="/admin/productos"
              className="px-3 py-2 rounded-md border border-outline-variant text-label-md hover:bg-surface-container-low"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {products.length === 0 ? (
        <div className="p-8 text-center rounded-lg bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface-variant">
          No hay productos que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className={`w-14 h-16 object-cover rounded-md bg-surface-container-low ${
                    p.isPublished === false ? "opacity-60 grayscale-[30%]" : ""
                  }`}
                />
                <div className="space-y-1.5">
                  <p className="font-semibold text-on-surface">{p.name}</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {p.sku} · {p.category.name} ·{" "}
                    {formatUsd(p.saleUsd ?? p.priceUsd)}
                  </p>
                  <AdminAddPhotosButton
                    productId={p.id}
                    photoCount={p.images?.length || 1}
                  />
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <AdminProductActions
                  product={{
                    id: p.id,
                    name: p.name,
                    sku: p.sku,
                    description: p.description,
                    material: p.material,
                    priceUsd: p.priceUsd,
                    saleUsd: p.saleUsd,
                    categoryId: p.category.id,
                    imageUrl: p.imageUrl,
                    isNew: p.isNew,
                    isFeatured: p.isFeatured,
                    isPublished: p.isPublished ?? true,
                  }}
                  categories={categories.map((c) => ({ id: c.id, name: c.name }))}
                />

                <div className="flex flex-wrap gap-2 justify-end">
                  {p.variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container-low border border-outline-variant text-body-sm"
                    >
                      <span>
                        {v.name}: <strong>{v.stock}</strong>
                      </span>
                      <form action={removeOneStock}>
                        <input type="hidden" name="variantId" value={v.id} />
                        <button
                          type="submit"
                          className="px-2 py-0.5 rounded border border-outline-variant text-on-surface text-label-sm"
                        >
                          -1
                        </button>
                      </form>
                      <form action={addOneStock}>
                        <input type="hidden" name="variantId" value={v.id} />
                        <button
                          type="submit"
                          className="px-2 py-0.5 rounded bg-primary text-on-primary text-label-sm"
                        >
                          +1
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
