"use client";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Receipt,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  isPrimaryAction?: boolean;
}

export const PRIMARY_NAV_ITEMS: ReadonlyArray<NavItem> = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
  },
  {
    href: "/billing/new",
    label: "New Bill",
    shortLabel: "New Bill",
    icon: PlusCircle,
    isPrimaryAction: true,
  },
  {
    href: "/bills",
    label: "Bills",
    shortLabel: "Bills",
    icon: Receipt,
  },
  {
    href: "/products",
    label: "Products",
    shortLabel: "Products",
    icon: Package,
  },
  {
    href: "/customers",
    label: "Customers",
    shortLabel: "Customers",
    icon: Users,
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

  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Receipt className="size-4" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Billzy
        </span>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : item.isPrimaryAction
                    ? "border border-border bg-background text-foreground hover:bg-muted"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
            isSettingsActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Settings className="size-4 shrink-0" />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
