import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-md border border-white/12 bg-[#061511] px-3 py-1.5 text-base text-[#F4F4F5] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#F4F4F5] placeholder:text-[#9CA3AF]/70 hover:border-white/25 focus-visible:border-[#10B981] focus-visible:ring-1 focus-visible:ring-[#10B981] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-[#EF4444] aria-invalid:ring-1 aria-invalid:ring-[#EF4444] md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
