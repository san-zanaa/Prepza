import Image from "next/image"

import { cn } from "@/lib/utils"
import logo from "@/public/brand/prepza-pond-logo.png"

export function PrepzaLogo({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <span
      className={cn(
        "relative flex h-9 shrink-0 items-center overflow-hidden",
        compact ? "w-9" : "w-32",
        className
      )}
    >
      {/* The narrow sidebar shows the green Z from the original wordmark. */}
      <Image
        src={logo}
        alt=""
        sizes={compact ? "11.25rem" : "8rem"}
        className={
          compact
            ? "absolute top-1/2 -left-[6.5625rem] h-auto w-[11.25rem] max-w-none -translate-y-1/2"
            : "h-auto w-full"
        }
      />
    </span>
  )
}
