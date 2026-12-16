"use server";

import { createClient } from "@/lib/supabase/server";
import type { Bill } from "@/types/database";

export interface DashboardData {
  businessName: string;
  currencySymbol: string;
  totalRevenue: number;
  todaySales: number;
  totalBills: number;
  totalCustomers: number;
  totalProducts: number;
  recentBills: Bill[];
  error?: string;
}

export async function getDashboardDataAction(): Promise<DashboardData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      businessName: "",
      currencySymbol: "₹",
      totalRevenue: 0,
      todaySales: 0,
      totalBills: 0,
      totalCustomers: 0,
      totalProducts: 0,
      recentBills: [],
      error: "Authentication required",
    };
  }

  const [businessRes, billsRes, customersCountRes, productsCountRes] =
    await Promise.all([
      supabase
        .from("businesses")
        .select("business_name, currency_symbol")
        .eq("id", user.id)
        .single(),
      supabase
        .from("bills")
        .select(
          "id, bill_number, business_id, customer_id, customer_name_snapshot, customer_phone_snapshot, total_amount, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
    ]);

  if (businessRes.error) {
    return {
      businessName: "",
      currencySymbol: "₹",
      totalRevenue: 0,
      todaySales: 0,
      totalBills: 0,
      totalCustomers: 0,
      totalProducts: 0,
      recentBills: [],
      error: businessRes.error.message,
    };
  }

  if (billsRes.error) {
    return {
      businessName: businessRes.data.business_name,
      currencySymbol: businessRes.data.currency_symbol || "₹",
      totalRevenue: 0,
      todaySales: 0,
      totalBills: 0,
      totalCustomers: 0,
      totalProducts: 0,
      recentBills: [],
      error: billsRes.error.message,
    };
  }

  const normalizedBills: Bill[] = (billsRes.data ?? []).map((bill) => ({
    ...bill,
    total_amount: Number(bill.total_amount),
  }));

  const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayIstDate = istDateFormatter.format(new Date());

  let totalRevenue = 0;
  let todaySales = 0;

  for (const bill of normalizedBills) {
    totalRevenue += bill.total_amount;
    if (istDateFormatter.format(new Date(bill.created_at)) === todayIstDate) {
      todaySales += bill.total_amount;
    }
  }

  return {
    businessName: businessRes.data.business_name,
    currencySymbol: businessRes.data.currency_symbol || "₹",
    totalRevenue: Number(totalRevenue.toFixed(2)),
    todaySales: Number(todaySales.toFixed(2)),
    totalBills: normalizedBills.length,
    totalCustomers: customersCountRes.count ?? 0,
    totalProducts: productsCountRes.count ?? 0,
    recentBills: normalizedBills.slice(0, 5),
  };
}
