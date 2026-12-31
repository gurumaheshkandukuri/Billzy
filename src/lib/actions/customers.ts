"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { customerSchema } from "@/lib/validators";
import type { Bill, Customer } from "@/types/database";

export type CustomerMutationResult =
  | { success: true; customer: Customer }
  | { success: false; error: string };

export type CustomerBillsResult =
  | { success: true; bills: Bill[] }
  | { success: false; error: string; bills: Bill[] };

/**
 * Fetches all customers for the authenticated business ordered by newest first.
 */
export async function getCustomersAction(): Promise<Customer[]> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  const { data, error } = await supabase
    .from("customers")
    .select("id, business_id, name, phone, created_at")
    .eq("business_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as Customer[];
}

/**
 * Creates a new customer record for the authenticated business.
 */
export async function createCustomerAction(
  formData: unknown
): Promise<CustomerMutationResult> {
  const parsed = customerSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid customer details",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "You must be signed in to add customers." };
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      business_id: user.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
    })
    .select("id, business_id, name, phone, created_at")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Failed to create customer.",
    };
  }

  revalidatePath("/[locale]/customers", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/billing/new", "page");
  return { success: true, customer: data as Customer };
}

/**
 * Updates an existing customer's name and phone number.
 */
export async function updateCustomerAction(
  customerId: string,
  formData: unknown
): Promise<CustomerMutationResult> {
  if (!customerId) {
    return { success: false, error: "Customer ID is required." };
  }

  const parsed = customerSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid customer details",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "You must be signed in to update customers.",
    };
  }

  const { data, error } = await supabase
    .from("customers")
    .update({
      name: parsed.data.name,
      phone: parsed.data.phone,
    })
    .eq("id", customerId)
    .eq("business_id", user.id)
    .select("id, business_id, name, phone, created_at")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Failed to update customer.",
    };
  }

  revalidatePath("/[locale]/customers", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/billing/new", "page");
  return { success: true, customer: data as Customer };
}

/**
 * Fetches past bills associated with a specific customer.
 */
export async function getCustomerBillsAction(
  customerId: string
): Promise<CustomerBillsResult> {
  if (!customerId) {
    return { success: false, error: "Customer ID is required.", bills: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "You must be signed in to view billing history.",
      bills: [],
    };
  }

  const { data, error } = await supabase
    .from("bills")
    .select(
      "id, bill_number, business_id, customer_id, customer_name_snapshot, customer_phone_snapshot, total_amount, created_at"
    )
    .eq("customer_id", customerId)
    .eq("business_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      success: false,
      error: error.message ?? "Failed to load customer bills.",
      bills: [],
    };
  }

  return {
    success: true,
    bills: (data ?? []).map((bill) => ({
      ...bill,
      total_amount: Number(bill.total_amount),
    })) as Bill[],
  };
}
