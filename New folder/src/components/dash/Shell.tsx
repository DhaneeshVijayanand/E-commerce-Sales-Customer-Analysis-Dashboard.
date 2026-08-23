import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  Users,
  Package,
  Map,
  Table2,
  Info,
  LayoutDashboard,
  Moon,
  Sun,
  Lightbulb,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { FilterBar } from "./FilterBar";

const NAV = [
  { to: "/", label: "Executive", icon: LayoutDashboard },
  { to: "/sales", label: "Sales Analysis", icon: BarChart3 },
  { to: "/customers", label: "Customer Analysis", icon: Users },
  { to: "/products", label: "Product Analysis", icon: Package },
  { to: "/regions", label: "Regional Analysis", icon: Map },
  { to: "/insights", label: "Insights", icon: Lightbulb },
  { to: "/data", label: "Data Table", icon: Table2 },
  { to: "/about", label: "Project Info", icon: Info },
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      aria-label="Toggle dark mode"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Shell({
  title,
  subtitle,
  showFilters = true,
  children,
}: {
  title: string;
  subtitle?: string;
  showFilters?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="border-b border-sidebar-border px-5 py-5">
          <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            Commerce<span className="text-primary">IQ</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Sales &amp; Customer Analytics</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              activeProps={{ className: "bg-primary/10 text-primary" }}
              inactiveProps={{ className: "text-muted-foreground hover:bg-accent hover:text-foreground" }}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <p className="border-t border-sidebar-border px-5 py-4 text-[11px] leading-relaxed text-muted-foreground">
          Business Analytics Project
          <br />
          Dataset: 1,200 transactions (2024–2026)
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            <ThemeToggle />
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden">
            {NAV.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                activeProps={{ className: "bg-primary/10 text-primary" }}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
          {showFilters && <FilterBar />}
        </header>
        <main className="flex-1 space-y-5 p-5">{children}</main>
      </div>
    </div>
  );
}