import { Receipt } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { WelcomeJourney } from "@/components/welcome/welcome-journey";

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tCommon = await getTranslations("common");
  const tWelcome = await getTranslations("welcome");

  const highlights: Array<{
    key: "catalog" | "billing" | "sharing";
    title: string;
    description: string;
  }> = [
    {
      key: "catalog",
      title: tWelcome("highlights.catalogTitle"),
      description: tWelcome("highlights.catalogDesc"),
    },
    {
      key: "billing",
      title: tWelcome("highlights.billingTitle"),
      description: tWelcome("highlights.billingDesc"),
    },
    {
      key: "sharing",
      title: tWelcome("highlights.sharingTitle"),
      description: tWelcome("highlights.sharingDesc"),
    },
  ];

  return (
    <div className="flex flex-1 flex-col bg-[#F7F7F5]">
      <header className="sticky-bar sticky top-0 z-30 border-b border-[#E4E4E0]">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#0F4C3A] text-white">
              <Receipt className="size-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#111827]">
              {tCommon("appName")}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      <WelcomeJourney
        greeting={tWelcome("greeting")}
        subtitle={tWelcome("subtitle")}
        getStartedLabel={tWelcome("getStarted")}
        signInLabel={tWelcome("signIn")}
        highlights={highlights}
      />
    </div>
  );
}
