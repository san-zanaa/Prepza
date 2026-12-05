import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type BadgeProps = ComponentProps<"span">

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
