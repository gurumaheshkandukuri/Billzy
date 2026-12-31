import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { BusinessSettingsForm } from "@/components/settings/business-settings-form";
import { LoadingState } from "@/components/shared/loading-state";
import { getBusinessProfileAction } from "@/lib/actions/settings";

async function SettingsContent() {
  const { email, business } = await getBusinessProfileAction();
  return <BusinessSettingsForm email={email} business={business} />;
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingState message="Loading business settings..." />}>
      <SettingsContent />
    </Suspense>
  );
}
