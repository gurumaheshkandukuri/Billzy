"use server";

import { headers } from "next/headers";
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

function isNextRedirectError(err: unknown): boolean {
  return Boolean(
    err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest?: unknown }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

async function getRequestOrigin(): Promise<string | null> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl && (siteUrl.startsWith("http://") || siteUrl.startsWith("https://"))) {
    return siteUrl.replace(/\/+$/, "");
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin")?.trim();
  if (origin && (origin.startsWith("http://") || origin.startsWith("https://"))) {
    return origin.replace(/\/+$/, "");
  }

  const host =
    headerStore.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    headerStore.get("host")?.trim();
  if (!host) return null;

  const proto = headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";

  return `${proto}://${host}`;
}

function formatAuthError(
  error: { message?: string; code?: string; status?: number } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? "";
  const msg = error?.message ?? "";
  const lower = msg.toLowerCase();

  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    lower.includes("already registered") ||
    lower.includes("already exists")
  ) {
    return "An account with this email already exists. Please sign in instead.";
  }

  if (code === "weak_password" || lower.includes("password should be")) {
    return msg || "Please choose a stronger password (at least 6 characters).";
  }

  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    error?.status === 429 ||
    lower.includes("rate limit")
  ) {
    return "Too many attempts. Please wait a minute and try again.";
  }

  if (code === "email_address_invalid" || lower.includes("invalid email")) {
    return "Please enter a valid email address.";
  }

  if (code === "signup_disabled" || lower.includes("signups not allowed")) {
    return "New account registrations are currently disabled.";
  }

  if (lower.includes("email not confirmed")) {
    return "Please verify your email address before signing in. Check your inbox and spam folder.";
  }

  if (lower.includes("fetch failed") || lower.includes("failed to fetch") || lower.includes("network")) {
    return "Network error while contacting authentication server. Please check your connection and try again.";
  }

  return msg || fallback;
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

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        error: formatAuthError(error, "Invalid email or password"),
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
  } catch (err) {
    if (isNextRedirectError(err)) throw err;
    return {
      error: formatAuthError(
        err instanceof Error ? { message: err.message } : undefined,
        "Unable to sign in right now. Please try again."
      ),
    };
  }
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

  try {
    const supabase = await createClient();
    const origin = await getRequestOrigin();
    const emailRedirectTo = origin
      ? `${origin}/auth/callback?next=/${safeLocale}/onboarding`
      : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: emailRedirectTo ? { emailRedirectTo } : undefined,
    });

    if (error) {
      return {
        error: formatAuthError(error, "Unable to create account. Please try again."),
      };
    }

    // Supabase returns an empty identities array for existing emails when
    // email confirmation is enabled (anti-enumeration behavior).
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        error: "An account with this email already exists. Please sign in instead.",
      };
    }

    if (data.session) {
      redirect(`/${safeLocale}/onboarding`);
    }

    return {
      message: "CONFIRM_EMAIL",
    };
  } catch (err) {
    if (isNextRedirectError(err)) throw err;
    return {
      error: formatAuthError(
        err instanceof Error ? { message: err.message } : undefined,
        "Unable to create account right now. Please try again."
      ),
    };
  }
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

  try {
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
  } catch (err) {
    if (isNextRedirectError(err)) throw err;
    return {
      error:
        err instanceof Error
          ? err.message
          : "Unable to save business profile right now. Please try again.",
    };
  }
}

export async function logoutAction(locale: string): Promise<void> {
  const safeLocale = normalizeLocale(locale);
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${safeLocale}/login`);
}
