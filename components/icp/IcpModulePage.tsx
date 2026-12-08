import type { ReactNode } from "react";
import IcpModuleNavigation from "./IcpModuleNavigation";

export default function IcpModulePage({ children }: { children: ReactNode }) {
  return (
    <section className="dashboard-page space-y-5">
      <IcpModuleNavigation />
      {children}
    </section>
  );
}
