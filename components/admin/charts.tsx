"use client";

import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, RadialBarChart,
  RadialBar,
} from "recharts";
import { cn } from "@/lib/utils";

export const CHART_COLORS = [
  "#059669", "#3b82f6", "#f97316", "#a78bfa", "#ec4899",
  "#f59e0b", "#06b6d4", "#64748b", "#22c55e", "#ef4444",
];

const axisProps = {
  stroke: "var(--border)",
  tick: { fill: "var(--muted)", fontSize: 11 },
  tickLine: false,
  axisLine: false,
};

// Themed tooltip
function ChartTooltip({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 shadow-[var(--shadow-pop)]">
      {label != null && <p className="mb-1 text-xs font-medium text-muted">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="flex items-center gap-2 text-sm text-heading">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="capitalize text-body">{p.name}:</span>
          <span className="font-semibold">{formatter ? formatter(p.value) : p.value.toLocaleString("id-ID")}</span>
        </p>
      ))}
    </div>
  );
}

export function ChartCard({
  title, subtitle, action, children, className,
}: {
  title: string; subtitle?: string; action?: React.ReactNode;
  children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]", className)}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-sm font-semibold text-heading">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

interface SeriesConfig {
  key: string;
  color?: string;
  name?: string;
}

export function AreaTrend({
  data, series, height = 260, formatter, xKey = "label",
}: {
  data: any[]; series: SeriesConfig[]; height?: number;
  formatter?: (v: number) => string; xKey?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
        <defs>
          {series.map((s, i) => {
            const c = s.color ?? CHART_COLORS[i];
            return (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c} stopOpacity={0.35} />
                <stop offset="100%" stopColor={c} stopOpacity={0.02} />
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} width={48} tickFormatter={(v) => formatter ? formatter(v) : v} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ stroke: "var(--border)" }} />
        {series.map((s, i) => {
          const c = s.color ?? CHART_COLORS[i];
          return (
            <Area
              key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key}
              stroke={c} strokeWidth={2.5} fill={`url(#grad-${s.key})`}
              dot={false} activeDot={{ r: 4 }}
            />
          );
        })}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarSeries({
  data, dataKey = "value", height = 260, color = CHART_COLORS[0],
  formatter, xKey = "label", radius = 6,
}: {
  data: any[]; dataKey?: string; height?: number; color?: string;
  formatter?: (v: number) => string; xKey?: string; radius?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} width={48} tickFormatter={(v) => formatter ? formatter(v) : v} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: "var(--surface-2)" }} />
        <Bar dataKey={dataKey} fill={color} radius={[radius, radius, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LineSeries({
  data, series, height = 260, formatter, xKey = "label",
}: {
  data: any[]; series: SeriesConfig[]; height?: number;
  formatter?: (v: number) => string; xKey?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} width={48} tickFormatter={(v) => formatter ? formatter(v) : v} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} />
        {series.map((s, i) => (
          <Line
            key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key}
            stroke={s.color ?? CHART_COLORS[i]} strokeWidth={2.5} dot={false}
            activeDot={{ r: 4 }} connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data, height = 260, formatter, colors = CHART_COLORS,
}: {
  data: { label: string; value: number }[]; height?: number;
  formatter?: (v: number) => string; colors?: string[];
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data} dataKey="value" nameKey="label" cx="50%" cy="50%"
          innerRadius={60} outerRadius={95} paddingAngle={2} stroke="none"
        >
          {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Pie>
        <Tooltip content={<ChartTooltip formatter={formatter} />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function HorizontalBars({
  data, formatter, color = CHART_COLORS[0], max,
}: {
  data: { label: string; value: number }[];
  formatter?: (v: number) => string; color?: string; max?: number;
}) {
  const peak = max ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="line-clamp-1 text-body">{d.label}</span>
            <span className="font-medium text-heading">{formatter ? formatter(d.value) : d.value.toLocaleString("id-ID")}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-pill bg-surface-2">
            <div
              className="h-full rounded-pill transition-all"
              style={{ width: `${(d.value / peak) * 100}%`, background: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RadialGauge({ value, label, color = CHART_COLORS[0] }: { value: number; label: string; color?: string }) {
  const data = [{ name: label, value, fill: color }];
  return (
    <ResponsiveContainer width="100%" height={180}>
      <RadialBarChart innerRadius="70%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
        <RadialBar background={{ fill: "var(--surface-2)" }} dataKey="value" cornerRadius={999} />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-heading" style={{ fontSize: 24, fontWeight: 700 }}>
          {value}%
        </text>
      </RadialBarChart>
    </ResponsiveContainer>
  );
}
