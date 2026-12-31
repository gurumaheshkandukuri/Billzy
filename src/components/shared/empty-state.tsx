import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "soft-card flex flex-col items-center justify-center gap-3.5 rounded-[24px] p-8 text-center",
        className
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-[#0F4C3A] ring-1 ring-emerald-500/15">
        <Icon className="size-5" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        {description ? (
          <p className="max-w-sm text-sm leading-relaxed text-zinc-500">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
