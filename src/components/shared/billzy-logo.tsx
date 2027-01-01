"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface BillzyLogoProps {
  variant?: "hero" | "nav";
  tone?: "dark" | "light";
  showMark?: boolean;
  iconOnly?: boolean;
  accentColor?: string;
  label?: string;
  className?: string;
}

interface BillzyMarkSvgProps {
  className?: string;
  tone: "dark" | "light";
  accentColor: string;
}

/**
 * Custom geometric Billzy mark:
 * Minimal rounded-square ticket badge with a top-right receipt notch,
 * crisp abstract "B" spine + upper bowl, and a check-stroke confirming the bill.
 */
function BillzyMarkSvg({ className, tone, accentColor }: BillzyMarkSvgProps) {
  const clipId = useId();
  const isLight = tone === "light";

  // Keep Deep Forest + Emerald iconic on light surfaces; adapt accent check on dark chapters
  const badgeFill = isLight ? "#0F4C3A" : "#0B2E24";
  const badgeStroke = isLight ? "rgba(255,255,255,0.14)" : accentColor;
  const strokeOpacity = isLight ? 1 : 0.45;
  const checkColor = isLight ? "#10B981" : accentColor;
  const foldFill = isLight ? "rgba(16,185,129,0.28)" : "rgba(255,255,255,0.14)";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M9 1 H22.4 L31 9.6 V23 C31 27.4183 27.4183 31 23 31 H9 C4.58172 31 1 27.4183 1 23 V9 C1 4.58172 4.58172 1 9 1 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="32" height="32" fill={badgeFill} />
        {/* Subtle top-left gloss sheen */}
        <circle cx="6" cy="4" r="14" fill="rgba(16,185,129,0.18)" />
        {/* Receipt notch corner fold */}
        <path d="M22.4 1 V9.6 H31 Z" fill={foldFill} />
      </g>

      {/* Hairline badge edge matching receipt notch */}
      <path
        d="M9 1 H22.4 L31 9.6 V23 C31 27.4183 27.4183 31 23 31 H9 C4.58172 31 1 27.4183 1 23 V9 C1 4.58172 4.58172 1 9 1 Z"
        stroke={badgeStroke}
        strokeOpacity={strokeOpacity}
        strokeWidth="1.2"
        className="transition-colors duration-300"
      />

      {/* Abstract "B" spine + upper loop + bottom anchor */}
      <path
        d="M10.25 8.75 H15.8 C18.15 8.75 19.75 10.1 19.75 12.15 C19.75 14.2 18.15 15.55 15.8 15.55 H10.25 M10.25 8.75 V23.25 H13.6"
        stroke="#FFFFFF"
        strokeWidth="2.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Check-stroke completing the lower bill confirmation */}
      <path
        d="M14.2 19.9 L17.35 23.05 L23.5 16.4"
        stroke={checkColor}
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-colors duration-300"
      />
    </svg>
  );
}

/**
 * Custom Billzy brand mark + wordmark.
 * Adapts automatically across dark landing chapters and light workspace/auth screens.
 */
export const BillzyLogo = forwardRef<HTMLDivElement, BillzyLogoProps>(
  function BillzyLogo(
    {
      variant = "nav",
      tone = "dark",
      showMark = true,
      iconOnly = false,
      accentColor = "#10B981",
      label = "BILLZY",
      className,
    },
    ref
  ) {
    const isLight = tone === "light";

    if (variant === "hero") {
      return (
        <div
          ref={ref}
          className={cn(
            "inline-flex items-center justify-center gap-3.5 sm:gap-5 select-none",
            className
          )}
        >
          {showMark ? (
            <BillzyMarkSvg
              tone={tone}
              accentColor={accentColor}
              className="size-13 sm:size-18 md:size-22 drop-shadow-[0_12px_28px_rgba(16,185,129,0.22)]"
            />
          ) : null}
          {!iconOnly ? (
            <span
              className={cn(
                "text-6xl font-bold leading-none tracking-tight uppercase sm:text-8xl md:text-9xl",
                isLight ? "text-zinc-900" : "text-white"
              )}
            >
              {label}
            </span>
          ) : null}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn("inline-flex items-center gap-2.5 select-none", className)}
      >
        {showMark ? (
          <BillzyMarkSvg
            tone={tone}
            accentColor={accentColor}
            className="size-7"
          />
        ) : null}
        {!iconOnly ? (
          <span
            className={cn(
              "font-mono text-xs font-bold tracking-[0.18em] uppercase",
              isLight ? "text-zinc-900" : "text-[#F4F4F5]"
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    );
  }
);
