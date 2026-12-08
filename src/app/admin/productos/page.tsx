import { getCategories, getProducts } from "@/lib/catalog-data";
import { formatUsd } from "@/lib/currency";
import { adjustStockAction, createProductAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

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

  async function handleCreateProduct(formData: FormData) {
    "use server";
    await createProductAction({
      name: formData.get("name"),
      sku: formData.get("sku"),
      description: formData.get("description"),
      material: formData.get("material") || undefined,
      priceUsd: formData.get("priceUsd"),
      categoryId: formData.get("categoryId"),
      imageUrl: formData.get("imageUrl"),
      variantName: formData.get("variantName") || "Única",
      stock: formData.get("stock"),
      isNew: formData.get("isNew") === "on",
      isFeatured: formData.get("isFeatured") === "on",
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Productos e inventario
      </h1>

      <details className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
        <summary className="cursor-pointer font-title text-title-md text-primary">
          + Agregar nuevo producto
        </summary>
        <form action={handleCreateProduct} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            name="name"
            required
            placeholder="Nombre del producto (ej. Pulsera Oro)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            name="sku"
            required
            placeholder="SKU único (ej. MACE-PUL-015)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm uppercase"
          />
          <select
            name="categoryId"
            required
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="priceUsd"
            step="0.01"
            min="0.5"
            required
            placeholder="Precio USD (ej. 16.00)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            name="variantName"
            defaultValue="Dorado · Única"
            required
            placeholder="Variante (ej. Dorado · 40cm)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="number"
            name="stock"
            min="0"
            defaultValue="10"
            required
            placeholder="Stock inicial"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="url"
            name="imageUrl"
            required
            defaultValue="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80"
            placeholder="URL de imagen"
            className="sm:col-span-2 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <textarea
            name="description"
            required
            rows={2}
            placeholder="Descripción del producto..."
            className="sm:col-span-2 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-body-sm">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="isNew" defaultChecked />
                Etiqueta Nuevo
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="isFeatured" />
                Destacar en inicio
              </label>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
            >
              Guardar producto
            </button>
          </div>
        </form>
      </details>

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
                className="w-14 h-16 object-cover rounded-md bg-surface-container-low"
              />
              <div>
                <p className="font-semibold text-on-surface">{p.name}</p>
                <p className="text-body-sm text-on-surface-variant">
                  {p.sku} · {p.category.name} · {formatUsd(p.saleUsd ?? p.priceUsd)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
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
        ))}
      </div>
    </div>
  );
}
