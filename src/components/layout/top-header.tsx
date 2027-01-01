"use client";

import { useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { BillzyLogo } from "@/components/shared/billzy-logo";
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
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/80 bg-[#F4F6F8]/80 px-4 backdrop-blur-md md:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <BillzyLogo variant="icon" tone="light" className="md:hidden [&_svg]:size-7" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-zinc-900 md:text-base">
            {businessName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <LanguageSwitcher tone="light" className="hidden sm:inline-flex" />

        <Link
          href="/settings"
          aria-label="Settings"
          className="soft-card inline-flex size-11 items-center justify-center rounded-full text-zinc-600 transition-all hover:bg-white hover:text-zinc-900 active:scale-[0.97] md:hidden"
        >
          <Settings className="size-4" />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label={isSigningOut ? "Signing out..." : "Sign Out"}
          className="soft-card inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold text-zinc-700 transition-all hover:bg-white hover:text-zinc-900 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 sm:h-10"
        >
          <LogOut className="size-3.5 shrink-0 text-zinc-500" />
          <span className="hidden sm:inline">
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </span>
        </button>
      </div>
    </header>
  );
}
