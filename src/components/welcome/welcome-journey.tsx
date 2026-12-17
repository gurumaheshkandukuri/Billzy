"use client";

import { ArrowRight } from "lucide-react";
import { GlassIcon, type GlassIconName } from "@/components/shared/glass-icon";
import { PageTransition } from "@/components/shared/motion";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const GREETINGS = [
  { locale: "EN", text: "Welcome to Billzy" },
  { locale: "TE", text: "బిల్జీకి స్వాగతం" },
  { locale: "HI", text: "बिल्ज़ी में आपका स्वागत है" },
] as const;

interface WelcomeJourneyProps {
  greeting: string;
  subtitle: string;
  getStartedLabel: string;
  signInLabel: string;
  highlights: Array<{
    key: "billing" | "catalog" | "sharing";
    title: string;
    description: string;
  }>;
}

const ICON_BY_KEY: Record<"catalog" | "billing" | "sharing", GlassIconName> = {
  catalog: "package",
  billing: "calculator",
  sharing: "share",
};

export function WelcomeJourney({
  greeting,
  subtitle,
  getStartedLabel,
  signInLabel,
  highlights,
}: WelcomeJourneyProps) {
  return (
    <main className="flex-1 bg-[#F7F7F5]">
      <PageTransition className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-20">
        <section className="space-y-6">
          <div
            className="flex flex-wrap items-center gap-2"
            aria-label="Multilingual greetings"
          >
            {GREETINGS.map((item) => (
              <span
                key={item.locale}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-white px-2.5 py-1 text-xs font-medium text-[#111827]"
              >
                <span className="font-mono text-[10px] font-semibold text-[#52525B]">
                  {item.locale}
                </span>
                <span>{item.text}</span>
              </span>
            ))}
          </div>

          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-[#111827] sm:text-5xl">
            {greeting}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#52525B] sm:text-lg">
            {subtitle}
          </p>

          <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 w-full bg-[#0F4C3A] px-6 font-semibold text-white transition-colors hover:bg-[#0B3B2D] sm:w-auto"
              )}
            >
              {getStartedLabel}
              <ArrowRight className="ml-2 size-4" />
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 w-full border-[#E4E4E0] bg-white px-6 font-semibold text-[#111827] hover:border-[#C8C8C2] hover:bg-zinc-50 sm:w-auto"
              )}
            >
              {signInLabel}
            </Link>
          </div>
        </section>

        <section className="grid gap-6 border-t border-[#E4E4E0] pt-10 sm:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.key} className="space-y-2.5">
              <GlassIcon
                name={ICON_BY_KEY[item.key]}
                tone={item.key === "billing" ? "emerald" : "neutral"}
                size="md"
              />
              <h2 className="text-base font-semibold text-[#111827]">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#52525B]">
                {item.description}
              </p>
            </div>
          ))}
        </section>
      </PageTransition>
    </main>
  );
}
