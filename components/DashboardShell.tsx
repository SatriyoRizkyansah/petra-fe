"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { NavigationSection } from "@/lib/navigation";
import type { AuthUser } from "@/lib/auth-types";
import DashboardSidebar from "./DashboardSidebar";
import DashboardTopbar from "./DashboardTopbar";

type DashboardShellProps = {
  children: ReactNode;
  sections: NavigationSection[];
  appName?: string;
  appDescription?: string;
  currentUser: AuthUser;
};

export default function DashboardShell({
  children,
  sections,
  appName = "LEMIGAS",
  appDescription = "Super Apps",
  currentUser,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleMenu = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((value) => !value);
    else setDrawerOpen((value) => !value);
  }, []);

  return (
    <div className="dashboard-shell">
      <a href="#main" className="dashboard-skip-link">Lewati ke konten utama</a>
      <DashboardTopbar
        appName={appName}
        appDescription={appDescription}
        currentUser={currentUser}
        query={query}
        onQueryChange={setQuery}
        onMenu={toggleMenu}
      />
      <div className="dashboard-layout" data-collapsed={collapsed}>
        <DashboardSidebar
          sections={sections}
          collapsed={collapsed}
          open={drawerOpen}
          query={query}
          onToggle={toggleMenu}
        />
        {drawerOpen ? (
          <button
            type="button"
            className="dashboard-scrim"
            aria-label="Tutup menu"
            onClick={() => setDrawerOpen(false)}
          />
        ) : null}
        <div className="dashboard-main-col">
          <main id="main" className="dashboard-main">{children}</main>
          <footer className="dashboard-footer">© 2026 LEMIGAS · Kementerian ESDM</footer>
        </div>
      </div>
    </div>
  );
}
