"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatDate } from "@/lib/format";

export interface PricePoint {
  timestamp: number;
  value: number;
}

function TooltipContent({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: PricePoint }>;
  currency: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="text-muted">
        {formatDate(point.timestamp, { dateStyle: "short", timeStyle: "short" })}
      </p>
      <p className="mt-0.5 font-semibold text-foreground">
        {formatCurrency(point.value, currency)}
      </p>
    </div>
  );
}

export function PriceChart({
  data,
  currency = "USD",
  height = 320,
}: {
  data: PricePoint[];
  currency?: string;
  height?: number;
}) {
  if (data.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-sm text-muted"
        style={{ height }}
      >
        Sem dados suficientes para este período.
      </div>
    );
  }

  const first = data[0].value;
  const last = data[data.length - 1].value;
  const positive = last >= first;
  const color = positive ? "var(--success)" : "var(--danger)";
  const gradientId = `price-gradient-${positive ? "up" : "down"}`;

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(ts: number) => formatDate(ts, { day: "2-digit", month: "2-digit" })}
            stroke="var(--muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            minTickGap={40}
          />
          <YAxis
            domain={["auto", "auto"]}
            stroke="var(--muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={70}
            tickFormatter={(v: number) => formatCurrency(v, currency)}
          />
          <Tooltip content={<TooltipContent currency={currency} />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
