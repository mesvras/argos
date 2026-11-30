import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-control w-full min-w-0 rounded-md border border-border-strong bg-surface px-2.5 text-sm text-text transition-colors duration-fast ease-standard",
        "placeholder:text-text-placeholder disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-disabled",
        "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-text",
        "aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
