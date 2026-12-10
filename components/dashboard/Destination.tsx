import type { ReactNode } from "react"

import { Reveal } from "@/components/shared/Reveal"
import { cn } from "@/lib/utils"

type DestinationProps = {
  id?: string
  children: ReactNode
  className?: string
  /** Horizontal placement of the floating island. */
  align?: "left" | "center" | "right"
  /** Max width of the island. */
  size?: "md" | "lg" | "xl" | "full"
  /** Extra vertical breathing room so the pond shows between destinations. */
  spacious?: boolean
}

const alignClass = {
  left: "mr-auto",
  center: "mx-auto",
  right: "ml-auto",
} as const

const sizeClass = {
  md: "max-w-3xl",
  lg: "max-w-5xl",
  xl: "max-w-6xl",
  full: "max-w-none",
} as const

/**
 * A floating content island along the pond journey. It does not paint a solid
 * page section — the pond remains visible around it, and the content floats as
 * a destination the user travels to while scrolling.
 */
export function Destination({
  id,
  children,
  className,
  align = "center",
  size = "xl",
  spacious = false,
}: DestinationProps) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24",
        spacious ? "py-8 sm:py-14" : "py-2 sm:py-4",
      )}
    >
      <Reveal
        className={cn(
          "w-full",
          alignClass[align],
          sizeClass[size],
          "destination-island",
          className
        )}
      >
        {children}
      </Reveal>
    </section>
  )
}
