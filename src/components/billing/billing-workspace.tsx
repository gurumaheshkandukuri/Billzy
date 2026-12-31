"use client";

import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Loader2,
  Minus,
  Plus,
  Receipt,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import {
  AnimatedCounter,
  PageTransition,
  SNAPPY_SPRING,
} from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { createBillAction } from "@/lib/actions/billing";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { createBillSchema } from "@/lib/validators";
import type { Bill, BillItem, Business, Customer, Product } from "@/types/database";
import { BillCreatedDialog } from "./bill-created-dialog";

interface BillingLineItem {
  key: string;
  product_id: string | null;
  product_name_snapshot: string;
  quantity: number;
  unit_price: number;
}

interface BillingWorkspaceProps {
  business: Business;
  initialProducts: Product[];
  initialCustomers: Customer[];
}

export function BillingWorkspace({
  business,
  initialProducts,
  initialCustomers,
}: BillingWorkspaceProps) {
  const t = useTranslations("billing");
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const currencySymbol = business.currency_symbol || "₹";

  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [customerMode, setCustomerMode] = useState<"existing" | "new">(
    initialCustomers.length > 0 ? "existing" : "new"
  );
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [saveCustomerToDirectory, setSaveCustomerToDirectory] = useState(true);

  const [productSearch, setProductSearch] = useState("");
  const [lineItems, setLineItems] = useState<BillingLineItem[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [createdBill, setCreatedBill] = useState<Bill | null>(null);
  const [createdItems, setCreatedItems] = useState<BillItem[]>([]);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const hasCustomerReady =
    customerMode === "existing"
      ? Boolean(selectedCustomer)
      : Boolean(newCustomerName.trim() && newCustomerPhone.trim());
  const hasItemsReady = lineItems.length > 0;
  const isReadyToSave = hasCustomerReady && hasItemsReady;

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers.slice(0, 6);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.phone.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [customers, customerSearch]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return initialProducts.slice(0, 8);
    return initialProducts
      .filter((p) => p.name.toLowerCase().includes(query))
      .slice(0, 10);
  }, [initialProducts, productSearch]);

  const totalAmount = useMemo(() => {
    return Number(
      lineItems
        .reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
        .toFixed(2)
    );
  }, [lineItems]);

  function handleAddProduct(product: Product) {
    setFormError(null);
    setLineItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product_id === product.id
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Number((item.quantity + 1).toFixed(2)) }
            : item
        );
      }
      return [
        ...prev,
        {
          key: `${product.id}-${Date.now()}`,
          product_id: product.id,
          product_name_snapshot: product.name,
          quantity: 1,
          unit_price: product.price,
        },
      ];
    });
  }

  function handleQuantityChange(key: string, nextQty: number) {
    if (!Number.isFinite(nextQty) || nextQty <= 0) return;
    setLineItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: nextQty } : item
      )
    );
  }

  function handlePriceChange(key: string, nextPrice: number) {
    if (!Number.isFinite(nextPrice) || nextPrice < 0) return;
    setLineItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, unit_price: nextPrice } : item
      )
    );
  }

  function handleRemoveItem(key: string) {
    setLineItems((prev) => prev.filter((item) => item.key !== key));
  }

  function handleResetForm() {
    setSuccessDialogOpen(false);
    setCreatedBill(null);
    setCreatedItems([]);
    setSelectedCustomer(null);
    setCustomerSearch("");
    setNewCustomerName("");
    setNewCustomerPhone("");
    setProductSearch("");
    setLineItems([]);
    setFormError(null);
  }

  function handleGenerateBill() {
    setFormError(null);

    const customerId =
      customerMode === "existing" ? selectedCustomer?.id ?? null : null;
    const customerName =
      customerMode === "existing"
        ? selectedCustomer?.name ?? ""
        : newCustomerName;
    const customerPhone =
      customerMode === "existing"
        ? selectedCustomer?.phone ?? ""
        : newCustomerPhone;

    if (!customerName.trim() || !customerPhone.trim()) {
      const msg = t("selectOrEnterCustomerError");
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (lineItems.length === 0) {
      const msg = t("addAtLeastOneItemError");
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const payload = {
      customer_id: customerId,
      customer_name_snapshot: customerName,
      customer_phone_snapshot: customerPhone,
      save_customer: customerMode === "new" ? saveCustomerToDirectory : false,
      items: lineItems.map((item) => ({
        product_id: item.product_id,
        product_name_snapshot: item.product_name_snapshot,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    };

    const parsed = createBillSchema.safeParse(payload);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid bill data";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    startTransition(async () => {
      const result = await createBillAction(payload);
      if (result.error || !result.bill || !result.items) {
        const msg = result.error ?? "Failed to create bill";
        setFormError(msg);
        toast.error(msg);
        return;
      }

      if (result.savedCustomer) {
        const addedCustomer = result.savedCustomer;
        setCustomers((prev) =>
          [...prev, addedCustomer].sort((a, b) => a.name.localeCompare(b.name))
        );
      }

      setCreatedBill(result.bill);
      setCreatedItems(result.items);
      setSuccessDialogOpen(true);
      toast.success(
        t("billCreatedSuccess", { billNumber: result.bill.bill_number })
      );
      router.refresh();
    });
  }

  return (
    <PageTransition className="space-y-6 pb-28 md:pb-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            {t("title")}
          </h1>
          <p className="text-sm text-slate-600">{t("subtitle")}</p>
        </div>

        {/* Clean 3-Step Journey Progress Stepper */}
        <div
          className="soft-card inline-flex w-fit max-w-full flex-nowrap items-center gap-1.5 rounded-full px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider sm:gap-2 sm:px-4 sm:text-[11px]"
          aria-label="Billing progress"
        >
          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[10px] font-bold sm:text-[11px]",
                hasCustomerReady
                  ? "bg-[#059669] text-white"
                  : "border border-slate-300 text-[#111827]"
              )}
            >
              {hasCustomerReady ? <Check className="size-3" /> : "1"}
            </span>
            <span
              className={cn(
                hasCustomerReady ? "text-[#059669]" : "text-[#111827]"
              )}
            >
              Customer
            </span>
          </div>

          <span className="h-px w-2.5 shrink-0 bg-slate-200 sm:w-4" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[10px] font-bold sm:text-[11px]",
                hasItemsReady
                  ? "bg-[#059669] text-white"
                  : "border border-slate-300 text-slate-500"
              )}
            >
              {hasItemsReady ? <Check className="size-3" /> : "2"}
            </span>
            <span
              className={cn(
                hasItemsReady
                  ? "text-[#059669]"
                  : hasCustomerReady
                    ? "text-[#111827]"
                    : "text-slate-500"
              )}
            >
              Items
            </span>
          </div>

          <span className="h-px w-2.5 shrink-0 bg-slate-200 sm:w-4" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[10px] font-bold sm:text-[11px]",
                isReadyToSave
                  ? "bg-[#0F4C3A] text-white"
                  : "border border-slate-300 text-slate-500"
              )}
            >
              3
            </span>
            <span
              className={cn(
                isReadyToSave ? "text-[#0F4C3A]" : "text-slate-500"
              )}
            >
              Total<span className="hidden sm:inline"> &amp; Save</span>
            </span>
          </div>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-[#DC2626]"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Customer Selection */}
          <Card className="soft-card rounded-[24px] border-0">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-bold text-[#111827]">
                  {t("selectCustomer")}
                </CardTitle>
                <div className="soft-track grid w-full grid-cols-2 rounded-full p-1 sm:inline-flex sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setCustomerMode("existing")}
                    className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-[0.97] sm:min-h-8 sm:px-3 sm:text-xs ${
                      customerMode === "existing"
                        ? "bg-[#0F4C3A] text-white shadow-[0_4px_12px_-4px_rgba(15,76,58,0.4)]"
                        : "text-slate-600 hover:text-[#111827]"
                    }`}
                  >
                    <UserCheck className="hidden size-3.5 shrink-0 sm:inline" />
                    {t("useExistingCustomer")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerMode("new");
                      setSelectedCustomer(null);
                    }}
                    className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-[0.97] sm:min-h-8 sm:px-3 sm:text-xs ${
                      customerMode === "new"
                        ? "bg-[#0F4C3A] text-white shadow-[0_4px_12px_-4px_rgba(15,76,58,0.4)]"
                        : "text-slate-600 hover:text-[#111827]"
                    }`}
                  >
                    <UserPlus className="hidden size-3.5 shrink-0 sm:inline" />
                    {t("quickAddCustomer")}
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {customerMode === "existing" ? (
                selectedCustomer ? (
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50/80 p-3.5 ring-1 ring-emerald-500/20">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#111827]">
                        {selectedCustomer.name}
                      </p>
                      <p className="font-mono text-xs text-slate-600 tabular-nums">
                        {selectedCustomer.phone}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full bg-white active:scale-[0.97]"
                      onClick={() => setSelectedCustomer(null)}
                    >
                      {t("changeCustomer")}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder={t("searchCustomersPlaceholder")}
                        className="soft-pill-input h-11 pr-4 pl-10 text-sm"
                      />
                    </div>
                    {filteredCustomers.length === 0 ? (
                      <p className="py-2 text-xs text-slate-500">
                        {t("noCustomersFound")}
                      </p>
                    ) : (
                      <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
                        {filteredCustomers.map((customer) => (
                          <button
                            key={customer.id}
                            type="button"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setFormError(null);
                            }}
                            className="flex min-h-11 w-full items-center justify-between rounded-2xl bg-slate-50/80 px-3.5 py-2.5 text-left text-sm transition-all hover:bg-emerald-50/70 hover:ring-1 hover:ring-emerald-500/20 active:scale-[0.985]"
                          >
                            <span className="truncate font-semibold text-[#111827]">
                              {customer.name}
                            </span>
                            <span className="ml-2 shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                              {customer.phone}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="quick-customer-name">
                      {t("customerName")}
                    </Label>
                    <Input
                      id="quick-customer-name"
                      type="text"
                      placeholder={t("customerNamePlaceholder")}
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="quick-customer-phone">
                      {t("mobileNumber")}
                    </Label>
                    <Input
                      id="quick-customer-phone"
                      type="tel"
                      placeholder={t("mobileNumberPlaceholder")}
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
                    />
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={saveCustomerToDirectory}
                      onChange={(e) =>
                        setSaveCustomerToDirectory(e.target.checked)
                      }
                      className="size-4 rounded border-[#E4E4E0] accent-[#0F4C3A]"
                    />
                    <span>{t("saveCustomerToDirectory")}</span>
                  </label>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Picker */}
          <Card className="soft-card rounded-[24px] border-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold text-[#111827]">
                {t("addProduct")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {initialProducts.length === 0 ? (
                <p className="text-sm text-slate-600">{t("emptyCatalog")}</p>
              ) : (
                <>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <Input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder={t("searchProductsPlaceholder")}
                      className="soft-pill-input h-11 pr-4 pl-10 text-sm"
                    />
                  </div>
                  {filteredProducts.length === 0 ? (
                    <p className="py-2 text-xs text-slate-500">
                      {t("noProductsFound")}
                    </p>
                  ) : (
                    <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2 lg:grid-cols-1">
                      {filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleAddProduct(product)}
                          className="flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-slate-50/80 px-3.5 py-2.5 text-left text-sm transition-all hover:bg-emerald-50/70 hover:ring-1 hover:ring-emerald-500/20 active:scale-[0.985]"
                        >
                          <span className="truncate font-semibold text-[#111827]">
                            {product.name}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#0F4C3A] ring-1 ring-slate-900/[0.05] tabular-nums">
                            {formatCurrency(product.price, currencySymbol)}
                            <Plus className="size-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Line Items & Total */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="soft-card rounded-[28px] border-0">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-base font-bold text-[#111827]">
                {t("itemsTitle")}
              </CardTitle>
              <Badge
                variant="secondary"
                className="rounded-full border-0 bg-emerald-50 px-3 py-0.5 font-mono text-[#0F4C3A] ring-1 ring-emerald-500/15 tabular-nums"
              >
                {lineItems.length}
              </Badge>
            </CardHeader>
            <CardContent>
              {lineItems.length === 0 ? (
                <EmptyState icon={Receipt} title={t("emptyItems")} className="bg-slate-50/75 shadow-none" />
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-[20px] bg-white/80 ring-1 ring-slate-900/[0.05] md:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                          <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                            {t("addProduct")}
                          </TableHead>
                          <TableHead className="w-[148px] font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                            {t("quantity")}
                          </TableHead>
                          <TableHead className="w-[120px] font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                            {t("unitPrice")}
                          </TableHead>
                          <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                            {t("lineTotal")}
                          </TableHead>
                          <TableHead className="w-[48px]" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <AnimatePresence initial={false}>
                          {lineItems.map((item) => {
                            const lineTotal = item.quantity * item.unit_price;
                            return (
                              <motion.tr
                                key={item.key}
                                initial={
                                  prefersReduced
                                    ? false
                                    : { opacity: 0, y: -4 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                  prefersReduced
                                    ? undefined
                                    : { opacity: 0, x: -8 }
                                }
                                transition={SNAPPY_SPRING}
                                className="border-b border-slate-100 transition-colors hover:bg-slate-50/80"
                              >
                                <TableCell className="font-medium text-[#111827]">
                                  {item.product_name_snapshot}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.key,
                                          Number((item.quantity - 1).toFixed(2))
                                        )
                                      }
                                      disabled={item.quantity <= 1}
                                      aria-label={`Decrease ${item.product_name_snapshot}`}
                                      className="inline-flex size-8 items-center justify-center rounded-full bg-white text-[#111827] shadow-xs ring-1 ring-slate-900/10 transition-all hover:bg-slate-50 active:scale-[0.92] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                      <Minus className="size-3.5" />
                                    </button>
                                    <Input
                                      type="number"
                                      inputMode="decimal"
                                      min="0.01"
                                      step="any"
                                      value={item.quantity}
                                      onChange={(e) =>
                                        handleQuantityChange(
                                          item.key,
                                          parseFloat(e.target.value)
                                        )
                                      }
                                      className="h-8 w-14 rounded-full bg-slate-50 px-1.5 text-center font-mono text-xs tabular-nums"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.key,
                                          item.quantity + 1
                                        )
                                      }
                                      aria-label={`Increase ${item.product_name_snapshot}`}
                                      className="inline-flex size-8 items-center justify-center rounded-full bg-white text-[#111827] shadow-xs ring-1 ring-slate-900/10 transition-all hover:bg-slate-50 active:scale-[0.92]"
                                    >
                                      <Plus className="size-3.5" />
                                    </button>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    inputMode="decimal"
                                    min="0"
                                    step="0.01"
                                    value={item.unit_price}
                                    onChange={(e) =>
                                      handlePriceChange(
                                        item.key,
                                        parseFloat(e.target.value)
                                      )
                                    }
                                    className="h-8 w-24 rounded-full bg-slate-50 px-2.5 text-right font-mono text-xs tabular-nums"
                                  />
                                </TableCell>
                                <TableCell className="text-right font-mono font-semibold text-[#059669] tabular-nums">
                                  {formatCurrency(lineTotal, currencySymbol)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => handleRemoveItem(item.key)}
                                    aria-label={t("removeItem")}
                                    className="rounded-full text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                </TableCell>
                              </motion.tr>
                            );
                          })}
                        </AnimatePresence>
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="space-y-2.5 md:hidden">
                    <AnimatePresence initial={false}>
                      {lineItems.map((item) => {
                        const lineTotal = item.quantity * item.unit_price;
                        return (
                          <motion.div
                            key={item.key}
                            initial={
                              prefersReduced
                                ? false
                                : { opacity: 0, y: 4 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              prefersReduced
                                ? undefined
                                : { opacity: 0, height: 0 }
                            }
                            transition={SNAPPY_SPRING}
                            className="space-y-3 rounded-2xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/[0.04]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-[#111827]">
                                {item.product_name_snapshot}
                              </p>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => handleRemoveItem(item.key)}
                                aria-label={t("removeItem")}
                                className="rounded-full text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs text-[#52525B]">
                                  {t("quantity")}
                                </Label>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.key,
                                        Number((item.quantity - 1).toFixed(2))
                                      )
                                    }
                                    disabled={item.quantity <= 1}
                                    aria-label={`Decrease ${item.product_name_snapshot}`}
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111827] shadow-xs ring-1 ring-slate-900/10 active:scale-[0.92] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    <Minus className="size-3.5" />
                                  </button>
                                  <Input
                                    type="number"
                                    inputMode="decimal"
                                    min="0.01"
                                    step="any"
                                    value={item.quantity}
                                    onChange={(e) =>
                                      handleQuantityChange(
                                        item.key,
                                        parseFloat(e.target.value)
                                      )
                                    }
                                    className="h-9 min-w-0 rounded-full bg-white px-1.5 text-center font-mono text-xs tabular-nums"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.key,
                                        Number((item.quantity + 1).toFixed(2))
                                      )
                                    }
                                    aria-label={`Increase ${item.product_name_snapshot}`}
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111827] shadow-xs ring-1 ring-slate-900/10 active:scale-[0.92]"
                                  >
                                    <Plus className="size-3.5" />
                                  </button>
                                </div>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs text-[#52525B]">
                                  {t("unitPrice")}
                                </Label>
                                <Input
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="0.01"
                                  value={item.unit_price}
                                  onChange={(e) =>
                                    handlePriceChange(
                                      item.key,
                                      parseFloat(e.target.value)
                                    )
                                  }
                                  className="h-9 rounded-full bg-white px-3 text-right font-mono text-xs tabular-nums"
                                />
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-1 text-sm">
                              <span className="text-[#52525B]">
                                {t("lineTotal")}
                              </span>
                              <span className="font-mono font-bold text-[#059669] tabular-nums">
                                {formatCurrency(lineTotal, currencySymbol)}
                              </span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Final Amount & Generate Action */}
          <div className="sticky bottom-[76px] z-20 rounded-[24px] bg-white px-4 py-3.5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06),0_18px_40px_-14px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/[0.06] sm:p-5 md:static md:shadow-[0_0_0_1px_rgba(15,23,42,0.04),0_2px_6px_-2px_rgba(15,23,42,0.04),0_18px_40px_-16px_rgba(15,23,42,0.09)]">
            <div className="flex flex-row items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-[11px]">
                  {t("finalAmount")}
                </p>
                <p className="font-mono text-xl font-bold tracking-[-0.03em] text-[#059669] tabular-nums sm:text-3xl">
                  <AnimatedCounter
                    value={totalAmount}
                    currencySymbol={currencySymbol}
                    splitCurrencyPrefix
                    prefixClassName="text-base font-medium text-emerald-500/70 sm:text-xl"
                  />
                </p>
              </div>
              <Button
                type="button"
                size="lg"
                onClick={handleGenerateBill}
                disabled={isPending || lineItems.length === 0}
                className="min-h-11 shrink-0 rounded-full bg-[#0F4C3A] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97] sm:min-h-12 sm:px-7"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t("generatingBill")}
                  </>
                ) : (
                  t("generateBill")
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <BillCreatedDialog
        open={successDialogOpen}
        onOpenChange={setSuccessDialogOpen}
        business={business}
        bill={createdBill}
        items={createdItems}
        onCreateAnother={handleResetForm}
      />
    </PageTransition>
  );
}
