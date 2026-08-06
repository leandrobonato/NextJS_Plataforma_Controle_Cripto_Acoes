"use client";

import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";

export function SparklineChart({
  data,
  positive,
}: {
  data: number[];
  positive: boolean;
}) {
  if (data.length < 2) {
    return <div className="h-10 w-28" />;
  }

  const points = data.map((value, index) => ({ index, value }));
  const color = positive ? "var(--success)" : "var(--danger)";

  return (
    <div className="h-10 w-28">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 4, right: 2, bottom: 4, left: 2 }}>
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.75}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
