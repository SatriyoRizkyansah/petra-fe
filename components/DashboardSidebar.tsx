"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppWindow, CircleHelp, Gauge, PanelLeftClose, PanelLeftOpen, ShieldCheck, UsersRound } from "lucide-react";
import type { NavigationIcon, NavigationSection } from "@/lib/navigation";

const navigationIcons = {
  gauge: Gauge,
  appWindow: AppWindow,
  circleHelp: CircleHelp,
  shieldCheck: ShieldCheck,
  usersRound: UsersRound,
} satisfies Record<NavigationIcon, typeof Gauge>;

type DashboardSidebarProps = {
  sections: NavigationSection[];
  collapsed: boolean;
  open: boolean;
  query: string;
  onToggle: () => void;
};

export default function DashboardSidebar({ sections, collapsed, open, query, onToggle }: DashboardSidebarProps) {
  const pathname = usePathname();
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const allItems = sections.flatMap((section) => section.items);
  const activeItem = allItems
    .filter((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)))
    .sort((left, right) => right.href.length - left.href.length)[0];
  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        `${section.title} ${item.label}`.toLocaleLowerCase("id-ID").includes(normalizedQuery),
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <aside className="dashboard-sidebar-slot" data-open={open} data-collapsed={collapsed}>
      <nav className="dashboard-sidebar" aria-label="Navigasi utama">
        <div className="dashboard-sidebar-menu">
          {visibleSections.length ? (
            visibleSections.map((section) => (
              <section key={section.title} className="dashboard-sidebar-section">
                <p className="dashboard-sidebar-title">{section.title}</p>
                <ul className="dashboard-nav">
                  {section.items.map(({ href, label, icon }) => {
                    const active = activeItem?.href === href;
                    const Icon = navigationIcons[icon];
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          className="dashboard-nav-link"
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? label : undefined}
                        >
                          <Icon size={20} aria-hidden="true" />
                          <span className="dashboard-nav-label">{label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          ) : (
            <p className="dashboard-no-menu">Menu tidak ditemukan.</p>
          )}
        </div>

        <div className="dashboard-sidebar-foot">
          <button
            type="button"
            className="dashboard-collapse-button"
            onClick={onToggle}
            aria-label={collapsed ? "Perbesar menu" : "Perkecil menu"}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className="dashboard-nav-label">{collapsed ? "Perbesar" : "Perkecil"}</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
