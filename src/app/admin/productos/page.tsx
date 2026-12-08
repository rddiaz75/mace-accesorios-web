import { getProducts } from "@/lib/catalog-data";
import { formatUsd } from "@/lib/currency";
import { adjustStockAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage() {
  const products = await getProducts();

  async function addOneStock(formData: FormData) {
    "use server";
    const variantId = String(formData.get("variantId") || "");
    await adjustStockAction({
      variantId,
      delta: 1,
      reason: "Reposición manual desde Admin",
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="font-headline text-headline-lg text-primary">
        Productos e inventario
      </h1>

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
                <form
                  key={v.id}
                  action={addOneStock}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-container-low border border-outline-variant text-body-sm"
                >
                  <span>
                    {v.name}: <strong>{v.stock}</strong>
                  </span>
                  <input type="hidden" name="variantId" value={v.id} />
                  <button
                    type="submit"
                    className="px-2 py-0.5 rounded bg-primary text-on-primary text-label-sm"
                  >
                    +1
                  </button>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
