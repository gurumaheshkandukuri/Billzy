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
import { Separator } from "@/components/ui/separator";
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
        className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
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
      {/* Shop & Bill Header */}
      <div className="rounded-md border border-border bg-muted/30 p-4 text-sm">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-semibold text-foreground">
              {business?.business_name ?? "Business"}
            </p>
            {business?.phone ? (
              <p className="text-muted-foreground">Ph: {business.phone}</p>
            ) : null}
            {business?.address ? (
              <p className="text-muted-foreground">{business.address}</p>
            ) : null}
          </div>
          <div className="mt-2 sm:mt-0 sm:text-right">
            <p className="font-semibold text-foreground">
              Bill #{bill.bill_number}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatBillDate(bill.created_at)}
            </p>
          </div>
        </div>

        <Separator className="my-3" />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs text-muted-foreground">Customer: </span>
            <span className="font-medium text-foreground">
              {bill.customer_name_snapshot}
            </span>
          </div>
          <span className="text-muted-foreground tabular-nums">
            {bill.customer_phone_snapshot}
          </span>
        </div>
      </div>

      {/* Itemized Breakdown */}
      <div className="rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium text-foreground">
                  {item.product_name_snapshot}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {formatQty(item.quantity)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {formatCurrency(item.unit_price, currencySymbol)}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {formatCurrency(item.line_total, currencySymbol)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3">
        <span className="text-sm font-semibold text-foreground">Total Amount</span>
        <span className="text-lg font-bold tabular-nums text-foreground">
          {formatCurrency(bill.total_amount, currencySymbol)}
        </span>
      </div>

      {/* Digital Sharing Actions */}
      <div className="space-y-2.5 pt-1">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button type="button" onClick={handleShareWhatsApp}>
            <Send className="mr-2 size-4" />
            WhatsApp
          </Button>
          <Button type="button" variant="outline" onClick={handleShareSms}>
            <MessageSquare className="mr-2 size-4" />
            SMS
          </Button>
          <Button type="button" variant="secondary" onClick={handleShareBoth}>
            <Share2 className="mr-2 size-4" />
            Share Both
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {bill ? `Bill #${bill.bill_number} Details` : "Bill Details"}
          </DialogTitle>
          <DialogDescription>
            Review itemized receipt and share via WhatsApp or SMS.
          </DialogDescription>
        </DialogHeader>

        {open && bill ? (
          <BillDetailContent key={bill.id} bill={bill} business={business} />
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
