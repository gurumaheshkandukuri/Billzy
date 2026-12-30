import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-base text-[#111827] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#111827] placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-[#0F4C3A] focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60 aria-invalid:border-[#DC2626] aria-invalid:ring-2 aria-invalid:ring-[#DC2626]/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
