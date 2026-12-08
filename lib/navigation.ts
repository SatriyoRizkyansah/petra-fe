export type NavigationIcon = "gauge" | "appWindow" | "userRound" | "circleHelp";

export type NavigationItem = {
  href: string;
  label: string;
  icon: NavigationIcon;
};

export type NavigationSection = {
  title: string;
  items: NavigationItem[];
};

export const navigationSections: NavigationSection[] = [
  { title: "Ringkasan", items: [{ href: "/dashboard", label: "Dashboard", icon: "gauge" }] },
  {
    title: "Workspace",
    items: [{ href: "/dashboard/aplikasi", label: "Aplikasi", icon: "appWindow" }],
  },
  {
    title: "Bantuan & Akun",
    items: [
      { href: "/dashboard/profil", label: "Profil", icon: "userRound" },
      { href: "/dashboard/bantuan", label: "Bantuan", icon: "circleHelp" },
    ],
  },
];

export function getNavigationItem(path: string) {
  return navigationSections.flatMap((section) => section.items).find((item) => item.href === path);
}
