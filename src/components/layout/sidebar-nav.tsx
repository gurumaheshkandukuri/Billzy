"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Receipt,
  Users,
  type LucideIcon,
} from "lucide-react";
import { GlassIcon, type GlassIconName } from "@/components/shared/glass-icon";
import { SNAPPY_SPRING } from "@/components/shared/motion";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  glassIcon: GlassIconName;
  isPrimaryAction?: boolean;
}

export const PRIMARY_NAV_ITEMS: ReadonlyArray<NavItem> = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
    glassIcon: "house",
  },
  {
    href: "/billing/new",
    label: "New Bill",
    shortLabel: "New Bill",
    icon: PlusCircle,
    glassIcon: "plus-circle",
    isPrimaryAction: true,
  },
  {
    href: "/bills",
    label: "Bills",
    shortLabel: "Bills",
    icon: Receipt,
    glassIcon: "receipt",
  },
  {
    href: "/products",
    label: "Products",
    shortLabel: "Products",
    icon: Package,
    glassIcon: "package",
  },
  {
    href: "/customers",
    label: "Customers",
    shortLabel: "Customers",
    icon: Users,
    glassIcon: "users",
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  if (href === "/billing/new") {
    return pathname === "/billing/new" || pathname.startsWith("/billing/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();
  const isSettingsActive = isNavItemActive(pathname, "/settings");
  const prefersReduced = useReducedMotion();

  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col border-r border-[#E2E8F0] bg-white">
      <div className="flex h-16 items-center gap-2.5 border-b border-[#E2E8F0] px-5">
        <span className="size-2.5 shrink-0 rounded-sm bg-[#0F4C3A]" aria-hidden="true" />
        <span className="font-mono text-sm font-bold tracking-[0.18em] text-[#111827] uppercase">
          Billzy
        </span>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const active = isNavItemActive(pathname, item.href);

          if (item.isPrimaryAction) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "mb-3 flex min-h-11 items-center gap-2.5 rounded-xl bg-[#0F4C3A] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B3A2C]",
                  active ? "ring-2 ring-[#0F4C3A]/25 ring-offset-2" : ""
                )}
              >
                <PlusCircle className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "font-semibold text-[#0F4C3A]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#111827]"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
                  className="absolute inset-0 rounded-xl bg-[#ECFDF5]"
                />
              ) : null}
              <GlassIcon
                name={item.glassIcon}
                tone={active ? "emerald" : "neutral"}
                weight={active ? "fill" : "regular"}
                size="sm"
                className="relative z-10 border-0 bg-transparent"
              />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3">
        <Link
          href="/settings"
          className={cn(
            "relative flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
            isSettingsActive
              ? "font-semibold text-[#0F4C3A]"
              : "text-slate-600 hover:bg-slate-50 hover:text-[#111827]"
          )}
        >
          {isSettingsActive ? (
            <motion.span
              layoutId="sidebar-active-pill"
              transition={prefersReduced ? { duration: 0 } : SNAPPY_SPRING}
              className="absolute inset-0 rounded-xl bg-[#ECFDF5]"
            />
          ) : null}
          <GlassIcon
            name="gear"
            tone={isSettingsActive ? "emerald" : "neutral"}
            weight={isSettingsActive ? "fill" : "regular"}
            size="sm"
            className="relative z-10 border-0 bg-transparent"
          />
          <span className="relative z-10">Settings</span>
        </Link>
      </div>
    </aside>
  );
}
