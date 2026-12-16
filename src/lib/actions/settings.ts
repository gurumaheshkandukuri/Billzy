"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { businessProfileSchema } from "@/lib/validators";
import type { Business } from "@/types/database";

export interface BusinessProfileResult {
  email: string;
  business: Business | null;
}

export type UpdateBusinessProfileResult =
  | { success: true; business: Business }
  | { success: false; error: string };

/**
 * Fetches the authenticated user's email and business profile.
 */
export async function getBusinessProfileAction(): Promise<BusinessProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { email: "", business: null };
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id, business_name, phone, address, currency_symbol, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return {
    email: user.email ?? "",
    business: (business as Business | null) ?? null,
  };
}

/**
 * Updates the authenticated user's business profile and revalidates the app layout.
 */
export async function updateBusinessProfileAction(
  formData: unknown
): Promise<UpdateBusinessProfileResult> {
  const parsed = businessProfileSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid business profile details",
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
      error: "You must be signed in to update business settings.",
    };
  }

  const { data, error } = await supabase
    .from("businesses")
    .update({
      business_name: parsed.data.business_name,
      phone: parsed.data.phone,
      address: parsed.data.address,
    })
    .eq("id", user.id)
    .select("id, business_name, phone, address, currency_symbol, created_at")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Failed to update business profile.",
    };
  }

  revalidatePath("/[locale]", "layout");
  return { success: true, business: data as Business };
}
