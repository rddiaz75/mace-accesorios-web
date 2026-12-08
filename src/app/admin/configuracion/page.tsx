import { prisma } from "@/lib/prisma";
import { updateSettingsAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminConfiguracionPage() {
  let settingsMap: Record<string, string> = {};
  try {
    const rows = await prisma.setting.findMany();
    settingsMap = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    settingsMap = {};
  }

  async function handleSave(formData: FormData) {
    "use server";
    await updateSettingsAction({
      exchange_rate_bs: String(formData.get("exchange_rate_bs") || "45.00"),
      store_hours: String(formData.get("store_hours") || ""),
      pago_movil_info: String(formData.get("pago_movil_info") || ""),
      zelle_info: String(formData.get("zelle_info") || ""),
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Configuración de la tienda
      </h1>

      <form
        action={handleSave}
        className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4 max-w-2xl"
      >
        <div>
          <label className="block text-label-md mb-1">
            Tasa de cambio (Bs / USD)
          </label>
          <input
            type="number"
            name="exchange_rate_bs"
            step="0.01"
            defaultValue={settingsMap.exchange_rate_bs || "45.00"}
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low tabular-nums"
          />
        </div>

        <div>
          <label className="block text-label-md mb-1">
            Dirección y horario de tienda física
          </label>
          <input
            type="text"
            name="store_hours"
            defaultValue={
              settingsMap.store_hours ||
              "CC Paseo Las Delicias, Local 14 · Lun a Sáb 10:00 AM - 6:00 PM"
            }
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low"
          />
        </div>

        <div>
          <label className="block text-label-md mb-1">Datos de Pago Móvil</label>
          <input
            type="text"
            name="pago_movil_info"
            defaultValue={
              settingsMap.pago_movil_info ||
              "Banesco (0134) · 0412-555-0192 · V-25.432.100"
            }
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low"
          />
        </div>

        <div>
          <label className="block text-label-md mb-1">Datos de Zelle</label>
          <input
            type="text"
            name="zelle_info"
            defaultValue={
              settingsMap.zelle_info ||
              "pagos@maceaccesorios.com (MACE Accesorios C.A.)"
            }
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary"
        >
          Guardar configuración
        </button>
      </form>
    </div>
  );
}
