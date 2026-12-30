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
      className="sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-white/12 md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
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
                    "flex size-11 items-center justify-center rounded-md bg-[#10B981] text-[#042F2E] transition-colors hover:bg-[#34D399]",
                    active ? "ring-1 ring-[#10B981]/50 ring-offset-2 ring-offset-[#071A15]" : ""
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
                "relative mx-0.5 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md px-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-[#F59E0B]"
                  : "text-[#9CA3AF] hover:text-[#F4F4F5]"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                  className="absolute top-0 h-0.5 w-8 bg-[#F59E0B]"
                />
              ) : null}
              <Icon
                className={cn(
                  "relative z-10 size-5 shrink-0",
                  active ? "text-[#F59E0B]" : "text-[#9CA3AF]"
                )}
              />
              <span className="relative z-10 truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
