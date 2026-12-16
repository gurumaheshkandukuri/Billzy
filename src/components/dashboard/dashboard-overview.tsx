import {
  ArrowRight,
  IndianRupee,
  Package,
  Plus,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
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

interface DashboardOverviewProps {
  data: DashboardData;
}

export async function DashboardOverview({ data }: DashboardOverviewProps) {
  const t = await getTranslations("dashboard");
  const locale = (await getLocale()) as SupportedLocale;
  const currency = data.currencySymbol || "₹";

  const metrics = [
    {
      label: t("totalRevenue"),
      value: formatCurrency(data.totalRevenue, currency),
      icon: IndianRupee,
    },
    {
      label: t("todaysSales"),
      value: formatCurrency(data.todaySales, currency),
      icon: TrendingUp,
    },
    {
      label: t("totalBills"),
      value: String(data.totalBills),
      icon: Receipt,
    },
    {
      label: t("customersAndProducts"),
      value: `${data.totalCustomers} / ${data.totalProducts}`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t("welcomeBack", { businessName: data.businessName })}
          </h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href="/billing/new"
            className={cn(buttonVariants({ size: "default" }), "w-full sm:w-auto")}
          >
            <Plus className="mr-2 size-4" />
            {t("createNewBill")}
          </Link>
          <Link
            href="/products"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "w-full sm:w-auto"
            )}
          >
            <Package className="mr-2 size-4" />
            {t("addProduct")}
          </Link>
        </div>
      </div>

      {/* 4 Real Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {metric.label}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {metric.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Bills Section */}
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <CardTitle className="text-base">{t("recentBills")}</CardTitle>
          {data.totalBills > 0 ? (
            <Link
              href="/bills"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              {t("viewAllBills")}
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          ) : null}
        </CardHeader>
        <CardContent>
          {data.recentBills.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={t("noBillsYet")}
              description={t("noBillsDescription")}
              action={
                <Link href="/billing/new" className={buttonVariants()}>
                  <Plus className="mr-2 size-4" />
                  {t("createNewBill")}
                </Link>
              }
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-md border border-border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[110px]">
                        {t("billNumber")}
                      </TableHead>
                      <TableHead>{t("customer")}</TableHead>
                      <TableHead>{t("date")}</TableHead>
                      <TableHead className="text-right">
                        {t("amount")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentBills.map((bill) => (
                      <TableRow key={bill.id}>
                        <TableCell className="font-mono font-medium text-foreground">
                          #{bill.bill_number}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-0.5">
                            <p className="font-medium text-foreground">
                              {bill.customer_name_snapshot}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                              {bill.customer_phone_snapshot}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatBillDate(bill.created_at, locale)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold text-foreground tabular-nums">
                          {formatCurrency(bill.total_amount, currency)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {data.recentBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-foreground">
                          #{bill.bill_number}
                        </span>
                        <span className="truncate text-sm font-medium text-foreground">
                          {bill.customer_name_snapshot}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatBillDate(bill.created_at, locale)}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-semibold text-foreground tabular-nums">
                      {formatCurrency(bill.total_amount, currency)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
