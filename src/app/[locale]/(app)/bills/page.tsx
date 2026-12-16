import { Suspense } from "react";
import { BillsManager } from "@/components/bills/bills-manager";
import { LoadingState } from "@/components/shared/loading-state";
import { getBillsHistoryAction } from "@/lib/actions/bills";

async function BillsHistoryContent() {
  const { business, bills } = await getBillsHistoryAction();
  return <BillsManager initialBills={bills} business={business} />;
}

export default function BillsPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading bill history..." />}>
      <BillsHistoryContent />
    </Suspense>
  );
}
