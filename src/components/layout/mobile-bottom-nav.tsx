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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/80 bg-white/90 shadow-[0_-10px_30px_-12px_rgba(15,23,42,0.1)] backdrop-blur-md md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1.5">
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
                    "flex size-12 items-center justify-center rounded-full bg-[#0F4C3A] text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.94]",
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
                "relative mx-0.5 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-[#0F4C3A]"
                  : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                  className="absolute inset-0.5 rounded-full bg-emerald-50"
                />
              ) : null}
              <Icon
                className={cn(
                  "relative z-10 size-5 shrink-0",
                  active ? "text-[#0F4C3A]" : "text-zinc-500"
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
