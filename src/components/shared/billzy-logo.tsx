"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface BillzyLogoProps {
  variant?: "icon" | "nav" | "hero" | "full";
  tone?: "light" | "dark";
  className?: string;
}

interface BillzyMarkSvgProps {
  tone: "light" | "dark";
  className?: string;
}

/**
 * Hand-crafted inline SVG recreation of the finalized Billzy logo mark:
 * Bold rounded "B" (Emerald #10B981 -> Deep Forest #0F4C3A), dual speed lines,
 * dynamic "Z" flowing into a forward arrow + perforated receipt sheet,
 * and 3 warm amber sparkles (#F59E0B). Transparent background (zero box).
 */
function BillzyMarkSvg({ tone, className }: BillzyMarkSvgProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `billzy-grad-${uid}`;
  const maskId = `billzy-mask-${uid}`;
  const foldGradId = `billzy-fold-${uid}`;
  const isDark = tone === "dark";

  const receiptInk = isDark ? "#0F4C3A" : "#0F4C3A";

  return (
    <svg
      viewBox="0 0 112 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 overflow-visible", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="22"
          y1="16"
          x2="78"
          y2="92"
          gradientUnits="userSpaceOnUse"
        >
          {isDark ? (
            <>
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="52%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#059669" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="58%" stopColor="#0A7A56" />
              <stop offset="100%" stopColor="#0F4C3A" />
            </>
          )}
        </linearGradient>

        <linearGradient
          id={foldGradId}
          x1="56"
          y1="62"
          x2="78"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#042F2E" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#042F2E" stopOpacity="0" />
        </linearGradient>

        {/* Mask carves out speed-line gaps, dynamic Z ribbon, forward arrow, and receipt window */}
        <mask id={maskId}>
          <rect x="0" y="0" width="112" height="104" fill="white" />
          {/* Upper left speed gap */}
          <path d="M 10 35 H 34 L 28 42 H 6 Z" fill="black" />
          {/* Lower left speed gap */}
          <path d="M 4 47 H 26 L 20 53 H 0 Z" fill="black" />
          {/* Dynamic "Z" + forward arrow cutout */}
          <path
            d="M 27 33 H 59 L 63 39 L 41 61 H 59 V 54 L 77 65.5 L 59 77 V 70 H 25 L 47 44 H 25 Z"
            fill="black"
          />
          {/* Integrated receipt cutout */}
          <path
            d="M 25 69 H 59 V 93 C 56.8 90.2, 54.4 90.2, 52.2 93 C 50 90.2, 47.6 90.2, 45.4 93 C 43.2 90.2, 40.8 90.2, 38.6 93 C 36.4 90.2, 34 90.2, 31.8 93 C 29.6 90.2, 27.2 90.2, 25 93 Z"
            fill="black"
          />
        </mask>
      </defs>

      {/* Main Rounded "B" silhouette with speed-lines/Z/arrow/receipt mask */}
      <g mask={`url(#${maskId})`}>
        <path
          d="M 22 27 C 22 20, 27.5 15, 35 15 H 55 C 69 15, 78 23.2, 78 34.5 C 78 40.5, 75 45.5, 70.5 48.5 C 78.6 52, 84 59.8, 84 70 C 84 83.2, 73 93, 56 93 H 22 Z"
          fill={`url(#${gradId})`}
        />
        {/* Subtle fold shadow underneath forward arrow tip */}
        <path d="M 58 69 L 79 65 L 70 86 L 58 84 Z" fill={`url(#${foldGradId})`} />
      </g>

      {/* Dual sharp left speed wings matching the dynamic reference motion */}
      <path
        d="M 8 44 L 22 36 H 33 L 23 44 Z"
        fill={isDark ? "#10B981" : "#0F4C3A"}
      />
      <path
        d="M 2 55 L 15 47 H 26 L 16 55 Z"
        fill={isDark ? "#059669" : "#0F4C3A"}
      />

      {/* Crisp white "Z" + arrow + receipt sheet on dark backgrounds so it pops unmistakably */}
      {isDark ? (
        <>
          <path
            d="M 27 33 H 59 L 63 39 L 41 61 H 59 V 54 L 77 65.5 L 59 77 V 70 H 25 L 47 44 H 25 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 25 69 H 59 V 93 C 56.8 90.2, 54.4 90.2, 52.2 93 C 50 90.2, 47.6 90.2, 45.4 93 C 43.2 90.2, 40.8 90.2, 38.6 93 C 36.4 90.2, 34 90.2, 31.8 93 C 29.6 90.2, 27.2 90.2, 25 93 Z"
            fill="#FFFFFF"
          />
        </>
      ) : null}

      {/* Crisp receipt frame + perforated scalloped bottom edge */}
      <path
        d="M 23.5 67 V 92.5 C 25.7 89.6, 28.4 89.6, 30.6 92.5 C 32.8 89.6, 35.4 89.6, 37.6 92.5 C 39.8 89.6, 42.4 89.6, 44.6 92.5 C 46.8 89.6, 49.4 89.6, 51.6 92.5 C 53.8 89.6, 56.5 89.6, 58.7 92.5 V 70.5"
        stroke={receiptInk}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Receipt item lines (2 left bars + 2 right price ticks) */}
      <rect x="29.5" y="74.5" width="13.5" height="3.2" rx="1.6" fill={receiptInk} />
      <rect x="29.5" y="81.2" width="15.5" height="3.2" rx="1.6" fill={receiptInk} />
      <rect x="47.5" y="74.5" width="6" height="3.2" rx="1.6" fill={receiptInk} />
      <rect x="47.5" y="81.2" width="6" height="3.2" rx="1.6" fill={receiptInk} />

      {/* 3 Warm Amber Sparkles (#F59E0B) */}
      <path
        d="M 91 5 L 93.2 11.4 L 99.6 13.6 L 93.2 15.8 L 91 22.2 L 88.8 15.8 L 82.4 13.6 L 88.8 11.4 Z"
        fill="#F59E0B"
      />
      <path
        d="M 79.5 4 L 80.5 6.8 L 83.3 7.8 L 80.5 8.8 L 79.5 11.6 L 78.5 8.8 L 75.7 7.8 L 78.5 6.8 Z"
        fill="#F59E0B"
      />
      <path
        d="M 101 20 L 102.3 23.6 L 105.9 24.9 L 102.3 26.2 L 101 29.8 L 99.7 26.2 L 96.1 24.9 L 99.7 23.6 Z"
        fill="#F59E0B"
      />
    </svg>
  );
}

/**
 * Finalized Billzy inline SVG logo component.
 * Renders cleanly with zero background box on light (#F4F6F8 / #FFFFFF) and dark (#050A12 / #0F4C3A) surfaces.
 */
export const BillzyLogo = forwardRef<HTMLDivElement, BillzyLogoProps>(
  function BillzyLogo({ variant = "nav", tone = "light", className }, ref) {
    const isDark = tone === "dark";
    const wordmarkColor = isDark ? "text-white" : "text-[#0F4C3A]";
    const taglineColor = isDark ? "text-emerald-100/80" : "text-[#0F4C3A]/85";

    if (variant === "icon") {
      return (
        <div
          ref={ref}
          className={cn(
            "inline-flex shrink-0 items-center justify-center select-none",
            className
          )}
        >
          <BillzyMarkSvg tone={tone} className="size-8" />
        </div>
      );
    }

    if (variant === "hero" || variant === "full") {
      return (
        <div
          ref={ref}
          className={cn(
            "inline-flex items-center justify-center gap-3 select-none sm:gap-5",
            className
          )}
        >
          <BillzyMarkSvg
            tone={tone}
            className="h-18 w-auto sm:h-24 md:h-28"
          />
          <div className="flex flex-col items-start text-left">
            <span
              className={cn(
                "font-sans text-5xl leading-[1.02] font-extrabold tracking-[-0.04em] sm:text-7xl md:text-[84px]",
                wordmarkColor
              )}
            >
              Billzy
            </span>
            <span
              className={cn(
                "mt-2 font-sans text-[8px] font-semibold tracking-[0.12em] uppercase sm:mt-3 sm:text-[10.5px] md:mt-3.5 md:text-[11px]",
                taglineColor
              )}
            >
              Counter Billing for Shops
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn("inline-flex items-center gap-2 select-none", className)}
      >
        <BillzyMarkSvg tone={tone} className="h-8 w-auto" />
        <span
          className={cn(
            "font-sans text-[22px] leading-none font-extrabold tracking-[-0.035em]",
            wordmarkColor
          )}
        >
          Billzy
        </span>
      </div>
    );
  }
);
