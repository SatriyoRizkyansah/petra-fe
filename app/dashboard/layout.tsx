import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { navigationSections } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/server-auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <DashboardShell sections={navigationSections} currentUser={user}>
      {children}
    </DashboardShell>
  );
}
