"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BillzyLogoProps {
  variant?: "hero" | "nav";
  showMark?: boolean;
  accentColor?: string;
  label?: string;
  className?: string;
}

/**
 * Swappable Billzy brand mark + wordmark.
 * Replace the geometric square mark below with your final custom SVG logo anytime.
 */
export const BillzyLogo = forwardRef<HTMLDivElement, BillzyLogoProps>(
  function BillzyLogo(
    {
      variant = "nav",
      showMark = true,
      accentColor = "#10B981",
      label = "BILLZY",
      className,
    },
    ref
  ) {
    if (variant === "hero") {
      return (
        <div
          ref={ref}
          className={cn(
            "inline-flex items-center justify-center gap-3 sm:gap-5 select-none",
            className
          )}
        >
          {showMark ? (
            <span
              className="size-5 shrink-0 transition-colors duration-300 sm:size-7 md:size-8"
              style={{ backgroundColor: accentColor }}
              aria-hidden="true"
            />
          ) : null}
          <span className="text-6xl font-bold leading-none tracking-tight text-white uppercase sm:text-8xl md:text-9xl">
            {label}
          </span>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn("inline-flex items-center gap-2.5 select-none", className)}
      >
        {showMark ? (
          <span
            className="size-2.5 shrink-0 transition-colors duration-300"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        ) : null}
        <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F4F4F5] uppercase">
          {label}
        </span>
      </div>
    );
  }
);
