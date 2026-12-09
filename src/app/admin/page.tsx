import { prisma } from "@/lib/prisma";
import { getExchangeRateConfig } from "@/lib/catalog-data";
import { formatUsd } from "@/lib/currency";
import { AdminExchangeRateForm } from "@/components/AdminExchangeRateForm";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const exchangeConfig = await getExchangeRateConfig();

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

      <AdminExchangeRateForm
        initialRate={exchangeConfig.rate}
        initialIsAuto={exchangeConfig.isAuto}
        fechaHora={exchangeConfig.fechaHora}
      />
    </div>
  );
}
