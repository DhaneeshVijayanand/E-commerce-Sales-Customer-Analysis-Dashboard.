import { createFileRoute } from "@tanstack/react-router";
import { IndianRupee, TrendingUp, ShoppingCart, Users, Receipt, Percent } from "lucide-react";
import { Shell } from "@/components/dash/Shell";
import { KpiCard, Grid } from "@/components/dash/Kpi";
import { Panel, TrendChart, BarsChart, DonutChart, LineTrend } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { compactInr, groupBy, growth, inr, kpis, num, pct, timeSeries } from "@/lib/analytics";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Executive Dashboard | E-commerce Sales & Customer Analysis" },
      {
        name: "description",
        content:
          "Executive BI dashboard with sales, profit, orders and customer KPIs across categories, regions and order status.",
      },
      { property: "og:title", content: "Executive Dashboard | E-commerce Analytics" },
      {
        property: "og:description",
        content: "Interactive business analytics dashboard for e-commerce sales and customer performance.",
      },
    ],
  }),
  component: Executive,
});

function Executive() {
  const { rows } = useFilters();
  const k = kpis(rows);
  const monthly = timeSeries(rows, "month");
  const g = growth(monthly);
  const byCategory = groupBy(rows, "category").sort((a, b) => b.sales - a.sales);
  const byRegion = groupBy(rows, "region").sort((a, b) => b.sales - a.sales);
  const byStatus = groupBy(rows, "orderStatus").sort((a, b) => b.orders - a.orders);

  return (
    <Shell title="Executive Dashboard" subtitle="Company-wide performance summary across the selected period">
      <Grid cols={6}>
        <KpiCard label="Total Sales" value={compactInr(k.sales)} sub={inr(k.sales)} icon={IndianRupee} delta={g.sales} />
        <KpiCard label="Total Profit" value={compactInr(k.profit)} sub={inr(k.profit)} icon={TrendingUp} delta={g.profit} />
        <KpiCard label="Total Orders" value={num(k.orders)} sub="transactions" icon={ShoppingCart} />
        <KpiCard label="Total Customers" value={num(k.customers)} sub="unique buyers" icon={Users} />
        <KpiCard label="Avg Order Value" value={inr(k.aov)} sub="sales / orders" icon={Receipt} />
        <KpiCard label="Avg Profit Margin" value={pct(k.margin)} sub="profit / sales" icon={Percent} />
      </Grid>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Monthly Sales Trend" description="Revenue recognised per month">
          <TrendChart data={monthly} series={[{ key: "sales", name: "Sales", color: "var(--chart-1)" }]} />
        </Panel>
        <Panel title="Monthly Profit Trend" description="Net profit per month">
          <LineTrend data={monthly} series={[{ key: "profit", name: "Profit", color: "var(--chart-2)" }]} />
        </Panel>
        <Panel title="Sales by Category" description="Category revenue contribution">
          <BarsChart data={byCategory} series={[{ key: "sales", name: "Sales", color: "var(--chart-1)" }]} />
        </Panel>
        <Panel title="Profit by Category" description="Category profitability">
          <BarsChart data={byCategory} series={[{ key: "profit", name: "Profit", color: "var(--chart-2)" }]} />
        </Panel>
        <Panel title="Sales by Region" description="Regional revenue split">
          <DonutChart data={byRegion.map((r) => ({ name: r.name, value: r.sales }))} />
        </Panel>
        <Panel title="Order Status Distribution" description="Fulfilment health by order count">
          <DonutChart
            data={byStatus.map((s) => ({ name: s.name, value: s.orders }))}
            valueFormat="number"
          />
        </Panel>
      </div>
    </Shell>
  );
}
