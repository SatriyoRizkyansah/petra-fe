"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";

export const icpPages = [
  { id: "overview", href: "/dashboard/aplikasi/icp", label: "Home" },
  {
    id: "exploratory-data-analysis",
    href: "/dashboard/aplikasi/icp/exploratory-data-analysis",
    label: "Exploratory Data Analysis",
  },
  {
    id: "statistical-forecasting",
    href: "/dashboard/aplikasi/icp/statistical-forecasting",
    label: "Statistical Forecasting",
  },
  {
    id: "supervised-learning",
    href: "/dashboard/aplikasi/icp/supervised-learning",
    label: "Supervised Learning",
  },
  {
    id: "unsupervised-learning",
    href: "/dashboard/aplikasi/icp/unsupervised-learning",
    label: "Unsupervised Learning",
  },
  {
    id: "deep-learning",
    href: "/dashboard/aplikasi/icp/deep-learning",
    label: "Deep Learning",
  },
] as const;

export default function IcpModuleNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu modul ICP" className="flex flex-wrap gap-2">
      {icpPages.map((page) => {
        const active = pathname === page.href;
        return (
          <Button
            key={page.id}
            render={<Link href={page.href} />}
            variant={active ? "default" : "outline"}
            size="sm"
            aria-current={active ? "page" : undefined}
          >
            {page.label}
          </Button>
        );
      })}
    </nav>
  );
}
