"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Search, UserRound } from "lucide-react";
import Logo from "./Logo";
import type { AuthUser } from "@/lib/auth-types";

type DashboardTopbarProps = {
  appName: string;
  appDescription: string;
  query: string;
  onQueryChange: (query: string) => void;
  onMenu: () => void;
  currentUser: AuthUser;
};

export default function DashboardTopbar({ appName, appDescription, query, onQueryChange, onMenu, currentUser }: DashboardTopbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !profileRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="dashboard-topbar">
      <button type="button" className="dashboard-menu-button" onClick={onMenu} aria-label="Buka atau tutup menu">
        <Menu size={20} aria-hidden="true" />
      </button>

      <Link href="/dashboard" className="dashboard-brand" aria-label={`${appName} ${appDescription}, ke beranda`}>
        <Logo size={40} />
        <span>
          <strong>{appName}</strong>
          <small>{appDescription}</small>
        </span>
      </Link>

      <label className="dashboard-search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Cari aplikasi, menu, atau fitur…"
          aria-label="Cari menu"
        />
      </label>

      <div className="dashboard-profile" ref={profileRef}>
        <button
          type="button"
          className="dashboard-profile-button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={profileOpen}
        >
          <span className="dashboard-avatar">
            {(currentUser.full_name || currentUser.email).trim().charAt(0).toLocaleUpperCase("id-ID")}
          </span>
          <span className="dashboard-profile-name">{currentUser.full_name || currentUser.email}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        {profileOpen ? (
          <div className="dashboard-dropdown" role="menu">
            <div className="dashboard-dropdown-head">
              <strong>{currentUser.full_name}</strong>
              <span>{currentUser.email}</span>
            </div>
            <Link href="/dashboard/profil" role="menuitem" onClick={() => setProfileOpen(false)}>
              <UserRound size={17} aria-hidden="true" /> Profil Saya
            </Link>
            <a href="/api/auth/logout" role="menuitem">
              <UserRound size={17} aria-hidden="true" /> Keluar
            </a>
          </div>
        ) : null}
      </div>
    </header>
  );
}
