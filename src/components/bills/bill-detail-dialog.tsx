"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Send, Share2 } from "lucide-react";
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
import { getBillDetailsAction } from "@/lib/actions/bills";
import { formatBillDate, formatCurrency } from "@/lib/formatters";
import {
  buildBillReceiptText,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
} from "@/lib/share";
import type { Bill, BillItem, Business } from "@/types/database";

interface BillDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill: Bill | null;
  business: Business | null;
}

function formatQty(qty: number): string {
  return Number.isInteger(qty) ? String(qty) : qty.toFixed(2).replace(/\.?0+$/, "");
}

function BillDetailContent({
  bill,
  business,
}: {
  bill: Bill;
  business: Business | null;
}) {
  const [items, setItems] = useState<BillItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getBillDetailsAction(bill.id)
      .then((result) => {
        if (cancelled) return;
        if (!result.success) {
          setError(result.error);
          setItems([]);
          return;
        }
        setItems(result.items);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Failed to load bill details.");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bill.id]);

  if (isLoading) {
    return <LoadingState message="Loading bill details..." />;
  }

  if (error) {
    return (
      <div
        className="rounded-md border border-[#DC2626]/30 bg-red-50 p-4 text-sm text-[#DC2626]"
        role="alert"
      >
        {error}
      </div>
    );
  }

  const currencySymbol = business?.currency_symbol ?? "₹";
  const receiptText = buildBillReceiptText({
    businessName: business?.business_name ?? "Billzy Merchant",
    businessPhone: business?.phone ?? "",
    businessAddress: business?.address ?? null,
    billNumber: bill.bill_number,
    date: bill.created_at,
    customerName: bill.customer_name_snapshot,
    items: items.map((item) => ({
      name: item.product_name_snapshot,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      lineTotal: item.line_total,
    })),
    totalAmount: bill.total_amount,
    currencySymbol,
  });

  const whatsAppUrl = buildWhatsAppShareUrl(
    bill.customer_phone_snapshot,
    receiptText
  );
  const smsUrl = buildSmsShareUrl(bill.customer_phone_snapshot, receiptText);

  function handleShareWhatsApp() {
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
  }

  function handleShareSms() {
    window.location.href = smsUrl;
  }

  function handleShareBoth() {
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
    window.location.href = smsUrl;
  }

  return (
    <div className="space-y-4">
      {/* Matte Thermal Paper Receipt Preview */}
      <div className="space-y-3 rounded-lg border border-dashed border-zinc-300 bg-[#FAF9F6] p-4 text-sm">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-semibold text-[#111827]">
              {business?.business_name ?? "Business"}
            </p>
            {business?.phone ? (
              <p className="font-mono text-xs text-[#52525B] tabular-nums">
                Ph: {business.phone}
              </p>
            ) : null}
            {business?.address ? (
              <p className="text-xs text-[#52525B]">{business.address}</p>
            ) : null}
          </div>
          <div className="mt-2 sm:mt-0 sm:text-right">
            <span className="inline-flex items-center rounded bg-zinc-200/80 px-2 py-0.5 font-mono text-xs font-semibold text-[#111827] tabular-nums">
              #{bill.bill_number}
            </span>
            <p className="mt-1 text-xs text-[#52525B]">
              {formatBillDate(bill.created_at)}
            </p>
          </div>
        </div>

        <div className="border-t border-dashed border-zinc-300" />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-[#52525B]">Customer: </span>
            <span className="font-medium text-[#111827]">
              {bill.customer_name_snapshot}
            </span>
          </div>
          <span className="font-mono text-[#52525B] tabular-nums">
            {bill.customer_phone_snapshot}
          </span>
        </div>

        <div className="border-t border-dashed border-zinc-300" />

        {/* Itemized Breakdown */}
        <div className="overflow-hidden rounded-md border border-[#E4E4E0] bg-white">
          <Table>
            <TableHeader>
              <TableRow className="border-[#E4E4E0] bg-zinc-50/70">
                <TableHead className="text-[#52525B]">Item</TableHead>
                <TableHead className="text-right text-[#52525B]">Qty</TableHead>
                <TableHead className="text-right text-[#52525B]">Price</TableHead>
                <TableHead className="text-right text-[#52525B]">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} className="border-[#E4E4E0]">
                  <TableCell className="font-medium text-[#111827]">
                    {item.product_name_snapshot}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-[#52525B]">
                    {formatQty(item.quantity)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-[#52525B]">
                    {formatCurrency(item.unit_price, currencySymbol)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium text-[#111827] tabular-nums">
                    {formatCurrency(item.line_total, currencySymbol)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="border-t border-dashed border-zinc-300" />

        {/* Total */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-semibold text-[#111827]">Total Amount</span>
          <span className="font-mono text-lg font-bold tabular-nums text-[#059669]">
            {formatCurrency(bill.total_amount, currencySymbol)}
          </span>
        </div>
      </div>

      {/* Digital Sharing Actions */}
      <div className="space-y-2.5 pt-1">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            type="button"
            onClick={handleShareWhatsApp}
            className="min-h-11 bg-[#16A34A] font-semibold text-white hover:bg-[#15803D]"
          >
            <Send className="mr-2 size-4" />
            WhatsApp
          </Button>
          <Button
            type="button"
            onClick={handleShareSms}
            className="min-h-11 bg-[#0369A1] font-semibold text-white hover:bg-[#075985]"
          >
            <MessageSquare className="mr-2 size-4" />
            SMS
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={handleShareBoth}
            className="min-h-11 bg-[#0F4C3A] font-semibold text-white hover:bg-[#0B3B2D]"
          >
            <Share2 className="mr-2 size-4" />
            Share Both
          </Button>
        </div>
        <p className="text-xs text-[#52525B]">
          WhatsApp or your SMS app will open with the prefilled receipt—tap Send in each app to deliver.
        </p>
      </div>
    </div>
  );
}

export function BillDetailDialog({
  open,
  onOpenChange,
  bill,
  business,
}: BillDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-lg border border-white/15 bg-[#0C251E] text-[#F4F4F5] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-mono text-sm font-bold uppercase tracking-wider text-[#F4F4F5]">
            {bill ? `Bill #${bill.bill_number} Details` : "Bill Details"}
          </DialogTitle>
          <DialogDescription className="text-[#9CA3AF]">
            Review itemized receipt and share via WhatsApp or SMS.
          </DialogDescription>
        </DialogHeader>

        {open && bill ? (
          <BillDetailContent key={bill.id} bill={bill} business={business} />
        ) : null}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-[#E4E4E0]"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
