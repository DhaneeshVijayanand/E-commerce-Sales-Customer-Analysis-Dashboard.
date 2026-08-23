import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/dash/Shell";
import { KpiCard, Grid } from "@/components/dash/Kpi";
import { Panel, BarsChart, DonutChart, DiscountScatter } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { groupBy, topBy, inr, num, pct, kpis } from "@/lib/analytics";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Product Performance Analysis | CommerceIQ Analytics" },
      {
        name: "description",
        content:
          "Best and worst selling products, category and sub-category revenue, quantity sold, profit margins and discount impact analysis.",
      },
      { property: "og:title", content: "Product Performance Analysis | CommerceIQ" },
      {
        property: "og:description",
        content: "Top products, category mix, margins and discount-vs-sales analysis for an e-commerce catalogue.",
      },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { rows } = useFilters();
  const k = kpis(rows);
  const products = groupBy(rows, "productName");
  const categories = groupBy(rows, "category");
  const subCategories = groupBy(rows, "subCategory");

  const bestSellers = topBy(products, "sales", 10);
  const worstSellers = topBy(products, "sales", 10, true);
  const byQuantity = topBy(products, "quantity", 10);
  const bestMargin = [...products].sort((a, b) => b.margin - a.margin).slice(0, 10);

  const discountBands = [0, 0.05, 0.1, 0.15, 0.2, 0.25].map((d) => {
    const band = rows.filter((r) => Math.abs(r.discount - d) < 0.025);
    const sales = band.reduce((a, r) => a + r.sales, 0);
    const profit = band.reduce((a, r) => a + r.profit, 0);
    return {
      discount: d,
      sales: Math.round(sales / Math.max(band.length, 1)),
      profit: Math.round(profit / Math.max(band.length, 1)),
      orders: band.length,
    };
  });

  return (
    <Shell title="Product Analysis" subtitle="Catalogue performance, margins and discount effectiveness">
      <Grid cols={4}>
        <KpiCard label="Products Sold" value={num(products.length)} sub="distinct products in view" />
        <KpiCard label="Units Sold" value={num(k.quantity)} sub="total quantity" />
        <KpiCard label="Revenue" value={inr(k.sales)} sub="across all products" />
        <KpiCard label="Avg Profit Margin" value={pct(k.margin)} sub="profit ÷ revenue" />
      </Grid>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Top 10 Products by Revenue" description="Best selling products in the selected period">
          <BarsChart
            data={bestSellers}
            layout="vertical"
            height={340}
            series={[{ key: "sales", name: "Revenue", color: "var(--chart-1)" }]}
          />
        </Panel>
        <Panel title="Bottom 10 Products by Revenue" description="Underperformers to review or discontinue">
          <BarsChart
            data={worstSellers}
            layout="vertical"
            height={340}
            series={[{ key: "sales", name: "Revenue", color: "var(--chart-5)" }]}
          />
        </Panel>
        <Panel title="Top 10 Products by Units Sold" description="Volume leaders regardless of price">
          <BarsChart
            data={byQuantity}
            layout="vertical"
            height={340}
            valueFormat="number"
            series={[{ key: "quantity", name: "Units", color: "var(--chart-2)" }]}
          />
        </Panel>
        <Panel title="Revenue by Category" description="Share of revenue by product category">
          <DonutChart data={categories.map((c) => ({ name: c.name, value: c.sales }))} height={340} />
        </Panel>
      </div>

      <Panel title="Sub-category Revenue & Profit" description="Where the catalogue makes and loses money">
        <BarsChart
          data={topBy(subCategories, "sales", 12)}
          height={320}
          series={[
            { key: "sales", name: "Revenue", color: "var(--chart-1)" },
            { key: "profit", name: "Profit", color: "var(--chart-2)" },
          ]}
        />
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel
          title="Discount vs Average Sales"
          description="Bubble size = number of orders. Shows whether deeper discounts actually lift order value."
        >
          <DiscountScatter data={discountBands} />
        </Panel>
        <Panel title="Highest Margin Products" description="Best profitability per rupee of revenue">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Revenue</th>
                  <th className="py-2 pr-3">Profit</th>
                  <th className="py-2">Margin</th>
                </tr>
              </thead>
              <tbody>
                {bestMargin.map((p) => (
                  <tr key={p.name} className="border-b border-border/60 last:border-0">
                    <td className="py-2 pr-3 font-medium">{p.name}</td>
                    <td className="py-2 pr-3 tabular-nums">{inr(p.sales)}</td>
                    <td className="py-2 pr-3 tabular-nums">{inr(p.profit)}</td>
                    <td className="py-2 tabular-nums">{pct(p.margin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </Shell>
  );
}