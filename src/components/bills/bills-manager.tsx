"use client";

import { useMemo, useState } from "react";
import { Eye, Plus, Receipt, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { PageTransition } from "@/components/shared/motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import {
  formatBillDate,
  formatCurrency,
  type SupportedLocale,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Bill, Business } from "@/types/database";
import { BillDetailDialog } from "./bill-detail-dialog";

type DateFilter = "all" | "today" | "7d" | "month";

const DATE_FILTER_OPTIONS: ReadonlyArray<{ value: DateFilter; label: string }> = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "month", label: "This Month" },
];

interface BillsManagerProps {
  initialBills: Bill[];
  business: Business | null;
}

const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toIstDayKey(date: Date): string {
  return istDateFormatter.format(date);
}

function matchesDateFilter(isoDate: string, filter: DateFilter): boolean {
  if (filter === "all") return true;

  const billDate = new Date(isoDate);
  if (Number.isNaN(billDate.getTime())) return false;

  const billDay = toIstDayKey(billDate);
  const now = new Date();
  const todayDay = toIstDayKey(now);

  if (filter === "today") {
    return billDay === todayDay;
  }

  if (filter === "7d") {
    const startDate = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    const startDay = toIstDayKey(startDate);
    return billDay >= startDay && billDay <= todayDay;
  }

  return billDay.slice(0, 7) === todayDay.slice(0, 7);
}

export function BillsManager({ initialBills, business }: BillsManagerProps) {
  const locale = useLocale() as SupportedLocale;
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const currencySymbol = business?.currency_symbol ?? "₹";

  const filteredBills = useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    const numericQuery = rawQuery.startsWith("#") ? rawQuery.slice(1) : rawQuery;

    return initialBills.filter((bill) => {
      if (!matchesDateFilter(bill.created_at, dateFilter)) {
        return false;
      }

      if (!rawQuery) return true;

      const matchesName = bill.customer_name_snapshot
        .toLowerCase()
        .includes(rawQuery);
      const matchesPhone = bill.customer_phone_snapshot
        .toLowerCase()
        .includes(rawQuery);
      const billNumStr = String(bill.bill_number);
      const matchesBillNo =
        `#${billNumStr}`.includes(rawQuery) ||
        (numericQuery.length > 0 && billNumStr.includes(numericQuery));

      return matchesName || matchesPhone || matchesBillNo;
    });
  }, [initialBills, searchQuery, dateFilter]);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Bills
          </h1>
          <p className="text-sm text-slate-600">
            Search past bills, inspect itemized receipts, and share via WhatsApp or SMS.
          </p>
        </div>

        <Link
          href="/billing/new"
          className={cn(
            buttonVariants(),
            "min-h-11 w-full rounded-full bg-[#0F4C3A] px-6 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97] sm:min-h-11 sm:w-auto"
          )}
        >
          <Plus className="mr-2 size-4" />
          New Bill
        </Link>
      </div>

      {/* Search & Date Filter Controls */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, mobile number, or bill #..."
            className="soft-pill-input h-11 pr-4 pl-10 text-sm"
            aria-label="Search bills"
          />
        </div>

        <div
          className="soft-track inline-flex flex-wrap items-center gap-1 rounded-full p-1"
          role="group"
          aria-label="Filter bills by date"
        >
          {DATE_FILTER_OPTIONS.map((option) => {
            const active = dateFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setDateFilter(option.value)}
                aria-pressed={active}
                className={cn(
                  "min-h-9 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97]",
                  active
                    ? "bg-[#0F4C3A] text-white shadow-[0_4px_12px_-4px_rgba(15,76,58,0.45)]"
                    : "text-slate-600 hover:bg-white/60 hover:text-[#111827]"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {initialBills.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No bills yet"
          description="Create your first bill to see it in your history and share it with customers."
          action={
            <Link
              href="/billing/new"
              className={cn(
                buttonVariants(),
                "min-h-11 rounded-full bg-emerald-50 px-6 font-semibold text-[#0F4C3A] ring-1 ring-emerald-500/15 hover:bg-emerald-100 active:scale-[0.97]"
              )}
            >
              <Plus className="mr-2 size-4" />
              Create First Bill
            </Link>
          }
        />
      ) : filteredBills.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching bills"
          description="Try adjusting your search query or date filter."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="soft-card hidden overflow-hidden rounded-[24px] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Bill No.</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Customer</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Date</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                    Total
                  </TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow
                    key={bill.id}
                    className="border-slate-100 hover:bg-slate-50/80"
                  >
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F4C3A] ring-1 ring-emerald-500/15 tabular-nums">
                        #{bill.bill_number}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-[#111827]">
                        {bill.customer_name_snapshot}
                      </div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums">
                        {bill.customer_phone_snapshot}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {formatBillDate(bill.created_at, locale)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-[#059669] tabular-nums">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-full bg-white transition-transform active:scale-[0.97]"
                        onClick={() => setSelectedBill(bill)}
                      >
                        <Eye className="mr-1.5 size-3.5 text-slate-500" />
                        View &amp; Share
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filteredBills.map((bill) => (
              <div key={bill.id} className="soft-card rounded-[24px] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F4C3A] ring-1 ring-emerald-500/15 tabular-nums">
                      #{bill.bill_number}
                    </span>
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {bill.customer_name_snapshot}
                    </p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      {bill.customer_phone_snapshot}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-[#059669] tabular-nums">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatBillDate(bill.created_at, locale)}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11 w-full rounded-full bg-white transition-transform active:scale-[0.97]"
                    onClick={() => setSelectedBill(bill)}
                  >
                    <Eye className="mr-1.5 size-3.5 text-slate-500" />
                    View &amp; Share
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <BillDetailDialog
        open={Boolean(selectedBill)}
        onOpenChange={(open) => {
          if (!open) setSelectedBill(null);
        }}
        bill={selectedBill}
        business={business}
      />
    </PageTransition>
  );
}
