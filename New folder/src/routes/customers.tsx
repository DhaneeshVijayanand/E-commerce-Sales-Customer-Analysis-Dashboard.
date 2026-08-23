import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/dash/Shell";
import { KpiCard, Grid } from "@/components/dash/Kpi";
import { Panel, BarsChart, DonutChart } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import {
  AGE_BUCKETS,
  ageBucket,
  compactInr,
  customerStats,
  inr,
  num,
  type RfmSegment,
} from "@/lib/analytics";

export const Route = createFileRoute("/customers")({
  head: () => ({
    meta: [
      { title: "Customer Analysis & RFM Segmentation | E-commerce Analytics" },
      {
        name: "description",
        content:
          "Customer counts, new vs returning, purchase frequency, spend, top customers and RFM segmentation into Champions, Loyal, At Risk and Lost.",
      },
      { property: "og:title", content: "Customer Analysis | E-commerce Analytics" },
      { property: "og:description", content: "RFM segmentation and customer behaviour analytics for an e-commerce business." },
    ],
  }),
  component: CustomersPage,
});

const SEG_ORDER: RfmSegment[] = [
  "Champions",
  "Loyal Customers",
  "Potential Loyalists",
  "At Risk",
  "Lost Customers",
];

const SEG_HINT: Record<RfmSegment, string> = {
  Champions: "Bought recently, buy often, spend the most — reward and upsell.",
  "Loyal Customers": "Consistent repeat buyers — nurture with loyalty perks.",
  "Potential Loyalists": "Recent buyers with growing value — encourage a second purchase.",
  "At Risk": "Valuable but slipping away — send win-back offers.",
  "Lost Customers": "Dormant for a long time — low-cost reactivation only.",
};

function CustomersPage() {
  const { rows } = useFilters();
  const stats = customerStats(rows);
  const returning = stats.filter((s) => s.orders > 1);
  const totalSpend = stats.reduce((a, s) => a + s.monetary, 0);

  const byRegion = Object.entries(
    stats.reduce<Record<string, number>>((m, s) => ({ ...m, [s.region]: (m[s.region] ?? 0) + 1 }), {}),
  ).map(([name, value]) => ({ name, value }));

  const byAge = AGE_BUCKETS.map((b) => ({
    name: b,
    customers: stats.filter((s) => ageBucket(s.age) === b).length,
  }));

  const freq = [1, 2, 3, 4].map((f) => ({
    name: f === 4 ? "5+ orders" : `${f} order${f > 1 ? "s" : ""}`,
    customers: stats.filter((s) => (f === 4 ? s.orders >= 5 : s.orders === f)).length,
  }));

  const rfm = SEG_ORDER.map((seg) => {
    const list = stats.filter((s) => s.rfmSegment === seg);
    return {
      name: seg,
      customers: list.length,
      value: list.reduce((a, s) => a + s.monetary, 0),
      avgOrders: list.length ? list.reduce((a, s) => a + s.orders, 0) / list.length : 0,
      avgRecency: list.length ? list.reduce((a, s) => a + s.recencyDays, 0) / list.length : 0,
    };
  });

  const top = [...stats].sort((a, b) => b.monetary - a.monetary).slice(0, 10);

  return (
    <Shell title="Customer Analysis" subtitle="Behaviour, value and RFM-based segmentation">
      <Grid cols={4}>
        <KpiCard label="Total Customers" value={num(stats.length)} sub="unique buyers in view" />
        <KpiCard
          label="Returning Customers"
          value={num(returning.length)}
          sub={`${((returning.length / Math.max(stats.length, 1)) * 100).toFixed(1)}% repeat rate`}
        />
        <KpiCard
          label="Avg Customer Spend"
          value={inr(totalSpend / Math.max(stats.length, 1))}
          sub="monetary value per customer"
        />
        <KpiCard
          label="Avg Purchase Frequency"
          value={(rows.length / Math.max(stats.length, 1)).toFixed(2)}
          sub="orders per customer"
        />
      </Grid>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="New vs Returning Customers" description="Customers with one order vs multiple orders">
          <DonutChart
            valueFormat="number"
            data={[
              { name: "New (1 order)", value: stats.length - returning.length },
              { name: "Returning (2+ orders)", value: returning.length },
            ]}
          />
        </Panel>
        <Panel title="Purchase Frequency Distribution" description="How many orders each customer placed">
          <BarsChart
            data={freq}
            valueFormat="number"
            series={[{ key: "customers", name: "Customers", color: "var(--chart-3)" }]}
          />
        </Panel>
        <Panel title="Customers by Region" description="Where the customer base lives">
          <DonutChart data={byRegion} valueFormat="number" />
        </Panel>
        <Panel title="Customers by Age Group" description="Demographic distribution">
          <BarsChart
            data={byAge}
            valueFormat="number"
            series={[{ key: "customers", name: "Customers", color: "var(--chart-4)" }]}
          />
        </Panel>
      </div>

      <Panel title="RFM Customer Segmentation" description="Recency, Frequency and Monetary scores (1–4) mapped to actionable segments">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {rfm.map((s) => (
            <div key={s.name} className="rounded-lg border border-border p-3">
              <p className="text-sm font-semibold">{s.name}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{num(s.customers)}</p>
              <p className="text-xs text-muted-foreground">
                {compactInr(s.value)} value · {s.avgOrders.toFixed(1)} orders avg · {s.avgRecency.toFixed(0)}d recency
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{SEG_HINT[s.name]}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <BarsChart
            data={rfm}
            valueFormat="number"
            height={240}
            series={[{ key: "customers", name: "Customers", color: "var(--chart-1)" }]}
          />
        </div>
      </Panel>

      <Panel title="Top 10 Customers by Revenue" description="Highest lifetime monetary value in the selected period">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">Region</th>
                <th className="py-2 pr-3">Segment</th>
                <th className="py-2 pr-3">Orders</th>
                <th className="py-2 pr-3">Revenue</th>
                <th className="py-2 pr-3">Profit</th>
                <th className="py-2 pr-3">AOV</th>
                <th className="py-2 pr-3">Recency</th>
                <th className="py-2">RFM</th>
              </tr>
            </thead>
            <tbody>
              {top.map((c) => (
                <tr key={c.customerId} className="border-b border-border/60 last:border-0">
                  <td className="py-2 pr-3 font-medium">{c.customerName}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{c.region}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{c.segment}</td>
                  <td className="py-2 pr-3 tabular-nums">{c.orders}</td>
                  <td className="py-2 pr-3 tabular-nums">{inr(c.monetary)}</td>
                  <td className="py-2 pr-3 tabular-nums">{inr(c.profit)}</td>
                  <td className="py-2 pr-3 tabular-nums">{inr(c.avgOrderValue)}</td>
                  <td className="py-2 pr-3 tabular-nums">{c.recencyDays}d</td>
                  <td className="py-2">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {c.rfmSegment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Shell>
  );
}