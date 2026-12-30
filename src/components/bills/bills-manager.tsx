"use client";

import { useMemo, useState } from "react";
import { Eye, Plus, Receipt, Search } from "lucide-react";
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
import { formatBillDate, formatCurrency } from "@/lib/formatters";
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

function matchesDateFilter(isoDate: string, filter: DateFilter): boolean {
  if (filter === "all") return true;

  const billDate = new Date(isoDate);
  if (Number.isNaN(billDate.getTime())) return false;

  const now = new Date();

  if (filter === "today") {
    return (
      billDate.getFullYear() === now.getFullYear() &&
      billDate.getMonth() === now.getMonth() &&
      billDate.getDate() === now.getDate()
    );
  }

  if (filter === "7d") {
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    return billDate >= sevenDaysAgo;
  }

  return (
    billDate.getFullYear() === now.getFullYear() &&
    billDate.getMonth() === now.getMonth()
  );
}

export function BillsManager({ initialBills, business }: BillsManagerProps) {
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
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
            Bills
          </h1>
          <p className="text-sm text-[#9CA3AF]">
            Search past bills, inspect itemized receipts, and share via WhatsApp or SMS.
          </p>
        </div>

        <Link
          href="/billing/new"
          className={cn(
            buttonVariants(),
            "min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399] sm:min-h-9 sm:w-auto"
          )}
        >
          <Plus className="mr-2 size-4" />
          New Bill
        </Link>
      </div>

      {/* Search & Date Filter Controls */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, mobile number, or bill #..."
            className="pl-9"
            aria-label="Search bills"
          />
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-md border border-white/12 bg-[#061511] p-1"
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
                  "rounded px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors",
                  active
                    ? "bg-[#10B981] text-[#042F2E]"
                    : "text-[#9CA3AF] hover:text-[#F4F4F5]"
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
            <Link href="/billing/new" className={buttonVariants()}>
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
          <div className="hidden overflow-hidden rounded-lg border border-white/12 bg-[#0C251E] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-white/12 bg-[#061511] hover:bg-[#061511]">
                  <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">Bill No.</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">Customer</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">Date</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase text-[#9CA3AF]">
                    Total
                  </TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase text-[#9CA3AF]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow
                    key={bill.id}
                    className="border-white/10 hover:bg-white/[0.03]"
                  >
                    <TableCell>
                      <span className="inline-flex items-center rounded border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                        #{bill.bill_number}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-[#F4F4F5]">
                        {bill.customer_name_snapshot}
                      </div>
                      <div className="font-mono text-xs text-[#9CA3AF] tabular-nums">
                        {bill.customer_phone_snapshot}
                      </div>
                    </TableCell>
                    <TableCell className="text-[#9CA3AF]">
                      {formatBillDate(bill.created_at)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-[#10B981] tabular-nums">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBill(bill)}
                      >
                        <Eye className="mr-1.5 size-3.5 text-[#9CA3AF]" />
                        View &amp; Share
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-2.5 md:hidden">
            {filteredBills.map((bill) => (
              <div key={bill.id} className="rounded-lg border border-white/12 bg-[#0C251E] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <span className="inline-flex items-center rounded border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-1.5 py-0.5 font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                      #{bill.bill_number}
                    </span>
                    <p className="truncate text-sm font-semibold text-[#F4F4F5]">
                      {bill.customer_name_snapshot}
                    </p>
                    <p className="font-mono text-xs text-[#9CA3AF] tabular-nums">
                      {bill.customer_phone_snapshot}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF]">
                      {formatBillDate(bill.created_at)}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setSelectedBill(bill)}
                  >
                    <Eye className="mr-1.5 size-3.5 text-[#9CA3AF]" />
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
