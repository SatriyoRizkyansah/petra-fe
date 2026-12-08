import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { getNavigationSections } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/server-auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const isAdmin = user.roles.some((role) => role.code === "admin");
  return (
    <DashboardShell sections={getNavigationSections(isAdmin)} currentUser={user}>
      {children}
    </DashboardShell>
  );
}
