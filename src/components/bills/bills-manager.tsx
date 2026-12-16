"use client";

import { useMemo, useState } from "react";
import { Eye, Plus, Receipt, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Bills
          </h1>
          <p className="text-sm text-muted-foreground">
            Search past bills, inspect itemized receipts, and share via WhatsApp or SMS.
          </p>
        </div>

        <Link
          href="/billing/new"
          className={cn(buttonVariants(), "w-full sm:w-auto")}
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
          className="flex flex-wrap items-center gap-1.5"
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
                  "rounded-md border px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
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
          <div className="hidden rounded-lg border border-border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill No.</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell className="font-semibold text-foreground">
                      #{bill.bill_number}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {bill.customer_name_snapshot}
                      </div>
                      <div className="text-xs text-muted-foreground tabular-nums">
                        {bill.customer_phone_snapshot}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatBillDate(bill.created_at)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBill(bill)}
                      >
                        <Eye className="mr-1.5 size-3.5" />
                        View & Share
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
              <div
                key={bill.id}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Bill #{bill.bill_number}
                    </p>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {bill.customer_name_snapshot}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {bill.customer_phone_snapshot}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold tabular-nums text-foreground">
                      {formatCurrency(bill.total_amount, currencySymbol)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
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
                    <Eye className="mr-1.5 size-3.5" />
                    View & Share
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
    </div>
  );
}
