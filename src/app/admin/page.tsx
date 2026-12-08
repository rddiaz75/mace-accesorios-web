import { prisma } from "@/lib/prisma";
import { getExchangeRate } from "@/lib/catalog-data";
import { formatUsd } from "@/lib/currency";
import { updateExchangeRateAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const exchangeRate = await getExchangeRate();

  let orderCount = 0;
  let productCount = 0;
  let totalSalesUsd = 0;

  try {
    const [orders, products] = await Promise.all([
      prisma.order.findMany({ select: { totalUsd: true } }),
      prisma.product.count({ where: { deletedAt: null } }),
    ]);
    orderCount = orders.length;
    productCount = products;
    totalSalesUsd = orders.reduce((acc, o) => acc + Number(o.totalUsd), 0);
  } catch {
    // sin conexión a DB aún
  }

  async function handleRateUpdate(formData: FormData) {
    "use server";
    const rate = formData.get("rate");
    await updateExchangeRateAction({ rate });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Dashboard de ventas
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
          <p className="text-body-sm text-on-surface-variant">Ventas totales</p>
          <p className="text-2xl font-bold text-primary tabular-nums mt-1">
            {formatUsd(totalSalesUsd)}
          </p>
        </div>
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
          <p className="text-body-sm text-on-surface-variant">Pedidos</p>
          <p className="text-2xl font-bold text-primary tabular-nums mt-1">
            {orderCount}
          </p>
        </div>
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
          <p className="text-body-sm text-on-surface-variant">Productos activos</p>
          <p className="text-2xl font-bold text-primary tabular-nums mt-1">
            {productCount}
          </p>
        </div>
      </div>

      <form
        action={handleRateUpdate}
        className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-3 max-w-md"
      >
        <h2 className="font-title text-title-md text-primary">
          Tasa de cambio referencial (Bs / USD)
        </h2>
        <div className="flex gap-2">
          <input
            type="number"
            name="rate"
            step="0.01"
            defaultValue={exchangeRate.toFixed(2)}
            className="flex-1 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low tabular-nums"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
          >
            Actualizar
          </button>
        </div>
      </form>
    </div>
  );
}
