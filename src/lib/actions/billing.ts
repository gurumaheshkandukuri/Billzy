"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createBillSchema, customerSchema } from "@/lib/validators";
import type { Bill, BillItem, Business, Customer, Product } from "@/types/database";

export interface BillingInitialData {
  business: Business | null;
  products: Product[];
  customers: Customer[];
  error?: string;
}

export interface CreateBillActionResult {
  success?: boolean;
  bill?: Bill;
  items?: BillItem[];
  savedCustomer?: Customer | null;
  error?: string;
}

export async function getBillingInitialDataAction(): Promise<BillingInitialData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      business: null,
      products: [],
      customers: [],
      error: "Authentication required",
    };
  }

  const [businessRes, productsRes, customersRes] = await Promise.all([
    supabase
      .from("businesses")
      .select("id, business_name, phone, address, currency_symbol, created_at")
      .eq("id", user.id)
      .single(),
    supabase
      .from("products")
      .select("id, business_id, name, price, created_at")
      .order("name", { ascending: true }),
    supabase
      .from("customers")
      .select("id, business_id, name, phone, created_at")
      .order("name", { ascending: true }),
  ]);

  if (businessRes.error) {
    return {
      business: null,
      products: [],
      customers: [],
      error: businessRes.error.message,
    };
  }

  if (productsRes.error) {
    return {
      business: businessRes.data,
      products: [],
      customers: [],
      error: productsRes.error.message,
    };
  }

  if (customersRes.error) {
    return {
      business: businessRes.data,
      products: (productsRes.data ?? []).map((p) => ({
        ...p,
        price: Number(p.price),
      })),
      customers: [],
      error: customersRes.error.message,
    };
  }

  return {
    business: businessRes.data,
    products: (productsRes.data ?? []).map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    customers: customersRes.data ?? [],
  };
}

export async function createBillAction(
  payload: unknown
): Promise<CreateBillActionResult> {
  const parsed = createBillSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid bill data",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Authentication required" };
  }

  let resolvedCustomerId = parsed.data.customer_id;
  let savedCustomer: Customer | null = null;

  const shouldSaveCustomer =
    typeof payload === "object" &&
    payload !== null &&
    "save_customer" in payload &&
    (payload as { save_customer?: unknown }).save_customer === true;

  if (!resolvedCustomerId && shouldSaveCustomer) {
    const validCustomer = customerSchema.safeParse({
      name: parsed.data.customer_name_snapshot,
      phone: parsed.data.customer_phone_snapshot,
    });

    if (validCustomer.success) {
      const { data: newCustomer, error: customerError } = await supabase
        .from("customers")
        .insert({
          business_id: user.id,
          name: validCustomer.data.name,
          phone: validCustomer.data.phone,
        })
        .select("id, business_id, name, phone, created_at")
        .single();

      if (customerError) {
        return { error: customerError.message };
      }

      resolvedCustomerId = newCustomer.id;
      savedCustomer = newCustomer;
    }
  }

  const computedItems = parsed.data.items.map((item) => {
    const lineTotal = Number((item.quantity * item.unit_price).toFixed(2));
    return {
      product_id: item.product_id,
      product_name_snapshot: item.product_name_snapshot,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: lineTotal,
    };
  });

  const totalAmount = Number(
    computedItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2)
  );

  const { data: insertedBill, error: billError } = await supabase
    .from("bills")
    .insert({
      business_id: user.id,
      customer_id: resolvedCustomerId,
      customer_name_snapshot: parsed.data.customer_name_snapshot,
      customer_phone_snapshot: parsed.data.customer_phone_snapshot,
      total_amount: totalAmount,
    })
    .select(
      "id, bill_number, business_id, customer_id, customer_name_snapshot, customer_phone_snapshot, total_amount, created_at"
    )
    .single();

  if (billError || !insertedBill) {
    return { error: billError?.message ?? "Failed to create bill" };
  }

  const billItemsPayload = computedItems.map((item) => ({
    bill_id: insertedBill.id,
    ...item,
  }));

  const { data: insertedItems, error: itemsError } = await supabase
    .from("bill_items")
    .insert(billItemsPayload)
    .select(
      "id, bill_id, product_id, product_name_snapshot, quantity, unit_price, line_total"
    );

  if (itemsError || !insertedItems) {
    // Clean up orphaned bill header so partial bills never exist
    await supabase.from("bills").delete().eq("id", insertedBill.id);
    return { error: itemsError?.message ?? "Failed to save bill items" };
  }

  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/bills", "page");
  revalidatePath("/[locale]/customers", "page");

  return {
    success: true,
    bill: {
      ...insertedBill,
      total_amount: Number(insertedBill.total_amount),
    },
    items: insertedItems.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
    })),
    savedCustomer,
  };
}
