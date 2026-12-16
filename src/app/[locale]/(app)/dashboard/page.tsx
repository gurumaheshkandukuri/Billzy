import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getDashboardDataAction } from "@/lib/actions/dashboard";

async function DashboardLoader() {
  const data = await getDashboardDataAction();

  if (data.error) {
    return <ErrorState description={data.error} />;
  }

  return <DashboardOverview data={data} />;
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingState />}>
      <DashboardLoader />
    </Suspense>
  );
}
