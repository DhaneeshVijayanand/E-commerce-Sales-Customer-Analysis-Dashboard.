import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/dash/Shell";
import { Panel } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { customerStats, groupBy, kpis, timeSeries, growth, topBy, inr, num, pct } from "@/lib/analytics";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Business Insights & Recommendations | CommerceIQ Analytics" },
      {
        name: "description",
        content:
          "Automatically generated business insights on revenue growth, profitability, product mix, discounting, customer retention and regional gaps.",
      },
      { property: "og:title", content: "Business Insights & Recommendations | CommerceIQ" },
      {
        property: "og:description",
        content: "Data-driven findings and recommended actions derived from the e-commerce dataset.",
      },
    ],
  }),
  component: InsightsPage,
});

type Tone = "positive" | "warning" | "neutral";

function Insight({ title, body, action, tone }: { title: string; body: string; action: string; tone: Tone }) {
  const badge =
    tone === "positive"
      ? "bg-success/10 text-success"
      : tone === "warning"
        ? "bg-destructive/10 text-destructive"
        : "bg-primary/10 text-primary";
  const label = tone === "positive" ? "Opportunity" : tone === "warning" ? "Risk" : "Observation";
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge}`}>{label}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
      <p className="mt-2 text-sm leading-relaxed">
        <span className="font-medium">Recommended action: </span>
        <span className="text-muted-foreground">{action}</span>
      </p>
    </div>
  );
}

function InsightsPage() {
  const { rows } = useFilters();
  const k = kpis(rows);
  const monthly = timeSeries(rows, "month");
  const g = growth(monthly);
  const categories = topBy(groupBy(rows, "category"), "sales");
  const products = groupBy(rows, "productName");
  const regions = topBy(groupBy(rows, "region"), "sales");
  const stats = customerStats(rows);

  const topCat = categories[0];
  const weakRegion = [...regions].sort((a, b) => a.margin - b.margin)[0];
  const lossMakers = products.filter((p) => p.profit < 0);
  const heavyDiscount = rows.filter((r) => r.discount >= 0.2);
  const heavyMargin = heavyDiscount.length
    ? (heavyDiscount.reduce((a, r) => a + r.profit, 0) / heavyDiscount.reduce((a, r) => a + r.sales, 0)) * 100
    : 0;
  const repeat = stats.filter((s) => s.orders > 1).length;
  const repeatRate = (repeat / Math.max(stats.length, 1)) * 100;
  const champions = stats.filter((s) => s.rfmSegment === "Champions");
  const atRisk = stats.filter((s) => s.rfmSegment === "At Risk");
  const championShare = (champions.reduce((a, s) => a + s.monetary, 0) / Math.max(k.sales, 1)) * 100;
  const bestMonth = [...monthly].sort((a, b) => b.sales - a.sales)[0];

  const insights: { title: string; body: string; action: string; tone: Tone }[] = [
    {
      title: `Revenue momentum is ${g.sales >= 0 ? "positive" : "negative"} month-over-month`,
      body: `The latest month changed by ${pct(g.sales)} in revenue and ${pct(g.profit)} in profit versus the previous month. The strongest month in view was ${bestMonth?.period ?? "—"} at ${inr(bestMonth?.sales ?? 0)}.`,
      action:
        g.sales >= 0
          ? "Increase inventory and ad spend on the categories driving the uplift before the next peak month."
          : "Investigate the drop by category and region, and run a targeted promotion on high-margin lines.",
      tone: g.sales >= 0 ? "positive" : "warning",
    },
    {
      title: `Overall profit margin is ${pct(k.margin)}`,
      body: `Total revenue of ${inr(k.sales)} produced ${inr(k.profit)} profit across ${num(k.orders)} orders, with an average order value of ${inr(k.aov)}.`,
      action:
        k.margin < 15
          ? "Rebalance the mix toward high-margin sub-categories and tighten discount approval above 15%."
          : "Protect margin by keeping discounting disciplined while scaling volume.",
      tone: k.margin < 15 ? "warning" : "positive",
    },
    {
      title: `${topCat?.name ?? "Top category"} dominates the revenue mix`,
      body: `${topCat?.name ?? "—"} contributes ${pct(k.sales ? ((topCat?.sales ?? 0) / k.sales) * 100 : 0)} of revenue at a ${pct(topCat?.margin ?? 0)} margin. Concentration in a single category increases exposure to demand shocks.`,
      action: "Grow the second and third categories with bundles and cross-sell to reduce dependence on one category.",
      tone: "neutral",
    },
    {
      title: `Deep discounts (20%+) run at a ${pct(heavyMargin)} margin`,
      body: `${num(heavyDiscount.length)} orders were placed with a discount of 20% or more. Their blended margin is ${pct(heavyMargin)} compared with ${pct(k.margin)} overall.`,
      action:
        heavyMargin < k.margin
          ? "Cap discounts at 15% for low-margin sub-categories and use free shipping or bundles instead."
          : "Keep the current promo depth — it is not eroding profitability.",
      tone: heavyMargin < k.margin ? "warning" : "positive",
    },
    {
      title: `${num(lossMakers.length)} products are currently loss-making`,
      body: lossMakers.length
        ? `Products such as ${lossMakers
            .slice(0, 3)
            .map((p) => p.name)
            .join(", ")} generate revenue but negative profit in the selected period.`
        : "No product in the selected period produced negative profit, which indicates healthy pricing across the catalogue.",
      action: lossMakers.length
        ? "Reprice, renegotiate supplier cost, or delist these SKUs after checking their role as traffic drivers."
        : "Maintain current pricing rules and monitor monthly for slippage.",
      tone: lossMakers.length ? "warning" : "positive",
    },
    {
      title: `Repeat purchase rate is ${pct(repeatRate)}`,
      body: `${num(repeat)} of ${num(stats.length)} customers ordered more than once. Champions (${num(champions.length)} customers) drive ${pct(championShare)} of revenue, while ${num(atRisk.length)} valuable customers are drifting into the At Risk segment.`,
      action:
        repeatRate < 40
          ? "Launch a post-purchase email flow and loyalty tier to lift second-order conversion."
          : "Reward Champions with early access and run win-back offers for the At Risk cohort.",
      tone: repeatRate < 40 ? "warning" : "positive",
    },
    {
      title: `${weakRegion?.name ?? "One region"} lags on profitability`,
      body: `${weakRegion?.name ?? "—"} converts ${inr(weakRegion?.sales ?? 0)} of revenue into only ${pct(weakRegion?.margin ?? 0)} margin, the lowest of all regions, while ${regions[0]?.name ?? "—"} leads on revenue.`,
      action: "Audit shipping cost and discount depth in this region before adding further marketing spend.",
      tone: "neutral",
    },
  ];

  return (
    <Shell title="Business Insights" subtitle="Findings and recommended actions generated from the filtered dataset">
      <Panel
        title="Executive Summary"
        description="Automatically recalculated whenever filters change, so every statement reflects the current view."
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          The current selection covers {num(k.orders)} orders from {num(k.customers)} customers, producing{" "}
          {inr(k.sales)} in revenue and {inr(k.profit)} in profit at a {pct(k.margin)} margin. Average order value is{" "}
          {inr(k.aov)} and {num(k.quantity)} units were sold.
        </p>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {insights.map((i) => (
          <Insight key={i.title} {...i} />
        ))}
      </div>
    </Shell>
  );
}