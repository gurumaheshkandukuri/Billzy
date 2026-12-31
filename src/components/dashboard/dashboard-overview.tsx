import { getLocale, getTranslations } from "next-intl/server";
import type { DashboardData } from "@/lib/actions/dashboard";
import type { SupportedLocale } from "@/lib/formatters";
import { DashboardBento } from "./dashboard-bento";

interface DashboardOverviewProps {
  data: DashboardData;
}

const LOCALE_MAP: Record<SupportedLocale, string> = {
  en: "en-IN",
  te: "te-IN",
  hi: "hi-IN",
};

export async function DashboardOverview({ data }: DashboardOverviewProps) {
  const t = await getTranslations("dashboard");
  const tCommon = await getTranslations("common");
  const locale = (await getLocale()) as SupportedLocale;

  const now = new Date();
  const todayIstLabel = new Intl.DateTimeFormat(LOCALE_MAP[locale] ?? "en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(now);

  const istDateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayIstKey = istDateKeyFormatter.format(now);
  const todayBillIds = data.recentBills
    .filter(
      (bill) => istDateKeyFormatter.format(new Date(bill.created_at)) === todayIstKey
    )
    .map((bill) => bill.id);

  const completedCount =
    (data.totalProducts > 0 ? 1 : 0) +
    (data.totalCustomers > 0 ? 1 : 0) +
    (data.totalBills > 0 ? 1 : 0);

  return (
    <DashboardBento
      data={data}
      locale={locale}
      todayIstLabel={todayIstLabel}
      todayBillIds={todayBillIds}
      labels={{
        appName: tCommon("appName"),
        greetingPill: t("greetingPill"),
        welcomeBack: t("welcomeBack", { businessName: data.businessName }),
        createNewBill: t("createNewBill"),
        addProduct: t("addProduct"),
        createFirstBill: t("createFirstBill"),
        totalRevenue: t("totalRevenue"),
        todaysSales: t("todaysSales"),
        totalBills: t("totalBills"),
        customersAndProducts: t("customersAndProducts"),
        totalCustomers: t("customerLabel", { count: data.totalCustomers }),
        totalProducts: t("productLabel", { count: data.totalProducts }),
        recentBills: t("recentBills"),
        viewAllBills: t("viewAllBills"),
        filterAll: t("filterAll"),
        filterToday: t("filterToday"),
        noBillsYet: t("noBillsYet"),
        noBillsDescription: t("noBillsDescription"),
        noBillsToday: t("noBillsToday"),
        noBillsTodayDescription: t("noBillsTodayDescription"),
        readyHeadline: t("readyHeadline"),
        readySubtitle: t("readySubtitle"),
        setupDoneLabel: t("setupDone", { done: completedCount, total: 3 }),
        stepProductTitle: t("stepProductTitle"),
        stepProductDesc: t("stepProductDesc"),
        stepCustomerTitle: t("stepCustomerTitle"),
        stepCustomerDesc: t("stepCustomerDesc"),
        stepBillTitle: t("stepBillTitle"),
        stepBillDesc: t("stepBillDesc"),
      }}
    />
  );
}
