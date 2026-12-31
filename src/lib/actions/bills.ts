"use server";

import { createClient } from "@/lib/supabase/server";
import type { Bill, BillItem, Business } from "@/types/database";

export interface BillsHistoryResult {
  business: Business | null;
  bills: Bill[];
}

export type BillDetailsResult =
  | { success: true; bill: Bill; items: BillItem[] }
  | { success: false; error: string };

/**
 * Fetches the authenticated user's business profile and all past bills (newest first).
 */
export async function getBillsHistoryAction(): Promise<BillsHistoryResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { business: null, bills: [] };
  }

  const [businessRes, billsRes] = await Promise.all([
    supabase
      .from("businesses")
      .select("id, business_name, phone, address, currency_symbol, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("bills")
      .select(
        "id, bill_number, business_id, customer_id, customer_name_snapshot, customer_phone_snapshot, total_amount, created_at"
      )
      .eq("business_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return {
    business: (businessRes.data as Business | null) ?? null,
    bills: (billsRes.data ?? []).map((bill) => ({
      ...bill,
      total_amount: Number(bill.total_amount),
    })) as Bill[],
  };
}

/**
 * Fetches a single bill and its line items for the authenticated business.
 */
export async function getBillDetailsAction(
  billId: string
): Promise<BillDetailsResult> {
  if (!billId) {
    return { success: false, error: "Bill ID is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "You must be signed in to view bills." };
  }

  const { data: bill, error: billError } = await supabase
    .from("bills")
    .select(
      "id, bill_number, business_id, customer_id, customer_name_snapshot, customer_phone_snapshot, total_amount, created_at"
    )
    .eq("id", billId)
    .eq("business_id", user.id)
    .maybeSingle();

  if (billError || !bill) {
    return {
      success: false,
      error: billError?.message ?? "Bill not found.",
    };
  }

  const { data: items, error: itemsError } = await supabase
    .from("bill_items")
    .select(
      "id, bill_id, product_id, product_name_snapshot, quantity, unit_price, line_total"
    )
    .eq("bill_id", billId)
    .order("id", { ascending: true });

  if (itemsError) {
    return {
      success: false,
      error: itemsError.message ?? "Failed to load bill items.",
    };
  }

  return {
    success: true,
    bill: {
      ...bill,
      total_amount: Number(bill.total_amount),
    } as Bill,
    items: (items ?? []).map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
    })) as BillItem[],
  };
}
