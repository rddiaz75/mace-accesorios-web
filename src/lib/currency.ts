export const DEFAULT_EXCHANGE_RATE_BS = 45.0;

export function truncateTwoDecimals(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return DEFAULT_EXCHANGE_RATE_BS;
  return Math.trunc(Number((value * 100).toFixed(6))) / 100;
}

export async function fetchBcvUsdRate(): Promise<{
  rate: number;
  fechaHora?: string;
} | null> {
  try {
    const res = await fetch("https://bcv-tasas-api.vercel.app/api/tasas/actual", {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { usd?: number; fecha_hora?: string };
    if (typeof data.usd !== "number" || !Number.isFinite(data.usd) || data.usd <= 0) {
      return null;
    }
    return {
      rate: truncateTwoDecimals(data.usd),
      fechaHora: data.fecha_hora,
    };
  } catch {
    return null;
  }
}

export function formatUsd(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (Number.isNaN(num)) return "$0,00";
  return `$${num.toFixed(2).replace(".", ",")}`;
}

export function formatBs(amountUsd: number | string, exchangeRate: number): string {
  const num = typeof amountUsd === "string" ? parseFloat(amountUsd) : amountUsd;
  if (Number.isNaN(num)) return "Bs. 0,00";
  const bs = num * exchangeRate;
  return `Bs. ${bs.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
