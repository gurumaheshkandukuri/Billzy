import { setRequestLocale } from "next-intl/server";
import { WelcomeChapters } from "@/components/welcome/welcome-chapters";

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <WelcomeChapters />;
}
