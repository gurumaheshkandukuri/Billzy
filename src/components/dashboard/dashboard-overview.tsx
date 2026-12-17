import { getLocale, getTranslations } from "next-intl/server";
import type { DashboardData } from "@/lib/actions/dashboard";
import type { SupportedLocale } from "@/lib/formatters";
import { DashboardBento } from "./dashboard-bento";

interface DashboardOverviewProps {
  data: DashboardData;
}

export async function DashboardOverview({ data }: DashboardOverviewProps) {
  const t = await getTranslations("dashboard");
  const locale = (await getLocale()) as SupportedLocale;

  return (
    <DashboardBento
      data={data}
      locale={locale}
      labels={{
        welcomeBack: t("welcomeBack", { businessName: data.businessName }),
        subtitle: t("subtitle"),
        createNewBill: t("createNewBill"),
        addProduct: t("addProduct"),
        totalRevenue: t("totalRevenue"),
        todaysSales: t("todaysSales"),
        totalBills: t("totalBills"),
        customersAndProducts: t("customersAndProducts"),
        recentBills: t("recentBills"),
        viewAllBills: t("viewAllBills"),
        noBillsYet: t("noBillsYet"),
        noBillsDescription: t("noBillsDescription"),
        billNumber: t("billNumber"),
        customer: t("customer"),
        date: t("date"),
        amount: t("amount"),
      }}
    />
  );
}
