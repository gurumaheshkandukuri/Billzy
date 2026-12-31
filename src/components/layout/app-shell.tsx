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
    <div className="relative flex min-h-screen overflow-x-clip bg-[#F4F6F8] text-[#111827]">
      {/* Subtle flat ambient backdrop circles clipped to viewport so fixed blobs never widen scrollWidth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <span className="absolute -top-32 -left-32 size-96 rounded-full bg-emerald-400/10" />
        <span className="absolute -right-28 -bottom-36 size-[28rem] rounded-full bg-amber-400/10" />
      </div>

      <SidebarNav />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <TopHeader businessName={businessName} />
        <main className="flex-1 px-4 py-6 pb-24 md:px-6 md:py-8 md:pb-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
