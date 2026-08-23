import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/dash/Shell";
import { KpiCard, Grid } from "@/components/dash/Kpi";
import { Panel, BarsChart, DonutChart } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { groupBy, topBy, inr, num, pct, kpis } from "@/lib/analytics";

export const Route = createFileRoute("/regions")({
  head: () => ({
    meta: [
      { title: "Regional Sales Performance | CommerceIQ Analytics" },
      {
        name: "description",
        content:
          "Region, state and city level revenue, profit, order volume and margin comparison for an e-commerce business.",
      },
      { property: "og:title", content: "Regional Sales Performance | CommerceIQ" },
      {
        property: "og:description",
        content: "Compare regions, states and cities by revenue, profit and margin.",
      },
    ],
  }),
  component: RegionsPage,
});

function RegionsPage() {
  const { rows } = useFilters();
  const k = kpis(rows);
  const regions = topBy(groupBy(rows, "region"), "sales");
  const states = groupBy(rows, "state");
  const cities = groupBy(rows, "city");
  const best = regions[0];
  const worst = [...regions].sort((a, b) => a.sales - b.sales)[0];

  return (
    <Shell title="Regional Analysis" subtitle="Geographic revenue, profit and order distribution">
      <Grid cols={4}>
        <KpiCard label="Regions Active" value={num(regions.length)} sub="regions with orders" />
        <KpiCard label="Top Region" value={best?.name ?? "—"} sub={best ? `${inr(best.sales)} revenue` : ""} />
        <KpiCard label="Weakest Region" value={worst?.name ?? "—"} sub={worst ? `${inr(worst.sales)} revenue` : ""} />
        <KpiCard label="Revenue per Order" value={inr(k.aov)} sub="across all regions" />
      </Grid>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Revenue & Profit by Region" description="Absolute performance per region">
          <BarsChart
            data={regions}
            height={300}
            series={[
              { key: "sales", name: "Revenue", color: "var(--chart-1)" },
              { key: "profit", name: "Profit", color: "var(--chart-2)" },
            ]}
          />
        </Panel>
        <Panel title="Revenue Share by Region" description="Contribution to total revenue">
          <DonutChart data={regions.map((r) => ({ name: r.name, value: r.sales }))} height={300} />
        </Panel>
        <Panel title="Top 10 States by Revenue" description="Best performing states in the selected period">
          <BarsChart
            data={topBy(states, "sales", 10)}
            layout="vertical"
            height={340}
            series={[{ key: "sales", name: "Revenue", color: "var(--chart-3)" }]}
          />
        </Panel>
        <Panel title="Top 10 Cities by Revenue" description="City-level demand concentration">
          <BarsChart
            data={topBy(cities, "sales", 10)}
            layout="vertical"
            height={340}
            series={[{ key: "sales", name: "Revenue", color: "var(--chart-4)" }]}
          />
        </Panel>
      </div>

      <Panel title="Regional Performance Table" description="Orders, revenue, profit and margin per region">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-3">Region</th>
                <th className="py-2 pr-3">Orders</th>
                <th className="py-2 pr-3">Units</th>
                <th className="py-2 pr-3">Revenue</th>
                <th className="py-2 pr-3">Profit</th>
                <th className="py-2 pr-3">Margin</th>
                <th className="py-2">Revenue Share</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((r) => (
                <tr key={r.name} className="border-b border-border/60 last:border-0">
                  <td className="py-2 pr-3 font-medium">{r.name}</td>
                  <td className="py-2 pr-3 tabular-nums">{num(r.orders)}</td>
                  <td className="py-2 pr-3 tabular-nums">{num(r.quantity)}</td>
                  <td className="py-2 pr-3 tabular-nums">{inr(r.sales)}</td>
                  <td className="py-2 pr-3 tabular-nums">{inr(r.profit)}</td>
                  <td className="py-2 pr-3 tabular-nums">{pct(r.margin)}</td>
                  <td className="py-2 tabular-nums">{pct(k.sales ? (r.sales / k.sales) * 100 : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Shell>
  );
}