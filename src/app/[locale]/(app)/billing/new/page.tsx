import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { BillingWorkspace } from "@/components/billing/billing-workspace";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getBillingInitialDataAction } from "@/lib/actions/billing";

async function BillingDataLoader() {
  const { business, products, customers, error } =
    await getBillingInitialDataAction();

  if (error || !business) {
    return <ErrorState description={error ?? "Business profile not found"} />;
  }

  return (
    <BillingWorkspace
      business={business}
      initialProducts={products}
      initialCustomers={customers}
    />
  );
}

export default async function NewBillPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingState />}>
      <BillingDataLoader />
    </Suspense>
  );
}
