import { formatPercent, isPositive } from "@/lib/format";

export function PercentBadge({ value }: { value: number | null | undefined }) {
  const positive = isPositive(value);
  return (
    <span
      className={
        "inline-flex items-center rounded-sm px-1.5 py-0.5 text-xs font-medium tabular-nums " +
        (positive ? "bg-success-bg text-success" : "bg-danger-bg text-danger")
      }
    >
      {formatPercent(value)}
    </span>
  );
}
