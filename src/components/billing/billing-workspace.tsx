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
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
            {t("title")}
          </h1>
          <p className="text-sm text-[#9CA3AF]">{t("subtitle")}</p>
        </div>

        {/* Clean 3-Step Journey Progress Stepper */}
        <div
          className="inline-flex flex-wrap items-center gap-2 rounded-md border border-white/12 bg-[#061511] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider"
          aria-label="Billing progress"
        >
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded text-[11px] font-bold",
                hasCustomerReady
                  ? "bg-[#10B981] text-[#042F2E]"
                  : "border border-white/20 text-[#F4F4F5]"
              )}
            >
              {hasCustomerReady ? <Check className="size-3" /> : "1"}
            </span>
            <span
              className={cn(
                hasCustomerReady ? "text-[#10B981]" : "text-[#F4F4F5]"
              )}
            >
              Customer
            </span>
          </div>

          <span className="h-px w-4 bg-white/15" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded text-[11px] font-bold",
                hasItemsReady
                  ? "bg-[#10B981] text-[#042F2E]"
                  : "border border-white/15 text-[#9CA3AF]"
              )}
            >
              {hasItemsReady ? <Check className="size-3" /> : "2"}
            </span>
            <span
              className={cn(
                hasItemsReady
                  ? "text-[#10B981]"
                  : hasCustomerReady
                    ? "text-[#F4F4F5]"
                    : "text-[#9CA3AF]"
              )}
            >
              Items
            </span>
          </div>

          <span className="h-px w-4 bg-white/15" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded text-[11px] font-bold",
                isReadyToSave
                  ? "bg-[#F59E0B] text-[#042F2E]"
                  : "border border-white/15 text-[#9CA3AF]"
              )}
            >
              3
            </span>
            <span
              className={cn(
                isReadyToSave ? "text-[#F59E0B]" : "text-[#9CA3AF]"
              )}
            >
              Total &amp; Save
            </span>
          </div>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm font-medium text-[#EF4444]"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Customer Selection */}
          <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="font-mono text-xs font-bold uppercase tracking-wider text-[#F4F4F5]">
                  {t("selectCustomer")}
                </CardTitle>
                <div className="inline-flex rounded-md border border-white/12 bg-[#061511] p-0.5">
                  <button
                    type="button"
                    onClick={() => setCustomerMode("existing")}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      customerMode === "existing"
                        ? "bg-[#10B981] text-[#042F2E]"
                        : "text-[#9CA3AF] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <UserCheck className="size-3.5" />
                    {t("useExistingCustomer")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerMode("new");
                      setSelectedCustomer(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      customerMode === "new"
                        ? "bg-[#10B981] text-[#042F2E]"
                        : "text-[#9CA3AF] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <UserPlus className="size-3.5" />
                    {t("quickAddCustomer")}
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {customerMode === "existing" ? (
                selectedCustomer ? (
                  <div className="flex items-center justify-between gap-3 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#F4F4F5]">
                        {selectedCustomer.name}
                      </p>
                      <p className="font-mono text-xs text-[#9CA3AF] tabular-nums">
                        {selectedCustomer.phone}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCustomer(null)}
                    >
                      {t("changeCustomer")}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#9CA3AF]"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder={t("searchCustomersPlaceholder")}
                        className="pl-9"
                      />
                    </div>
                    {filteredCustomers.length === 0 ? (
                      <p className="py-2 text-xs text-[#9CA3AF]">
                        {t("noCustomersFound")}
                      </p>
                    ) : (
                      <div className="max-h-48 space-y-1.5 overflow-y-auto">
                        {filteredCustomers.map((customer) => (
                          <button
                            key={customer.id}
                            type="button"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setFormError(null);
                            }}
                            className="flex w-full items-center justify-between rounded-md border border-white/12 bg-[#061511] px-3 py-2 text-left text-sm transition-colors hover:border-white/25 hover:bg-white/[0.04]"
                          >
                            <span className="truncate font-semibold text-[#F4F4F5]">
                              {customer.name}
                            </span>
                            <span className="ml-2 shrink-0 font-mono text-xs text-[#9CA3AF] tabular-nums">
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
          <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
            <CardHeader className="pb-4">
              <CardTitle className="font-mono text-xs font-bold uppercase tracking-wider text-[#F4F4F5]">
                {t("addProduct")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {initialProducts.length === 0 ? (
                <p className="text-sm text-[#9CA3AF]">{t("emptyCatalog")}</p>
              ) : (
                <>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#9CA3AF]"
                      aria-hidden="true"
                    />
                    <Input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder={t("searchProductsPlaceholder")}
                      className="pl-9"
                    />
                  </div>
                  {filteredProducts.length === 0 ? (
                    <p className="py-2 text-xs text-[#9CA3AF]">
                      {t("noProductsFound")}
                    </p>
                  ) : (
                    <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-1">
                      {filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleAddProduct(product)}
                          className="flex items-center justify-between gap-3 rounded-md border border-white/12 bg-[#061511] px-3 py-2 text-left text-sm transition-colors hover:border-[#10B981]/50 hover:bg-white/[0.04]"
                        >
                          <span className="truncate font-semibold text-[#F4F4F5]">
                            {product.name}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-[#10B981] tabular-nums">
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
          <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="font-mono text-xs font-bold uppercase tracking-wider text-[#F4F4F5]">
                {t("itemsTitle")}
              </CardTitle>
              <Badge
                variant="secondary"
                className="border border-white/12 bg-[#061511] font-mono text-[#F59E0B] tabular-nums"
              >
                {lineItems.length}
              </Badge>
            </CardHeader>
            <CardContent>
              {lineItems.length === 0 ? (
                <EmptyState icon={Receipt} title={t("emptyItems")} />
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-lg border border-[#E4E4E0] md:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-zinc-200 bg-zinc-50/70 hover:bg-zinc-50/70">
                          <TableHead className="text-[#52525B]">
                            {t("addProduct")}
                          </TableHead>
                          <TableHead className="w-[140px] text-[#52525B]">
                            {t("quantity")}
                          </TableHead>
                          <TableHead className="w-[120px] text-[#52525B]">
                            {t("unitPrice")}
                          </TableHead>
                          <TableHead className="text-right text-[#52525B]">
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
                                className="border-b border-zinc-200 transition-colors hover:bg-zinc-50"
                              >
                                <TableCell className="font-medium text-[#111827]">
                                  {item.product_name_snapshot}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.key,
                                          Math.max(1, item.quantity - 1)
                                        )
                                      }
                                      aria-label={`Decrease ${item.product_name_snapshot}`}
                                      className="inline-flex size-7 items-center justify-center rounded-md border border-[#E4E4E0] bg-white text-[#111827] transition-colors hover:bg-zinc-50"
                                    >
                                      <Minus className="size-3" />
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
                                      className="h-7 w-14 px-1.5 text-center font-mono text-xs tabular-nums"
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
                                      className="inline-flex size-7 items-center justify-center rounded-md border border-[#E4E4E0] bg-white text-[#111827] transition-colors hover:bg-zinc-50"
                                    >
                                      <Plus className="size-3" />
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
                                    className="h-7 w-24 px-2 text-right font-mono text-xs tabular-nums"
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
                                    className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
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
                  <div className="divide-y divide-zinc-200 rounded-lg border border-[#E4E4E0] md:hidden">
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
                            className="space-y-3 p-3.5"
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
                                className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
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
                                        Math.max(1, item.quantity - 1)
                                      )
                                    }
                                    className="inline-flex size-8 items-center justify-center rounded-md border border-[#E4E4E0] bg-white text-[#111827]"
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
                                    className="h-8 px-1.5 text-center font-mono text-xs tabular-nums"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.key,
                                        item.quantity + 1
                                      )
                                    }
                                    className="inline-flex size-8 items-center justify-center rounded-md border border-[#E4E4E0] bg-white text-[#111827]"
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
                                  className="h-8 text-right font-mono text-xs tabular-nums"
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
          <div className="sticky bottom-16 z-20 rounded-lg border border-white/15 bg-[#0C251E] p-4 md:static">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  {t("finalAmount")}
                </p>
                <p className="font-mono text-2xl font-bold tracking-tight text-[#10B981] tabular-nums">
                  <AnimatedCounter
                    value={totalAmount}
                    currencySymbol={currencySymbol}
                  />
                </p>
              </div>
              <Button
                type="button"
                size="lg"
                onClick={handleGenerateBill}
                disabled={isPending || lineItems.length === 0}
                className="min-h-12 w-full bg-[#10B981] px-6 font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399] sm:w-auto"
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
