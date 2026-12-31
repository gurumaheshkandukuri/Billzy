"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/lib/validators";
import type { Product } from "@/types/database";

export interface ProductActionResult {
  success?: boolean;
  error?: string;
}

export async function getProductsAction(): Promise<{
  data: Product[];
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { data: [], error: "Authentication required" };
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, business_id, name, price, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return {
    data: (data ?? []).map((row) => ({
      ...row,
      price: Number(row.price),
    })),
  };
}

export async function createProductAction(
  formData: unknown
): Promise<ProductActionResult> {
  const parsed = productSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product data",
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

  const { error } = await supabase.from("products").insert({
    business_id: user.id,
    name: parsed.data.name,
    price: parsed.data.price,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/[locale]/products", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/billing/new", "page");
  return { success: true };
}

export async function updateProductAction(
  productId: string,
  formData: unknown
): Promise<ProductActionResult> {
  if (!productId) {
    return { error: "Product ID is required" };
  }

  const parsed = productSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product data",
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

  const { error } = await supabase
    .from("products")
    .update({
      name: parsed.data.name,
      price: parsed.data.price,
    })
    .eq("id", productId)
    .eq("business_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/[locale]/products", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/billing/new", "page");
  return { success: true };
}

export async function deleteProductAction(
  productId: string
): Promise<ProductActionResult> {
  if (!productId) {
    return { error: "Product ID is required" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Authentication required" };
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("business_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/[locale]/products", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/billing/new", "page");
  return { success: true };
}
