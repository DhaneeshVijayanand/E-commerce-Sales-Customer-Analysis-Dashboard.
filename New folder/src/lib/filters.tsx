import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ORDERS, DATE_MIN, DATE_MAX, type Order } from "./dataset";

export interface FilterState {
  from: string;
  to: string;
  category: string;
  region: string;
  segment: string;
  product: string;
}

const DEFAULTS: FilterState = {
  from: DATE_MIN,
  to: DATE_MAX,
  category: "all",
  region: "all",
  segment: "all",
  product: "all",
};

interface Ctx {
  filters: FilterState;
  setFilter: (key: keyof FilterState, value: string) => void;
  reset: () => void;
  rows: Order[];
  activeCount: number;
}

const FilterContext = createContext<Ctx | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<FilterState>(DEFAULTS);

  const rows = useMemo(
    () =>
      ORDERS.filter(
        (o) =>
          o.orderDate >= filters.from &&
          o.orderDate <= filters.to &&
          (filters.category === "all" || o.category === filters.category) &&
          (filters.region === "all" || o.region === filters.region) &&
          (filters.segment === "all" || o.customerSegment === filters.segment) &&
          (filters.product === "all" || o.productName === filters.product),
      ),
    [filters],
  );

  const activeCount = (Object.keys(DEFAULTS) as (keyof FilterState)[]).filter(
    (k) => filters[k] !== DEFAULTS[k],
  ).length;

  return (
    <FilterContext.Provider
      value={{
        filters,
        setFilter: (key, value) => setFilters((f) => ({ ...f, [key]: value })),
        reset: () => setFilters(DEFAULTS),
        rows,
        activeCount,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilters must be used inside FilterProvider");
  return ctx;
}