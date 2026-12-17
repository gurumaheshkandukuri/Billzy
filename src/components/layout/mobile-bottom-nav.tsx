"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SNAPPY_SPRING } from "@/components/shared/motion";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { isNavItemActive, PRIMARY_NAV_ITEMS } from "./sidebar-nav";

const MOBILE_NAV_ITEMS = [
  PRIMARY_NAV_ITEMS[0], // Home
  PRIMARY_NAV_ITEMS[2], // Bills
  PRIMARY_NAV_ITEMS[1], // New Bill (Center)
  PRIMARY_NAV_ITEMS[3], // Products
  PRIMARY_NAV_ITEMS[4], // Customers
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  return (
    <nav
      className="sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E4E0] md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);

          if (item.isPrimaryAction) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className="flex min-h-11 flex-col items-center justify-center"
              >
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-lg bg-[#0F4C3A] text-white transition-colors hover:bg-[#0B3B2D] active:scale-95",
                    active ? "ring-2 ring-[#0F4C3A]/30 ring-offset-2" : ""
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-11 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-[#0F4C3A]"
                  : "text-[#52525B] hover:text-[#111827]"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                  className="absolute top-0 h-0.5 w-7 rounded-full bg-[#0F4C3A]"
                />
              ) : null}
              <Icon
                className={cn(
                  "size-5 shrink-0",
                  active ? "text-[#0F4C3A]" : "text-[#52525B]"
                )}
              />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
