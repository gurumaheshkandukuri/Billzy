"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  ChevronRight,
  Plus,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnimatedCounter } from "@/components/shared/motion";
import { Link } from "@/i18n/navigation";
import type { DashboardData } from "@/lib/actions/dashboard";
import {
  formatBillDate,
  formatCurrency,
  type SupportedLocale,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

type RecentBillsFilter = "all" | "today";

interface DashboardBentoProps {
  data: DashboardData;
  locale: SupportedLocale;
  todayIstLabel: string;
  todayBillIds: string[];
  labels: {
    appName: string;
    greetingPill: string;
    welcomeBack: string;
    createNewBill: string;
    addProduct: string;
    createFirstBill: string;
    totalRevenue: string;
    todaysSales: string;
    totalBills: string;
    customersAndProducts: string;
    totalCustomers: string;
    totalProducts: string;
    recentBills: string;
    viewAllBills: string;
    filterAll: string;
    filterToday: string;
    noBillsYet: string;
    noBillsDescription: string;
    noBillsToday: string;
    noBillsTodayDescription: string;
    readyHeadline: string;
    readySubtitle: string;
    setupDoneLabel: string;
    stepProductTitle: string;
    stepProductDesc: string;
    stepCustomerTitle: string;
    stepCustomerDesc: string;
    stepBillTitle: string;
    stepBillDesc: string;
  };
}

export function DashboardBento({
  data,
  locale,
  todayIstLabel,
  todayBillIds,
  labels,
}: DashboardBentoProps) {
  const prefersReduced = useReducedMotion();
  const [billFilter, setBillFilter] = useState<RecentBillsFilter>("all");
  const currency = data.currencySymbol || "₹";

  const todayIdSet = new Set(todayBillIds);
  const filteredBills =
    billFilter === "today"
      ? data.recentBills.filter((bill) => todayIdSet.has(bill.id))
      : data.recentBills;

  const setupSteps = [
    {
      key: "product",
      done: data.totalProducts > 0,
      href: "/products",
      title: labels.stepProductTitle,
      desc: labels.stepProductDesc,
    },
    {
      key: "customer",
      done: data.totalCustomers > 0,
      href: "/customers",
      title: labels.stepCustomerTitle,
      desc: labels.stepCustomerDesc,
    },
    {
      key: "bill",
      done: data.totalBills > 0,
      href: "/billing/new",
      title: labels.stepBillTitle,
      desc: labels.stepBillDesc,
    },
  ];
  const completedCount = setupSteps.filter((step) => step.done).length;
  const progressPct = Math.round((completedCount / setupSteps.length) * 100);

  const cardMotion = (index: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.34,
            delay: 0.045 * index,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <div className="space-y-6">
      {/* Top Soft Welcome Row + Signature Pill CTAs */}
      <motion.section
        {...cardMotion(0)}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.12)]">
            <span
              className="size-2 shrink-0 rounded-full bg-[#10B981]"
              aria-hidden="true"
            />
            <span>{labels.greetingPill}</span>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[11px] font-medium text-zinc-500">
              {todayIstLabel}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {labels.welcomeBack}
          </h1>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href="/products"
            className="soft-card inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold text-zinc-700 transition-all hover:bg-white hover:text-zinc-900 active:scale-[0.97]"
          >
            <Plus className="size-4 shrink-0" />
            <span>{labels.addProduct}</span>
          </Link>

          <Link
            href="/billing/new"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#0F4C3A] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97]"
          >
            <Plus className="size-4 shrink-0" />
            <span>{labels.createNewBill}</span>
          </Link>
        </div>
      </motion.section>

      {/* Soft Floating KPI Pills (4-Column Grid) */}
      <section
        aria-label="Business metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {/* Total Revenue */}
        <motion.div
          {...cardMotion(1)}
          className="soft-card rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
              {labels.totalRevenue}
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15">
              <TrendingUp className="size-[18px]" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-[-0.03em] text-zinc-900 tabular-nums sm:text-3xl">
            <AnimatedCounter
              value={data.totalRevenue}
              currencySymbol={currency}
              splitCurrencyPrefix
              prefixClassName="text-xl font-medium text-zinc-400 sm:text-2xl"
            />
          </p>
        </motion.div>

        {/* Today's Sales */}
        <motion.div
          {...cardMotion(2)}
          className="soft-card rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
              {labels.todaysSales}
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 ring-1 ring-amber-500/20">
              <CalendarCheck2 className="size-[18px]" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-[-0.03em] text-zinc-900 tabular-nums sm:text-3xl">
            <AnimatedCounter
              value={data.todaySales}
              currencySymbol={currency}
              splitCurrencyPrefix
              prefixClassName="text-xl font-medium text-zinc-400 sm:text-2xl"
            />
          </p>
        </motion.div>

        {/* Total Bills */}
        <motion.div
          {...cardMotion(3)}
          className="soft-card rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
              {labels.totalBills}
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-1 ring-slate-500/15">
              <Receipt className="size-[18px]" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-[-0.03em] text-zinc-900 tabular-nums sm:text-3xl">
            {data.totalBills}
          </p>
        </motion.div>

        {/* Customers & Products */}
        <motion.div
          {...cardMotion(4)}
          className="soft-card soft-card-interactive rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
              {labels.customersAndProducts}
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600 ring-1 ring-teal-500/20">
              <Users className="size-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base font-semibold text-zinc-700 sm:text-[17px]">
            <Link
              href="/customers"
              className="rounded-lg transition-colors hover:text-[#0F4C3A]"
            >
              <span className="font-bold tracking-[-0.02em] text-zinc-900 tabular-nums">
                {data.totalCustomers}
              </span>{" "}
              <span className="text-sm font-medium text-zinc-500">
                {labels.totalCustomers}
              </span>
            </Link>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <Link
              href="/products"
              className="rounded-lg transition-colors hover:text-[#0F4C3A]"
            >
              <span className="font-bold tracking-[-0.02em] text-zinc-900 tabular-nums">
                {data.totalProducts}
              </span>{" "}
              <span className="text-sm font-medium text-zinc-500">
                {labels.totalProducts}
              </span>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Auth-Matched 2-Column Main Stage */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left (5 cols): Deep Forest Signature Card (Mirrors /login Left Panel) */}
        <motion.div
          {...cardMotion(5)}
          className="soft-forest-card flex flex-col justify-between gap-6 rounded-[28px] p-6 text-white sm:p-7 lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5">
                <span
                  className="size-2.5 rounded-full bg-[#10B981] shadow-[0_0_0_3px_rgba(16,185,129,0.25)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold tracking-[0.2em] text-white uppercase">
                  {labels.appName}
                </span>
              </div>

              <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-emerald-100 ring-1 ring-white/15 tabular-nums">
                {labels.setupDoneLabel}
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-[26px]">
                {labels.readyHeadline}
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100/85">
                {labels.readySubtitle}
              </p>
            </div>
          </div>

          {/* Layered Floating White Inner Card (matches AuthPortal showcase motif) */}
          <div className="relative pt-3">
            <div
              aria-hidden="true"
              className="absolute inset-x-4 top-0 h-full rounded-[22px] bg-white/10 ring-1 ring-white/10"
            />

            <div className="relative rounded-[22px] bg-white p-5 text-zinc-900 shadow-[0_20px_40px_-16px_rgba(4,24,18,0.45)] ring-1 ring-white/80">
              <div className="soft-track mb-4 h-1.5 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="space-y-2">
                {setupSteps.map((step) => (
                  <Link
                    key={step.key}
                    href={step.href}
                    className={cn(
                      "group flex min-h-13 items-start gap-3 rounded-2xl p-3 transition-all active:scale-[0.985]",
                      step.done ? "bg-emerald-50/75" : "hover:bg-slate-50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                        step.done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-emerald-200 bg-white text-transparent group-hover:border-[#0F4C3A]"
                      )}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          step.done
                            ? "text-[#0F4C3A] line-through decoration-emerald-500/50"
                            : "text-zinc-900"
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-zinc-500">
                        {step.desc}
                      </p>
                    </div>

                    <ChevronRight className="mt-1 size-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F4C3A]" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right (7 cols): Soft Recent Bills Card */}
        <motion.div
          {...cardMotion(6)}
          className="soft-card flex flex-col rounded-[28px] p-6 sm:p-7 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                {labels.recentBills}
              </h2>
              <Link
                href="/bills"
                className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-[#0F4C3A] transition-colors hover:bg-emerald-50 active:scale-[0.97]"
              >
                <span>{labels.viewAllBills}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {/* Soft Recessed Pill Filter (mirrors /login Sign In / Register toggle) */}
            <div
              className="soft-track inline-grid grid-cols-2 rounded-full p-1"
              role="tablist"
              aria-label="Filter recent bills"
            >
              {(["all", "today"] as const).map((filter) => {
                const active = billFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setBillFilter(filter)}
                    className={cn(
                      "relative min-h-9 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 active:scale-[0.97]",
                      active
                        ? "text-white"
                        : "text-zinc-600 hover:text-zinc-900"
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="recent-bills-filter-pill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-[#0F4C3A] shadow-[0_4px_12px_-4px_rgba(15,76,58,0.45)]"
                      />
                    ) : null}
                    <span className="relative z-10">
                      {filter === "all" ? labels.filterAll : labels.filterToday}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {filteredBills.length === 0 ? (
              <motion.div
                key={`empty-${billFilter}`}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex flex-1 flex-col items-center justify-center rounded-[22px] bg-slate-50/75 px-6 py-12 text-center ring-1 ring-slate-900/[0.03]"
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-50 text-[#0F4C3A] ring-1 ring-emerald-500/15">
                  <Receipt className="size-6" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-900">
                  {billFilter === "today"
                    ? labels.noBillsToday
                    : labels.noBillsYet}
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-zinc-500">
                  {billFilter === "today"
                    ? labels.noBillsTodayDescription
                    : labels.noBillsDescription}
                </p>

                <Link
                  href="/billing/new"
                  className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-emerald-50 px-6 text-sm font-semibold text-[#0F4C3A] ring-1 ring-emerald-500/15 transition-all hover:bg-emerald-100 active:scale-[0.97]"
                >
                  <span>{labels.createFirstBill}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key={`list-${billFilter}`}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 space-y-1.5"
              >
                {filteredBills.map((bill) => (
                  <Link
                    key={bill.id}
                    href="/bills"
                    className="group flex min-h-15 items-center justify-between gap-3 rounded-2xl px-3 py-3 transition-all hover:bg-slate-50 active:scale-[0.99] sm:px-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-[#0F4C3A] ring-1 ring-emerald-500/15 tabular-nums transition-colors group-hover:bg-emerald-100">
                        #{bill.bill_number}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {bill.customer_name_snapshot}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {formatBillDate(bill.created_at, locale)}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 font-mono text-sm font-bold tracking-[-0.02em] text-emerald-600 tabular-nums sm:text-base">
                      {formatCurrency(bill.total_amount, currency)}
                    </p>
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
