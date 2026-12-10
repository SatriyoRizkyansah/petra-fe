"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import type { NavigationSection } from "@/lib/navigation";
import type { AuthUser } from "@/lib/auth-types";
import { APP_NAME, APP_TAGLINE } from "@/lib/branding";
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
  appName = APP_NAME,
  appDescription = APP_TAGLINE,
  currentUser,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showLoginSuccess, setShowLoginSuccess] = useState(false);

  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("petra:login-success") !== "1") return;
      window.sessionStorage.removeItem("petra:login-success");
      setShowLoginSuccess(true);
    } catch {
      return;
    }
  }, []);
  useEffect(() => {
    if (!showLoginSuccess) return;
    const timeout = window.setTimeout(() => setShowLoginSuccess(false), 5000);
    return () => window.clearTimeout(timeout);
  }, [showLoginSuccess]);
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
      {showLoginSuccess ? (
        <div role="status" aria-live="polite" className="fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-primary/30 bg-background p-4 shadow-lg">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Login berhasil</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Selamat datang di dashboard LATISHA.</p>
          </div>
          <button
            type="button"
            className="rounded p-1 text-muted-foreground hover:bg-muted"
            onClick={() => setShowLoginSuccess(false)}
            aria-label="Tutup notifikasi"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}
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
