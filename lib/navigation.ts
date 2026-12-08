export type NavigationIcon =
  | "gauge"
  | "appWindow"
  | "circleHelp"
  | "shieldCheck"
  | "usersRound";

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
    title: "Bantuan",
    items: [{ href: "/dashboard/bantuan", label: "Bantuan", icon: "circleHelp" }],
  },
];

export function getNavigationSections(isAdmin: boolean): NavigationSection[] {
  if (!isAdmin) return navigationSections;

  return [
    ...navigationSections.slice(0, 2),
    {
      title: "Pengelolaan",
      items: [
        { href: "/dashboard/manajemen-role", label: "Manajemen Role", icon: "shieldCheck" },
        { href: "/dashboard/manajemen-role/pengguna", label: "Penugasan Pengguna", icon: "usersRound" },
      ],
    },
    ...navigationSections.slice(2),
  ];
}

export function getNavigationItem(path: string) {
  return navigationSections.flatMap((section) => section.items).find((item) => item.href === path);
}
