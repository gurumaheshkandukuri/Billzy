"use client";

import { useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCustomerBillsAction } from "@/lib/actions/customers";
import { formatBillDate, formatCurrency } from "@/lib/formatters";
import type { Bill, Customer } from "@/types/database";

interface CustomerHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

function CustomerHistoryContent({ customerId }: { customerId: string }) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getCustomerBillsAction(customerId)
      .then((result) => {
        if (cancelled) return;
        if (!result.success) {
          setError(result.error);
          setBills([]);
          return;
        }
        setBills(result.bills);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Failed to load customer billing history.");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [customerId]);

  if (isLoading) {
    return <LoadingState message="Loading customer bills..." />;
  }

  if (error) {
    return (
      <div
        className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        role="alert"
      >
        {error}
      </div>
    );
  }

  if (bills.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No bills yet"
        description="This customer does not have any saved bills yet."
      />
    );
  }

  return (
    <div className="rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Bill No.</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bills.map((bill) => (
            <TableRow key={bill.id}>
              <TableCell className="font-medium">#{bill.bill_number}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatBillDate(bill.created_at)}
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCurrency(bill.total_amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function CustomerHistoryDialog({
  open,
  onOpenChange,
  customer,
}: CustomerHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {customer ? `${customer.name} — Billing History` : "Billing History"}
          </DialogTitle>
          <DialogDescription>
            {customer
              ? `Mobile: ${customer.phone}`
              : "Past bills recorded for this customer."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto py-1">
          {open && customer ? (
            <CustomerHistoryContent key={customer.id} customerId={customer.id} />
          ) : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
