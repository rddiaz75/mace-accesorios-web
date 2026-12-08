import { prisma } from "@/lib/prisma";
import { formatUsd } from "@/lib/currency";
import { updateOrderStatusAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminPedidosPage() {
  let orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalUsd: unknown;
    deliveryMethod: string;
    createdAt: Date;
    payment: { method: string; reference: string | null; verified: boolean } | null;
  }> = [];

  try {
    orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        payment: { select: { method: true, reference: true, verified: true } },
      },
    });
  } catch {
    orders = [];
  }

  async function markPaid(formData: FormData) {
    "use server";
    const orderId = String(formData.get("orderId") || "");
    await updateOrderStatusAction({
      orderId,
      status: "PAGADO",
      verifyPayment: true,
    });
  }

  async function cancelOrder(formData: FormData) {
    "use server";
    const orderId = String(formData.get("orderId") || "");
    await updateOrderStatusAction({
      orderId,
      status: "CANCELADO",
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="font-headline text-headline-lg text-primary">
        Gestión de pedidos
      </h1>

      {orders.length === 0 ? (
        <div className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface-variant">
          No hay pedidos registrados todavía (o la base de datos no está conectada).
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="font-semibold text-primary">{o.orderNumber}</p>
                <p className="text-body-sm text-on-surface-variant">
                  {o.deliveryMethod} · {o.payment?.method || "Sin pago"}{" "}
                  {o.payment?.reference ? `(Ref: ${o.payment.reference})` : ""}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
                  {o.status}
                </span>
                <span className="font-bold text-primary tabular-nums">
                  {formatUsd(Number(o.totalUsd))}
                </span>
                {o.status !== "PAGADO" && o.status !== "CANCELADO" && (
                  <form action={markPaid}>
                    <input type="hidden" name="orderId" value={o.id} />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-success text-on-success text-label-sm hover:opacity-90"
                    >
                      Verificar pago
                    </button>
                  </form>
                )}
                {o.status !== "CANCELADO" && o.status !== "ENTREGADO" && (
                  <form action={cancelOrder}>
                    <input type="hidden" name="orderId" value={o.id} />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md border border-error text-error text-label-sm hover:bg-error/10"
                    >
                      Cancelar
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
