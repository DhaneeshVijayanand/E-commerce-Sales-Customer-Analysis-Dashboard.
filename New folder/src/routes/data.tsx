import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { Shell } from "@/components/dash/Shell";
import { Panel } from "@/components/dash/Charts";
import { useFilters } from "@/lib/filters";
import { downloadCsv, inr, num, toCsv } from "@/lib/analytics";
import type { Order } from "@/lib/dataset";

export const Route = createFileRoute("/data")({
  head: () => ({
    meta: [
      { title: "Transaction Data Table & CSV Export | CommerceIQ Analytics" },
      {
        name: "description",
        content:
          "Searchable, sortable and paginated table of every e-commerce transaction in the current filter selection, with one-click CSV export.",
      },
      { property: "og:title", content: "Transaction Data Table | CommerceIQ" },
      {
        property: "og:description",
        content: "Browse, search, sort and export the underlying e-commerce transaction records.",
      },
    ],
  }),
  component: DataPage,
});

const COLUMNS: { key: keyof Order; label: string; numeric?: boolean; money?: boolean }[] = [
  { key: "orderId", label: "Order ID" },
  { key: "orderDate", label: "Date" },
  { key: "customerName", label: "Customer" },
  { key: "customerSegment", label: "Segment" },
  { key: "productName", label: "Product" },
  { key: "category", label: "Category" },
  { key: "subCategory", label: "Sub-category" },
  { key: "region", label: "Region" },
  { key: "state", label: "State" },
  { key: "city", label: "City" },
  { key: "quantity", label: "Qty", numeric: true },
  { key: "unitPrice", label: "Unit Price", numeric: true, money: true },
  { key: "discount", label: "Discount", numeric: true },
  { key: "sales", label: "Sales", numeric: true, money: true },
  { key: "profit", label: "Profit", numeric: true, money: true },
  { key: "paymentMethod", label: "Payment" },
  { key: "orderStatus", label: "Status" },
];

const PAGE_SIZE = 25;

function DataPage() {
  const { rows } = useFilters();
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<keyof Order>("orderDate");
  const [asc, setAsc] = useState(false);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rows.filter((r) =>
          [r.orderId, r.customerName, r.productName, r.category, r.city, r.state, r.orderStatus]
            .join(" ")
            .toLowerCase()
            .includes(q),
        )
      : rows;
    return [...list].sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      const cmp = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return asc ? cmp : -cmp;
    });
  }, [rows, query, sortKey, asc]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const slice = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  return (
    <Shell title="Transaction Data" subtitle="Search, sort, paginate and export the underlying records">
      <Panel
        title={`${num(filtered.length)} transactions`}
        description="Reflects the global filters plus the search below"
        right={
          <button
            type="button"
            onClick={() => downloadCsv("ecommerce-transactions.csv", toCsv(filtered))}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      >
        <div className="mb-3 flex items-center gap-2 rounded-md border border-input bg-card px-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search order ID, customer, product, city or status…"
            className="h-9 w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                {COLUMNS.map((c) => (
                  <th
                    key={String(c.key)}
                    onClick={() => {
                      if (sortKey === c.key) setAsc((v) => !v);
                      else {
                        setSortKey(c.key);
                        setAsc(false);
                      }
                    }}
                    className="cursor-pointer whitespace-nowrap py-2 pr-3 select-none hover:text-foreground"
                    title={`Sort by ${c.label}`}
                  >
                    {c.label}
                    {sortKey === c.key ? (asc ? " ▲" : " ▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((r) => (
                <tr key={r.orderId} className="border-b border-border/60 last:border-0">
                  {COLUMNS.map((c) => {
                    const v = r[c.key];
                    const text =
                      c.key === "discount"
                        ? `${(Number(v) * 100).toFixed(0)}%`
                        : c.money
                          ? inr(Number(v))
                          : String(v);
                    return (
                      <td
                        key={String(c.key)}
                        className={`whitespace-nowrap py-2 pr-3 ${c.numeric ? "tabular-nums" : ""}`}
                      >
                        {text}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {!slice.length && (
                <tr>
                  <td colSpan={COLUMNS.length} className="py-6 text-center text-muted-foreground">
                    No transactions match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {current + 1} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
              className="h-9 rounded-md border border-input px-3 font-medium disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
              className="h-9 rounded-md border border-input px-3 font-medium disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </Panel>
    </Shell>
  );
}