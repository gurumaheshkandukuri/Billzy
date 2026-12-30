"use client";

import { useId, useState, useTransition } from "react";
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
  tone?: "dark" | "light";
}

export function LanguageSwitcher({
  className,
  tone = "dark",
}: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");
  const prefersReduced = useReducedMotion();
  const instanceId = useId();
  const [, startTransition] = useTransition();
  const [optimisticLocale, setOptimisticLocale] = useState<Locale | null>(null);

  const activeLocale = optimisticLocale ?? locale;

  function handleSelect(nextLocale: Locale) {
    if (nextLocale === locale) {
      setOptimisticLocale(null);
      return;
    }
    setOptimisticLocale(nextLocale);
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  }

  const isLight = tone === "light";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border p-1",
        isLight
          ? "border-zinc-200 bg-white shadow-xs"
          : "rounded-md border-white/15 bg-white/5 p-0.5",
        className
      )}
      role="group"
      aria-label={t("selectLanguage")}
    >
      <span
        className={cn(
          "flex items-center px-1.5",
          isLight ? "text-zinc-500" : "text-zinc-400"
        )}
        aria-hidden="true"
      >
        <Languages className="size-3.5" />
      </span>
      {LOCALE_OPTIONS.map((option) => {
        const isActive = option.code === activeLocale;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => handleSelect(option.code)}
            aria-pressed={isActive}
            style={
              isActive
                ? { color: isLight ? "#FFFFFF" : "var(--ch-accent-ink, #042F2E)" }
                : undefined
            }
            className={cn(
              "relative min-h-9 px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:min-h-[30px]",
              isLight ? "rounded-full" : "rounded",
              isActive
                ? "font-semibold"
                : isLight
                  ? "font-medium text-zinc-600 hover:text-zinc-900"
                  : "font-medium text-zinc-300 hover:text-white"
            )}
          >
            {isActive ? (
              <motion.span
                layoutId={`lang-pill-${instanceId}`}
                transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                style={{
                  backgroundColor: isLight
                    ? "#059669"
                    : "var(--ch-accent, #10B981)",
                  borderRadius: isLight ? "9999px" : "var(--ch-radius, 4px)",
                }}
                className="absolute inset-0 transition-colors duration-300"
              />
            ) : null}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
