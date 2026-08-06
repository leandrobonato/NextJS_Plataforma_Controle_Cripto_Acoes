export function formatCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    minimumFractionDigits: value < 1 ? 4 : 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

export function formatCompactCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function formatDate(timestamp: number, opts?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("pt-BR", opts).format(new Date(timestamp));
}

export function isPositive(value: number | null | undefined): boolean {
  return (value ?? 0) >= 0;
}

/**
 * Alguns campos do Yahoo Finance (máx./mín. do dia, mín. 52 semanas) voltam
 * como `0` em vez de ausentes quando o pregão está fechado ou o dado
 * intraday não está disponível — nesse caso exibimos "—" em vez de um
 * valor monetário zerado enganoso.
 */
export function formatOrDash(value: number, formatter: (value: number) => string): string {
  return value ? formatter(value) : "—";
}
