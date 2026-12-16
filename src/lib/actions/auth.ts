"use server";

import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import {
  businessProfileSchema,
  loginSchema,
  registerSchema,
} from "@/lib/validators";

export interface AuthActionResult {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  message?: string;
}

function normalizeLocale(locale: string): string {
  return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}

export async function loginAction(
  locale: string,
  formData: unknown
): Promise<AuthActionResult> {
  const safeLocale = normalizeLocale(locale);
  const parsed = loginSchema.safeParse(formData);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors: flattened,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: error?.message ?? "Invalid email or password",
    };
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (business) {
    redirect(`/${safeLocale}/dashboard`);
  }

  redirect(`/${safeLocale}/onboarding`);
}

export async function registerAction(
  locale: string,
  formData: unknown
): Promise<AuthActionResult> {
  const safeLocale = normalizeLocale(locale);
  const parsed = registerSchema.safeParse(formData);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors: flattened,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  if (data.session) {
    redirect(`/${safeLocale}/onboarding`);
  }

  return {
    message: "CONFIRM_EMAIL",
  };
}

export async function saveBusinessProfileAction(
  locale: string,
  formData: unknown
): Promise<AuthActionResult> {
  const safeLocale = normalizeLocale(locale);
  const parsed = businessProfileSchema.safeParse(formData);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors: flattened,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${safeLocale}/login`);
  }

  const { error } = await supabase.from("businesses").upsert(
    {
      id: user.id,
      business_name: parsed.data.business_name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      currency_symbol: "₹",
    },
    { onConflict: "id" }
  );

  if (error) {
    return {
      error: error.message,
    };
  }

  redirect(`/${safeLocale}/dashboard`);
}

export async function logoutAction(locale: string): Promise<void> {
  const safeLocale = normalizeLocale(locale);
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${safeLocale}/login`);
}
