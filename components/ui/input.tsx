import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type InputProps = ComponentProps<"input">

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground",
        "transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground",
        "focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15",
        className
      )}
      {...props}
    />
  )
}
