import type { ReactNode } from "react";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { SidebarNav } from "./sidebar-nav";
import { TopHeader } from "./top-header";

interface AppShellProps {
  businessName: string;
  locale: string;
  children: ReactNode;
}

export function AppShell({ businessName, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[#F4F6F8] text-[#111827]">
      <SidebarNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader businessName={businessName} />
        <main className="flex-1 px-4 py-6 pb-24 md:px-6 md:py-8 md:pb-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
