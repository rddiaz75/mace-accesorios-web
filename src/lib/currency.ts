export const DEFAULT_EXCHANGE_RATE_BS = 45.0;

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
