"use client";

import { useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Link, useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

interface TopHeaderProps {
  businessName: string;
}

export function TopHeader({ businessName }: TopHeaderProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky-bar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/12 px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="size-2.5 shrink-0 bg-[#10B981] md:hidden" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#F4F4F5] md:text-base">
            {businessName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher className="hidden sm:inline-flex" />

        <Link
          href="/settings"
          aria-label="Settings"
          className="inline-flex size-11 items-center justify-center rounded-md border border-white/12 bg-transparent text-[#9CA3AF] transition-colors hover:border-white/25 hover:bg-white/5 hover:text-[#F4F4F5] md:hidden"
        >
          <Settings className="size-4" />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label={isSigningOut ? "Signing out..." : "Sign Out"}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-white/12 bg-transparent px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F4F4F5] transition-colors hover:border-white/25 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
        >
          <LogOut className="size-3.5 shrink-0 text-[#9CA3AF]" />
          <span className="hidden sm:inline">
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </span>
        </button>
      </div>
    </header>
  );
}
