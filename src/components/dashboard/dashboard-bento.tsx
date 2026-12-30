"use client";

import { ArrowRight, Package, Plus, Receipt } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { GlassIcon, type GlassIconName } from "@/components/shared/glass-icon";
import { AnimatedCounter, PageTransition } from "@/components/shared/motion";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import type { DashboardData } from "@/lib/actions/dashboard";
import {
  formatBillDate,
  formatCurrency,
  type SupportedLocale,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface DashboardBentoProps {
  data: DashboardData;
  locale: SupportedLocale;
  labels: {
    welcomeBack: string;
    subtitle: string;
    createNewBill: string;
    addProduct: string;
    totalRevenue: string;
    todaysSales: string;
    totalBills: string;
    customersAndProducts: string;
    recentBills: string;
    viewAllBills: string;
    noBillsYet: string;
    noBillsDescription: string;
    billNumber: string;
    customer: string;
    date: string;
    amount: string;
  };
}

export function DashboardBento({ data, locale, labels }: DashboardBentoProps) {
  const currency = data.currencySymbol || "₹";

  const metrics: Array<{
    key: string;
    label: string;
    numericValue?: number;
    displayValue?: string;
    isCurrency: boolean;
    glassIcon: GlassIconName;
    valueClass: string;
  }> = [
    {
      key: "revenue",
      label: labels.totalRevenue,
      numericValue: data.totalRevenue,
      isCurrency: true,
      glassIcon: "trend-up",
      valueClass: "text-[#10B981]",
    },
    {
      key: "today",
      label: labels.todaysSales,
      numericValue: data.todaySales,
      isCurrency: true,
      glassIcon: "calendar-check",
      valueClass: "text-[#F59E0B]",
    },
    {
      key: "bills",
      label: labels.totalBills,
      displayValue: String(data.totalBills),
      isCurrency: false,
      glassIcon: "hash",
      valueClass: "text-[#F4F4F5]",
    },
    {
      key: "catalog",
      label: labels.customersAndProducts,
      displayValue: `${data.totalCustomers} / ${data.totalProducts}`,
      isCurrency: false,
      glassIcon: "users-three",
      valueClass: "text-[#F4F4F5]",
    },
  ];

  return (
    <PageTransition className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
            {labels.welcomeBack}
          </h1>
          <p className="text-sm text-[#9CA3AF]">{labels.subtitle}</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href="/billing/new"
            className={cn(
              buttonVariants({ size: "default" }),
              "min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399] sm:min-h-9 sm:w-auto"
            )}
          >
            <Plus className="mr-2 size-4" />
            {labels.createNewBill}
          </Link>
          <Link
            href="/products"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-11 w-full border-white/12 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F4F5] hover:border-white/25 hover:bg-white/5 sm:min-h-9 sm:w-auto"
            )}
          >
            <Package className="mr-2 size-4" />
            {labels.addProduct}
          </Link>
        </div>
      </div>

      {/* 4 Flat Hairline KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.key} className="rounded-lg border border-white/12 bg-[#0C251E] transition-colors hover:border-white/25">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                {metric.label}
              </CardTitle>
              <GlassIcon
                name={metric.glassIcon}
                tone={metric.key === "revenue" ? "emerald" : metric.key === "today" ? "gold" : "neutral"}
                size="sm"
              />
            </CardHeader>
            <CardContent>
              <p
                className={cn(
                  "font-mono text-2xl font-bold tracking-tight tabular-nums",
                  metric.valueClass
                )}
              >
                {metric.isCurrency ? (
                  <AnimatedCounter
                    value={metric.numericValue ?? 0}
                    currencySymbol={currency}
                  />
                ) : (
                  metric.displayValue
                )}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Bills Section */}
      <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <CardTitle className="font-mono text-xs font-bold uppercase tracking-wider text-[#F4F4F5]">
            {labels.recentBills}
          </CardTitle>
          {data.totalBills > 0 ? (
            <Link
              href="/bills"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-[#9CA3AF] hover:bg-white/5 hover:text-[#F4F4F5]"
              )}
            >
              {labels.viewAllBills}
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          ) : null}
        </CardHeader>
        <CardContent>
          {data.recentBills.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={labels.noBillsYet}
              description={labels.noBillsDescription}
              action={
                <Link
                  href="/billing/new"
                  className={cn(
                    buttonVariants(),
                    "bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399]"
                  )}
                >
                  <Plus className="mr-2 size-4" />
                  {labels.createNewBill}
                </Link>
              }
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-md border border-white/12 md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/12 bg-[#061511] hover:bg-[#061511]">
                      <TableHead className="w-[110px] font-mono text-[11px] uppercase text-[#9CA3AF]">
                        {labels.billNumber}
                      </TableHead>
                      <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">
                        {labels.customer}
                      </TableHead>
                      <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">
                        {labels.date}
                      </TableHead>
                      <TableHead className="text-right font-mono text-[11px] uppercase text-[#9CA3AF]">
                        {labels.amount}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentBills.map((bill) => (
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
                          <div className="space-y-0.5">
                            <p className="font-semibold text-[#F4F4F5]">
                              {bill.customer_name_snapshot}
                            </p>
                            <p className="font-mono text-xs text-[#9CA3AF] tabular-nums">
                              {bill.customer_phone_snapshot}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-[#9CA3AF]">
                          {formatBillDate(bill.created_at, locale)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-bold text-[#10B981] tabular-nums">
                          {formatCurrency(bill.total_amount, currency)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-2 md:hidden">
                {data.recentBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-white/12 bg-[#061511] p-3.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-1.5 py-0.5 font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                          #{bill.bill_number}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#F4F4F5]">
                          {bill.customer_name_snapshot}
                        </span>
                      </div>
                      <p className="text-xs text-[#9CA3AF]">
                        {formatBillDate(bill.created_at, locale)}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-bold text-[#10B981] tabular-nums">
                      {formatCurrency(bill.total_amount, currency)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
