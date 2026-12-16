"use client";

import { useMemo, useState, useTransition } from "react";
import {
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
    <div className="space-y-6 pb-24 md:pb-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Customer Selection */}
          <Card className="border-border bg-card">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">
                  {t("selectCustomer")}
                </CardTitle>
                <div className="inline-flex rounded-md border border-border bg-muted p-0.5">
                  <button
                    type="button"
                    onClick={() => setCustomerMode("existing")}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      customerMode === "existing"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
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
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      customerMode === "new"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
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
                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {selectedCustomer.name}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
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
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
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
                      <p className="py-2 text-xs text-muted-foreground">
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
                            className="flex w-full items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                          >
                            <span className="truncate font-medium text-foreground">
                              {customer.name}
                            </span>
                            <span className="ml-2 shrink-0 font-mono text-xs text-muted-foreground">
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
                  <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={saveCustomerToDirectory}
                      onChange={(e) =>
                        setSaveCustomerToDirectory(e.target.checked)
                      }
                      className="size-4 rounded border-border accent-primary"
                    />
                    <span>{t("saveCustomerToDirectory")}</span>
                  </label>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Picker */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">{t("addProduct")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {initialProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("emptyCatalog")}
                </p>
              ) : (
                <>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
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
                    <p className="py-2 text-xs text-muted-foreground">
                      {t("noProductsFound")}
                    </p>
                  ) : (
                    <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-1">
                      {filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleAddProduct(product)}
                          className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                        >
                          <span className="truncate font-medium text-foreground">
                            {product.name}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                            {formatCurrency(product.price, currencySymbol)}
                            <Plus className="size-3.5 text-foreground" />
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
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-base">{t("itemsTitle")}</CardTitle>
              <Badge variant="secondary" className="font-mono">
                {lineItems.length}
              </Badge>
            </CardHeader>
            <CardContent>
              {lineItems.length === 0 ? (
                <EmptyState icon={Receipt} title={t("emptyItems")} />
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-md border border-border md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("addProduct")}</TableHead>
                          <TableHead className="w-[140px]">
                            {t("quantity")}
                          </TableHead>
                          <TableHead className="w-[120px]">
                            {t("unitPrice")}
                          </TableHead>
                          <TableHead className="text-right">
                            {t("lineTotal")}
                          </TableHead>
                          <TableHead className="w-[48px]" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineItems.map((item) => {
                          const lineTotal = item.quantity * item.unit_price;
                          return (
                            <TableRow key={item.key}>
                              <TableCell className="font-medium text-foreground">
                                {item.product_name_snapshot}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-xs"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.key,
                                        Math.max(1, item.quantity - 1)
                                      )
                                    }
                                    aria-label={`Decrease ${item.product_name_snapshot}`}
                                  >
                                    <Minus className="size-3" />
                                  </Button>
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
                                    className="h-7 w-14 px-1.5 text-center font-mono text-xs"
                                  />
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-xs"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.key,
                                        item.quantity + 1
                                      )
                                    }
                                    aria-label={`Increase ${item.product_name_snapshot}`}
                                  >
                                    <Plus className="size-3" />
                                  </Button>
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
                                  className="h-7 w-24 px-2 text-right font-mono text-xs"
                                />
                              </TableCell>
                              <TableCell className="text-right font-mono font-medium tabular-nums">
                                {formatCurrency(lineTotal, currencySymbol)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  onClick={() => handleRemoveItem(item.key)}
                                  aria-label={t("removeItem")}
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="space-y-3 md:hidden">
                    {lineItems.map((item) => {
                      const lineTotal = item.quantity * item.unit_price;
                      return (
                        <div
                          key={item.key}
                          className="space-y-3 rounded-md border border-border bg-background p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-foreground">
                              {item.product_name_snapshot}
                            </p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => handleRemoveItem(item.key)}
                              aria-label={t("removeItem")}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs text-muted-foreground">
                                {t("quantity")}
                              </Label>
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon-xs"
                                  onClick={() =>
                                    handleQuantityChange(
                                      item.key,
                                      Math.max(1, item.quantity - 1)
                                    )
                                  }
                                >
                                  <Minus className="size-3" />
                                </Button>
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
                                  className="h-7 px-1.5 text-center font-mono text-xs"
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon-xs"
                                  onClick={() =>
                                    handleQuantityChange(
                                      item.key,
                                      item.quantity + 1
                                    )
                                  }
                                >
                                  <Plus className="size-3" />
                                </Button>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs text-muted-foreground">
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
                                className="h-7 text-right font-mono text-xs"
                              />
                            </div>
                          </div>
                          <div className="flex items-center justify-between border-t border-border pt-2 text-sm">
                            <span className="text-muted-foreground">
                              {t("lineTotal")}
                            </span>
                            <span className="font-mono font-semibold tabular-nums">
                              {formatCurrency(lineTotal, currencySymbol)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Final Amount & Generate Action */}
          <div className="sticky bottom-16 z-10 rounded-lg border border-border bg-card p-4 shadow-sm md:static">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("finalAmount")}
                </p>
                <p className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {formatCurrency(totalAmount, currencySymbol)}
                </p>
              </div>
              <Button
                type="button"
                size="lg"
                onClick={handleGenerateBill}
                disabled={isPending || lineItems.length === 0}
                className="w-full sm:w-auto"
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
    </div>
  );
}
