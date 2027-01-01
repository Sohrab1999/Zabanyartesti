"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { faNum } from "@/lib/utils";
import {
  ANALYTICS_TOOLTIP_STYLE,
  type CategoryPoint,
  type ChartPoint,
} from "./stats/analytics-shared";
import type { SrsCurvePoint, SrsLoadPoint } from "./stats/srs-stats-logic";

export type { CategoryPoint, ChartPoint, SrsCurvePoint, SrsLoadPoint };

const AXIS_TICK = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

export function AccuracyAreaChart({ data }: { data: ChartPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="statsAcc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="idx" tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <ChartTooltip
          contentStyle={ANALYTICS_TOOLTIP_STYLE}
          formatter={(v: number) => [`${faNum(v)}٪`, "دقت"]}
          labelFormatter={(l: number) => `آزمون شماره ${faNum(l)}`}
        />
        <Area
          type="monotone"
          dataKey="accuracy"
          stroke="#10b981"
          strokeWidth={2.5}
          fill="url(#statsAcc)"
          dot={{ r: 3, fill: "#10b981" }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryBarChart({ data }: { data: CategoryPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="category" tick={AXIS_TICK} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <ChartTooltip
          contentStyle={ANALYTICS_TOOLTIP_STYLE}
          formatter={(v: number) => [`${faNum(v)}٪`, "میانگین دقت"]}
        />
        <Bar dataKey="accuracy" radius={[8, 8, 0, 0]} maxBarSize={64}>
          {data.map((entry, i) => (
            <Cell key={entry.category} fill={i % 2 === 0 ? "#10b981" : "#f59e0b"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SrsLoadBarChart({ data }: { data: SrsLoadPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={AXIS_TICK} axisLine={false} tickLine={false} interval={0} />
        <YAxis allowDecimals={false} width={30} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => faNum(v)} />
        <ChartTooltip
          contentStyle={ANALYTICS_TOOLTIP_STYLE}
          formatter={(v: number | string) => [`${faNum(Number(v))} کارت`, "مرور"]}
        />
        <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={44} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SrsCurveAreaChart({ data }: { data: SrsCurvePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 2, left: -10 }}>
        <defs>
          <linearGradient id="fc-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="t"
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          interval={2}
          tickFormatter={(t: number) => faNum(t)}
          label={{ value: "روز", position: "insideBottom", offset: -2, fontSize: 11, fill: "var(--muted-foreground)" }}
        />
        <YAxis
          domain={[0, 100]}
          width={36}
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `${faNum(v)}٪`}
        />
        <ChartTooltip
          contentStyle={ANALYTICS_TOOLTIP_STYLE}
          formatter={(v: number | string) => [`ماندگاری تقریبی: ${faNum(Number(v))}٪`, ""]}
          labelFormatter={(t: number) => `روز ${faNum(Number(t))}`}
        />
        <Area
          type="monotone"
          dataKey="r"
          stroke="#f59e0b"
          strokeWidth={2.5}
          fill="url(#fc-fade)"
          fillOpacity={1}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
