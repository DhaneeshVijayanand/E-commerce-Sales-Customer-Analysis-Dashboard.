import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import type { ReactNode } from "react";
import { compactInr, num } from "@/lib/analytics";

export const PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

export function Panel({
  title,
  description,
  right,
  className = "",
  children,
}: {
  title: string;
  description?: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-border bg-card p-4 shadow-sm ${className}`}>
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

const axis = { stroke: "var(--muted-foreground)", fontSize: 11 };
const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
    color: "var(--popover-foreground)",
  },
};

const money = (v: number) => compactInr(Number(v));

export function TrendChart({
  data,
  xKey = "period",
  series,
  height = 260,
}: {
  data: Record<string, unknown>[];
  xKey?: string;
  series: { key: string; name: string; color: string }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} minTickGap={16} />
        <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={money} width={64} />
        <Tooltip {...tooltipStyle} formatter={(v: number, n) => [money(v), String(n)]} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            fill={`url(#grad-${s.key})`}
            strokeWidth={2}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LineTrend({
  data,
  series,
  height = 260,
}: {
  data: Record<string, unknown>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="period" tick={axis} tickLine={false} axisLine={false} minTickGap={16} />
        <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={money} width={64} />
        <Tooltip {...tooltipStyle} formatter={(v: number, n) => [money(v), String(n)]} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarsChart({
  data,
  series,
  layout = "horizontal",
  height = 280,
  categoryKey = "name",
  valueFormat = "money",
}: {
  data: Record<string, unknown>[];
  series: { key: string; name: string; color: string }[];
  layout?: "horizontal" | "vertical";
  height?: number;
  categoryKey?: string;
  valueFormat?: "money" | "number";
}) {
  const fmt = valueFormat === "money" ? money : (v: number) => num(Number(v));
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={layout}
        margin={{ top: 8, right: 12, bottom: 0, left: vertical ? 8 : 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" tick={axis} tickLine={false} axisLine={false} tickFormatter={fmt} />
            <YAxis
              type="category"
              dataKey={categoryKey}
              tick={axis}
              tickLine={false}
              axisLine={false}
              width={170}
            />
          </>
        ) : (
          <>
            <XAxis dataKey={categoryKey} tick={axis} tickLine={false} axisLine={false} interval={0} height={50} angle={-15} textAnchor="end" />
            <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={fmt} width={64} />
          </>
        )}
        <Tooltip {...tooltipStyle} formatter={(v: number, n) => [fmt(Number(v)), String(n)]} cursor={{ fill: "var(--accent)" }} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={3} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  height = 260,
  valueFormat = "money",
}: {
  data: { name: string; value: number }[];
  height?: number;
  valueFormat?: "money" | "number";
}) {
  const fmt = valueFormat === "money" ? money : (v: number) => num(Number(v));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={2}
          isAnimationActive={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="var(--card)" />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={(v: number, n) => [fmt(Number(v)), String(n)]} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function DiscountScatter({
  data,
  height = 280,
}: {
  data: { discount: number; sales: number; profit: number; orders: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          type="number"
          dataKey="discount"
          name="Discount"
          tick={axis}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
        />
        <YAxis type="number" dataKey="sales" name="Sales" tick={axis} tickLine={false} axisLine={false} tickFormatter={money} width={64} />
        <ZAxis type="number" dataKey="orders" range={[60, 380]} name="Orders" />
        <Tooltip
          {...tooltipStyle}
          cursor={{ strokeDasharray: "3 3" }}
          formatter={(v: number, n) =>
            n === "Discount" ? [`${(Number(v) * 100).toFixed(0)}%`, "Discount"] : n === "Orders" ? [num(Number(v)), "Orders"] : [money(Number(v)), String(n)]
          }
        />
        <Scatter data={data} fill="var(--chart-1)" isAnimationActive={false} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}