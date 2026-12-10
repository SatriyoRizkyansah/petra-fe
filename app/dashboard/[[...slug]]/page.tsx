import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import IcpModulePage from "@/components/icp/IcpModulePage";
import DeepLearningPage from "@/components/icp/DeepLearningPage";
import EdaPage from "@/components/icp/EdaPage";
import IcpOverviewPage from "@/components/icp/IcpOverviewPage";
import StatisticalForecastPage from "@/components/icp/StatisticalForecastPage";
import SupervisedLearningPage from "@/components/icp/SupervisedLearningPage";
import UnsupervisedLearningPage from "@/components/icp/UnsupervisedLearningPage";
import RoleManagementPage from "@/components/dashboard/RoleManagementPage";
import IcpDataManagementPage from "@/components/dashboard/IcpDataManagementPage";
import {
  ApplicationCatalog,
  HelpPage,
  PortalDashboard,
} from "@/components/dashboard/PortalPages";
import { getCurrentUser } from "@/lib/server-auth";

type DashboardPageProps = {
  params: { slug?: string[] };
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const path = params.slug?.length ? "/dashboard/" + params.slug.join("/") : "/dashboard";
  if (path === "/dashboard") {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return <PortalDashboard user={user} />;
  }

  if (path === "/dashboard/aplikasi") return <ApplicationCatalog />;
  if (path === "/dashboard/aplikasi/manajemen-role") redirect("/dashboard/manajemen-role");

  if (path === "/dashboard/manajemen-role" || path === "/dashboard/manajemen-role/pengguna") {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    if (!user.roles.some((role) => role.code === "admin")) redirect("/dashboard");
    return <RoleManagementPage view={path.endsWith("/pengguna") ? "users" : "roles"} />;
  }
  if (path === "/dashboard/manajemen-data-icp") {
    redirect("/dashboard/aplikasi/icp/data");
  }
  if (path === "/dashboard/aplikasi/icp/data") {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    if (!user.roles.some((role) => role.code === "admin")) redirect("/dashboard");
    return <IcpModulePage isAdmin><IcpDataManagementPage /></IcpModulePage>;
  }
  if (path === "/dashboard/bantuan") return <HelpPage />;

  const modulePages: Record<string, ReactNode> = {
    "/dashboard/aplikasi/icp": <IcpOverviewPage />,
    "/dashboard/aplikasi/icp/exploratory-data-analysis": <EdaPage />,
    "/dashboard/aplikasi/icp/statistical-forecasting": <StatisticalForecastPage />,
    "/dashboard/aplikasi/icp/supervised-learning": <SupervisedLearningPage />,
    "/dashboard/aplikasi/icp/unsupervised-learning": <UnsupervisedLearningPage />,
    "/dashboard/aplikasi/icp/deep-learning": <DeepLearningPage />,
  };
  const moduleContent = modulePages[path];
  if (!moduleContent) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <IcpModulePage isAdmin={user.roles.some((role) => role.code === "admin")}>
      {moduleContent}
    </IcpModulePage>
  );
}
