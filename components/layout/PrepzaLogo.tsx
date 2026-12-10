import Image from "next/image"

import logo from "@/public/assets/logo.png"

export function PrepzaLogo() {
  return (
    <span className="flex h-8 w-full items-center self-center overflow-hidden">
      <Image
        src={logo}
        alt=""
        sizes="(min-width: 640px) 8rem, (min-width: 360px) 6rem, 5rem"
        className="h-auto w-full"
      />
    </span>
  )
}
