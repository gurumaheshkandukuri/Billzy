import { Suspense } from "react";
import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { LoadingState } from "@/components/shared/loading-state";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./onboarding-form";

async function OnboardingGate({ locale }: { locale: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (business) {
    redirect(`/${locale}/dashboard`);
  }

  return <OnboardingForm />;
}

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <LanguageSwitcher />
        </div>
        <Suspense fallback={<LoadingState />}>
          <OnboardingGate locale={locale} />
        </Suspense>
      </div>
    </main>
  );
}
