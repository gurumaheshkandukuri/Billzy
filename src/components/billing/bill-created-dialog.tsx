"use client";

import { CheckCircle2, MessageSquare, Plus, Share2, Smartphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { BillzyLogo } from "@/components/shared/billzy-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatBillDate,
  formatCurrency,
  type SupportedLocale,
} from "@/lib/formatters";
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
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[28px] border border-white/90 bg-white text-[#111827] shadow-[0_24px_56px_-18px_rgba(15,23,42,0.18)] sm:max-w-md">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#059669] ring-1 ring-emerald-500/20">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <DialogTitle className="font-bold text-[#111827]">
                {t("billCreated")}
              </DialogTitle>
              <DialogDescription className="text-slate-600">
                {t("billCreatedSubtitle")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Matte Thermal Paper Receipt Preview */}
        <div className="space-y-3 rounded-[20px] border border-dashed border-zinc-300 bg-[#FAF9F6] p-4 text-sm text-zinc-900 shadow-xs">
          <div className="flex items-center justify-between gap-2 pb-1">
            <BillzyLogo
              variant="nav"
              tone="light"
              className="gap-1.5 [&_span]:text-[15px] [&_svg]:h-5"
            />
            <span className="inline-flex shrink-0 items-center rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#111827] tabular-nums">
              #{bill.bill_number}
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#111827]">
              {business.business_name}
            </p>
            <p className="font-mono text-xs text-[#52525B] tabular-nums">
              Ph: {business.phone}
            </p>
          </div>

          <div className="border-t border-dashed border-zinc-300" />

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-[#111827]">
              {bill.customer_name_snapshot}
            </span>
            <span className="font-mono text-[#52525B] tabular-nums">
              {bill.customer_phone_snapshot}
            </span>
          </div>
          <p className="text-[11px] text-[#52525B]">
            {formatBillDate(bill.created_at, locale)}
          </p>

          <div className="border-t border-dashed border-zinc-300" />

          <div className="space-y-1.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-baseline justify-between gap-3 text-xs"
              >
                <span className="min-w-0 truncate text-[#111827]">
                  {item.product_name_snapshot}{" "}
                  <span className="font-mono text-[#52525B] tabular-nums">
                    × {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 font-mono font-medium text-[#111827] tabular-nums">
                  {formatCurrency(item.line_total, currencySymbol)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-zinc-300" />

          <div className="flex items-center justify-between text-base font-bold">
            <span className="text-[#111827]">{t("totalLabel")}</span>
            <span className="font-mono tracking-[-0.02em] text-[#059669] tabular-nums">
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
              className={cn(
                buttonVariants({ variant: "default" }),
                "min-h-11 w-full rounded-full bg-[#16A34A] font-semibold text-white transition-all hover:bg-[#15803D] active:scale-[0.97]"
              )}
            >
              <MessageSquare className="mr-2 size-4" />
              {t("shareViaWhatsApp")}
            </a>
            <a
              href={smsUrl}
              className={cn(
                buttonVariants({ variant: "default" }),
                "min-h-11 w-full rounded-full bg-[#0369A1] font-semibold text-white transition-all hover:bg-[#075985] active:scale-[0.97]"
              )}
            >
              <Smartphone className="mr-2 size-4" />
              {t("shareViaSms")}
            </a>
          </div>

          <Button
            type="button"
            variant="default"
            className="min-h-11 w-full rounded-full bg-[#0F4C3A] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3B2D] active:scale-[0.97]"
            onClick={handleShareBoth}
          >
            <Share2 className="mr-2 size-4" />
            {t("shareBoth")}
          </Button>

          <p className="text-xs leading-relaxed text-[#52525B]">
            {t("shareNote")}
          </p>
        </div>

        <DialogFooter className="pt-1">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full rounded-full border-slate-200 transition-transform active:scale-[0.97]"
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
