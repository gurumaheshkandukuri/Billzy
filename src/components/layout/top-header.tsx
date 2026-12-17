"use client";

import { useState } from "react";
import { LogOut, Receipt, Settings } from "lucide-react";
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
    <header className="sticky-bar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E4E4E0] px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#0F4C3A] text-white md:hidden">
          <Receipt className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#111827] md:text-base">
            {businessName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher className="hidden sm:inline-flex" />

        <Link
          href="/settings"
          aria-label="Settings"
          className="inline-flex size-11 items-center justify-center rounded-lg border border-[#E4E4E0] bg-white text-[#52525B] transition-colors hover:border-[#C8C8C2] hover:bg-zinc-50 hover:text-[#111827] md:hidden"
        >
          <Settings className="size-4" />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label={isSigningOut ? "Signing out..." : "Sign Out"}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E4E4E0] bg-white px-3 text-xs font-medium text-[#111827] transition-colors hover:border-[#C8C8C2] hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
        >
          <LogOut className="size-3.5 shrink-0 text-[#52525B]" />
          <span className="hidden sm:inline">
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </span>
        </button>
      </div>
    </header>
  );
}
