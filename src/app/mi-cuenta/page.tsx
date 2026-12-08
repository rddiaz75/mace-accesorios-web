import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatUsd } from "@/lib/currency";
import { SignOutButton } from "@/components/SignOutButton";
import { CancelOrderButton } from "@/components/CancelOrderButton";

export const dynamic = "force-dynamic";

export default async function MiCuentaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  let orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalUsd: unknown;
    createdAt: Date;
  }> = [];

  try {
    orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalUsd: true,
        createdAt: true,
      },
    });
  } catch {
    orders = [];
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-primary">
            Hola, {session.user.name || "Cliente"}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {session.user.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {session.user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-md bg-primary text-on-primary text-label-md"
            >
              Ir al Panel Admin
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <section className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
        <h2 className="font-title text-title-lg text-primary">Mis pedidos</h2>
        {orders.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">
            Aún no tienes pedidos registrados.{" "}
            <Link href="/catalogo" className="text-primary underline">
              Explorar catálogo
            </Link>
          </p>
        ) : (
          <div className="divide-y divide-outline-variant">
            {orders.map((o) => (
              <div
                key={o.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-on-surface">{o.orderNumber}</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {o.createdAt.toLocaleDateString("es-VE")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
                    {o.status}
                  </span>
                  <span className="font-bold text-primary tabular-nums">
                    {formatUsd(Number(o.totalUsd))}
                  </span>
                  {(o.status === "PENDIENTE_PAGO" ||
                    o.status === "PAGO_EN_VERIFICACION") && (
                    <CancelOrderButton orderId={o.id} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
