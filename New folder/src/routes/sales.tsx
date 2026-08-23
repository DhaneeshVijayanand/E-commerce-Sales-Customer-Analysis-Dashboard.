import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/dash/Shell";
import { KpiCard, Grid } from "@/components/dash/Kpi";
import { Panel, TrendChart, BarsChart, DiscountScatter } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { compactInr, groupBy, inr, kpis, pct, timeSeries, topBy } from "@/lib/analytics";

export const Route = createFileRoute("/sales")({
  head: () => ({
    meta: [
      { title: "Sales Analysis | E-commerce Analytics Dashboard" },
      {
        name: "description",
        content:
          "Daily, monthly and yearly sales trends, category and sub-category breakdowns, top products and discount impact analysis.",
      },
      { property: "og:title", content: "Sales Analysis | E-commerce Analytics" },
      { property: "og:description", content: "Trend, category, product and discount analysis of e-commerce sales." },
    ],
  }),
  component: SalesPage,
});

function SalesPage() {
  const { rows } = useFilters();
  const [grain, setGrain] = useState<"day" | "month" | "year">("month");
  const k = kpis(rows);
  const series = timeSeries(rows, grain);
  const byCategory = groupBy(rows, "category").sort((a, b) => b.sales - a.sales);
  const bySub = topBy(groupBy(rows, "subCategory"), "sales", 12);
  const byProduct = groupBy(rows, "productName");

  const discountBuckets = Array.from(
    rows
      .reduce((m, r) => {
        const cur = m.get(r.discount) ?? { discount: r.discount, sales: 0, profit: 0, orders: 0 };
        cur.sales += r.sales;
        cur.profit += r.profit;
        cur.orders += 1;
        m.set(r.discount, cur);
        return m;
      }, new Map<number, { discount: number; sales: number; profit: number; orders: number }>())
      .values(),
  ).sort((a, b) => a.discount - b.discount);

  return (
    <Shell title="Sales Analysis" subtitle="Revenue, profitability and discount effectiveness">
      <Grid cols={4}>
        <KpiCard label="Sales" value={compactInr(k.sales)} sub={inr(k.sales)} />
        <KpiCard label="Profit" value={compactInr(k.profit)} sub={`Margin ${pct(k.margin)}`} />
        <KpiCard label="Units Sold" value={k.quantity.toLocaleString("en-IN")} sub="total quantity" />
        <KpiCard label="Avg Order Value" value={inr(k.aov)} sub={`${k.orders.toLocaleString("en-IN")} orders`} />
      </Grid>

      <Panel
        title="Sales & Profit Trend"
        description="Switch granularity to inspect short- and long-term movement"
        right={
          <div className="flex rounded-md border border-border p-0.5">
            {(["day", "month", "year"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrain(g)}
                className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  grain === g ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        }
      >
        <TrendChart
          data={series}
          height={300}
          series={[
            { key: "sales", name: "Sales", color: "var(--chart-1)" },
            { key: "profit", name: "Profit", color: "var(--chart-2)" },
          ]}
        />
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Sales vs Profit by Category" description="Compare revenue against realised profit">
          <BarsChart
            data={byCategory}
            series={[
              { key: "sales", name: "Sales", color: "var(--chart-1)" },
              { key: "profit", name: "Profit", color: "var(--chart-2)" },
            ]}
          />
        </Panel>
        <Panel title="Sales by Sub-Category" description="Top 12 sub-categories by revenue">
          <BarsChart data={bySub} layout="vertical" height={340} series={[{ key: "sales", name: "Sales", color: "var(--chart-3)" }]} />
        </Panel>
        <Panel title="Top 10 Products by Sales" description="Highest revenue generating SKUs">
          <BarsChart
            data={topBy(byProduct, "sales")}
            layout="vertical"
            height={340}
            series={[{ key: "sales", name: "Sales", color: "var(--chart-1)" }]}
          />
        </Panel>
        <Panel title="Top 10 Products by Profit" description="Highest profit contributing SKUs">
          <BarsChart
            data={topBy(byProduct, "profit")}
            layout="vertical"
            height={340}
            series={[{ key: "profit", name: "Profit", color: "var(--chart-2)" }]}
          />
        </Panel>
        <Panel
          title="Discount vs Sales"
          description="Bubble size = number of orders at that discount level"
          className="xl:col-span-2"
        >
          <DiscountScatter data={discountBuckets} height={300} />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {discountBuckets.map((d) => (
              <div key={d.discount} className="rounded-md border border-border p-2 text-xs">
                <p className="font-medium">{(d.discount * 100).toFixed(0)}% off</p>
                <p className="text-muted-foreground">Sales {compactInr(d.sales)}</p>
                <p className={d.profit >= 0 ? "text-success" : "text-destructive"}>
                  Profit {compactInr(d.profit)}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </Shell>
  );
}