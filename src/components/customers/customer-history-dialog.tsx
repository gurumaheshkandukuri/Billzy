"use client";

import { useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { useLocale } from "next-intl";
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
import {
  formatBillDate,
  formatCurrency,
  type SupportedLocale,
} from "@/lib/formatters";
import type { Bill, Customer } from "@/types/database";

interface CustomerHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

function CustomerHistoryContent({ customerId }: { customerId: string }) {
  const locale = useLocale() as SupportedLocale;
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
    <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-slate-900/[0.05]">
      <Table>
        <TableHeader>
          <TableRow className="border-slate-100 bg-slate-50/70">
            <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Bill No.</TableHead>
            <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Date</TableHead>
            <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bills.map((bill) => (
            <TableRow key={bill.id} className="border-slate-100">
              <TableCell>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F4C3A] ring-1 ring-emerald-500/15 tabular-nums">
                  #{bill.bill_number}
                </span>
              </TableCell>
              <TableCell className="text-slate-600">
                {formatBillDate(bill.created_at, locale)}
              </TableCell>
              <TableCell className="text-right font-mono font-bold text-[#059669] tabular-nums">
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
      <DialogContent className="rounded-[28px] border border-white/90 bg-white shadow-[0_24px_56px_-18px_rgba(15,23,42,0.18)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-[#111827]">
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
          <Button
            variant="outline"
            className="min-h-11 rounded-full border-slate-200 px-6 transition-transform active:scale-[0.97]"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
