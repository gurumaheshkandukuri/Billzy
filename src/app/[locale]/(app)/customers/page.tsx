import { Suspense } from "react";
import { CustomerManager } from "@/components/customers/customer-manager";
import { LoadingState } from "@/components/shared/loading-state";
import { getCustomersAction } from "@/lib/actions/customers";

async function CustomersContent() {
  const customers = await getCustomersAction();
  return <CustomerManager initialCustomers={customers} />;
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading customers..." />}>
      <CustomersContent />
    </Suspense>
  );
}
