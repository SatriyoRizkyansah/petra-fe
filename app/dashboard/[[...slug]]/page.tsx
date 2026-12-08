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
import {
  ApplicationCatalog,
  HelpPage,
  PortalDashboard,
  ProfilePage,
} from "@/components/dashboard/PortalPages";
import { getCurrentUser } from "@/lib/server-auth";

type DashboardPageProps = {
  params: { slug?: string[] };
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const path = params.slug?.length ? "/dashboard/" + params.slug.join("/") : "/dashboard";
  if (path === "/dashboard" || path === "/dashboard/profil") {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return path === "/dashboard" ? <PortalDashboard user={user} /> : <ProfilePage user={user} />;
  }

  if (path === "/dashboard/aplikasi" || path === "/dashboard/aplikasi/manajemen-role") {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    if (path === "/dashboard/aplikasi") return <ApplicationCatalog user={user} />;
    if (!user.roles.some((role) => role.code === "admin")) redirect("/dashboard");
    return <RoleManagementPage />;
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

  return <IcpModulePage>{moduleContent}</IcpModulePage>;
}
