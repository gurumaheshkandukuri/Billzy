"use client";

import { CheckCircle2, MessageSquare, Plus, Share2, Smartphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, type SupportedLocale } from "@/lib/formatters";
import {
  buildBillReceiptText,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
} from "@/lib/share";
import { cn } from "@/lib/utils";
import type { Bill, BillItem, Business } from "@/types/database";

interface BillCreatedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: Business;
  bill: Bill | null;
  items: BillItem[];
  onCreateAnother: () => void;
}

export function BillCreatedDialog({
  open,
  onOpenChange,
  business,
  bill,
  items,
  onCreateAnother,
}: BillCreatedDialogProps) {
  const t = useTranslations("billing");
  const locale = useLocale() as SupportedLocale;

  if (!bill) {
    return null;
  }

  const currencySymbol = business.currency_symbol || "₹";
  const receiptText = buildBillReceiptText({
    businessName: business.business_name,
    businessPhone: business.phone,
    businessAddress: business.address,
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
    locale,
  });

  const whatsAppUrl = buildWhatsAppShareUrl(
    bill.customer_phone_snapshot,
    receiptText
  );
  const smsUrl = buildSmsShareUrl(bill.customer_phone_snapshot, receiptText);

  function handleShareBoth() {
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
    window.location.href = smsUrl;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2 text-foreground">
            <div className="flex size-8 items-center justify-center rounded-md border border-border bg-muted">
              <CheckCircle2 className="size-4" />
            </div>
            <DialogTitle>{t("billCreated")}</DialogTitle>
          </div>
          <DialogDescription>{t("billCreatedSubtitle")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("billNumberLabel")}</span>
            <span className="font-mono font-semibold text-foreground">
              #{bill.bill_number}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">{t("customerLabel")}</span>
            <span className="truncate font-medium text-foreground">
              {bill.customer_name_snapshot} ({bill.customer_phone_snapshot})
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between text-base font-semibold">
            <span>{t("totalLabel")}</span>
            <span className="font-mono tabular-nums">
              {formatCurrency(bill.total_amount, currencySymbol)}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "default" }), "w-full")}
            >
              <MessageSquare className="mr-2 size-4" />
              {t("shareViaWhatsApp")}
            </a>
            <a
              href={smsUrl}
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              <Smartphone className="mr-2 size-4" />
              {t("shareViaSms")}
            </a>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={handleShareBoth}
          >
            <Share2 className="mr-2 size-4" />
            {t("shareBoth")}
          </Button>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {t("shareNote")}
          </p>
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onCreateAnother}
          >
            <Plus className="mr-2 size-4" />
            {t("createAnotherBill")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
