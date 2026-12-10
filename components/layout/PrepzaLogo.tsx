import Image from "next/image"

import logo from "@/public/brand/prepza-pond-logo.png"

export function PrepzaLogo() {
  return (
    <span className="flex h-9 w-full items-center overflow-hidden rounded-lg bg-emerald-950">
      <Image
        src={logo}
        alt=""
        sizes="(min-width: 640px) 8rem, (min-width: 360px) 6rem, 5rem"
        className="h-auto w-full"
      />
    </span>
  )
}
