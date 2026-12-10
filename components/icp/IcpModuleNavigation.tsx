"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Brain, Database, Home, Network, Search, Sparkles, TrendingUp } from "lucide-react";

export const icpPages = [
  { id: "overview", href: "/dashboard/aplikasi/icp", label: "Home", icon: Home },
  {
    id: "exploratory-data-analysis",
    href: "/dashboard/aplikasi/icp/exploratory-data-analysis",
    label: "Exploratory Data Analysis",
    icon: Search,
  },
  {
    id: "statistical-forecasting",
    href: "/dashboard/aplikasi/icp/statistical-forecasting",
    label: "Statistical Forecasting",
    icon: TrendingUp,
  },
  {
    id: "supervised-learning",
    href: "/dashboard/aplikasi/icp/supervised-learning",
    label: "Supervised Learning",
    icon: Brain,
  },
  {
    id: "unsupervised-learning",
    href: "/dashboard/aplikasi/icp/unsupervised-learning",
    label: "Unsupervised Learning",
    icon: Network,
  },
  {
    id: "deep-learning",
    href: "/dashboard/aplikasi/icp/deep-learning",
    label: "Deep Learning",
    icon: Sparkles,
  },
] as const;

export default function IcpModuleNavigation({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const pages = isAdmin
    ? [
        ...icpPages,
        {
          id: "data-management",
          href: "/dashboard/aplikasi/icp/data",
          label: "Data ICP",
          icon: Database,
        },
      ]
    : icpPages;
  return (
    <div className="rounded-2xl border border-border/70 bg-background/90 p-2 shadow-sm backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 px-2 pb-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/5 text-primary"><BarChart3 size={17} aria-hidden="true" /></span>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.12em] text-foreground">ICP Workspace</p><p className="text-[11px] text-muted-foreground">Navigasi modul analitik</p></div>
        </div>
        <span className="hidden shrink-0 rounded-full bg-muted/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:inline-flex">{pages.length} menu</span>
      </div>
      <nav aria-label="Menu modul ICP" className="flex flex-wrap gap-1.5 rounded-xl bg-muted/40 p-1">
        {pages.map((page) => {
          const active = pathname === page.href;
          const Icon = page.icon;
          return (
            <Link
              key={page.id}
              href={page.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-9 min-w-[130px] flex-[1_1_130px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-center text-xs font-semibold leading-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm ${active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-transparent bg-transparent text-muted-foreground hover:border-border/70 hover:bg-background hover:text-foreground"}`}
            >
              <Icon size={15} className="shrink-0" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              <span>{page.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
