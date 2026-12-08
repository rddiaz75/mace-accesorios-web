import { prisma } from "@/lib/prisma";
import { createCouponAction, toggleCouponAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminCuponesPage() {
  let coupons: Array<{
    id: string;
    code: string;
    isPercent: boolean;
    value: unknown;
    minUsd: unknown;
    usedCount: number;
    isActive: boolean;
  }> = [];

  try {
    coupons = await prisma.coupon.findMany({ orderBy: { code: "asc" } });
  } catch {
    coupons = [];
  }

  async function handleCreate(formData: FormData) {
    "use server";
    await createCouponAction({
      code: String(formData.get("code") || ""),
      isPercent: formData.get("type") !== "fixed",
      value: Number(formData.get("value") || 0),
      minUsd: formData.get("minUsd") ? Number(formData.get("minUsd")) : null,
    });
  }

  async function handleToggle(formData: FormData) {
    "use server";
    const id = String(formData.get("id") || "");
    const active = formData.get("active") === "true";
    await toggleCouponAction(id, active);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Cupones de descuento
      </h1>

      <form
        action={handleCreate}
        className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant grid grid-cols-1 sm:grid-cols-4 gap-3 items-center"
      >
        <input
          type="text"
          name="code"
          required
          placeholder="Código (ej. MACE15)"
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm uppercase"
        />
        <select
          name="type"
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        >
          <option value="percent">Porcentaje (%)</option>
          <option value="fixed">Monto fijo (USD)</option>
        </select>
        <input
          type="number"
          name="value"
          step="0.01"
          min="1"
          required
          placeholder="Valor (ej. 10)"
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
        >
          Crear cupón
        </button>
      </form>

      <div className="space-y-3">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-primary">{c.code}</p>
              <p className="text-body-sm text-on-surface-variant">
                Descuento: {Number(c.value)}
                {c.isPercent ? "%" : " USD"} · Usos: {c.usedCount}
              </p>
            </div>
            <form action={handleToggle} className="flex items-center gap-2">
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="active" value={String(c.isActive)} />
              <span
                className={`px-2.5 py-0.5 rounded-full text-label-sm ${
                  c.isActive
                    ? "bg-success/15 text-success"
                    : "bg-surface-container text-outline"
                }`}
              >
                {c.isActive ? "Activo" : "Inactivo"}
              </span>
              <button
                type="submit"
                className="px-3 py-1 rounded-md border border-outline-variant text-label-sm hover:bg-surface-container-low"
              >
                {c.isActive ? "Desactivar" : "Activar"}
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
