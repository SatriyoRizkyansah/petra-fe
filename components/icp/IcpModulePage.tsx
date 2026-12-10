import type { ReactNode } from "react";
import IcpModuleNavigation from "./IcpModuleNavigation";

export default function IcpModulePage({
  children,
  isAdmin = false,
}: {
  children: ReactNode;
  isAdmin?: boolean;
}) {
  return (
    <section className="dashboard-page space-y-5">
      <IcpModuleNavigation isAdmin={isAdmin} />
      {children}
    </section>
  );
}
