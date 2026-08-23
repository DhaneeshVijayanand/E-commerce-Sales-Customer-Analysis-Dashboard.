import { RotateCcw } from "lucide-react";
import { useFilters } from "@/lib/filters";
import { CATEGORIES, REGION_LIST, SEGMENT_LIST, PRODUCT_LIST, DATE_MIN, DATE_MAX } from "@/lib/dataset";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

const control =
  "h-9 rounded-md border border-input bg-card px-2 text-sm text-foreground outline-none focus:border-ring";

function Select({
  value,
  onChange,
  options,
  allLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
}) {
  return (
    <select className={`${control} min-w-[150px]`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="all">{allLabel}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function FilterBar() {
  const { filters, setFilter, reset, rows, activeCount } = useFilters();

  return (
    <div className="flex flex-wrap items-end gap-3 border-t border-border bg-card/50 px-5 py-3">
      <Field label="From">
        <input
          type="date"
          className={control}
          min={DATE_MIN}
          max={DATE_MAX}
          value={filters.from}
          onChange={(e) => setFilter("from", e.target.value)}
        />
      </Field>
      <Field label="To">
        <input
          type="date"
          className={control}
          min={DATE_MIN}
          max={DATE_MAX}
          value={filters.to}
          onChange={(e) => setFilter("to", e.target.value)}
        />
      </Field>
      <Field label="Category">
        <Select value={filters.category} onChange={(v) => setFilter("category", v)} options={CATEGORIES} allLabel="All categories" />
      </Field>
      <Field label="Region">
        <Select value={filters.region} onChange={(v) => setFilter("region", v)} options={REGION_LIST} allLabel="All regions" />
      </Field>
      <Field label="Segment">
        <Select value={filters.segment} onChange={(v) => setFilter("segment", v)} options={SEGMENT_LIST} allLabel="All segments" />
      </Field>
      <Field label="Product">
        <Select value={filters.product} onChange={(v) => setFilter("product", v)} options={PRODUCT_LIST} allLabel="All products" />
      </Field>
      <button
        type="button"
        onClick={reset}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Reset{activeCount ? ` (${activeCount})` : ""}
      </button>
      <span className="ml-auto text-xs text-muted-foreground">
        {rows.length.toLocaleString("en-IN")} transactions in view
      </span>
    </div>
  );
}