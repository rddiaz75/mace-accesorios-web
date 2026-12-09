import { handleSchedule } from "@vercel/schedules";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { fetchBcvUsdRate } from "@/lib/currency";

export const POST = handleSchedule(async (metadata) => {
  console.log(
    `[bcv-rate] Ejecución ${metadata.executionId} programada para ${metadata.scheduledAt.toISOString()}`
  );

  const autoSetting = await prisma.setting.findUnique({
    where: { key: "exchange_rate_auto" },
  });

  if (autoSetting?.value !== "true") {
    console.log("[bcv-rate] Modo manual activo; se omite actualización automática.");
    return;
  }

  const live = await fetchBcvUsdRate();
  if (!live) {
    throw new Error("No se pudo obtener la tasa USD desde bcv-tasas-api.vercel.app");
  }

  await prisma.setting.upsert({
    where: { key: "exchange_rate_bs" },
    update: { value: live.rate.toFixed(2) },
    create: { key: "exchange_rate_bs", value: live.rate.toFixed(2) },
  });

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  revalidatePath("/admin/configuracion");

  console.log(`[bcv-rate] Tasa BCV actualizada a Bs. ${live.rate.toFixed(2)}`);
});
