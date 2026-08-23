import type { Order } from "./dataset";

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const compactInr = (n: number) => {
  const abs = Math.abs(n);
  if (abs >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (abs >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  if (abs >= 1e3) return `₹${(n / 1e3).toFixed(1)}K`;
  return `₹${n.toFixed(0)}`;
};

export const num = (n: number) => new Intl.NumberFormat("en-IN").format(Math.round(n));
export const pct = (n: number) => `${n.toFixed(1)}%`;

export const sum = (rows: Order[], key: "sales" | "profit" | "quantity") =>
  rows.reduce((a, r) => a + r[key], 0);

export interface Kpis {
  sales: number;
  profit: number;
  orders: number;
  customers: number;
  aov: number;
  margin: number;
  quantity: number;
}

export function kpis(rows: Order[]): Kpis {
  const sales = sum(rows, "sales");
  const profit = sum(rows, "profit");
  const orders = rows.length;
  return {
    sales,
    profit,
    orders,
    customers: new Set(rows.map((r) => r.customerId)).size,
    aov: orders ? sales / orders : 0,
    margin: sales ? (profit / sales) * 100 : 0,
    quantity: sum(rows, "quantity"),
  };
}

export function groupBy<K extends keyof Order>(rows: Order[], key: K) {
  const map = new Map<string, { name: string; sales: number; profit: number; orders: number; quantity: number }>();
  for (const r of rows) {
    const k = String(r[key]);
    const cur = map.get(k) ?? { name: k, sales: 0, profit: 0, orders: 0, quantity: 0 };
    cur.sales += r.sales;
    cur.profit += r.profit;
    cur.orders += 1;
    cur.quantity += r.quantity;
    map.set(k, cur);
  }
  return Array.from(map.values()).map((v) => ({
    ...v,
    sales: Math.round(v.sales),
    profit: Math.round(v.profit),
    margin: v.sales ? (v.profit / v.sales) * 100 : 0,
  }));
}

export const topBy = (
  rows: ReturnType<typeof groupBy>,
  key: "sales" | "profit" | "orders" | "quantity",
  n = 10,
  asc = false,
) => [...rows].sort((a, b) => (asc ? a[key] - b[key] : b[key] - a[key])).slice(0, n);

export function timeSeries(rows: Order[], grain: "day" | "month" | "year") {
  const map = new Map<string, { period: string; sales: number; profit: number; orders: number }>();
  for (const r of rows) {
    const k = grain === "day" ? r.orderDate : grain === "month" ? r.orderDate.slice(0, 7) : r.orderDate.slice(0, 4);
    const cur = map.get(k) ?? { period: k, sales: 0, profit: 0, orders: 0 };
    cur.sales += r.sales;
    cur.profit += r.profit;
    cur.orders += 1;
    map.set(k, cur);
  }
  return Array.from(map.values())
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((v) => ({ ...v, sales: Math.round(v.sales), profit: Math.round(v.profit) }));
}

export function growth(series: { sales: number; profit: number }[]) {
  if (series.length < 2) return { sales: 0, profit: 0 };
  const last = series[series.length - 1]!;
  const prev = series[series.length - 2]!;
  return {
    sales: prev.sales ? ((last.sales - prev.sales) / Math.abs(prev.sales)) * 100 : 0,
    profit: prev.profit ? ((last.profit - prev.profit) / Math.abs(prev.profit)) * 100 : 0,
  };
}

export type RfmSegment =
  | "Champions"
  | "Loyal Customers"
  | "Potential Loyalists"
  | "At Risk"
  | "Lost Customers";

export interface CustomerStat {
  customerId: string;
  customerName: string;
  region: string;
  state: string;
  segment: string;
  age: number;
  gender: string;
  orders: number;
  monetary: number;
  profit: number;
  firstOrder: string;
  lastOrder: string;
  recencyDays: number;
  avgOrderValue: number;
  rfmSegment: RfmSegment;
  r: number;
  f: number;
  m: number;
}

function score(value: number, breaks: number[]) {
  // breaks ascending quartiles -> score 1..4
  let s = 1;
  for (const b of breaks) if (value > b) s++;
  return Math.min(s, 4);
}

function quartiles(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const at = (q: number) => v[Math.min(v.length - 1, Math.floor(q * v.length))] ?? 0;
  return [at(0.25), at(0.5), at(0.75)];
}

export function customerStats(rows: Order[], asOf?: string): CustomerStat[] {
  const refDate = new Date(asOf ?? (rows.length ? rows[rows.length - 1]!.orderDate : "2026-08-16"));
  const map = new Map<string, Order[]>();
  for (const r of rows) {
    const arr = map.get(r.customerId) ?? [];
    arr.push(r);
    map.set(r.customerId, arr);
  }
  const base = Array.from(map.entries()).map(([id, list]) => {
    const dates = list.map((l) => l.orderDate).sort();
    const monetary = list.reduce((a, r) => a + r.sales, 0);
    const last = dates[dates.length - 1]!;
    return {
      customerId: id,
      customerName: list[0]!.customerName,
      region: list[0]!.region,
      state: list[0]!.state,
      segment: list[0]!.customerSegment,
      age: list[0]!.age,
      gender: list[0]!.gender,
      orders: list.length,
      monetary: Math.round(monetary),
      profit: Math.round(list.reduce((a, r) => a + r.profit, 0)),
      firstOrder: dates[0]!,
      lastOrder: last,
      recencyDays: Math.max(0, Math.round((refDate.getTime() - new Date(last).getTime()) / 86400000)),
      avgOrderValue: Math.round(monetary / list.length),
    };
  });

  const rBreaks = quartiles(base.map((b) => -b.recencyDays));
  const fBreaks = quartiles(base.map((b) => b.orders));
  const mBreaks = quartiles(base.map((b) => b.monetary));

  return base.map((b) => {
    const r = score(-b.recencyDays, rBreaks);
    const f = score(b.orders, fBreaks);
    const m = score(b.monetary, mBreaks);
    let rfmSegment: RfmSegment;
    if (r >= 4 && f + m >= 6) rfmSegment = "Champions";
    else if (r >= 3 && f >= 3) rfmSegment = "Loyal Customers";
    else if (r >= 3) rfmSegment = "Potential Loyalists";
    else if (r === 2 || (f + m >= 5 && r <= 2)) rfmSegment = "At Risk";
    else rfmSegment = "Lost Customers";
    return { ...b, r, f, m, rfmSegment };
  });
}

export const AGE_BUCKETS = ["18-24", "25-34", "35-44", "45-54", "55+"];
export const ageBucket = (age: number) =>
  age < 25 ? "18-24" : age < 35 ? "25-34" : age < 45 ? "35-44" : age < 55 ? "45-54" : "55+";

export function toCsv(rows: Order[]) {
  const header = Object.keys(rows[0] ?? {}) as (keyof Order)[];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [header.join(","), ...rows.map((r) => header.map((h) => esc(r[h])).join(","))].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}