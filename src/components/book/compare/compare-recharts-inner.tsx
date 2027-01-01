"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { faNum } from "@/lib/utils";
import { TOOLTIP_STYLE, type BookMetaRow } from "./compare-types";

const AXIS_TICK = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

export function CompareBarChartInner({
  barData,
}: {
  barData: { short: string; gradeLabel: string; accuracy: number; hex: string }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={barData} margin={{ top: 6, right: 6, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="short" tick={AXIS_TICK} axisLine={false} tickLine={false} interval={0} />
        <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <ChartTooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(v: number | string) => [`${faNum(Number(v))}٪`, "میانگین دقت"]}
        />
        <Bar dataKey="accuracy" radius={[8, 8, 0, 0]} maxBarSize={52} isAnimationActive={false}>
          {barData.map((d, i) => (
            <Cell key={`${d.short}-${i}`} fill={d.hex} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CompareTrendChartInner({
  trendData,
  trendMeta,
}: {
  trendData: Record<string, number | string>[];
  trendMeta: BookMetaRow[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={trendData} margin={{ top: 6, right: 6, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={AXIS_TICK} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <ChartTooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(v: number | string) => [`${faNum(Number(v))}٪`, "دقت"]}
        />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} iconType="plainline" />
        {trendMeta.map((m) => (
          <Line
            key={m.id}
            type="monotone"
            dataKey={m.id}
            name={m.gradeLabel}
            stroke={m.hex}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
