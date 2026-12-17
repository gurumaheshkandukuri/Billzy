"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SNAPPY_SPRING } from "@/components/shared/motion";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_OPTIONS: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");
  const prefersReduced = useReducedMotion();

  function handleSelect(nextLocale: Locale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-white p-1",
        className
      )}
      role="group"
      aria-label={t("selectLanguage")}
    >
      <span
        className="flex items-center px-2 text-[#52525B]"
        aria-hidden="true"
      >
        <Languages className="size-4" />
      </span>
      {LOCALE_OPTIONS.map((option) => {
        const isActive = option.code === locale;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => handleSelect(option.code)}
            aria-pressed={isActive}
            className={cn(
              "relative min-h-11 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] sm:min-h-8 sm:px-2.5",
              isActive
                ? "text-white"
                : "text-[#52525B] hover:text-[#111827]"
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="lang-pill"
                transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                className="absolute inset-0 rounded-md bg-[#0F4C3A]"
              />
            ) : null}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
