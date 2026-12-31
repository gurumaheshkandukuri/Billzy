import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { CustomerManager } from "@/components/customers/customer-manager";
import { LoadingState } from "@/components/shared/loading-state";
import { getCustomersAction } from "@/lib/actions/customers";

async function CustomersContent() {
  const customers = await getCustomersAction();
  return <CustomerManager initialCustomers={customers} />;
}

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingState message="Loading customers..." />}>
      <CustomersContent />
    </Suspense>
  );
}
