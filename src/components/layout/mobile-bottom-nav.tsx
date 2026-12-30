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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-sm md:hidden"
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
                    "flex size-11 items-center justify-center rounded-xl bg-[#0F4C3A] text-white shadow-sm transition-colors hover:bg-[#0B3A2C]",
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
                "relative mx-0.5 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-[#0F4C3A]"
                  : "text-slate-500 hover:text-[#111827]"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-[#0F4C3A]"
                />
              ) : null}
              <Icon
                className={cn(
                  "relative z-10 size-5 shrink-0",
                  active ? "text-[#0F4C3A]" : "text-slate-500"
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
