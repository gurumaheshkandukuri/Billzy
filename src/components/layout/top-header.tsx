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
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-sm md:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="size-2.5 shrink-0 rounded-sm bg-[#0F4C3A] md:hidden" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#111827] md:text-base">
            {businessName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher tone="light" className="hidden sm:inline-flex" />

        <Link
          href="/settings"
          aria-label="Settings"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-slate-600 transition-colors hover:border-[#CBD5E1] hover:bg-slate-50 hover:text-[#111827] md:hidden"
        >
          <Settings className="size-4" />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label={isSigningOut ? "Signing out..." : "Sign Out"}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#CBD5E1] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
        >
          <LogOut className="size-3.5 shrink-0 text-slate-500" />
          <span className="hidden sm:inline">
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </span>
        </button>
      </div>
    </header>
  );
}
