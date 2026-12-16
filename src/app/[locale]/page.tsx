import { ArrowRight, Receipt, Share2, Users } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

const GREETINGS = [
  { locale: "EN", text: "Welcome to Billzy" },
  { locale: "TE", text: "బిల్జీకి స్వాగతం" },
  { locale: "HI", text: "बिल्ज़ी में आपका स्वागत है" },
] as const;

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tCommon = await getTranslations("common");
  const tWelcome = await getTranslations("welcome");

  const highlights = [
    {
      icon: Receipt,
      title: tWelcome("highlights.billingTitle"),
      description: tWelcome("highlights.billingDesc"),
    },
    {
      icon: Users,
      title: tWelcome("highlights.catalogTitle"),
      description: tWelcome("highlights.catalogDesc"),
    },
    {
      icon: Share2,
      title: tWelcome("highlights.sharingTitle"),
      description: tWelcome("highlights.sharingDesc"),
    },
  ];

  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Receipt className="size-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">
              {tCommon("appName")}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
          <div
            className="animate-fade-up mb-6 flex flex-wrap items-center justify-center gap-2"
            aria-label="Multilingual greetings"
          >
            {GREETINGS.map((item, index) => (
              <span
                key={item.locale}
                style={{ animationDelay: `${index * 90}ms` }}
                className="animate-fade-up inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
              >
                <span className="font-mono text-[10px] text-muted-foreground">
                  {item.locale}
                </span>
                <span>{item.text}</span>
              </span>
            ))}
          </div>

          <p
            style={{ animationDelay: "120ms" }}
            className="animate-fade-up text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {tWelcome("eyebrow")}
          </p>

          <h1
            style={{ animationDelay: "180ms" }}
            className="animate-fade-up mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            {tWelcome("greeting")}
          </h1>

          <p
            style={{ animationDelay: "240ms" }}
            className="animate-fade-up mt-4 max-w-xl text-base leading-relaxed text-muted-foreground"
          >
            {tWelcome("subtitle")}
          </p>

          <div
            style={{ animationDelay: "300ms" }}
            className="animate-fade-up mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          >
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "w-full sm:w-auto"
              )}
            >
              {tWelcome("getStarted")}
              <ArrowRight className="ml-2 size-4" />
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full sm:w-auto"
              )}
            >
              {tWelcome("signIn")}
            </Link>
          </div>
        </section>

        <section
          style={{ animationDelay: "360ms" }}
          className="animate-fade-up mt-14 grid gap-4 sm:grid-cols-3"
        >
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border-border bg-card">
                <CardHeader className="space-y-2">
                  <div className="flex size-9 items-center justify-center rounded-md border border-border bg-muted text-foreground">
                    <Icon className="size-4" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {item.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </section>
      </main>
    </div>
  );
}
