import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { createClient } from "@/lib/supabase/server";

interface ProtectedAppLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

async function AuthenticatedAppShell({
  children,
  params,
}: ProtectedAppLayoutProps) {
  const { locale } = await params;

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect(`/${locale}/login`);
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect(`/${locale}/login`);
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id, business_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!business) {
    redirect(`/${locale}/onboarding`);
  }

  return (
    <AppShell businessName={business.business_name} locale={locale}>
      {children}
    </AppShell>
  );
}

export default function ProtectedAppLayout({
  children,
  params,
}: ProtectedAppLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-6">
          <LoadingState className="w-full max-w-sm" />
        </div>
      }
    >
      <AuthenticatedAppShell params={params}>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}
