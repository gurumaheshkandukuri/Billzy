import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = "Loading...",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E4E4E0] bg-white p-8 text-center",
        className
      )}
    >
      <Loader2 className="size-5 animate-spin text-[#0F4C3A]" />
      <p className="text-sm font-medium text-[#52525B]">{message}</p>
    </div>
  );
}
